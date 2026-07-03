import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const userId = searchParams.get('userId');
  const secret = searchParams.get('secret');

  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!userId || !secret) {
      setError('Geçersiz veya eksik sıfırlama bağlantısı.');
    }
    
    document.body.classList.add('is-landing-page');
    return () => {
      document.body.classList.remove('is-landing-page');
    };
  }, [userId, secret]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      return setError('Şifreler eşleşmiyor.');
    }
    setError('');
    setLoading(true);

    try {
      const { error } = await resetPassword(userId, secret, password);
      if (error) throw error;
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.message || 'Şifre sıfırlanamadı.');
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
          <h1 className="login-title">Şifre Sıfırlama</h1>
          <p className="login-subtitle">Yeni şifrenizi belirleyin</p>
        </div>

        {success ? (
          <div className="auth-success" style={{ textAlign: 'center' }}>
            Şifreniz başarıyla güncellendi!<br />
            Giriş sayfasına yönlendiriliyorsunuz...
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="reset-password">Yeni Şifre</label>
              <input
                id="reset-password"
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reset-password-confirm">Yeni Şifre (Tekrar)</label>
              <input
                id="reset-password-confirm"
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <button className="auth-btn" type="submit" disabled={loading || !userId || !secret}>
              {loading ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
            </button>
            {error && <div className="auth-error" style={{ marginTop: '1rem' }}>{error}</div>}
          </form>
        )}
      </div>
    </div>
  );
}
