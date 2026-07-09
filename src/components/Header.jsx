import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { PROGRAM_REGISTRY } from '../data/programRegistry';
import CourseSearch from './CourseSearch';
import SettingsModal from './SettingsModal';

export default function Header({ onReset, meta, activeProgramId, onOpenProgramPicker, curriculum, courseOverrides, currentSemester, onMoveCourse, calculationSystem, setCalculationSystem }) {
  const { user, signOut, isConfigured } = useAuth();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const displayName = user?.name || user?.email || '';
  const initials = displayName
    ? displayName.substring(0, 2).toUpperCase()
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

  // Bölüm kısa adı
  const programEntry = PROGRAM_REGISTRY.find((p) => p.id === activeProgramId);
  const programShortName = programEntry?.displayName || meta?.diploma_program_adi || '';

  return (
    <header className="app-header">
      <div className="header-inner">
        <div className="logo-area">
          <div className="logo-icon" style={{ display: 'flex', alignItems: 'center' }}>
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/%C4%B0stanbul_%C3%9Cniversitesi-Cerrahpa%C5%9Fa_logo.svg" 
              alt="İÜC Logo" 
              width="40" 
              height="40" 
            />
          </div>
          <div className="logo-text-container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: 1.1 }}>
            <h1 className="main-title" style={{ margin: 0, lineHeight: 1 }}>İÜC GPA Hesaplayıcı</h1>
            <button className="program-switch-btn" onClick={onOpenProgramPicker} title="Bölüm Değiştir" style={{ marginTop: '2px' }}>
              {programShortName}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '4px' }}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {curriculum && currentSemester && (
          <CourseSearch
            curriculum={curriculum}
            courseOverrides={courseOverrides}
            currentSemester={currentSemester}
            onMoveCourse={onMoveCourse}
          />
        )}

        <div className="header-right">
          {user ? (
            <div className="user-info">
              <div className="user-avatar">{initials}</div>
              <span className="user-email">{displayName}</span>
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
          {user && (
            <button className="icon-btn" onClick={() => setIsSettingsOpen(true)} title="Ayarlar" aria-label="Ayarlar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            </button>
          )}
        </div>
      </div>
      
      {isSettingsOpen && <SettingsModal onClose={() => setIsSettingsOpen(false)} calculationSystem={calculationSystem} setCalculationSystem={setCalculationSystem} />}
    </header>
  );
}
