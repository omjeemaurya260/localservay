import toast from 'react-hot-toast';

export const showToast = {
  success: (message: string) =>
    toast.success(message, {
      duration: 3500,
      style: {
        borderRadius: '10px',
        background: '#f0fdf4',
        color: '#15803d',
        border: '1px solid #bbf7d0',
        fontSize: '14px',
      },
      iconTheme: {
        primary: '#16a34a',
        secondary: '#f0fdf4',
      },
    }),

  error: (message: string) =>
    toast.error(message, {
      duration: 4500,
      style: {
        borderRadius: '10px',
        background: '#fef2f2',
        color: '#b91c1c',
        border: '1px solid #fecaca',
        fontSize: '14px',
      },
      iconTheme: {
        primary: '#dc2626',
        secondary: '#fef2f2',
      },
    }),

  info: (message: string) =>
    toast(message, {
      duration: 3500,
      icon: 'ℹ️',
      style: {
        borderRadius: '10px',
        background: '#eff6ff',
        color: '#1d4ed8',
        border: '1px solid #bfdbfe',
        fontSize: '14px',
      },
    }),

  warning: (message: string) =>
    toast(message, {
      duration: 4000,
      icon: '⚠️',
      style: {
        borderRadius: '10px',
        background: '#fffbeb',
        color: '#92400e',
        border: '1px solid #fde68a',
        fontSize: '14px',
      },
    }),
};
