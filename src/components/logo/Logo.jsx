import { useEffect, useState } from 'react';
import EyesOpen from '../../assets/icon_eyes_open_2.svg';
import EyesShut from '../../assets/icon_eyes_shut_2.svg';

export default function Logo({ className = '', size = 34}) {
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const FONT_SIZE = size;

  const containerStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    fontSize: FONT_SIZE,
    fontWeight: 700,
    letterSpacing: '-2px', 
    lineHeight: 1,
    color: '#0F172A',
    userSelect: 'none',
    cursor: 'pointer',
    transition: 'transform .3s cubic-bezier(.22, 1, .36, 1)',
  };

  return (
    <div
      className={`logo-root ${className}`}
      style={containerStyle}
      onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.07)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
    >
      <span
        style={{
          opacity: isAnimated ? 1 : 0,
          transform: isAnimated ? 'translateX(0)' : 'translateX(0.6rem)',
          transition: 'opacity .5s ease 1.2s, transform .6s cubic-bezier(.25, 1, .5, 1) 1.2s',
        }}
      >
        BL
      </span>

      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          padding: '0 0.15rem', 
          height: FONT_SIZE,
        }}
      >
        <span
          style={{
            position: 'absolute',
            zIndex: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: isAnimated ? 0 : 1,
            transform: isAnimated ? 'scale(0.5)' : 'scale(1)',
            transition: 'opacity .3s ease 1.5s, transform .6s cubic-bezier(.25, 1, .5, 1) 1.2s',
            pointerEvents: 'none',
          }}
        >
          {/* 뜬 눈 */}
          <img
            src={EyesOpen}
            alt=""
            style={{
              height: FONT_SIZE,
              width: 'auto',
              display: 'block',
              opacity: isAnimated ? 0.85 : 1,
              transition: 'opacity .9s cubic-bezier(.25, 1, .5, 1) 0.6s',
            }}
          />
          {/* 감은 눈 */}
          <img
            src={EyesShut}
            alt=""
            style={{
              height: FONT_SIZE,
              width: 'auto',
              display: 'block',
              position: 'absolute',
              top: 0,
              left: 0,
              opacity: isAnimated ? 1 : 0,
              transition: 'opacity .9s cubic-bezier(.25, 1, .5, 1) 0.6s',
            }}
          />
        </span>
        
        <span
          style={{
            display: 'inline-block',
            whiteSpace: 'nowrap',
            opacity: isAnimated ? 1 : 0,
            transform: isAnimated ? 'scale(1)' : 'scale(0.8)',
            transformOrigin: 'center',
            transition: 'opacity .3s ease 1.5s, transform .5s cubic-bezier(.25, 1, .5, 1) 1.5s',
          }}
        >
          eye
        </span>
      </span>

      <span
        style={{
          opacity: isAnimated ? 1 : 0,
          transform: isAnimated ? 'translateX(0)' : 'translateX(-0.6rem)',
          transition: 'opacity .5s ease 1.2s, transform .6s cubic-bezier(.25, 1, .5, 1) 1.2s',
        }}
      >
        ND
      </span>
    </div>
  );
}