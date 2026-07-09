import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function SettingsModal({ onClose, calculationSystem, setCalculationSystem }) {
  const { user, deleteAccount } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const modalRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleDelete = async () => {
    const confirmMessage = "Hesabınızı silmek istediğinize emin misiniz? Bu işlem geri alınamaz ve hesabınız kalıcı olarak bloke edilir.";
    if (window.confirm(confirmMessage)) {
      setLoading(true);
      setError('');
      try {
        const { error } = await deleteAccount();
        if (error) throw error;
        // The context will set user to null and App will route to LandingPage.
      } catch (err) {
        setError(err.message || 'Hesap silinirken bir hata oluştu.');
        setLoading(false);
      }
    }
  };

  return (
    <div className="modal-overlay" style={{
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="modal-content" ref={modalRef} style={{
        backgroundColor: 'var(--bg-card)', padding: '2rem', borderRadius: 'var(--radius-md)',
        width: '90%', maxWidth: '400px', boxShadow: 'var(--shadow-lg)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Hesap Ayarları</h2>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', color: 'var(--text-secondary)',
            fontSize: '1.5rem', cursor: 'pointer'
          }}>&times;</button>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>E-posta Adresiniz</label>
          <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)' }}>
            {user?.email || 'Bilinmiyor'}
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Hesaplama Sistemi</label>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
              <input 
                type="radio" 
                name="calcSystem" 
                value="akts" 
                checked={calculationSystem === 'akts'}
                onChange={(e) => setCalculationSystem(e.target.value)}
              />
              AKTS'ye Göre
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
              <input 
                type="radio" 
                name="calcSystem" 
                value="kredi" 
                checked={calculationSystem === 'kredi'}
                onChange={(e) => setCalculationSystem(e.target.value)}
              />
              Krediye Göre
            </label>
          </div>
        </div>

        {error && <div className="auth-error" style={{ marginBottom: '1rem' }}>{error}</div>}

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--danger)', marginBottom: '0.5rem' }}>Tehlikeli Bölge</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Hesabınızı sildiğinizde, verilerinize bir daha erişemezsiniz. Bu işlem hesabı kalıcı olarak pasife alır.
          </p>
          <button 
            onClick={handleDelete} 
            disabled={loading}
            style={{
              width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)',
              backgroundColor: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)',
              cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 600, transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              if (!loading) {
                e.currentTarget.style.backgroundColor = 'var(--danger)';
                e.currentTarget.style.color = '#fff';
              }
            }}
            onMouseOut={(e) => {
              if (!loading) {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--danger)';
              }
            }}
          >
            {loading ? 'Siliniyor...' : 'Hesabımı Sil'}
          </button>
        </div>
      </div>
    </div>
  );
}
