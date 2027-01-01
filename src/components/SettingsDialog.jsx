import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROGRAM_IDS } from '../data/programRegistry';
import { exportBackup, importBackup, LOCAL_NS } from '../lib/storage';
import ConfirmDialog from './ConfirmDialog';
import Dialog from './Dialog';

export default function SettingsDialog({ auth, grades, programName, onClose }) {
  const { user, config, signOut, deleteAccount } = auth;
  const ns = user?.id ?? LOCAL_NS;
  const fileRef = useRef(null);
  const [confirm, setConfirm] = useState(null); // 'reset' | 'delete'
  const [notice, setNotice] = useState(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(exportBackup(ns))], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `iuc-gpa-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const handleImport = async (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (!file) return;
    try {
      let data;
      try {
        data = JSON.parse(await file.text());
      } catch {
        throw new Error('Dosya okunamadı. Buradan indirdiğin .json yedeğini seç.');
      }
      const count = importBackup(ns, data, PROGRAM_IDS);
      grades.reload();
      grades.requestSync();
      setNotice({ text: `${count} bölümün notları yüklendi.` });
    } catch (err) {
      setNotice({ text: err.message, error: true });
    }
  };

  if (confirm === 'reset') {
    return (
      <ConfirmDialog title="Notları sıfırla" confirmLabel="Notları sıfırla" onConfirm={grades.reset} onClose={onClose}>
        {programName} için işaretlediğin tüm dersler, notlar ve taşımalar silinecek. Diğer bölümler etkilenmez.
      </ConfirmDialog>
    );
  }
  if (confirm === 'delete') {
    return (
      <ConfirmDialog title="Hesabı sil" confirmLabel="Hesabı sil" onConfirm={deleteAccount} onClose={onClose}>
        {user.email} hesabı ve kayıtlı tüm notlar hem sunucudan hem bu cihazdan kalıcı olarak silinecek. Bu işlem geri alınamaz.
      </ConfirmDialog>
    );
  }

  return (
    <Dialog title="Ayarlar" onClose={onClose}>
      {notice && (
        <p className={`notice ${notice.error ? 'notice-error' : 'notice-ok'}`} role="status">{notice.text}</p>
      )}

      <section className="setting">
        <h3>Hesap</h3>
        {user ? (
          <>
            <p>{user.name && <>{user.name}<br /></>}{user.email}</p>
            <div className="setting-actions">
              <button type="button" className="btn" onClick={() => { signOut(); onClose(); }}>Çıkış yap</button>
              <button type="button" className="btn btn-danger" onClick={() => setConfirm('delete')}>Hesabı sil</button>
            </div>
          </>
        ) : config.accounts ? (
          <>
            <p>Notların yalnızca bu cihazda. Giriş yaparsan diğer cihazlarında da görünür.</p>
            <div className="setting-actions"><Link className="btn" to="/login">Giriş yap</Link></div>
          </>
        ) : (
          <p>Notların bu cihazda kayıtlı. Başka cihaza geçmek için aşağıdan yedek indirebilirsin.</p>
        )}
      </section>

      <section className="setting">
        <h3>Yedek</h3>
        <p>Tüm bölümlerdeki notlarını dosya olarak sakla veya başka bir cihazdan getir.</p>
        <div className="setting-actions">
          <button type="button" className="btn" onClick={handleExport}>Yedeği indir</button>
          <button type="button" className="btn" onClick={() => fileRef.current.click()}>Yedek yükle</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={handleImport} />
        </div>
      </section>

      <section className="setting">
        <h3>Sıfırlama</h3>
        <p>{programName} için girdiğin her şeyi siler.</p>
        <div className="setting-actions">
          <button type="button" className="btn btn-danger" onClick={() => setConfirm('reset')}>Notları sıfırla</button>
        </div>
      </section>
    </Dialog>
  );
}
