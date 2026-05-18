import { useEffect, useState } from 'react';

let _toasts = [];
let _listeners = [];

function notify() {
  _listeners.forEach(fn => fn([..._toasts]));
}

export function showToast(message, type = 'success') {
  const id = Date.now() + Math.random();
  _toasts = [..._toasts, { id, message, type }];
  notify();
  setTimeout(() => {
    _toasts = _toasts.filter(t => t.id !== id);
    notify();
  }, 5000);
}

const TYPE_STYLES = {
  success: 'bg-green-500/20 border-green-500/40 text-green-300',
  error:   'bg-red-500/20 border-red-500/40 text-red-300',
  info:    'bg-blue-500/20 border-blue-500/40 text-blue-300',
};

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    _listeners.push(setToasts);
    return () => {
      _listeners = _listeners.filter(l => l !== setToasts);
    };
  }, []);

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur ${TYPE_STYLES[toast.type] ?? TYPE_STYLES.info}`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
