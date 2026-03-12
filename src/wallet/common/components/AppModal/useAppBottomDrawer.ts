import { useCallback } from 'react';
import { useAppModal } from './useAppModal';

export const useAppBottomDrawer = () => {
  const {
    openBottomDrawer,
    closeModal: closeBottomDrawer,
    closeAllModals,
  } = useAppModal();

  // Ensure closeBottomDrawer is properly defined
  const handleCloseBottomDrawer = useCallback(() => {
    if (closeBottomDrawer) {
      closeBottomDrawer();
    }
  }, [closeBottomDrawer]);

  return { 
    openBottomDrawer, 
    closeBottomDrawer: handleCloseBottomDrawer, 
    closeAllModals 
  };
};