import { useState, useMemo } from 'react';
import CourseCard from './CourseCard';

export default function CoursesGrid({ currentSemester, courses, selections, onToggle, onGradeChange, onSelectAll, onDeselectAll, onUndoMove }) {
  const [filterType, setFilterType] = useState('all'); // 'all' | 'Zorunlu' | 'Seçmeli'
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'akts-desc' | 'akts-asc'

  const filteredCourses = useMemo(() => {
    let result = courses;
    if (filterType !== 'all') {
      result = courses.filter((c) => c.type === filterType);
    }
    
    // Sadece sıralama istendiğinde orijinal diziyi kopya üzerinden sırala
    if (sortBy !== 'default') {
      result = [...result].sort((a, b) => {
        if (sortBy === 'akts-desc') return b.AKTS - a.AKTS;
        if (sortBy === 'akts-asc') return a.AKTS - b.AKTS;
        return 0;
      });
    }
    return result;
  }, [courses, filterType, sortBy]);

  return (
    <section aria-label="Ders seçimi ve not girişi">
      <div className="panel-header">
        <h2 className="panel-title">{currentSemester}. Yarıyıl Dersleri</h2>
        <div className="panel-actions">
          <div className="filter-group">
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
          
          <div className="sort-group">
            <select 
              className="chip-btn outline sort-select" 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Sıralama: Varsayılan</option>
              <option value="akts-desc">En Yüksek AKTS</option>
              <option value="akts-asc">En Düşük AKTS</option>
            </select>
          </div>
          
          <div className="action-group">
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
