import type { AddressResponse, CountersResponse } from '@/types';

export const fetchCounters = async (
  limit: number,
  offset: number,
  signal?: AbortSignal
): Promise<CountersResponse> => {
  const res = await fetch(
    `/c300/api/v4/test/meters/?limit=${limit}&offset=${offset}`,
    { signal }
  );

  if (!res.ok) {
    throw new Error(`Failed to fetch counters: ${res.status}`);
  }

  const json: CountersResponse = await res.json();
  return json;
};

export const fetchAddress = async (
  addressId: string,
  signal?: AbortSignal
): Promise<string> => {
  const res = await fetch(`/c300/api/v4/test/areas/?id__in=${addressId}`, {
    signal,
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch address: ${res.status}`);
  }

  const json: AddressResponse = await res.json();
  const item = json.results[0];

  const houseAddress = item.house?.address?.trim() ?? '';
  const strNumberFull = item.str_number_full?.trim() ?? '';

  return houseAddress + ', ' + strNumberFull;
};

export const fetchDeleteCounter = async (meterId: string) => {
  const res = await fetch(`/c300/api/v4/test/meters/${meterId}/`, {
    method: 'DELETE',
  });

  if (!res.ok) {
    throw new Error(`Failed to delete counter: ${res.status}`);
  }
};
