import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthLayout, { Field } from './AuthLayout';

export default function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const [params] = useSearchParams();
  const token = params.get('token');

  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <AuthLayout title="Bağlantı geçersiz" text="Sıfırlama bağlantısı eksik veya süresi dolmuş. Giriş ekranından yeni bir bağlantı iste.">
        <Link className="btn btn-primary" to="/login">Giriş ekranına git</Link>
      </AuthLayout>
    );
  }
  if (done) {
    return (
      <AuthLayout title="Şifren değişti" text="Yeni şifrenle giriş yapabilirsin.">
        <Link className="btn btn-primary" to="/login">Giriş yap</Link>
      </AuthLayout>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== again) {
      setError('Şifreler aynı değil.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Yeni şifre belirle">
      <form onSubmit={handleSubmit}>
        <Field label="Yeni şifre (en az 8 karakter)" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
        <Field label="Yeni şifre, tekrar" type="password" value={again} onChange={(e) => setAgain(e.target.value)} required minLength={8} autoComplete="new-password" />
        {error && <p className="notice notice-error" role="alert">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Bekle' : 'Şifreyi değiştir'}</button>
      </form>
    </AuthLayout>
  );
}
