import { flow, types, type Instance, cast } from 'mobx-state-tree';
import {
  fetchAddress as fetchAddressById,
  fetchCounters,
  fetchDeleteCounter,
} from '@/lib/counters';
import type { CounterElement, CountersResponse } from '@/types';

const CountersStoreModel = types
  .model('CountersStore', {
    limit: types.optional(types.number, 20),
    offset: types.optional(types.number, 0),
    currentPage: types.optional(types.number, 1),
    count: types.optional(types.number, 0),
    next: types.maybeNull(types.string),
    previous: types.maybeNull(types.string),
    isLoading: types.optional(types.boolean, false),
    isLoadingAfterDelete: types.optional(types.boolean, false),
    errorMessage: types.maybeNull(types.string),
    results: types.optional(types.array(types.frozen<CounterElement>()), []),
    addresses: types.optional(types.map(types.string), {}),
    cashedCounters: types.optional(
      types.map(types.frozen<CounterElement>()),
      {}
    ),
  })
  .views((self) => ({
    get totalPages() {
      return Math.max(1, Math.ceil(self.count / self.limit));
    },
    get hasPreviousPage() {
      return self.currentPage > 1;
    },
    get hasNextPage() {
      return self.currentPage < Math.max(1, Math.ceil(self.count / self.limit));
    },
  }))
  .actions((self) => {
    let countersAbortController: AbortController | null = null;
    let addressesAbortController: AbortController | null = null;
    let latestFetchRequestId = 0;

    return {
      setPage(page: number) {
        const nextPage = Math.min(Math.max(1, page), self.totalPages);
        self.currentPage = nextPage;
        self.offset = (nextPage - 1) * self.limit;
      },
      nextPage() {
        if (!self.hasNextPage) {
          return;
        }

        self.currentPage += 1;
        self.offset = (self.currentPage - 1) * self.limit;
      },
      prevPage() {
        if (!self.hasPreviousPage) {
          return;
        }

        self.currentPage -= 1;
        self.offset = (self.currentPage - 1) * self.limit;
      },
      fetch: flow(function* (
        limit: number = self.limit,
        offset: number = self.offset
      ) {
        const requestId = ++latestFetchRequestId;

        self.isLoading = true;
        self.errorMessage = null;

        countersAbortController?.abort();
        addressesAbortController?.abort();
        countersAbortController = new AbortController();
        addressesAbortController = new AbortController();

        let firstMissing: number | null = null;
        for (let i = 0; i < limit; i++) {
          const key = String(offset + i);
          if (!self.cashedCounters.has(key)) {
            firstMissing = offset + i;
            break;
          }
        }

        if (firstMissing === null) {
          if (requestId === latestFetchRequestId) {
            const resultsSlice: CounterElement[] = [];
            for (let i = 0; i < limit; i++) {
              const item = self.cashedCounters.get(String(offset + i));
              if (item) resultsSlice.push(item as CounterElement);
            }

            self.results = cast(resultsSlice);
            self.isLoading = false;
          }

          return {
            count: self.count,
            next: self.next,
            previous: self.previous,
            results: self.results,
          } as CountersResponse;
        }

        try {
          // если элементов в кеше не хватает загружаем только недостающие
          const start = firstMissing as number;
          const fetchLimit = offset + limit - start;

          const response: CountersResponse = yield fetchCounters(
            fetchLimit,
            start,
            countersAbortController!.signal
          );

          if (requestId !== latestFetchRequestId) {
            return response;
          }

          self.count = response.count;
          self.next = response.next;
          self.previous = response.previous;

          response.results.forEach((r, idx) => {
            self.cashedCounters.set(String(start + idx), r);
          });

          const areaIds = Array.from(
            new Set(
              response.results
                .map((c) => c.area?.id)
                .filter((id) => Boolean(id) && !self.addresses.has(id))
            )
          ) as string[];

          if (areaIds.length > 0) {
            const addressResults: PromiseSettledResult<string>[] =
              yield Promise.allSettled(
                areaIds.map((areaId) =>
                  fetchAddressById(areaId, addressesAbortController?.signal)
                )
              );

            addressResults.forEach((result, index) => {
              if (result.status === 'fulfilled') {
                self.addresses.set(areaIds[index], result.value);
              }
            });
          }

          if (requestId === latestFetchRequestId) {
            const resultsSlice: CounterElement[] = [];
            for (let i = 0; i < limit; i++) {
              const item = self.cashedCounters.get(String(offset + i));
              if (item) resultsSlice.push(item as CounterElement);
            }

            self.results = cast(resultsSlice);
          }

          return {
            count: self.count,
            next: self.next,
            previous: self.previous,
            results: self.results,
          } as CountersResponse;
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') {
            throw error;
          }

          if (requestId === latestFetchRequestId) {
            self.errorMessage =
              error instanceof Error ? error.message : 'Request failed';
          }

          throw error;
        } finally {
          if (requestId === latestFetchRequestId) {
            self.isLoading = false;
          }
        }
      }),
      deleteCounter: flow(function* (meterId: string) {
        self.errorMessage = null;
        self.isLoadingAfterDelete = false;

        try {
          self.isLoadingAfterDelete = true;
          yield fetchDeleteCounter(meterId);

          self.count = Math.max(0, self.count - 1);

          if (self.results.length <= 1 && self.currentPage > 1) {
            self.currentPage -= 1;
            self.offset = (self.currentPage - 1) * self.limit;
          }

          // удаляем из кеша и сдвигаем все элементы с большим индексом на единицу
          const knownEntries = Array.from(self.cashedCounters.entries())
            .map(([k, v]) => ({ idx: Number(k), item: v }))
            .sort((a, b) => a.idx - b.idx);

          const deletedEntry = knownEntries.find((e) => e.item.id === meterId);

          if (deletedEntry) {
            const deletedIdx = deletedEntry.idx;

            const newEntries = knownEntries
              .filter((e) => e.item.id !== meterId)
              .map((e) => ({
                idx: e.idx > deletedIdx ? e.idx - 1 : e.idx,
                item: e.item,
              }));

            self.cashedCounters.clear();
            newEntries.forEach((e) => {
              self.cashedCounters.set(String(e.idx), e.item as CounterElement);
            });
          }

          const nextResults = self.results.filter(
            (item) => item.id !== meterId
          );
          self.results = cast(nextResults);

          if (self.results.length < self.limit) {
            const filled = [...self.results];

            const nextIndex = self.offset + filled.length;
            const candidate = self.cashedCounters.get(String(nextIndex));
            if (candidate) {
              filled.push(candidate as CounterElement);
            }

            if (
              filled.length < self.limit &&
              self.count > self.offset + filled.length
            ) {
              self.isLoadingAfterDelete = true;

              try {
                const offset = self.offset + filled.length;
                const singleResponse: CountersResponse = yield fetchCounters(
                  1,
                  offset
                );
                const newItem = singleResponse.results[0];

                if (newItem) {
                  filled.push(newItem);

                  if (!self.addresses.has(newItem.area.id)) {
                    try {
                      const address: string = yield fetchAddressById(
                        newItem.area.id
                      );
                      self.addresses.set(newItem.area.id, address);
                    } catch {
                      /* empty */
                    }
                  }
                }
              } finally {
                self.isLoadingAfterDelete = false;
              }
            }

            self.results = cast(filled);
          }

          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') {
            throw error;
          }

          self.errorMessage =
            error instanceof Error ? error.message : 'Delete failed';
          throw error;
        } finally {
          self.isLoadingAfterDelete = false;
        }
      }),
    };
  });

export type CountersStore = Instance<typeof CountersStoreModel>;

export const countersStore = CountersStoreModel.create();
