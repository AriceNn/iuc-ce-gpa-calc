import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    // Add specific class to body for landing page background effects
    document.body.classList.add('is-landing-page');
    return () => {
      document.body.classList.remove('is-landing-page');
    };
  }, []);

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return (
    <main className="landing-main">
      <div className="landing-bg-elements">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
      </div>

      <header className="landing-hero">
        <div className="landing-logo-container">
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/7/78/%C4%B0stanbul_%C3%9Cniversitesi-Cerrahpa%C5%9Fa_logo.svg" 
            alt="İstanbul Üniversitesi-Cerrahpaşa Logosu" 
            className="landing-logo-img"
          />
        </div>
        
        <div className="motto-container">
          <span className="motto-text">"To be The best"</span>
        </div>

        <h1 className="landing-title">İÜC GPA Hesaplayıcı</h1>
        
        <h2 className="landing-subtitle">
          İstanbul Üniversitesi-Cerrahpaşa öğrencileri için tasarlanmış modern, hızlı ve güvenli not ortalaması hesaplama platformu.
        </h2>

        <button className="landing-btn-primary" onClick={() => navigate('/app')}>
          <span className="btn-text">Hemen Başla</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="btn-icon">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </button>
      </header>

      <section className="landing-features" aria-label="Özellikler">
        <div className="feature-card">
          <div className="feature-icon gold">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>
            </svg>
          </div>
          <h3 className="feature-title">Tüm Bölümler</h3>
          <p className="feature-desc">Mühendislikten Tıpa, tüm güncel İÜC müfredatları ve seçmeli dersleri sisteme entegredir.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </div>
          <h3 className="feature-title">Anında Hesaplama</h3>
          <p className="feature-desc">Derslerinizi seçin, harf notlarınızı girin ve dönem/genel ortalamanızı saniyeler içinde görün.</p>
        </div>

        <div className="feature-card">
          <div className="feature-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
          </div>
          <h3 className="feature-title">Bulut Senkronizasyonu</h3>
          <p className="feature-desc">İlerleyişiniz Google hesabınızla senkronize edilir. Tüm cihazlarınızdan notlarınıza erişin.</p>
        </div>
      </section>

      <footer className="landing-footer">
        <p>Coded by AriceN &copy; {new Date().getFullYear()}</p>
      </footer>
    </main>
  );
}
