import React from 'react';
import styled from 'styled-components';

function DocumentGrid({ children }) {
  return <Grid>{children}</Grid>;
}

export default DocumentGrid;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13.5rem, 1fr));
  gap: 3.5rem;
  overflow-y: auto;
  padding: 3rem;
  width: 100%;
  max-width: 100.2rem;
  height: 100%;
  background: rgba(117, 132, 156, 0.1);
  box-shadow: 2px 2px 4px 0 rgba(0, 0, 0, 0.5);
  border-radius: 0.5rem;
  align-content: start;
  align-items: end;

  &::-webkit-scrollbar { width: 0.6rem; background: rgba(117, 132, 156, 0.2); }
  &::-webkit-scrollbar-thumb { border-radius: 100rem; background: rgba(117, 132, 156, 0.5); }
`;