// =========================================================
// Toast — confirmation de copie
// =========================================================
import { useEffect } from 'react';
import { IconCheck } from './Icons';

export default function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 2200);
    return () => clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div className="toast" role="status">
      <IconCheck />
      {message}
    </div>
  );
}
