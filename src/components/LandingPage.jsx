import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="landing-page">
      <div className="landing-content">
        <div className="landing-logo">
          <svg width="64" height="64" viewBox="0 0 32 32" fill="none">
            <path d="M10 22V12l6-4 6 4v10" stroke="#d5a940" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M10 16h12" stroke="#d5a940" strokeWidth="1.5" strokeLinecap="round" opacity=".5"/>
          </svg>
        </div>
        <h1 className="landing-title">İÜC GPA Hesaplayıcı</h1>
        <p className="landing-subtitle">
          İstanbul Üniversitesi-Cerrahpaşa Bilgisayar Mühendisliği öğrencileri için tasarlanmış modern, hızlı ve güvenli not ortalaması hesaplama platformu.
        </p>
        <button className="landing-btn" onClick={() => navigate('/app')}>
          {user ? 'Hesaplamaya Dön' : 'Hemen Başla'}
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '8px' }}>
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </button>
      </div>

      <div className="landing-features">
        <div className="feature-card">
          <div className="feature-icon">⚡</div>
          <h3>Anında Sonuç</h3>
          <p>Seçimlerinize göre dönem ve genel ortalamanız anlık olarak hesaplanır.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🔒</div>
          <h3>Güvenli Kayıt</h3>
          <p>Verileriniz size özeldir. Supabase altyapısıyla bulutta güvende tutulur.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">📱</div>
          <h3>Tam Uyumlu</h3>
          <p>Telefon, tablet veya bilgisayar fark etmeksizin tüm cihazlarda kusursuz çalışır.</p>
        </div>
      </div>
    </div>
  );
}
