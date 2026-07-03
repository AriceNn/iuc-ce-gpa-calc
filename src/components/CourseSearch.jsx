import { useState, useMemo, useRef, useEffect } from 'react';

/**
 * Header'a entegre ders arama bileşeni.
 * Sonuçlar: Sol → Ders Kodu — Ders Adı, Sağ → T/U/L/TK/A
 * Tıklama: Ders orijinal dönemden kalkıp aktif döneme taşınır.
 */
export default function CourseSearch({ curriculum, courseOverrides, currentSemester, onMoveCourse }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  // Tüm dersleri düz liste yap
  const allCourses = useMemo(() => {
    const list = [];
    Object.entries(curriculum).forEach(([semStr, courses]) => {
      const sem = Number(semStr);
      courses.forEach((c) => {
        list.push({ ...c, originalSemester: sem });
      });
    });
    return list;
  }, [curriculum]);

  // Aktif dönemdeki dersler (override ile taşınmış olanlar dahil)
  const activeCodes = useMemo(() => {
    const codes = new Set();
    // Orijinal olarak aktif dönemde olan dersler
    (curriculum[currentSemester] || []).forEach((c) => {
      if (!courseOverrides[c.code]) codes.add(c.code);
    });
    // Aktif döneme taşınmış dersler
    Object.entries(courseOverrides).forEach(([code, ov]) => {
      if (ov.targetSemester === currentSemester) codes.add(code);
    });
    return codes;
  }, [curriculum, currentSemester, courseOverrides]);

  // Arama sonuçları
  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return allCourses
      .filter((c) => {
        // Zaten aktif dönemde olanları gösterme
        if (activeCodes.has(c.code)) return false;
        // Arama eşleştirme
        return (
          c.code.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q)
        );
      })
      .slice(0, 15); // Max 15 sonuç
  }, [query, allCourses, activeCodes]);

  // Dışarı tıklayınca kapat
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (course) => {
    onMoveCourse(course.code, course.originalSemester, currentSemester);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="course-search-wrapper" ref={wrapperRef}>
      <div className="course-search-input-wrap">
        <svg className="course-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          className="course-search-input"
          placeholder="Ders ara (kod veya ad)..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
        />
        {query && (
          <button className="course-search-clear" onClick={() => { setQuery(''); setOpen(false); }} aria-label="Temizle">
            ×
          </button>
        )}
      </div>

      {open && query.trim() && (
        <div className="course-search-dropdown">
          {results.length === 0 ? (
            <div className="course-search-empty">Sonuç bulunamadı</div>
          ) : (
            results.map((course) => (
              <button
                key={course.code}
                className="course-search-result"
                onClick={() => handleSelect(course)}
              >
                <div className="search-result-left">
                  <span className="search-result-code">{course.code}</span>
                  <span className="search-result-name">{course.name}</span>
                </div>
                <div className="search-result-right">
                  <span className="search-result-meta">
                    {course.T}/{course.U}/{course.L}/{course.TK}/{course.AKTS}
                  </span>
                  <span className="search-result-format">T/U/L/TK/A</span>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
