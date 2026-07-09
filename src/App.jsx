import { useState, useEffect, useCallback, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Lenis from 'lenis';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { GRADE_MAP } from './data/gradeMap';
import { useProgram } from './hooks/useProgram';
import { useSync, useProgramPreference } from './hooks/useSync';
import LoginPage from './components/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import SemesterTabs from './components/SemesterTabs';
import CoursesGrid from './components/CoursesGrid';
import GPAResultCard from './components/GPAResultCard';
import TranscriptView from './components/TranscriptView';
import ProgramPicker from './components/ProgramPicker';
import LandingPage from './components/LandingPage';
import ResetPasswordPage from './components/ResetPasswordPage';

function Dashboard() {
  const { user } = useAuth();
  const { activeProgramId, setProgram, prefsLoaded } = useProgramPreference(user);
  const { curriculum, semesterNumbers, meta, loading: programLoading } = useProgram(activeProgramId);
  const {
    selections,
    courseOverrides,
    updateSelections,
    updateOverrides,
    resetAll,
    saving,
    syncError,
    loaded: dataLoaded,
  } = useSync(user, activeProgramId);

  const [currentSemester, setCurrentSemester] = useState(null);
  const [activeView, setActiveView] = useState('courses'); // 'courses' | 'transcript'
  const [showProgramPicker, setShowProgramPicker] = useState(false);
  const [calculationSystem, setCalculationSystem] = useState(() => {
    return localStorage.getItem('gpa-calc-system') || 'akts';
  });

  useEffect(() => {
    localStorage.setItem('gpa-calc-system', calculationSystem);
  }, [calculationSystem]);

  // İlk yarıyılı seç
  useEffect(() => {
    if (semesterNumbers.length > 0 && (currentSemester === null || !semesterNumbers.includes(currentSemester))) {
      setCurrentSemester(semesterNumbers[0]);
    }
  }, [semesterNumbers, currentSemester]);

  // İlk giriş — bölüm seçimi
  useEffect(() => {
    if (prefsLoaded && !activeProgramId) {
      setShowProgramPicker(true);
    }
  }, [prefsLoaded, activeProgramId]);

  // Effective courses: override uygulanmış aktif dönem dersleri
  const effectiveCourses = useMemo(() => {
    if (!curriculum || !currentSemester) return [];

    // 1. Bu dönemin orijinal dersleri (taşınmamış olanlar)
    const original = (curriculum[currentSemester] || []).filter(
      (c) => !courseOverrides[c.code]
    );

    // 2. Bu döneme taşınan dersler
    const movedIn = [];
    Object.entries(courseOverrides).forEach(([code, ov]) => {
      if (ov.targetSemester === currentSemester) {
        // Orijinal dönemdeki ders verisini bul
        const sourceCourses = curriculum[ov.originalSemester] || [];
        const course = sourceCourses.find((c) => c.code === code);
        if (course) {
          movedIn.push({ ...course, movedFrom: ov.originalSemester });
        }
      }
    });

    return [...original, ...movedIn];
  }, [curriculum, currentSemester, courseOverrides]);

  const handleToggle = (code) => {
    updateSelections((prev) => {
      const current = prev[code] || { selected: false, grade: '' };
      return { ...prev, [code]: { ...current, selected: !current.selected } };
    });
  };

  const handleGradeChange = (code, grade) => {
    updateSelections((prev) => {
      const current = prev[code] || { selected: false, grade: '' };
      return {
        ...prev,
        [code]: { ...current, grade, selected: grade ? true : current.selected },
      };
    });
  };

  const handleSelectAll = () => {
    updateSelections((prev) => {
      const next = { ...prev };
      effectiveCourses.forEach((c) => {
        next[c.code] = { ...(next[c.code] || { grade: '' }), selected: true };
      });
      return next;
    });
  };

  const handleDeselectAll = () => {
    updateSelections((prev) => {
      const next = { ...prev };
      effectiveCourses.forEach((c) => {
        next[c.code] = { selected: false, grade: '' };
      });
      return next;
    });
  };

  const handleReset = () => {
    if (confirm('Bu bölüme ait tüm seçimleri ve notları sıfırlamak istediğinize emin misiniz?')) {
      resetAll();
    }
  };

  const handleMoveCourse = useCallback(
    (courseCode, originalSemester, targetSemester) => {
      if (originalSemester === targetSemester) return;
      updateOverrides((prev) => ({
        ...prev,
        [courseCode]: { originalSemester, targetSemester },
      }));
    },
    [updateOverrides]
  );

  const handleUndoMove = useCallback(
    (courseCode) => {
      updateOverrides((prev) => {
        const next = { ...prev };
        delete next[courseCode];
        return next;
      });
    },
    [updateOverrides]
  );

  const handleSelectProgram = (programId) => {
    setProgram(programId);
    setShowProgramPicker(false);
    setCurrentSemester(null); // yeni bölümün ilk yarıyılına reset
  };

  // Loading states
  if (!prefsLoaded) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  if (showProgramPicker || !activeProgramId) {
    return (
      <ProgramPicker
        onSelect={handleSelectProgram}
        currentProgramId={activeProgramId}
        onClose={activeProgramId ? () => setShowProgramPicker(false) : undefined}
      />
    );
  }

  if (programLoading || !dataLoaded) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p className="loading-text">Müfredat yükleniyor...</p>
      </div>
    );
  }

  return (
    <>
      <Header
        onReset={handleReset}
        meta={meta}
        activeProgramId={activeProgramId}
        onOpenProgramPicker={() => setShowProgramPicker(true)}
        curriculum={curriculum}
        courseOverrides={courseOverrides}
        currentSemester={currentSemester}
        onMoveCourse={handleMoveCourse}
        calculationSystem={calculationSystem}
        setCalculationSystem={setCalculationSystem}
      />

      {/* Görünüm Sekmeleri */}
      <div className="view-tabs">
        <button
          className={`view-tab ${activeView === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveView('courses')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
          </svg>
          Dersler
        </button>
        <button
          className={`view-tab ${activeView === 'transcript' ? 'active' : ''}`}
          onClick={() => setActiveView('transcript')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          Not Kartı
        </button>
      </div>

      {activeView === 'courses' ? (
        <>
          <SemesterTabs
            semesterNumbers={semesterNumbers}
            currentSemester={currentSemester}
            onSemesterChange={setCurrentSemester}
          />
          <main className="app-main">
            <CoursesGrid
              currentSemester={currentSemester}
              courses={effectiveCourses}
              selections={selections}
              onToggle={handleToggle}
              onGradeChange={handleGradeChange}
              onSelectAll={handleSelectAll}
              onDeselectAll={handleDeselectAll}
              onUndoMove={handleUndoMove}
            />
            <GPAResultCard
              currentSemester={currentSemester}
              selections={selections}
              curriculum={curriculum}
              courseOverrides={courseOverrides}
              effectiveCourses={effectiveCourses}
              calculationSystem={calculationSystem}
            />
          </main>
        </>
      ) : (
        <main className="app-main">
          <TranscriptView
            curriculum={curriculum}
            semesterNumbers={semesterNumbers}
            selections={selections}
            courseOverrides={courseOverrides}
            calculationSystem={calculationSystem}
          />
        </main>
      )}

      <footer className="app-footer">
        <p>
          İstanbul Üniversitesi-Cerrahpaşa · {meta?.diploma_program_adi || 'Müfredat'} · {meta?.akademik_yil || '2025-2026'}
          {saving && <span style={{ marginLeft: '1rem', opacity: 0.6 }}>💾 Kaydediliyor...</span>}
          {syncError && <span style={{ marginLeft: '1rem', color: 'var(--danger)' }}>⚠️ {syncError}</span>}
        </p>
      </footer>
    </>
  );
}

export default function App() {
  // Apply saved theme on mount, default to dark
  useEffect(() => {
    const saved = localStorage.getItem('gpa-calc-theme');
    if (saved) {
      document.documentElement.setAttribute('data-theme', saved);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('gpa-calc-theme', 'dark');
    }
  }, []);

  // Initialize Lenis for smooth momentum scrolling
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
