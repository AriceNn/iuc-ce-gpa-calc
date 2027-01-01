import { Link } from 'react-router-dom';
import Mark from './Mark';

export default function AuthLayout({ title, text, children }) {
  return (
    <main className="auth">
      <Link to="/?anasayfa" className="brand"><Mark /><span>İÜC GPA</span></Link>
      <div className="auth-card">
        <h1>{title}</h1>
        {text && <p className="auth-text">{text}</p>}
        {children}
      </div>
      <Link className="link" to="/app">Hesapsız devam et</Link>
    </main>
  );
}

export function Field({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
}
