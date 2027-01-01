import { useRef } from 'react';
import { GRADE_MAP } from '../data/gradeMap';
import { allowedGrades } from '../lib/gpa';

/**
 * Optik form kutucukları. Dolu kutucuğa tekrar basmak notu siler.
 * Klavye: ok tuşlarıyla gezilir, boşluk / enter ile işaretlenir.
 */
export default function GradeBubbles({ course, grade, onChange }) {
  const ref = useRef(null);
  const grades = allowedGrades(course);
  const tabStop = Math.max(0, grades.indexOf(grade));

  const handleKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const buttons = [...ref.current.querySelectorAll('button')];
    const next = (buttons.indexOf(document.activeElement) + step + buttons.length) % buttons.length;
    buttons[next].focus();
  };

  return (
    <div className="bubbles" role="group" aria-label={`${course.name} notu`} ref={ref} onKeyDown={handleKeyDown}>
      {grades.map((g, i) => (
        <button
          key={g}
          type="button"
          className={g === 'G' ? 'bubble bubble-gap' : 'bubble'}
          aria-pressed={g === grade}
          aria-label={GRADE_MAP[g].label}
          title={GRADE_MAP[g].label}
          tabIndex={i === tabStop ? 0 : -1}
          onClick={() => onChange(g === grade ? '' : g)}
        >
          {g}
        </button>
      ))}
    </div>
  );
}
