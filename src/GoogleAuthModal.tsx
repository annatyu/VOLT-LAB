import { GoogleLogin, GoogleOAuthProvider, type CredentialResponse } from '@react-oauth/google';

export interface UserProfile {
  name: string;
  email: string;
  picture?: string;
}

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
}

// Вставьте сюда свой Client ID из Google Cloud Console
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

function decodeJwtPayload(token: string): Record<string, string> {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join(''),
  );
  return JSON.parse(jsonPayload);
}

export function GoogleAuthModal({ isOpen, onClose, onSuccess }: GoogleAuthModalProps) {
  if (!isOpen) return null;

  function handleGoogleSuccess(response: CredentialResponse) {
    if (!response.credential) return;
    const payload = decodeJwtPayload(response.credential);
    onSuccess({
      name: payload.name || 'Google User',
      email: payload.email || '',
      picture: payload.picture,
    });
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
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#14171a',
          border: '1px solid #2a3036',
          borderRadius: '14px',
          padding: '24px',
          width: 'min(92vw, 380px)',
          display: 'grid',
          gap: '16px',
        }}
      >
        <small style={{ color: '#c8ff2e', letterSpacing: '0.08em' }}>VOLT / LAB · ACCOUNT</small>
        <h3 style={{ margin: 0 }}>Вход через Google</h3>
        <p style={{ margin: 0, fontSize: '14px', opacity: 0.75 }}>
          Войдите через Google-аккаунт, чтобы сохранить коллекцию банок и журнал дегустаций.
        </p>

        {GOOGLE_CLIENT_ID ? (
          <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => alert('Не удалось выполнить вход через Google')}
                theme="filled_black"
                shape="pill"
                text="continue_with"
              />
            </div>
          </GoogleOAuthProvider>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            <small style={{ color: '#ffb84d' }}>
              Добавьте <code>VITE_GOOGLE_CLIENT_ID</code> в файл <code>.env</code> для реального окна Google.
            </small>
            <button
              type="button"
              className="lime"
              onClick={() =>
                onSuccess({
                  name: 'Anna Tyulkina',
                  email: 'demo@gmail.com',
                })
              }
            >
              Продолжить как демо-пользователь Google ↗
            </button>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose}>Закрыть</button>
        </div>
      </div>
    </div>
  );
}
