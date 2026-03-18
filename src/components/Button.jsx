import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { media } from '../styles/MediaQuery';
export default function Button({
  fontSize = 'small',
  padding = '1rem 2rem',
  color = 'white',
  backgroundColor = 'main',
  borderRadius = '5rem',
  type = 'button',
  border = 'none',
  fontFamily = 'Gmarket Sans',
  onClick,
  children,
  width,
  height,
}) {
  return (
    <StyledButton
      $fontSize={fontSize}
      $padding={padding}
      $color={color}
      $backgroundColor={backgroundColor}
      $fontColor={color}
      $borderRadius={borderRadius}
      $border={border}
      type={type}
      onClick={onClick}
      $width={width}
      $fontFamily={fontFamily}

      // 반응형 추후 추가
    >
      {children}
    </StyledButton>
  );
}

const StyledButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;

  // 버튼 배경색
  background-color: ${(props) => {
    switch (props.$backgroundColor) {
      case 'main':
        return '#2F3D55'; // 메인 버튼 컬러
      case 'sub':
        return '#C4C4C4'; // 서브 버튼 컬러
      case 'none':
        return 'transparent'; // 기본 투명
      default:
        return props.$backgroundColor;
    }
  }};

  font-size: ${(props) => {
    switch (props.$fontSize) {
      case 'medium':
        return '2.5rem';
      case 'small':
        return '1.5rem';
      default:
        return props.$fontSize;
    }
  }};

  color: ${(props) => {
    switch (props.$color) {
      case 'white':
        return '#ffffff';
      case 'black':
        return '#0F172A';
      default:
        return props.$color;
    }
  }};

  &:hover,
  &:active {
    transition: all 0.2s ease;
    opacity: 0.8;

    ${(props) =>
      props.$backgroundColor === 'none' &&
      `
      background-color: rgba(47, 61, 85, 0.3);  
      opacity: 1;  
    `}
  }

  // 기본 스타일
  width: ${(props) => props.$width};
  height: ${(props) => props.$height};
  padding: ${(props) => props.$padding};
  border: ${(props) => props.$border};
  border-radius: ${(props) => props.$borderRadius};
  font-family: ${(props) => props.$fontFamily};
  cursor: pointer;
`;

Button.propTypes = {
  fontSize: PropTypes.string,
  color: PropTypes.string,
  fontColor: PropTypes.string,
  width: PropTypes.string,
  height: PropTypes.string,
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func,
};
