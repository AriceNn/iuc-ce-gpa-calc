import CourseCard from './CourseCard';

export default function CoursesGrid({ currentSemester, selections, onToggle, onGradeChange, onSelectAll, onDeselectAll, curriculum }) {
  const courses = curriculum[currentSemester] || [];

  return (
    <section aria-label="Ders seçimi ve not girişi">
      <div className="panel-header">
        <h2 className="panel-title">{currentSemester}. Dönem Dersleri</h2>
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
            delay={idx * 40}
          />
        ))}
      </div>
    </section>
  );
}
