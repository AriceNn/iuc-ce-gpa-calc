import { useEffect, useState } from 'react';
import { getProgramLoader } from '../data/programRegistry';
import { buildCurriculum } from '../lib/curriculum';

const cache = new Map();

/**
 * Seçili bölümün müfredatını yükler (bir kez yüklenen bölüm bellekte kalır).
 * @returns {{ program: { meta, curriculum, semesters } | null, failed: boolean }}
 */
export function useProgram(programId) {
  const [state, setState] = useState({ id: null, program: null, failed: false });

  useEffect(() => {
    if (!programId) return undefined;
    let active = true;
    const loader = getProgramLoader(programId);
    const load = cache.has(programId)
      ? Promise.resolve(cache.get(programId))
      : loader().then((mod) => {
          const raw = mod.default ?? mod;
          const curriculum = buildCurriculum(raw);
          const program = {
            meta: raw.meta,
            curriculum,
            semesters: Object.keys(curriculum).map(Number).sort((a, b) => a - b),
          };
          cache.set(programId, program);
          return program;
        });

    load.then(
      (program) => active && setState({ id: programId, program, failed: false }),
      () => active && setState({ id: programId, program: null, failed: true }),
    );
    return () => {
      active = false;
    };
  }, [programId]);

  // Bölüm değişirken eski müfredat bir an bile yeni notlarla eşleşmesin
  return state.id === programId ? state : { program: null, failed: false };
}
