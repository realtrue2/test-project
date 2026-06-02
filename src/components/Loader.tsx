import styled, { keyframes } from 'styled-components';

export default function Loader() {
  return <Root />;
}

const Rotate = keyframes`
    100%   {transform: rotate(360deg)}
`;

const PrixClipFix = keyframes`
    0%   {clip-path:polygon(50% 50%,0 0,0 0,0 0,0 0,0 0)}
    25%  {clip-path:polygon(50% 50%,0 0,100% 0,100% 0,100% 0,100% 0)}
    50%  {clip-path:polygon(50% 50%,0 0,100% 0,100% 100%,100% 100%,100% 100%)}
    75%  {clip-path:polygon(50% 50%,0 0,100% 0,100% 100%,0 100%,0 100%)}
    100% {clip-path:polygon(50% 50%,0 0,100% 0,100% 100%,0 100%,0 0)}
`;

const Root = styled.div`
  position: relative;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  animation: ${Rotate} 1s linear infinite;
  &:before {
    content: '';
    box-sizing: border-box;
    position: absolute;
    inset: 0px;
    border-radius: 50%;
    border: 5px solid #000;
    animation: ${PrixClipFix} 2s linear infinite;
  }
`;
