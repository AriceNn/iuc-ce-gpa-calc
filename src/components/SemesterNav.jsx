import { useEffect, useRef } from 'react';

export default function SemesterNav({ semesters, current, stats, onChange }) {
  const activeRef = useRef(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [current]);

  return (
    <nav className="semesters" aria-label="Yarıyıl seçimi">
      {semesters.map((sem) => {
        const s = stats[sem];
        return (
          <button
            key={sem}
            ref={sem === current ? activeRef : null}
            type="button"
            className="semester"
            aria-pressed={sem === current}
            onClick={() => onChange(sem)}
          >
            <span>{sem}. yarıyıl</span>
            <strong>{s.graded > 0 ? s.gpa.toFixed(2) : '–'}</strong>
          </button>
        );
      })}
    </nav>
  );
}
