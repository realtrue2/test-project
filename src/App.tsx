import styled from 'styled-components';
import Header from './components/Header';
import Main from './components/Main';

function App() {
  return (
    <Wrapper>
      <Header />
      <Main />
    </Wrapper>
  );
}

export default App;

const Wrapper = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #fff;
`;
