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
      <div className="mesh-bg">
        <div className="mesh-gradient mesh-1"></div>
        <div className="mesh-gradient mesh-2"></div>
        <div className="mesh-gradient mesh-3"></div>
      </div>

      <div className="landing-container centered">
        {/* HERO SECTION */}
        <div className="landing-hero">
          <div className="landing-logo-wrapper centered-logo">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/%C4%B0stanbul_%C3%9Cniversitesi-Cerrahpa%C5%9Fa_logo.svg" 
              alt="İÜC Logo" 
              className="landing-logo-large"
            />
            <span className="motto-tag">"To be The best"</span>
          </div>

          <h1 className="landing-title">
            Notlarınızı <br/> <span className="text-gradient">Geleceğe</span> Taşıyın.
          </h1>
          
          <p className="landing-subtitle">
            İstanbul Üniversitesi-Cerrahpaşa öğrencileri için tasarlanmış modern, hızlı ve güvenli not ortalaması hesaplama platformu. 
            Mühendislikten Tıpa tüm müfredat parmaklarınızın ucunda.
          </p>

          <div className="landing-actions centered-actions">
            <button className="btn-hero-primary" onClick={() => navigate('/app')}>
              <span>Hemen Başla</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
            <div className="action-note">✨ Google ile Hızlı Giriş &amp; Bulut Senkronizasyonu</div>
          </div>
          
          <div className="landing-features-mini centered-features">
            <div className="feat-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              Anında Hesaplama
            </div>
            <div className="feat-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--iuc-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Tüm Cihazlarda
            </div>
            <div className="feat-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>
              Güncel Müfredat
            </div>
          </div>
        </div>

        {/* SHOWCASE SECTION */}
        <div className="landing-visual showcase-centered">
          <div className="glass-mockup wide-mockup">
            <div className="mockup-header">
              <div className="mockup-dots"><span></span><span></span><span></span></div>
              <div className="mockup-title">Dönem Ortalaması</div>
            </div>
            <div className="mockup-body wide-body">
              <div className="mockup-score-wrap">
                <div className="mockup-score">3.45</div>
                <div className="mockup-label">Başarılı</div>
              </div>
              
              <div className="mockup-list horizontal-list">
                <div className="mockup-item">
                  <div className="mi-left">
                    <div className="mi-code">BM301</div>
                    <div className="mi-name">Algoritmalar</div>
                  </div>
                  <div className="mi-grade">BA</div>
                </div>
                <div className="mockup-item">
                  <div className="mi-left">
                    <div className="mi-code">BM303</div>
                    <div className="mi-name">Veritabanı Sis.</div>
                  </div>
                  <div className="mi-grade">AA</div>
                </div>
                <div className="mockup-item">
                  <div className="mi-left">
                    <div className="mi-code">BM305</div>
                    <div className="mi-name">Mikroişlemciler</div>
                  </div>
                  <div className="mi-grade">BB</div>
                </div>
              </div>
            </div>
          </div>
          {/* Decorative floating elements */}
          <div className="floating-badge fb-1"><span>4.00</span> Hedefi</div>
          <div className="floating-badge fb-2">Bulut ☁️</div>
        </div>
      </div>

      <footer className="landing-footer-modern">
        <p>Coded by AriceN &copy; {new Date().getFullYear()} — Tüm Hakları Saklıdır.</p>
      </footer>
    </main>
  );
}
