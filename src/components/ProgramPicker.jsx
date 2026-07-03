import { useState, useMemo } from 'react';
import { PROGRAM_REGISTRY } from '../data/programRegistry';

export default function ProgramPicker({ onSelect, currentProgramId }) {
  const [search, setSearch] = useState('');

  // Fakülte bazlı grupla
  const filtered = useMemo(() => {
    const q = search.toLowerCase().replace(/\s+/g, ' ').trim();
    return PROGRAM_REGISTRY.filter((p) => {
      if (!q) return true;
      return p.displayName.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    });
  }, [search]);

  return (
    <div className="program-picker-overlay">
      <div className="program-picker">
        <div className="picker-header">
          <h2 className="picker-title">Bölümünüzü Seçin</h2>
          <p className="picker-subtitle">İstanbul Üniversitesi-Cerrahpaşa — 2025-2026 Müfredatı</p>
        </div>

        <div className="picker-search">
          <svg className="picker-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="picker-search-input"
            placeholder="Bölüm ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />
        </div>

        <div className="picker-list">
          {filtered.length === 0 ? (
            <div className="picker-empty">Sonuç bulunamadı</div>
          ) : (
            filtered.map((program) => (
              <button
                key={program.id}
                className={`picker-item ${program.id === currentProgramId ? 'active' : ''}`}
                onClick={() => onSelect(program.id)}
              >
                <span className="picker-item-name">{program.displayName}</span>
                {program.id === currentProgramId && (
                  <span className="picker-item-badge">Aktif</span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
