import { useAuth } from '../contexts/AuthContext';

export default function Header({ onReset }) {
  const { user, signOut, isConfigured } = useAuth();

  const initials = user?.email
    ? user.email.substring(0, 2).toUpperCase()
    : '👤';

  const handleThemeToggle = () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    document.documentElement.setAttribute('data-theme', isLight ? 'dark' : 'light');
    localStorage.setItem('gpa-calc-theme', isLight ? 'dark' : 'light');
  };

  const handleSignOut = async () => {
    if (!isConfigured) return;
    await signOut();
  };

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="logo-area">
          <div className="logo-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="url(#hdr-grad)" />
              <path d="M10 22V12l6-4 6 4v10" stroke="#d5a940" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M10 16h12" stroke="#d5a940" strokeWidth="1.5" strokeLinecap="round" opacity=".5"/>
              <defs><linearGradient id="hdr-grad" x1="0" y1="0" x2="32" y2="32"><stop stopColor="#13263d"/><stop offset="1" stopColor="#0c1a2c"/></linearGradient></defs>
            </svg>
          </div>
          <div>
            <h1 className="main-title">GPA Hesaplayıcı</h1>
            <p className="subtitle">İÜC Bilgisayar Mühendisliği — 2025-2026</p>
          </div>
        </div>
        <div className="header-right">
          {user ? (
            <div className="user-info">
              <div className="user-avatar">{initials}</div>
              <span className="user-email">{user.email}</span>
            </div>
          ) : !isConfigured ? (
            <div className="user-info">
              <div className="user-avatar">👤</div>
              <span className="user-email" style={{ opacity: 0.5 }}>Yerel Mod</span>
            </div>
          ) : null}
          <button className="icon-btn" onClick={handleThemeToggle} title="Tema Değiştir" aria-label="Tema Değiştir">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          </button>
          <button className="icon-btn danger" onClick={onReset} title="Sıfırla" aria-label="Tümünü Sıfırla">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
          </button>
          {isConfigured && (
            <button className="icon-btn" onClick={handleSignOut} title="Çıkış Yap" aria-label="Çıkış Yap">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
