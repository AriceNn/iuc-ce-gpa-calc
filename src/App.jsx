import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { CURRICULUM } from './data/curriculum';
import LoginPage from './components/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import SemesterTabs from './components/SemesterTabs';
import CoursesGrid from './components/CoursesGrid';
import GPAResultCard from './components/GPAResultCard';
import LandingPage from './components/LandingPage';

function Dashboard() {
  const { user } = useAuth();
  const [currentSemester, setCurrentSemester] = useState(1);
  const [selections, setSelections] = useState({});
  const [saving, setSaving] = useState(false);

  // Load user grades from Supabase or localStorage
  useEffect(() => {
    const storageKey = user ? `gpa-${user.id}` : 'gpa-local';

    if (!isSupabaseConfigured || !user) {
      // Load from localStorage only
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try { setSelections(JSON.parse(saved)); } catch { /* ignore */ }
      }
      return;
    }

    const loadGrades = async () => {
      const { data, error } = await supabase
        .from('user_grades')
        .select('course_code, grade, selected')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error loading grades:', error);
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          try { setSelections(JSON.parse(saved)); } catch { /* ignore */ }
        }
        return;
      }

      if (data && data.length > 0) {
        const sel = {};
        data.forEach((row) => {
          sel[row.course_code] = { selected: row.selected, grade: row.grade || '' };
        });
        setSelections(sel);
      } else {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          try { setSelections(JSON.parse(saved)); } catch { /* ignore */ }
        }
      }
    };

    loadGrades();
  }, [user]);

  // Save to Supabase (debounced) + localStorage fallback
  const saveToSupabase = useCallback(async (newSelections) => {
    const storageKey = user ? `gpa-${user.id}` : 'gpa-local';

    // Always save to localStorage
    localStorage.setItem(storageKey, JSON.stringify(newSelections));

    if (!isSupabaseConfigured || !user) return;

    setSaving(true);
    try {
      const rows = Object.entries(newSelections).map(([code, sel]) => ({
        user_id: user.id,
        course_code: code,
        grade: sel.grade || null,
        selected: sel.selected,
        updated_at: new Date().toISOString(),
      }));

      if (rows.length > 0) {
        await supabase
          .from('user_grades')
          .upsert(rows, { onConflict: 'user_id,course_code' });
      }
    } catch (err) {
      console.error('Error saving grades:', err);
    } finally {
      setSaving(false);
    }
  }, [user]);

  // Debounce save
  useEffect(() => {
    if (!user || Object.keys(selections).length === 0) return;
    const timer = setTimeout(() => saveToSupabase(selections), 800);
    return () => clearTimeout(timer);
  }, [selections, saveToSupabase, user]);

  const handleToggle = (code) => {
    setSelections((prev) => {
      const current = prev[code] || { selected: false, grade: '' };
      return { ...prev, [code]: { ...current, selected: !current.selected } };
    });
  };

  const handleGradeChange = (code, grade) => {
    setSelections((prev) => {
      const current = prev[code] || { selected: false, grade: '' };
      return {
        ...prev,
        [code]: { ...current, grade, selected: grade ? true : current.selected },
      };
    });
  };

  const handleSelectAll = () => {
    const courses = CURRICULUM[currentSemester] || [];
    setSelections((prev) => {
      const next = { ...prev };
      courses.forEach((c) => {
        next[c.code] = { ...(next[c.code] || { grade: '' }), selected: true };
      });
      return next;
    });
  };

  const handleDeselectAll = () => {
    const courses = CURRICULUM[currentSemester] || [];
    setSelections((prev) => {
      const next = { ...prev };
      courses.forEach((c) => {
        next[c.code] = { selected: false, grade: '' };
      });
      return next;
    });
  };

  const handleReset = () => {
    if (confirm('Tüm seçimleri ve notları sıfırlamak istediğinize emin misiniz?')) {
      setSelections({});
      const storageKey = user ? `gpa-${user.id}` : 'gpa-local';
      localStorage.removeItem(storageKey);
      if (isSupabaseConfigured && user) {
        supabase.from('user_grades').delete().eq('user_id', user.id).then();
      }
    }
  };

  return (
    <>
      <Header onReset={handleReset} />
      <SemesterTabs
        currentSemester={currentSemester}
        onSemesterChange={setCurrentSemester}
      />
      <main className="app-main">
        <CoursesGrid
          currentSemester={currentSemester}
          selections={selections}
          onToggle={handleToggle}
          onGradeChange={handleGradeChange}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
        />
        <GPAResultCard
          currentSemester={currentSemester}
          selections={selections}
        />
      </main>
      <footer className="app-footer">
        <p>
          İstanbul Üniversitesi-Cerrahpaşa · Bilgisayar Mühendisliği · Müfredat 2025-2026
          {saving && <span style={{ marginLeft: '1rem', opacity: 0.6 }}>💾 Kaydediliyor...</span>}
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

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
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
