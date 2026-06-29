import React, { createContext, useEffect, useState } from 'react';
import Modal from 'react-modal';

export const modalOverlayClassName =
  'fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm';

export const modalContentClassName =
  'relative mx-auto flex max-h-[90vh] w-full max-w-lg flex-col items-center justify-center gap-5 overflow-y-auto rounded-2xl border border-slate-700 bg-modal-bg p-8 text-sm text-slate-100 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.7)] outline-none';

/** Spread onto <Modal {...modalClassNames}> to apply the Tailwind dark theme. */
export const modalClassNames = {
  className: modalContentClassName,
  overlayClassName: modalOverlayClassName,
};

export const ModalContext = createContext({
  handleClose: () => {},
  handleOpen: () => {},
  setContent: () => {},
  isOpen: false,
});

const ModalProvider = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');

  const handleClose = () => {
    setContent('');
    setOpen((prev) => !prev);
  };

  const handleOpen = () => {
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    Modal.setAppElement('#root');
  }, []);

  return (
    <ModalContext.Provider value={{ setContent, handleClose, handleOpen, isOpen: open }}>
      <Modal isOpen={open} onRequestClose={handleClose} {...modalClassNames}>
        {content}
      </Modal>
      {children}
    </ModalContext.Provider>
  );
};

export default ModalProvider;
