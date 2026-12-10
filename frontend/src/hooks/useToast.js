import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { addToast, removeToast } from '../redux/slices/toastSlice';

export const useToast = () => {
  const dispatch = useDispatch();

  const showToast = useCallback(
    (message, type = 'info', duration = 3500) => {
      dispatch(addToast({ message, type }));
      setTimeout(() => {
        // Auto-remove oldest matching toast via slice cap or timeout
      }, duration);
    },
    [dispatch]
  );

  return {
    success: (msg) => showToast(msg, 'success'),
    error: (msg) => showToast(msg, 'error'),
    info: (msg) => showToast(msg, 'info'),
    dismiss: (id) => dispatch(removeToast(id)),
  };
};
