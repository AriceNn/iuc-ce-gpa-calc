import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className="landing-page">
      <div className="landing-content">
        <div className="landing-logo">
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/7/78/%C4%B0stanbul_%C3%9Cniversitesi-Cerrahpa%C5%9Fa_logo.svg" 
            alt="İÜC Logo" 
            width="100" 
            height="100" 
          />
        </div>
        <h1 className="landing-title">İÜC GPA Hesaplayıcı</h1>
        <p className="landing-subtitle">
          İstanbul Üniversitesi-Cerrahpaşa öğrencileri için tasarlanmış modern, hızlı ve güvenli not ortalaması hesaplama platformu. Tüm bölümler desteklenir.
        </p>
        <button className="landing-btn" onClick={() => navigate('/app')}>
          {user ? 'Hesaplamaya Dön' : 'Hemen Başla'}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '8px' }}>
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </button>
      </div>

      <footer className="landing-footer">
        Coded by AriceN
      </footer>
    </div>
  );
}
