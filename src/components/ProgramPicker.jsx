import { useState, useMemo } from 'react';
import { PROGRAM_REGISTRY } from '../data/programRegistry';

export default function ProgramPicker({ onSelect, currentProgramId, onClose }) {
  const [search, setSearch] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState(null);

  // Fakülte ve bölümleri grupla
  const groupedData = useMemo(() => {
    const groups = {};
    PROGRAM_REGISTRY.forEach((p) => {
      if (!groups[p.faculty]) groups[p.faculty] = [];
      groups[p.faculty].push(p);
    });
    // Fakülteleri alfabetik sırala
    return Object.keys(groups)
      .sort((a, b) => a.localeCompare(b, 'tr'))
      .map(faculty => ({
        faculty,
        programs: groups[faculty]
      }));
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    if (e.target.value) {
      setSelectedFaculty(null);
    }
  };

  const filteredPrograms = useMemo(() => {
    if (!search) return [];
    const q = search.toLowerCase().replace(/\s+/g, ' ').trim();
    return PROGRAM_REGISTRY.filter((p) => {
      return p.displayName.toLowerCase().includes(q) || 
             p.id.toLowerCase().includes(q) || 
             p.faculty.toLowerCase().includes(q);
    });
  }, [search]);

  const handleOverlayClick = (e) => {
    // Sadece overlay'e tıklandığında ve onClose varsa kapat
    if (e.target.className === 'program-picker-overlay' && onClose) {
      onClose();
    }
  };

  return (
    <div className="program-picker-overlay" onClick={handleOverlayClick}>
      <div className="program-picker">
        <div className="picker-header" style={{ position: 'relative' }}>
          <div>
            <h2 className="picker-title">Bölümünüzü Seçin</h2>
            <p className="picker-subtitle">İstanbul Üniversitesi-Cerrahpaşa — 2025-2026 Müfredatı</p>
          </div>
          {onClose && (
            <button 
              onClick={onClose} 
              className="icon-btn" 
              style={{ 
                position: 'absolute', 
                top: '1.25rem', 
                right: '1.25rem', 
                background: 'var(--bg-card)', 
                border: '1px solid var(--border)',
                borderRadius: '50%',
                padding: '0.4rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
              }}
              title="Kapat"
              aria-label="Kapat"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>

        <div className="picker-search">
          <svg className="picker-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="picker-search-input"
            placeholder="Fakülte veya bölüm ara..."
            value={search}
            onChange={handleSearch}
            autoFocus
          />
        </div>

        <div className="picker-list">
          {search ? (
            // ARAMA SONUÇLARI
            filteredPrograms.length === 0 ? (
              <div className="picker-empty">Sonuç bulunamadı</div>
            ) : (
              filteredPrograms.map((program) => (
                <button
                  key={program.id}
                  className={`picker-item ${program.id === currentProgramId ? 'active' : ''}`}
                  onClick={() => onSelect(program.id)}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem' }}>
                    <span className="picker-item-name">{program.displayName}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{program.faculty}</span>
                  </div>
                  {program.id === currentProgramId && (
                    <span className="picker-item-badge">Aktif</span>
                  )}
                </button>
              ))
            )
          ) : !selectedFaculty ? (
            // FAKÜLTE LİSTESİ
            groupedData.map((group) => (
              <button
                key={group.faculty}
                className="picker-item"
                onClick={() => setSelectedFaculty(group.faculty)}
              >
                <span className="picker-item-name">{group.faculty}</span>
                <span className="picker-item-badge" style={{ background: 'var(--bg-lighter)', color: '#ffffff' }}>{group.programs.length} Bölüm</span>
              </button>
            ))
          ) : (
            // SEÇİLİ FAKÜLTENİN BÖLÜMLERİ
            <>
              <button 
                className="picker-item" 
                onClick={() => setSelectedFaculty(null)} 
                style={{ background: 'var(--bg-card)', marginBottom: '0.5rem', border: '1px solid var(--border)' }}
              >
                <span className="picker-item-name" style={{ color: 'var(--iuc-gold)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                  Geri Dön
                </span>
              </button>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', padding: '0 0.5rem' }}>
                {selectedFaculty}
              </div>
              {groupedData.find(g => g.faculty === selectedFaculty)?.programs.map((program) => (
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
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
