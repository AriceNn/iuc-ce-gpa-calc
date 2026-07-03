import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
  const { user, signIn, signUp, signInWithGoogle, sendPasswordReset } = useAuth();
  
  if (user) {
    return <Navigate to="/app" replace />;
  }

  useEffect(() => {
    document.body.classList.add('is-landing-page');
    return () => {
      document.body.classList.remove('is-landing-page');
    };
  }, []);

  const [isLogin, setIsLogin] = useState(true);
  const [isForgot, setIsForgot] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isForgot) {
        const { error } = await sendPasswordReset(email);
        if (error) throw error;
        setSuccess('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
      } else if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) throw error;
      } else {
        const { error } = await signUp(email, password, name);
        if (error) throw error;
        setSuccess('Kayıt başarılı! E-posta adresinizi kontrol edin.');
        setEmail('');
        setPassword('');
        setName('');
      }
    } catch (err) {
      setError(err.message || 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) throw error;
    } catch (err) {
      setError(err.message || 'Google girişi başarısız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="mesh-bg">
        <div className="mesh-gradient mesh-1"></div>
        <div className="mesh-gradient mesh-2"></div>
        <div className="mesh-gradient mesh-3"></div>
      </div>
      
      <div className="login-card glass-mockup">
        <div className="login-header">
          <div className="login-logo">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/%C4%B0stanbul_%C3%9Cniversitesi-Cerrahpa%C5%9Fa_logo.svg" 
              alt="İÜC Logo" 
              width="60" 
              height="60" 
            />
          </div>
          <h1 className="login-title">GPA Hesaplayıcı</h1>
          <p className="login-subtitle">İstanbul Üniversitesi-Cerrahpaşa — 2025-2026</p>
        </div>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${isLogin && !isForgot ? 'active' : ''}`}
            onClick={() => { setIsLogin(true); setIsForgot(false); setError(''); setSuccess(''); }}
          >
            Giriş Yap
          </button>
          <button
            className={`auth-tab ${!isLogin && !isForgot ? 'active' : ''}`}
            onClick={() => { setIsLogin(false); setIsForgot(false); setError(''); setSuccess(''); }}
          >
            Kayıt Ol
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && !isForgot && (
            <div className="form-group">
              <label className="form-label" htmlFor="login-name">Ad Soyad</label>
              <input
                id="login-name"
                className="form-input"
                type="text"
                placeholder="Örn. Ali Yılmaz"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">E-posta</label>
            <input
              id="login-email"
              className="form-input"
              type="email"
              placeholder="ornek@iuc.edu.tr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          {!isForgot && (
            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Şifre</label>
              <input
                id="login-password"
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
            </div>
          )}
          
          {isLogin && !isForgot && (
            <button 
              type="button" 
              className="forgot-password-link" 
              onClick={() => { setIsForgot(true); setError(''); setSuccess(''); }}
              style={{ background: 'none', border: 'none', color: 'var(--iuc-gold)', fontSize: '0.85rem', cursor: 'pointer', marginBottom: '1rem', textAlign: 'right', width: '100%' }}
            >
              Şifremi Unuttum
            </button>
          )}

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? '...' : isForgot ? 'Sıfırlama Linki Gönder' : isLogin ? 'Giriş Yap' : 'Kayıt Ol'}
          </button>
          
          {isForgot && (
            <button 
              type="button" 
              onClick={() => { setIsForgot(false); setIsLogin(true); setError(''); setSuccess(''); }}
              style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', cursor: 'pointer', marginTop: '1rem', width: '100%' }}
            >
              Giriş ekranına dön
            </button>
          )}
        </form>

        <div className="divider">veya</div>

        <button
          className="google-btn"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Google ile Giriş
        </button>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}
      </div>
    </div>
  );
}
