import { useRef, useState } from 'react';
import { PROGRAM_IDS } from '../data/programRegistry';
import { exportBackup, importBackup } from '../lib/storage';
import ConfirmDialog from './ConfirmDialog';
import Dialog from './Dialog';

export default function SettingsDialog({ grades, programName, onClose }) {
  const fileRef = useRef(null);
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(exportBackup())], { type: 'application/json' });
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
      const count = importBackup(data, PROGRAM_IDS);
      grades.reload();
      setNotice({ text: `${count} bölümün notları yüklendi.` });
    } catch (err) {
      setNotice({ text: err.message, error: true });
    }
  };

  if (confirm) {
    return (
      <ConfirmDialog title="Notları sıfırla" confirmLabel="Notları sıfırla" onConfirm={grades.reset} onClose={onClose}>
        {programName} için işaretlediğin tüm dersler, notlar ve taşımalar silinecek. Diğer bölümler etkilenmez.
      </ConfirmDialog>
    );
  }
  return (
    <Dialog title="Ayarlar" onClose={onClose}>
      {notice && (
        <p className={`notice ${notice.error ? 'notice-error' : 'notice-ok'}`} role="status">{notice.text}</p>
      )}

      <section className="setting">
        <h3>Yedek</h3>
        <p>Notların yalnızca bu cihazda kayıtlı. Dosya olarak sakla veya başka bir cihazdan getir.</p>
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
          <button type="button" className="btn btn-danger" onClick={() => setConfirm(true)}>Notları sıfırla</button>
        </div>
      </section>
    </Dialog>
  );
}
