import { useState } from 'react';
import { FACULTIES } from '../data/programRegistry';
import { fold } from '../lib/text';
import Icon from './Icon';

export default function ProgramPicker({ currentId, onSelect }) {
  const [query, setQuery] = useState('');
  const q = fold(query);

  const groups = FACULTIES.map(({ faculty, programs }) => ({
    faculty,
    programs: programs.filter((p) => fold(`${p.displayName} ${faculty} ${p.id.replaceAll('_', ' ')}`).includes(q)),
  })).filter((g) => g.programs.length > 0);

  return (
    <div className="picker">
      <div className="search">
        <Icon name="search" size={16} />
        <input
          type="search"
          value={query}
          placeholder="Bölüm veya fakülte ara"
          aria-label="Bölüm veya fakülte ara"
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="picker-groups">
        {groups.map(({ faculty, programs }) => (
          <section key={faculty}>
            <h3>{faculty}</h3>
            {programs.map((p) => (
              <button key={p.id} type="button" aria-pressed={p.id === currentId} onClick={() => onSelect(p.id)}>
                <span className="picker-dot" aria-hidden="true" />
                {p.displayName}
              </button>
            ))}
          </section>
        ))}
        {groups.length === 0 && <p className="empty">“{query}” ile eşleşen bölüm yok. Daha kısa bir kelime dene.</p>}
      </div>
    </div>
  );
}
