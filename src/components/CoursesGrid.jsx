import { useState, useMemo } from 'react';
import CourseCard from './CourseCard';

export default function CoursesGrid({ currentSemester, courses, selections, onToggle, onGradeChange, onSelectAll, onDeselectAll, onUndoMove }) {
  const [filterType, setFilterType] = useState('all'); // 'all' | 'Zorunlu' | 'Seçmeli'

  const filteredCourses = useMemo(() => {
    if (filterType === 'all') return courses;
    return courses.filter((c) => c.type === filterType);
  }, [courses, filterType]);

  return (
    <section aria-label="Ders seçimi ve not girişi">
      <div className="panel-header" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <h2 className="panel-title">{currentSemester}. Yarıyıl Dersleri</h2>
        <div className="panel-actions" style={{ flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '0.25rem', marginRight: '0.5rem' }}>
            <button 
              className={`chip-btn ${filterType === 'all' ? '' : 'outline'}`} 
              onClick={() => setFilterType('all')}
            >
              Tümü
            </button>
            <button 
              className={`chip-btn ${filterType === 'Zorunlu' ? '' : 'outline'}`} 
              onClick={() => setFilterType('Zorunlu')}
            >
              Zorunlu
            </button>
            <button 
              className={`chip-btn ${filterType === 'Seçmeli' ? '' : 'outline'}`} 
              onClick={() => setFilterType('Seçmeli')}
            >
              Seçmeli
            </button>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="chip-btn" onClick={onSelectAll}>Tümünü Seç</button>
            <button className="chip-btn outline" onClick={onDeselectAll}>Temizle</button>
          </div>
        </div>
      </div>

      <div className="courses-grid">
        {filteredCourses.map((course, idx) => (
          <CourseCard
            key={course.code}
            course={course}
            selection={selections[course.code] || { selected: false, grade: '' }}
            onToggle={onToggle}
            onGradeChange={onGradeChange}
            onUndoMove={course.movedFrom ? onUndoMove : undefined}
            delay={idx * 40}
          />
        ))}
        {courses.length === 0 && (
          <div className="courses-empty">
            <p>Bu dönemde ders bulunamadı.</p>
          </div>
        )}
      </div>
    </section>
  );
}
