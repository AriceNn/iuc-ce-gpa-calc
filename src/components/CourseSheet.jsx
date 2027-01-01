import { useMemo, useState } from 'react';
import { EMPTY_SELECTION } from '../lib/gpa';
import GradeBubbles from './GradeBubbles';

const FILTERS = [
  ['all', 'Tümü'],
  ['Zorunlu', 'Zorunlu'],
  ['Seçmeli', 'Seçmeli'],
];

export default function CourseSheet({ semester, courses, selections, onPatch, onUndoMove }) {
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('default');

  const visible = useMemo(() => {
    const list = filter === 'all' ? [...courses] : courses.filter((c) => c.type === filter);
    if (sort === 'akts-desc') list.sort((a, b) => b.AKTS - a.AKTS);
    if (sort === 'akts-asc') list.sort((a, b) => a.AKTS - b.AKTS);
    return list;
  }, [courses, filter, sort]);

  // Tümünü seç / temizle, önceki sürümdeki gibi filtreden bağımsız tüm döneme uygulanır
  const patchAll = (patch) => onPatch(Object.fromEntries(courses.map((c) => [c.id, patch])));

  return (
    <section className="sheet" aria-label={`${semester}. yarıyıl dersleri`}>
      <div className="sheet-head">
        <h2>{semester}. yarıyıl dersleri</h2>
        <div className="sheet-tools">
          <div className="segmented" role="group" aria-label="Ders türü">
            {FILTERS.map(([value, label]) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
                {label}
              </button>
            ))}
          </div>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sıralama">
            <option value="default">Müfredat sırası</option>
            <option value="akts-desc">En yüksek AKTS</option>
            <option value="akts-asc">En düşük AKTS</option>
          </select>
          <button type="button" className="btn btn-small" onClick={() => patchAll({ s: true })}>Tümünü seç</button>
          <button type="button" className="btn btn-small" onClick={() => patchAll({ s: false, g: '' })}>Temizle</button>
        </div>
      </div>

      <div className="rows">
        <div className="row row-head" aria-hidden="true">
          <span className="cell-name">Ders</span>
          <span title="Teorik / Uygulama / Laboratuvar">T / U / L</span>
          <span>Kredi</span>
          <span>AKTS</span>
          <span className="cell-grade">Harf notu</span>
        </div>
        {visible.map((course) => (
          <CourseRow
            key={course.id}
            course={course}
            selection={selections[course.id] ?? EMPTY_SELECTION}
            onPatch={onPatch}
            onUndoMove={onUndoMove}
          />
        ))}
        {visible.length === 0 && (
          <p className="empty">
            {courses.length === 0
              ? 'Bu dönemde ders yok. Yukarıdaki aramadan başka bir dönemin dersini buraya taşıyabilirsin.'
              : `Bu dönemde ${filter.toLocaleLowerCase('tr')} ders yok.`}
          </p>
        )}
      </div>
    </section>
  );
}

function CourseRow({ course, selection, onPatch, onUndoMove }) {
  const { selected, grade } = selection;
  const className = ['row', selected && 'is-selected', selected && grade && 'is-graded'].filter(Boolean).join(' ');

  return (
    <div className={className}>
      <div className="cell-name">
        <label className="course">
          <input type="checkbox" checked={selected} onChange={() => onPatch({ [course.id]: { s: !selected } })} />
          <span>
            <span className="course-name">{course.name}</span>
            <span className="course-info">
              <span>{course.code}</span>
              <span className={course.type === 'Seçmeli' ? 'tag' : undefined}>{course.type}</span>
              {course.category !== 'Ders' && <span>{course.category}</span>}
            </span>
          </span>
        </label>
        {course.movedFrom && (
          <p className="moved">
            {course.movedFrom}. yarıyıldan taşındı
            <button type="button" className="link" onClick={() => onUndoMove(course.id)}>Geri al</button>
          </p>
        )}
      </div>
      <span className="cell-num" data-label="T / U / L">{course.T} / {course.U} / {course.L}</span>
      <span className="cell-num" data-label="Kredi">{course.TK}</span>
      <span className="cell-num" data-label="AKTS">{course.AKTS}</span>
      <div className="cell-grade">
        <GradeBubbles
          course={course}
          grade={grade}
          onChange={(g) => onPatch({ [course.id]: g ? { g, s: true } : { g } })}
        />
      </div>
    </div>
  );
}
