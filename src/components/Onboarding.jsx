import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FACULTIES } from '../data/faculties';

export default function Onboarding() {
  const { updateProfile } = useAuth();
  const navigate = useNavigate();
  
  const [faculty, setFaculty] = useState('');
  const [department, setDepartment] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedFaculty = FACULTIES.find(f => f.id === faculty);
  const departments = selectedFaculty ? selectedFaculty.departments : [];

  const handleSave = async () => {
    if (!faculty || !department) return;
    setSaving(true);
    try {
      await updateProfile(faculty, department);
      navigate('/app', { replace: true });
    } catch (err) {
      console.error(err);
      alert('Bölüm kaydedilirken bir hata oluştu.');
      setSaving(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card" style={{ maxWidth: '500px' }}>
        <div className="login-header">
          <div className="login-logo">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/7/78/%C4%B0stanbul_%C3%9Cniversitesi-Cerrahpa%C5%9Fa_logo.svg" 
              alt="İÜC Logo" 
              width="60" 
              height="60" 
            />
          </div>
          <h1 className="login-title" style={{ fontSize: '1.8rem' }}>Bölümünüzü Seçin</h1>
          <p className="login-subtitle">Size özel ders programını yükleyebilmemiz için lütfen fakülte ve bölümünüzü seçin.</p>
        </div>

        <div className="form-group" style={{ marginTop: '2rem' }}>
          <label className="form-label">Fakülte</label>
          <select 
            className="form-input" 
            value={faculty} 
            onChange={(e) => { setFaculty(e.target.value); setDepartment(''); }}
            style={{ appearance: 'auto', backgroundColor: 'var(--bg-secondary)' }}
          >
            <option value="">Fakülte Seçin...</option>
            {FACULTIES.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </div>

        {faculty && (
          <div className="form-group" style={{ animation: 'fadeSlideUp 0.3s ease-out' }}>
            <label className="form-label">Bölüm</label>
            <select 
              className="form-input" 
              value={department} 
              onChange={(e) => setDepartment(e.target.value)}
              style={{ appearance: 'auto', backgroundColor: 'var(--bg-secondary)' }}
            >
              <option value="">Bölüm Seçin...</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        )}

        <button 
          className="auth-btn" 
          onClick={handleSave} 
          disabled={!department || saving}
          style={{ marginTop: '1.5rem' }}
        >
          {saving ? 'Kaydediliyor...' : 'Kaydet ve Başla'}
        </button>
      </div>
    </div>
  );
}
