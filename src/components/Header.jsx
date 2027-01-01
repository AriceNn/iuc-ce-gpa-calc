import { Link } from 'react-router-dom';
import { toggleTheme } from '../lib/theme';
import Icon from './Icon';
import Mark from './Mark';

const STATUS = {
  device: 'Bu cihazda kayıtlı',
  syncing: 'Eşitleniyor',
  synced: 'Eşitlendi',
  waiting: 'Cihazda kayıtlı, sunucu bekleniyor',
};

export default function Header({ programName, onOpenPicker, onOpenSettings, auth, status, children }) {
  const { user, config } = auth;
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/?anasayfa" className="brand" aria-label="İÜC GPA ana sayfa">
          <Mark />
          <span>İÜC GPA</span>
        </Link>
        <button type="button" className="program-btn" onClick={onOpenPicker} title="Bölüm değiştir">
          <span>{programName}</span>
          <Icon name="chevron" size={16} />
        </button>
        {children}
        <div className="topbar-end">
          {status === 'expired' ? (
            <Link className="btn btn-small" to="/login">Oturum bitti, tekrar gir</Link>
          ) : (
            <span className="status" data-status={status} role="status">{STATUS[status]}</span>
          )}
          {!user && config.accounts && <Link className="btn btn-small" to="/login">Giriş yap</Link>}
          <button type="button" className="icon-btn" onClick={toggleTheme} title="Temayı değiştir" aria-label="Temayı değiştir">
            <Icon name="theme" />
          </button>
          <button type="button" className="icon-btn" onClick={onOpenSettings} title="Ayarlar" aria-label="Ayarlar">
            <Icon name="settings" />
          </button>
        </div>
      </div>
    </header>
  );
}
