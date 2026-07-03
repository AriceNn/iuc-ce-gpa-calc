import { useState, useEffect, useCallback, useRef } from 'react';
import { databases, databaseId, gradesCollectionId, overridesCollectionId, prefCollectionId, isAppwriteConfigured } from '../lib/appwrite';
import { Query, ID } from 'appwrite';

/**
 * Appwrite + localStorage senkronizasyon hook'u.
 * Offline-first: localStorage her zaman güncellenir,
 * Appwrite async olarak senkronize edilir.
 *
 * Bölüm bazlı izolasyon: Her bölümün verileri program_id ile ayrılır.
 */
export function useSync(user, programId) {
  const [selections, setSelections] = useState({});
  const [courseOverrides, setCourseOverrides] = useState({});
  const [saving, setSaving] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const debounceRef = useRef(null);
  const overrideDebounceRef = useRef(null);

  // Appwrite user objesinde id '$id' altındadır
  const userId = user?.$id;

  // ── LocalStorage helpers ──
  const lsGradesKey = userId ? `gpa-v2-${userId}-${programId}` : `gpa-v2-local-${programId}`;
  const lsOverridesKey = userId ? `overrides-v2-${userId}-${programId}` : `overrides-v2-local-${programId}`;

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

    if (!isAppwriteConfigured || !userId) {
      setSelections(localSelections);
      setCourseOverrides(localOverrides);
      setLoaded(true);
      return;
    }

    // Load from Appwrite
    const loadFromAppwrite = async () => {
      try {
        const [gradesRes, overridesRes] = await Promise.all([
          databases.listDocuments(databaseId, gradesCollectionId, [
            Query.equal('user_id', userId),
            Query.equal('program_id', programId),
            Query.limit(150)
          ]),
          databases.listDocuments(databaseId, overridesCollectionId, [
            Query.equal('user_id', userId),
            Query.equal('program_id', programId),
            Query.limit(100)
          ]),
        ]);

        // Grades
        if (gradesRes.documents.length > 0) {
          const sel = {};
          gradesRes.documents.forEach((row) => {
            sel[row.course_code] = { selected: row.selected, grade: row.grade || '' };
          });
          setSelections(sel);
          localStorage.setItem(lsGradesKey, JSON.stringify(sel));
        } else {
          setSelections(localSelections);
        }

        // Overrides
        if (overridesRes.documents.length > 0) {
          const ov = {};
          overridesRes.documents.forEach((row) => {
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
      } catch (err) {
        console.error('Appwrite load error:', err);
        // Fallback to localStorage
        setSelections(localSelections);
        setCourseOverrides(localOverrides);
      } finally {
        setLoaded(true);
      }
    };

    loadFromAppwrite();
  }, [userId, programId, lsGradesKey, lsOverridesKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Save grades (debounced) ──
  const saveGrades = useCallback(
    (newSelections) => {
      localStorage.setItem(lsGradesKey, JSON.stringify(newSelections));

      if (!isAppwriteConfigured || !userId) return;

      setSaving(true);
      setSyncError(null);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(async () => {
        try {
          // Appwrite bulk upsert desteklemediği için önce mevcut kayıtları buluyoruz
          const existing = await databases.listDocuments(databaseId, gradesCollectionId, [
             Query.equal('user_id', userId),
             Query.equal('program_id', programId),
             Query.limit(150)
          ]);
          
          const existingMap = {};
          existing.documents.forEach(doc => {
             existingMap[doc.course_code] = doc.$id;
          });

          const promises = Object.entries(newSelections).map(([code, sel]) => {
             const data = {
                user_id: userId,
                program_id: programId,
                course_code: code,
                grade: sel.grade || null,
                selected: sel.selected
             };
             
             if (existingMap[code]) {
                return databases.updateDocument(databaseId, gradesCollectionId, existingMap[code], data);
             } else {
                return databases.createDocument(databaseId, gradesCollectionId, ID.unique(), data);
             }
          });

          if (promises.length > 0) {
            await Promise.all(promises);
          }
        } catch (err) {
          console.error('Error saving grades:', err);
          setSyncError(err.message || 'Senkronizasyon hatası');
        } finally {
          setSaving(false);
        }
      }, 800);
    },
    [userId, programId, lsGradesKey]
  );

  // ── Save overrides (debounced) ──
  const saveOverrides = useCallback(
    (newOverrides) => {
      localStorage.setItem(lsOverridesKey, JSON.stringify(newOverrides));

      if (!isAppwriteConfigured || !userId) return;

      setSaving(true);
      setSyncError(null);

      if (overrideDebounceRef.current) clearTimeout(overrideDebounceRef.current);
      overrideDebounceRef.current = setTimeout(async () => {
        try {
          // Önce bu programdaki eski override'ları bul ve sil
          const existing = await databases.listDocuments(databaseId, overridesCollectionId, [
            Query.equal('user_id', userId),
            Query.equal('program_id', programId),
            Query.limit(100)
          ]);

          if (existing.documents.length > 0) {
            await Promise.all(existing.documents.map(doc => 
              databases.deleteDocument(databaseId, overridesCollectionId, doc.$id)
            ));
          }

          // Yeni override'ları ekle
          const promises = Object.entries(newOverrides).map(([code, ov]) => {
             return databases.createDocument(databaseId, overridesCollectionId, ID.unique(), {
                user_id: userId,
                program_id: programId,
                course_code: code,
                original_semester: ov.originalSemester,
                target_semester: ov.targetSemester
             });
          });

          if (promises.length > 0) {
            await Promise.all(promises);
          }
        } catch (err) {
          console.error('Error saving overrides:', err);
          setSyncError(err.message || 'Senkronizasyon hatası');
        } finally {
          setSaving(false);
        }
      }, 800);
    },
    [userId, programId, lsOverridesKey]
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

    if (isAppwriteConfigured && userId) {
      try {
        const [gradesRes, overridesRes] = await Promise.all([
          databases.listDocuments(databaseId, gradesCollectionId, [
            Query.equal('user_id', userId),
            Query.equal('program_id', programId),
            Query.limit(150)
          ]),
          databases.listDocuments(databaseId, overridesCollectionId, [
            Query.equal('user_id', userId),
            Query.equal('program_id', programId),
            Query.limit(100)
          ])
        ]);

        const deletePromises = [
          ...gradesRes.documents.map(d => databases.deleteDocument(databaseId, gradesCollectionId, d.$id)),
          ...overridesRes.documents.map(d => databases.deleteDocument(databaseId, overridesCollectionId, d.$id))
        ];

        await Promise.all(deletePromises);
      } catch (err) {
        console.error('Reset error:', err);
      }
    }
  }, [userId, programId, lsGradesKey, lsOverridesKey]);

  return {
    selections,
    courseOverrides,
    updateSelections,
    updateOverrides,
    resetAll,
    saving,
    syncError,
    loaded,
  };
}

/**
 * Kullanıcının aktif bölüm tercihini yükler/kaydeder.
 */
export function useProgramPreference(user) {
  const [activeProgramId, setActiveProgramId] = useState(null);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  
  const userId = user?.$id;
  const lsKey = userId ? `pref-program-${userId}` : 'pref-program-local';

  useEffect(() => {
    // localStorage'dan hemen yükle
    const saved = localStorage.getItem(lsKey);
    if (saved) {
      setActiveProgramId(saved);
    }

    if (!isAppwriteConfigured || !userId) {
      setPrefsLoaded(true);
      return;
    }

    // Appwrite'dan yükle
    databases.listDocuments(databaseId, prefCollectionId, [
      Query.equal('user_id', userId),
      Query.limit(1)
    ]).then((res) => {
      if (res.documents.length > 0) {
        const program = res.documents[0].active_program;
        setActiveProgramId(program);
        localStorage.setItem(lsKey, program);
      }
    })
    .catch(err => console.error('Pref load error:', err))
    .finally(() => setPrefsLoaded(true));
  }, [userId, lsKey]);

  const setProgram = useCallback(
    (programId) => {
      setActiveProgramId(programId);
      localStorage.setItem(lsKey, programId);

      if (isAppwriteConfigured && userId) {
        databases.listDocuments(databaseId, prefCollectionId, [
          Query.equal('user_id', userId),
          Query.limit(1)
        ]).then(res => {
          if (res.documents.length > 0) {
            return databases.updateDocument(databaseId, prefCollectionId, res.documents[0].$id, { active_program: programId });
          } else {
            return databases.createDocument(databaseId, prefCollectionId, ID.unique(), { user_id: userId, active_program: programId });
          }
        }).catch(err => console.error('Pref save error:', err));
      }
    },
    [userId, lsKey]
  );

  return { activeProgramId, setProgram, prefsLoaded };
}
