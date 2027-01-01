import { useMemo, useState } from 'react';
import { fold } from '../lib/text';
import Icon from './Icon';

/** Başka dönemin dersini bulup açık olan döneme taşır. */
export default function CourseSearch({ curriculum, effective, semester, onMove }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const index = useMemo(() => {
    const seen = new Set();
    return Object.entries(curriculum).flatMap(([sem, courses]) =>
      courses
        .filter((c) => !seen.has(c.id) && seen.add(c.id))
        .map((c) => ({ ...c, from: Number(sem), text: fold(`${c.code} ${c.name}`) })),
    );
  }, [curriculum]);

  const q = fold(query);
  const results = useMemo(() => {
    if (!q) return [];
    const here = new Set((effective[semester] ?? []).map((c) => c.id));
    return index.filter((c) => !here.has(c.id) && c.text.includes(q)).slice(0, 15);
  }, [q, index, effective, semester]);

  const close = () => {
    setQuery('');
    setOpen(false);
  };

  return (
    <div
      className="search"
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && close()}
    >
      <Icon name="search" size={16} />
      <input
        type="search"
        value={query}
        placeholder="Başka dönemden ders ekle"
        aria-label="Ders kodu veya adıyla ara"
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
      />
      {open && q && (
        <div className="search-results">
          {results.length === 0 ? (
            <p className="empty">Bu dönemde olmayan eşleşen ders bulunamadı.</p>
          ) : (
            <>
              <p className="search-hint">Seçtiğin ders {semester}. yarıyıla taşınır.</p>
              {results.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onMove(c.id, c.from, semester);
                    close();
                  }}
                >
                  <span className="search-name">{c.name}</span>
                  <span className="search-info">
                    <span>{c.code}</span>
                    <span>{c.from}. yarıyıl</span>
                    <span>T/U/L {c.T}/{c.U}/{c.L}</span>
                    <span>{c.TK} kredi</span>
                    <span>{c.AKTS} AKTS</span>
                  </span>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
