import { countersStore } from '@/stores/countersStore';
import { observer } from 'mobx-react-lite';
import styled from 'styled-components';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { getVisiblePages } from '@/utils';

const Pagination = observer(function Pagination() {
  const { currentPage, totalPages, hasPreviousPage, hasNextPage } =
    countersStore;

  const pages = getVisiblePages(currentPage, totalPages);

  return (
    <Root>
      <Button
        type="button"
        onClick={() => countersStore.setPage(1)}
        disabled={!hasPreviousPage}
      >
        <ChevronsLeft size={18} />
      </Button>
      <Button
        type="button"
        onClick={() => countersStore.prevPage()}
        disabled={!hasPreviousPage}
      >
        <ChevronLeft size={18} />
      </Button>

      {pages.map((page) => (
        <PageButton
          key={page}
          type="button"
          onClick={() => countersStore.setPage(page)}
          $active={page === currentPage}
        >
          {page}
        </PageButton>
      ))}

      <Button
        type="button"
        onClick={() => countersStore.nextPage()}
        disabled={!hasNextPage}
      >
        <ChevronRight size={18} />
      </Button>
      <Button
        type="button"
        onClick={() => countersStore.setPage(totalPages)}
        disabled={!hasNextPage}
      >
        <ChevronsRight size={18} />
      </Button>
    </Root>
  );
});

export default Pagination;

const Root = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  gap: 10px;
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #000;
  color: #fff;
  font-size: 14px;
  transition: background 0.15s ease;
  &:disabled {
    background: #00000050;
    cursor: not-allowed;
  }
  &:hover {
    background: #0139fe;
  }
`;

const PageButton = styled(Button)<{ $active: boolean }>`
  width: 36px;
  border-radius: 10px;
  background: ${({ $active }) => ($active ? '#0139FE' : '#000')};
`;
