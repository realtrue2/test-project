import styled from 'styled-components';
import Table from './Table';
import Pagination from './Pagination';

export default function Main() {
  return (
    <Root>
      <Table />
      <Pagination />
    </Root>
  );
}

const Root = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 50px;
  width: 100%;
  min-width: 0;
  min-height: 0;
  flex-grow: 1;
  padding: 50px 0;
`;
