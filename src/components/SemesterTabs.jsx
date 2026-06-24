import { SEMESTER_LABELS } from '../data/curriculum';

export default function SemesterTabs({ currentSemester, onSemesterChange }) {
  return (
    <nav className="semester-tabs" aria-label="Yarıyıl seçimi">
      {Object.entries(SEMESTER_LABELS).map(([sem, label]) => (
        <button
          key={sem}
          className={`semester-tab ${Number(sem) === currentSemester ? 'active' : ''}`}
          onClick={() => onSemesterChange(Number(sem))}
          aria-pressed={Number(sem) === currentSemester}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
