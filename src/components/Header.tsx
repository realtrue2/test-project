import styled from 'styled-components';

export default function Header() {
  return (
    <Root>
      <Logo src="/assets/images/logo.svg" alt="Logo" />
    </Root>
  );
}

const Root = styled.div`
  position: relative;
  display: flex;
  justify-content: flex-end;
  width: 100%;
  padding: 40px 64px;
  border-radius: 0 0 32px 32px;
  background: #000;
`;

const Logo = styled.img`
  display: block;
  width: 120px;
`;
