import { useState } from 'react';

interface DemoLoginModalProps {
  isOpen: boolean;
  initialName?: string;
  onClose: () => void;
  onLogin: (userName: string) => void;
}

export function DemoLoginModal({
  isOpen,
  initialName = 'Alex Volt',
  onClose,
  onLogin,
}: DemoLoginModalProps) {
  const [loginName, setLoginName] = useState(initialName);

  if (!isOpen) return null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = loginName.trim() || 'Alex Volt';
    onLogin(cleanName);
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 12, 14, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 100,
      }}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(event) => event.stopPropagation()}
        style={{
          background: '#14171a',
          border: '1px solid #2a3036',
          borderRadius: '14px',
          padding: '24px',
          width: 'min(92vw, 360px)',
          display: 'grid',
          gap: '14px',
        }}
      >
        <small style={{ color: '#c8ff2e', letterSpacing: '0.08em' }}>
          VOLT / LAB · ACCESS
        </small>
        <h3 style={{ margin: 0 }}>Demo Sign In</h3>
        <p style={{ margin: 0, fontSize: '14px', opacity: 0.75 }}>
          Введите имя для демо-профиля, чтобы вести свой журнал дегустаций.
        </p>
        <input
          type="text"
          value={loginName}
          onChange={(event) => setLoginName(event.target.value)}
          placeholder="Ваше имя…"
          autoFocus
          required
        />
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="lime">
            Enter Lab ↗
          </button>
        </div>
      </form>
    </div>
  );
}
