import React from 'react';
import styled from 'styled-components';

function DocumentCard({ doc, onClick, subText }) {
  return (
    <Card onClick={onClick}>
      <Thumbnail />
      <Info>
        <span className="name">{doc.title}</span>
        <span className="date">{subText}</span>
      </Info>
    </Card>
  );
}
export default DocumentCard;

const Card = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  cursor: pointer;
`;

const Thumbnail = styled.div`
  aspect-ratio: 3/4;
  background: rgba(117, 132, 156, 0.1);
  box-shadow: 4px 4px 4px 0 rgba(0, 0, 0, 0.5);
  transition: transform 0.2s;
  &:hover {
    transform: translateY(-4px);
  }
`;

const Info = styled.div`
  display: flex;
  flex-direction: column;
  text-align: right;
  gap: 0.4rem;
  font-weight: 300;
  .name {
    font-size: 1.6rem;
    color: #0f172a;
  }
  .date {
    font-size: 1.2rem;
    color: #94a3b8;
  }
`;
