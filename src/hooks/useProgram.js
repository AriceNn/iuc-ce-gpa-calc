import { useState, useEffect, useRef } from 'react';
import { getProgramLoader } from '../data/programRegistry';

// Memory cache — bir kez yüklenen bölüm tekrar yüklenmez
const programCache = new Map();

/**
 * Seçili bölümün müfredat verisini yükleyip cache'ler.
 * Hazırlık (yarıyıl_no === 0) otomatik filtrelenir.
 *
 * @param {string|null} programId - Seçili bölümün ID'si
 * @returns {{ programData, meta, semesters, loading, error }}
 */
export function useProgram(programId) {
  const [programData, setProgramData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(0);

  useEffect(() => {
    if (!programId) {
      setProgramData(null);
      return;
    }

    // Cache hit
    if (programCache.has(programId)) {
      setProgramData(programCache.get(programId));
      return;
    }

    const loadId = ++abortRef.current;
    setLoading(true);
    setError(null);

    const loader = getProgramLoader(programId);
    if (!loader) {
      setError(`Program bulunamadı: ${programId}`);
      setLoading(false);
      return;
    }

    loader()
      .then((mod) => {
        if (abortRef.current !== loadId) return; // stale

        const raw = mod.default || mod;
        // Hazırlık (yarıyıl 0) filtreleme
        const filtered = {
          meta: raw.meta,
          yariyillar: raw.yariyillar.filter((y) => y.yariyil_no !== 0),
        };
        programCache.set(programId, filtered);
        setProgramData(filtered);
      })
      .catch((err) => {
        if (abortRef.current !== loadId) return;
        setError(err.message);
      })
      .finally(() => {
        if (abortRef.current !== loadId) return;
        setLoading(false);
      });
  }, [programId]);

  // Derived helpers
  const meta = programData?.meta ?? null;
  const semesters = programData?.yariyillar ?? [];

  // { semesterNo: [courses] } map for easy access
  const curriculum = {};
  semesters.forEach((sem) => {
    curriculum[sem.yariyil_no] = sem.dersler.map((d) => ({
      name: d.ders_adi,
      code: d.ders_kodu,
      type: d.tip,
      category: d.ders_turu,
      T: d.T,
      U: d.U,
      L: d.L,
      TK: d.TK,
      AKTS: d.AKTS,
    }));
  });

  const semesterNumbers = semesters.map((s) => s.yariyil_no);

  return { programData, meta, curriculum, semesterNumbers, loading, error };
}
