import React, { createContext, useContext, useState, useCallback } from 'react';
import styled from 'styled-components';

const DialogContext = createContext();

export function DialogProvider({ children }) {
  const [alert, setAlert] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const showAlert = useCallback((message) => {
    return new Promise((resolve) => {
      setAlert({ message, resolve });
    });
  }, []);

  const showConfirm = useCallback((message) => {
    return new Promise((resolve) => {
      setConfirm({ message, resolve });
    });
  }, []);

  const handleAlertClose = () => {
    alert?.resolve();
    setAlert(null);
  };

  const handleConfirmOk = () => {
    confirm?.resolve(true);
    setConfirm(null);
  };

  const handleConfirmCancel = () => {
    confirm?.resolve(false);
    setConfirm(null);
  };

  return (
    <DialogContext.Provider value={{ showAlert, showConfirm }}>
      {children}

      {alert && (
        <Overlay onClick={handleAlertClose}>
          <Modal onClick={(e) => e.stopPropagation()}>
            <Message>{alert.message}</Message>
            <BtnGroup>
              <OkBtn onClick={handleAlertClose}>확인</OkBtn>
            </BtnGroup>
          </Modal>
        </Overlay>
      )}

      {confirm && (
        <Overlay>
          <Modal>
            <Message>{confirm.message}</Message>
            <BtnGroup>
              <CancelBtn onClick={handleConfirmCancel}>취소</CancelBtn>
              <OkBtn onClick={handleConfirmOk}>확인</OkBtn>
            </BtnGroup>
          </Modal>
        </Overlay>
      )}
    </DialogContext.Provider>
  );
}

export const useDialog = () => useContext(DialogContext);

const Overlay = styled.div`
  position: fixed;
  top: 0; left: 0;
  width: 100vw; height: 100vh;
  background: #0f172ab2;
  display: flex;
  align-items: center; justify-content: center;
  z-index: 9999;
`;

const Modal = styled.div`
  background: #fafaf8;
  padding: 4rem;
  /* border-radius: 0.5rem; */
  width: 44rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
`;

const Message = styled.p`
  font-size: 1.5rem;
  font-weight: 300;
  color: #0f172a;
  line-height: 1.6;
  text-align: center;
  margin: 0;
`;

const BtnGroup = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;

const OkBtn = styled.button`
  padding: 1.2rem 2.5rem;
  background: #2f3d55;
  color: #fafaf8;
  border: none;
  border-radius: 0.5rem;
  font-size: 1.4rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  cursor: pointer;
  transition: all 0.2s;
  &:hover { background: #1e2d42; }
`;

const CancelBtn = styled.button`
  padding: 1.2rem 2.5rem;
  background: #c4c4c4;
  color: #0f172a;
  border: none;
  border-radius: 0.5rem;
  font-size: 1.4rem;
  font-family: 'GMarket Sans';
  font-weight: 300;
  cursor: pointer;
  transition: all 0.2s;
  &:hover { background: #b0b0b0; }
`;