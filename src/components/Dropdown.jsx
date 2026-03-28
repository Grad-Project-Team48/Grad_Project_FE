import React, { Children } from 'react';
import styled from 'styled-components';

export default function Dropdown({ children, width, top, left, right }) {
  return (
    <DropdownWrapper $width={width} $top={top} $left={left} $right={right}>
      {children}
    </DropdownWrapper>
  );
}

const DropdownWrapper = styled.div`
  position: absolute;
  top: ${(props) => props.$top || '110%'};
  left: ${(props) => props.$left || 'auto'};
  right: ${(props) => props.$right || 'auto'};
  width: ${(props) => props.$width || '20rem'};

  background-color: #ffffff;
  border-radius: 0.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  border: 1px solid #f1f5f9;
  z-index: 1001;
  overflow: hidden;
`;
