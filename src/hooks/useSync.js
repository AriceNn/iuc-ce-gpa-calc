import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

/**
 * Supabase + localStorage senkronizasyon hook'u.
 * Offline-first: localStorage her zaman güncellenir,
 * Supabase async olarak senkronize edilir.
 *
 * Bölüm bazlı izolasyon: Her bölümün verileri program_id ile ayrılır.
 */
export function useSync(user, programId) {
  const [selections, setSelections] = useState({});
  const [courseOverrides, setCourseOverrides] = useState({});
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const debounceRef = useRef(null);
  const overrideDebounceRef = useRef(null);

  // ── LocalStorage helpers ──
  const lsGradesKey = user ? `gpa-v2-${user.id}-${programId}` : `gpa-v2-local-${programId}`;
  const lsOverridesKey = user ? `overrides-v2-${user.id}-${programId}` : `overrides-v2-local-${programId}`;

  // ── Load data ──
  useEffect(() => {
    if (!programId) return;
    setLoaded(false);

    // Load from localStorage first (instant)
    const savedGrades = localStorage.getItem(lsGradesKey);
    const savedOverrides = localStorage.getItem(lsOverridesKey);
    let localSelections = {};
    let localOverrides = {};

    if (savedGrades) {
      try { localSelections = JSON.parse(savedGrades); } catch { /* ignore */ }
    }
    if (savedOverrides) {
      try { localOverrides = JSON.parse(savedOverrides); } catch { /* ignore */ }
    }

    if (!isSupabaseConfigured || !user) {
      setSelections(localSelections);
      setCourseOverrides(localOverrides);
      setLoaded(true);
      return;
    }

    // Load from Supabase
    const loadFromSupabase = async () => {
      try {
        const [gradesRes, overridesRes] = await Promise.all([
          supabase
            .from('user_grades')
            .select('course_code, grade, selected')
            .eq('user_id', user.id)
            .eq('program_id', programId),
          supabase
            .from('course_overrides')
            .select('course_code, original_semester, target_semester')
            .eq('user_id', user.id)
            .eq('program_id', programId),
        ]);

        // Grades
        if (!gradesRes.error && gradesRes.data?.length > 0) {
          const sel = {};
          gradesRes.data.forEach((row) => {
            sel[row.course_code] = { selected: row.selected, grade: row.grade || '' };
          });
          setSelections(sel);
          localStorage.setItem(lsGradesKey, JSON.stringify(sel));
        } else {
          setSelections(localSelections);
        }

        // Overrides
        if (!overridesRes.error && overridesRes.data?.length > 0) {
          const ov = {};
          overridesRes.data.forEach((row) => {
            ov[row.course_code] = {
              originalSemester: row.original_semester,
              targetSemester: row.target_semester,
            };
          });
          setCourseOverrides(ov);
          localStorage.setItem(lsOverridesKey, JSON.stringify(ov));
        } else {
          setCourseOverrides(localOverrides);
        }
      } catch {
        // Fallback to localStorage
        setSelections(localSelections);
        setCourseOverrides(localOverrides);
      } finally {
        setLoaded(true);
      }
    };

    loadFromSupabase();
  }, [user, programId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Save grades (debounced) ──
  const saveGrades = useCallback(
    (newSelections) => {
      localStorage.setItem(lsGradesKey, JSON.stringify(newSelections));

      if (!isSupabaseConfigured || !user) return;

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        setSaving(true);
        try {
          const rows = Object.entries(newSelections).map(([code, sel]) => ({
            user_id: user.id,
            program_id: programId,
            course_code: code,
            grade: sel.grade || null,
            selected: sel.selected,
            updated_at: new Date().toISOString(),
          }));

          if (rows.length > 0) {
            await supabase
              .from('user_grades')
              .upsert(rows, { onConflict: 'user_id,program_id,course_code' });
          }
        } catch (err) {
          console.error('Error saving grades:', err);
        } finally {
          setSaving(false);
        }
      }, 800);
    },
    [user, programId, lsGradesKey]
  );

  // ── Save overrides (debounced) ──
  const saveOverrides = useCallback(
    (newOverrides) => {
      localStorage.setItem(lsOverridesKey, JSON.stringify(newOverrides));

      if (!isSupabaseConfigured || !user) return;

      if (overrideDebounceRef.current) clearTimeout(overrideDebounceRef.current);
      overrideDebounceRef.current = setTimeout(async () => {
        try {
          // Delete all existing overrides for this program, then insert new ones
          await supabase
            .from('course_overrides')
            .delete()
            .eq('user_id', user.id)
            .eq('program_id', programId);

          const rows = Object.entries(newOverrides).map(([code, ov]) => ({
            user_id: user.id,
            program_id: programId,
            course_code: code,
            original_semester: ov.originalSemester,
            target_semester: ov.targetSemester,
            updated_at: new Date().toISOString(),
          }));

          if (rows.length > 0) {
            await supabase.from('course_overrides').insert(rows);
          }
        } catch (err) {
          console.error('Error saving overrides:', err);
        }
      }, 800);
    },
    [user, programId, lsOverridesKey]
  );

  // ── Mutation helpers ──
  const updateSelections = useCallback(
    (updater) => {
      setSelections((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveGrades(next);
        return next;
      });
    },
    [saveGrades]
  );

  const updateOverrides = useCallback(
    (updater) => {
      setCourseOverrides((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveOverrides(next);
        return next;
      });
    },
    [saveOverrides]
  );

  // ── Reset ──
  const resetAll = useCallback(async () => {
    setSelections({});
    setCourseOverrides({});
    localStorage.removeItem(lsGradesKey);
    localStorage.removeItem(lsOverridesKey);

    if (isSupabaseConfigured && user) {
      await Promise.all([
        supabase.from('user_grades').delete().eq('user_id', user.id).eq('program_id', programId),
        supabase.from('course_overrides').delete().eq('user_id', user.id).eq('program_id', programId),
      ]);
    }
  }, [user, programId, lsGradesKey, lsOverridesKey]);

  return {
    selections,
    courseOverrides,
    updateSelections,
    updateOverrides,
    resetAll,
    saving,
    loaded,
  };
}

/**
 * Kullanıcının aktif bölüm tercihini yükler/kaydeder.
 */
export function useProgramPreference(user) {
  const [activeProgramId, setActiveProgramId] = useState(null);
  const [prefsLoaded, setPrefsLoaded] = useState(false);

  const lsKey = user ? `pref-program-${user.id}` : 'pref-program-local';

  useEffect(() => {
    // localStorage'dan hemen yükle
    const saved = localStorage.getItem(lsKey);
    if (saved) {
      setActiveProgramId(saved);
    }

    if (!isSupabaseConfigured || !user) {
      setPrefsLoaded(true);
      return;
    }

    // Supabase'den yükle
    supabase
      .from('user_preferences')
      .select('active_program')
      .eq('user_id', user.id)
      .single()
      .then(({ data }) => {
        if (data?.active_program) {
          setActiveProgramId(data.active_program);
          localStorage.setItem(lsKey, data.active_program);
        }
      })
      .finally(() => setPrefsLoaded(true));
  }, [user, lsKey]);

  const setProgram = useCallback(
    (programId) => {
      setActiveProgramId(programId);
      localStorage.setItem(lsKey, programId);

      if (isSupabaseConfigured && user) {
        supabase
          .from('user_preferences')
          .upsert(
            { user_id: user.id, active_program: programId, updated_at: new Date().toISOString() },
            { onConflict: 'user_id' }
          )
          .then();
      }
    },
    [user, lsKey]
  );

  return { activeProgramId, setProgram, prefsLoaded };
}
