import { memo } from 'react';
import { GRADE_MAP } from '../data/gradeMap';

function CourseCard({ course, selection, onToggle, onGradeChange, onUndoMove, delay }) {
  const { selected, grade } = selection;
  const typeBadgeClass = course.type === 'Zorunlu' ? 'badge-zorunlu' : 'badge-secmeli';

  const handleCardClick = (e) => {
    if (e.target.closest('.grade-select') || e.target.closest('.undo-move-btn')) return;
    onToggle(course.code);
  };

  const handleCheckboxClick = (e) => {
    e.stopPropagation();
    onToggle(course.code);
  };

  const handleGradeChange = (e) => {
    onGradeChange(course.code, e.target.value);
  };

  return (
    <div
      className={`course-card ${selected ? 'selected' : ''} ${course.movedFrom ? 'course-moved' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
      id={`course-${course.code}`}
      onClick={handleCardClick}
    >
      <div className="card-top">
        <div className="card-checkbox">
          <input
            type="checkbox"
            checked={selected}
            onChange={handleCheckboxClick}
            aria-label={`${course.name} seç`}
          />
          <span className="checkmark">
            <svg className="checkmark-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </span>
        </div>
        <div className="card-info">
          <div className="course-name">{course.name}</div>
          <div className="course-code">{course.code} · {course.category}</div>
        </div>
        <span className={`course-type-badge ${typeBadgeClass}`}>{course.type}</span>
      </div>

      {course.movedFrom && (
        <div className="moved-badge">
          <span className="moved-badge-text">
            ↗ {course.movedFrom}. dönemden taşındı
          </span>
          {onUndoMove && (
            <button
              className="undo-move-btn"
              onClick={(e) => { e.stopPropagation(); onUndoMove(course.code); }}
              title="Geri al"
            >
              ✕
            </button>
          )}
        </div>
      )}

      <div className="card-meta">
        <span className="meta-chip"><strong>{course.AKTS}</strong>&nbsp;AKTS</span>
        <span className="meta-chip"><strong>{course.TK}</strong>&nbsp;Kredi</span>
        <span className="meta-chip">Teorik:&nbsp;<strong>{course.T}</strong></span>
        <span className="meta-chip">Uygulama:&nbsp;<strong>{course.U}</strong></span>
        <span className="meta-chip">Laboratuvar:&nbsp;<strong>{course.L}</strong></span>
      </div>

      <div className="grade-row">
        <label htmlFor={`grade-${course.code}`}>Not:</label>
        <select
          className="grade-select"
          id={`grade-${course.code}`}
          value={grade}
          onChange={handleGradeChange}
          aria-label={`${course.name} notu`}
        >
          {Object.entries(GRADE_MAP).map(([key, val]) => {
            if (course.TK === 0 && !['', 'G', 'K', 'M'].includes(key)) {
              return null;
            }
            return <option key={key} value={key}>{val.label}</option>;
          })}
        </select>
      </div>
    </div>
  );
}

export default memo(CourseCard);
