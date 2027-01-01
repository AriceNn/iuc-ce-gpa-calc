import { useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthLayout, { Field } from './AuthLayout';

const TITLES = { login: 'Giriş yap', register: 'Kayıt ol', forgot: 'Şifreni sıfırla' };
const SUBMIT = { login: 'Giriş yap', register: 'Kayıt ol', forgot: 'Sıfırlama bağlantısı gönder' };

const OAUTH_ERRORS = {
  account_not_linked: 'Bu e-posta ile şifreli bir hesabın var. E-posta ve şifrenle giriş yap.',
  access_denied: 'Google girişi iptal edildi.',
};

export default function LoginPage() {
  const { user, expired, config, signIn, signUp, signInWithGoogle, sendPasswordReset } = useAuth();
  const [params] = useSearchParams();
  const oauthError = params.get('error');

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    oauthError ? (OAUTH_ERRORS[oauthError] ?? 'Google ile giriş tamamlanamadı. Tekrar dene.') : '',
  );
  const [success, setSuccess] = useState('');

  if (user && !expired) return <Navigate to="/app" replace />;

  if (!config.accounts) {
    return (
      <AuthLayout
        title="Giriş şu an kullanılamıyor"
        text="Hesap sunucusuna ulaşılamıyor. Notlarını hesapsız girebilirsin; bu cihazda saklanır ve giriş yaptığında hesabına eklenir."
      />
    );
  }

  const switchTo = (next) => {
    setMode(next);
    setError('');
    setSuccess('');
  };

  const run = async (action) => {
    setError('');
    setSuccess('');
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    run(async () => {
      if (mode === 'login') await signIn(email, password);
      if (mode === 'register') await signUp(email, password, name);
      if (mode === 'forgot') {
        await sendPasswordReset(email);
        setSuccess('Bu e-posta ile bir hesap varsa sıfırlama bağlantısı gönderildi. Gelen kutunu kontrol et.');
      }
    });
  };

  return (
    <AuthLayout
      title={TITLES[mode]}
      text={expired ? 'Oturumunun süresi doldu. Notların bu cihazda duruyor, eşitlemek için tekrar giriş yap.' : undefined}
    >
      {mode !== 'forgot' && (
        <div className="segmented segmented-wide" role="group" aria-label="Giriş veya kayıt">
          <button type="button" aria-pressed={mode === 'login'} onClick={() => switchTo('login')}>Giriş yap</button>
          <button type="button" aria-pressed={mode === 'register'} onClick={() => switchTo('register')}>Kayıt ol</button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {mode === 'register' && (
          <Field label="Ad soyad" type="text" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
        )}
        <Field label="E-posta" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        {mode !== 'forgot' && (
          <Field
            label={mode === 'register' ? 'Şifre (en az 8 karakter)' : 'Şifre'}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={mode === 'register' ? 8 : undefined}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          />
        )}
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        {success && <p className="notice notice-ok" role="status">{success}</p>}
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Bekle' : SUBMIT[mode]}</button>
      </form>

      {mode === 'login' && config.passwordReset && (
        <button type="button" className="link" onClick={() => switchTo('forgot')}>Şifremi unuttum</button>
      )}
      {mode === 'forgot' && (
        <button type="button" className="link" onClick={() => switchTo('login')}>Giriş ekranına dön</button>
      )}

      {config.google && mode !== 'forgot' && (
        <button type="button" className="btn btn-google" onClick={() => run(signInWithGoogle)} disabled={busy}>
          <GoogleLogo />
          Google ile devam et
        </button>
      )}
    </AuthLayout>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}
