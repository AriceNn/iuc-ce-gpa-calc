export default function SemesterTabs({ currentSemester, onSemesterChange, curriculum }) {
  const semesters = curriculum ? Object.keys(curriculum).map(Number).sort((a,b) => a - b) : [];

  return (
    <nav className="semester-tabs" aria-label="Yarıyıl seçimi" style={{ flexWrap: semesters.length > 8 ? 'wrap' : 'nowrap' }}>
      {semesters.map((sem) => (
        <button
          key={sem}
          className={`semester-tab ${currentSemester === sem ? 'active' : ''}`}
          onClick={() => onSemesterChange(sem)}
          aria-pressed={currentSemester === sem}
        >
          {sem}. Dönem
        </button>
      ))}
    </nav>
  );
}
