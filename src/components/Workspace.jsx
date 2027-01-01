import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { PROGRAM_IDS, PROGRAM_REGISTRY } from '../data/programRegistry';
import { useGrades } from '../hooks/useGrades';
import { useProgram } from '../hooks/useProgram';
import { applyOverrides } from '../lib/curriculum';
import { computeStats } from '../lib/gpa';
import CourseSearch from './CourseSearch';
import CourseSheet from './CourseSheet';
import Dialog from './Dialog';
import Header from './Header';
import Mark from './Mark';
import ProgramPicker from './ProgramPicker';
import ScorePanel, { ScoreBar } from './ScorePanel';
import SemesterNav from './SemesterNav';
import SettingsDialog from './SettingsDialog';
import TranscriptView from './TranscriptView';

const SYSTEM_KEY = 'gpa-calc-system';

export default function Workspace() {
  const auth = useAuth();
  const navigate = useNavigate();
  const grades = useGrades(auth);
  const { programId, setProgram, selections, overrides, status } = grades;
  const { program, failed } = useProgram(programId);

  const [semester, setSemester] = useState(1);
  const [view, setView] = useState('courses'); // 'courses' | 'transcript'
  const [dialog, setDialog] = useState(null); // 'picker' | 'settings'
  const [system, setSystem] = useState(() => (localStorage.getItem(SYSTEM_KEY) === 'kredi' ? 'kredi' : 'akts'));

  // Ana sayfadaki bölüm listesinden gelindiyse: /app?bolum=...
  const [params] = useSearchParams();
  const requested = params.get('bolum');
  useEffect(() => {
    if (!requested) return;
    if (PROGRAM_IDS.includes(requested) && requested !== programId) setProgram(requested);
    navigate('/app', { replace: true });
  }, [requested, programId, setProgram, navigate]);

  const effective = useMemo(
    () => (program ? applyOverrides(program.curriculum, overrides) : null),
    [program, overrides],
  );
  const stats = useMemo(() => {
    if (!effective) return null;
    return {
      total: computeStats(Object.values(effective).flat(), selections, system),
      bySemester: Object.fromEntries(
        Object.entries(effective).map(([sem, courses]) => [sem, computeStats(courses, selections, system)]),
      ),
    };
  }, [effective, selections, system]);

  const handleSystemChange = (value) => {
    setSystem(value);
    localStorage.setItem(SYSTEM_KEY, value);
  };

  const handleSelectProgram = (id) => {
    if (id !== programId) {
      setProgram(id);
      setSemester(1);
    }
    setDialog(null);
  };

  if (!programId) {
    // Yeni cihazda giriş yapıldıysa bölüm tercihi sunucudan gelene kadar bekle
    if (status === 'syncing') return <Loading text="Notların getiriliyor" />;
    return (
      <main className="first-run">
        <Mark size={44} />
        <h1>Bölümünü seç</h1>
        <p>2025-2026 müfredatındaki dersler hazır gelecek. Bölümünü sonra değiştirebilirsin.</p>
        <ProgramPicker onSelect={handleSelectProgram} />
      </main>
    );
  }

  const programName = PROGRAM_REGISTRY.find((p) => p.id === programId).displayName;

  if (failed) {
    return (
      <main className="first-run">
        <Mark size={44} />
        <h1>Müfredat yüklenemedi</h1>
        <p>{programName} dersleri indirilemedi. İnternet bağlantını kontrol edip sayfayı yenile. Notların silinmedi.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Sayfayı yenile</button>
      </main>
    );
  }
  if (!program) return <Loading text="Müfredat yükleniyor" />;

  const current = program.semesters.includes(semester) ? semester : program.semesters[0];
  const semesterStats = stats.bySemester[current];

  return (
    <div className="workspace">
      <Header
        auth={auth}
        status={status}
        programName={programName}
        onOpenPicker={() => setDialog('picker')}
        onOpenSettings={() => setDialog('settings')}
      >
        <CourseSearch
          curriculum={program.curriculum}
          effective={effective}
          semester={current}
          onMove={(...args) => {
            grades.move(...args);
            setView('courses');
          }}
        />
      </Header>

      {grades.storageFull && (
        <p className="notice notice-error banner" role="alert">
          Tarayıcı bu cihaza kayıt yapmaya izin vermiyor. Sayfayı kapatırsan notların kaybolabilir; Ayarlar'dan yedek indir.
        </p>
      )}

      <div className="view-tabs segmented" role="group" aria-label="Görünüm">
        <button type="button" aria-pressed={view === 'courses'} onClick={() => setView('courses')}>Dersler</button>
        <button type="button" aria-pressed={view === 'transcript'} onClick={() => setView('transcript')}>Not kartı</button>
      </div>

      {view === 'courses' ? (
        <main className="desk">
          <SemesterNav
            semesters={program.semesters}
            current={current}
            stats={stats.bySemester}
            onChange={setSemester}
          />
          <CourseSheet
            semester={current}
            courses={effective[current]}
            selections={selections}
            onPatch={grades.patch}
            onUndoMove={grades.undoMove}
          />
          <ScorePanel
            semester={current}
            semesterStats={semesterStats}
            totalStats={stats.total}
            system={system}
            onSystemChange={handleSystemChange}
          />
          <ScoreBar semester={current} semesterStats={semesterStats} totalStats={stats.total} />
        </main>
      ) : (
        <main className="desk desk-single">
          <TranscriptView
            programName={programName}
            semesters={program.semesters}
            effective={effective}
            selections={selections}
            stats={stats.bySemester}
            totalStats={stats.total}
            system={system}
          />
        </main>
      )}

      <footer className="footer no-print">
        İstanbul Üniversitesi-Cerrahpaşa, {program.meta?.diploma_program_adi || programName},{' '}
        {program.meta?.akademik_yil || '2025 - 2026'}
      </footer>

      {dialog === 'picker' && (
        <Dialog title="Bölüm değiştir" onClose={() => setDialog(null)}>
          <ProgramPicker currentId={programId} onSelect={handleSelectProgram} />
        </Dialog>
      )}
      {dialog === 'settings' && (
        <SettingsDialog auth={auth} grades={grades} programName={programName} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}

function Loading({ text }) {
  return (
    <div className="loading" role="status">
      <span className="loading-dots" aria-hidden="true"><i /><i /><i /></span>
      {text}
    </div>
  );
}
