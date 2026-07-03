import CourseCard from './CourseCard';

export default function CoursesGrid({ currentSemester, courses, selections, onToggle, onGradeChange, onSelectAll, onDeselectAll, onUndoMove }) {
  return (
    <section aria-label="Ders seçimi ve not girişi">
      <div className="panel-header">
        <h2 className="panel-title">{currentSemester}. Yarıyıl Dersleri</h2>
        <div className="panel-actions">
          <button className="chip-btn" onClick={onSelectAll}>Tümünü Seç</button>
          <button className="chip-btn outline" onClick={onDeselectAll}>Temizle</button>
        </div>
      </div>

      <div className="courses-grid">
        {courses.map((course, idx) => (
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
