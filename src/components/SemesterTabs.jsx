export default function SemesterTabs({ semesterNumbers, currentSemester, onSemesterChange }) {
  return (
    <nav className="semester-tabs" aria-label="Yarıyıl seçimi">
      {semesterNumbers.map((sem) => (
        <button
          key={sem}
          className={`semester-tab ${sem === currentSemester ? 'active' : ''}`}
          onClick={() => onSemesterChange(sem)}
          aria-pressed={sem === currentSemester}
        >
          {sem}. Yarıyıl
        </button>
      ))}
    </nav>
  );
}
