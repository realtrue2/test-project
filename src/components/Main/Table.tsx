import { countersStore } from '@/stores/countersStore';
import { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import styled, { keyframes } from 'styled-components';
import { Trash2 } from 'lucide-react';
import Loader from '../Loader';
import {
  formatDate,
  formatInitialValue,
  formatIsAutomatic,
  formatType,
} from '@/utils';

const Table = observer(function Table() {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { limit, offset, isLoading, errorMessage, isLoadingAfterDelete } =
    countersStore;

  const counters = countersStore.results;

  const handleDelete = async (meterId: string) => {
    setDeletingId(meterId);

    try {
      await countersStore.deleteCounter(meterId);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    const run = async () => {
      try {
        await countersStore.fetch(limit, offset);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    };

    run();
  }, [limit, offset]);

  return (
    <Root>
      <TableShell>
        <TableContent>
          <HeaderRow>
            <Cell>№</Cell>
            <Cell>Тип</Cell>
            <Cell>Дата установки</Cell>
            <Cell>Автоматический</Cell>
            <Cell>Значение</Cell>
            <Cell>Адрес</Cell>
            <Cell>Примечание</Cell>
            <Cell>Действия</Cell>
          </HeaderRow>
          <Rows>
            {isLoadingAfterDelete && !isLoading && (
              <InlineStatus>
                <InlineSpinner />
                <span>Грузим новый счетчик</span>
              </InlineStatus>
            )}
            {isLoading ? (
              <Wrapper>
                <Loader />
              </Wrapper>
            ) : errorMessage ? (
              <Wrapper>
                <Error>{errorMessage}</Error>
              </Wrapper>
            ) : (
              counters.map((counter, index) => (
                <DataRow key={counter.id}>
                  <Cell>{countersStore.offset + index + 1}</Cell>
                  <Cell>{formatType(counter._type)}</Cell>
                  <Cell>{formatDate(counter.installation_date)}</Cell>
                  <Cell>{formatIsAutomatic(counter.is_automatic)}</Cell>
                  <Cell>{formatInitialValue(counter.initial_values)}</Cell>
                  <Cell>{countersStore.addresses.get(counter.area.id)}</Cell>
                  <Cell>{counter.description}</Cell>
                  <Cell>
                    <RowActionButton
                      className="row-action"
                      type="button"
                      onClick={() => handleDelete(counter.id)}
                      disabled={deletingId === counter.id}
                    >
                      <Trash2 size={16} />
                    </RowActionButton>
                  </Cell>
                </DataRow>
              ))
            )}
          </Rows>
        </TableContent>
      </TableShell>
    </Root>
  );
});

export default Table;

const Root = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  width: 100%;
  max-width: 1240px;
  min-width: 0;
  min-height: 0;
  gap: 12px;
`;

const TableShell = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  width: 100%;
  min-height: 0;
  border: 1px solid #d9d9d9;
  border-radius: 16px;
  overflow: hidden;
  background: #ffffff;
`;

const TableContent = styled.div`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 1132px;
  min-height: 0;
`;

const HeaderRow = styled.div`
  display: grid;
  grid-template-columns:
    72px 140px 160px 140px 140px minmax(220px, 1fr)
    140px 100px;
  flex-shrink: 0;
  gap: 0;
  background: #111111;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
`;

const Rows = styled.div`
  position: relative;
  flex: 1 1 auto;
  min-width: 100%;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const InlineStatus = styled.div`
  position: sticky;
  top: 0;
  left: 0;
  z-index: 2;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid #ececec;
  border-bottom: 1px solid #ececec;
  background: #f7f7f7;
  color: #3a3a3a;
  font-size: 13px;
`;

const Spin = keyframes`
    to {
        transform: rotate(360deg);
    }
`;

const InlineSpinner = styled.span`
  width: 12px;
  height: 12px;
  border: 2px solid #c9c9c9;
  border-top-color: #111111;
  border-radius: 50%;
  animation: ${Spin} 0.8s linear infinite;
`;

const DataRow = styled.div`
  position: relative;
  display: grid;
  grid-template-columns:
    72px 140px 160px 140px 140px minmax(220px, 1fr)
    140px 100px;
  border-top: 1px solid #ececec;
  color: #1b1b1b;
  font-size: 14px;

  &:nth-child(even) {
    background: #fafafa;
  }

  &:hover .row-action {
    opacity: 1;
    pointer-events: auto;
  }
`;

const Cell = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 12px 10px;
  word-break: break-word;
`;

const RowActionButton = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #111111;
  color: #ffffff;
  opacity: 0;
  pointer-events: none;
  transition:
    opacity 0.15s ease,
    background 0.15s ease;

  &:disabled {
    opacity: 0.4;
    pointer-events: none;
    cursor: not-allowed;
  }
  &:hover {
    background: #0139fe;
  }
`;

const Error = styled.div`
  color: #b82a2a;
  font-size: 16px;
  text-align: center;
  width: 100%;
`;

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
`;
