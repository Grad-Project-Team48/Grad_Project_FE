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
  $fontWeight = '300',
  fontColor,
  marginTop,
  onClick,
  children,
  width,
  height,
}) {
  return (
    <StyledButton
      $fontSize={fontSize}
      $padding={padding}
      $color={color ?? fontColor}
      $backgroundColor={backgroundColor}
      $fontColor={fontColor}
      $borderRadius={borderRadius}
      $border={border}
      type={type || 'button'}
      onClick={onClick}
      $width={width}
      $fontFamily={fontFamily}
      $fontWeight={$fontWeight}
      $marginTop={marginTop}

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
  box-sizing: border-box;

  font-weight: 300;
  box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.1);
  padding: 0 20px;
  line-height: 1;
  overflow: hidden;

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

  font-weight: ${(props) => {
    switch (props.$fontWeight) {
      case 'light':
        return '300';
      case 'medium':
        return '500';
      case 'bold':
        return '700';
      default:
        return props.$fontWeight;
    }
  }};

  color: ${(props) => {
    const c = props.$fontColor ?? props.$color;
    switch (c) {
      case 'white':
        return '#fafaf8';
      case 'black':
        return '#0F172A';
      default:
        return c;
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
  &:active {
    transform: scale(1.02);
  }

  // 기본 스타일
  width: ${(props) => props.$width};
  height: ${(props) => props.$height};
  padding: ${(props) => props.$padding};
  border: ${(props) => props.$border};
  border-radius: ${(props) => props.$borderRadius};
  font-family: ${(props) => props.$fontFamily};
  font-weight: ${(props) => props.$fontWeight};
  margin-top: ${(props) => props.$marginTop};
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
