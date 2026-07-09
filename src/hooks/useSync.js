import { useState, useEffect, useCallback, useRef } from 'react';
import { databases, databaseId, userDataCollectionId, prefCollectionId, isAppwriteConfigured } from '../lib/appwrite';
import { Query, ID } from 'appwrite';

/**
 * Appwrite + localStorage senkronizasyon hook'u.
 * Offline-first: localStorage her zaman güncellenir,
 * Appwrite async olarak senkronize edilir.
 * V2 JSON Schema: Sadece 1 adet döküman ile tüm dersler kaydedilir.
 */
export function useSync(user, programId) {
  const [selections, setSelections] = useState({});
  const [courseOverrides, setCourseOverrides] = useState({});
  const [saving, setSaving] = useState(false);
  const [syncError, setSyncError] = useState(null);
  const [loaded, setLoaded] = useState(false);
  
  const saveTimeoutRef = useRef(null);
  const selectionsRef = useRef({});
  const overridesRef = useRef({});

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
      selectionsRef.current = localSelections;
      overridesRef.current = localOverrides;
      setLoaded(true);
      return;
    }

    // Load from Appwrite (V2 JSON schema)
    const loadFromAppwrite = async () => {
      try {
        const res = await databases.listDocuments(databaseId, userDataCollectionId, [
          Query.equal('user_id', userId),
          Query.equal('program_id', programId),
          Query.limit(1)
        ]);

        if (res.documents.length > 0) {
          const doc = res.documents[0];
          
          let appwriteSelections = {};
          let appwriteOverrides = {};
          
          if (doc.selections_data) {
            try { appwriteSelections = JSON.parse(doc.selections_data); } catch { /* ignore */ }
          }
          if (doc.overrides_data) {
            try { appwriteOverrides = JSON.parse(doc.overrides_data); } catch { /* ignore */ }
          }

          setSelections(appwriteSelections);
          setCourseOverrides(appwriteOverrides);
          selectionsRef.current = appwriteSelections;
          overridesRef.current = appwriteOverrides;
          
          localStorage.setItem(lsGradesKey, JSON.stringify(appwriteSelections));
          localStorage.setItem(lsOverridesKey, JSON.stringify(appwriteOverrides));
        } else {
          // If no V2 document exists, fallback to localStorage
          setSelections(localSelections);
          setCourseOverrides(localOverrides);
          selectionsRef.current = localSelections;
          overridesRef.current = localOverrides;
        }
      } catch (err) {
        console.error('Appwrite V2 load error:', err);
        setSelections(localSelections);
        setCourseOverrides(localOverrides);
        selectionsRef.current = localSelections;
        overridesRef.current = localOverrides;
      } finally {
        setLoaded(true);
      }
    };

    loadFromAppwrite();
  }, [userId, programId, lsGradesKey, lsOverridesKey]);

  // ── Unified Save (debounced 1 request) ──
  const triggerSave = useCallback(() => {
    if (!isAppwriteConfigured || !userId) return;

    setSaving(true);
    setSyncError(null);

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        const currentSelections = selectionsRef.current;
        const currentOverrides = overridesRef.current;

        const existing = await databases.listDocuments(databaseId, userDataCollectionId, [
          Query.equal('user_id', userId),
          Query.equal('program_id', programId),
          Query.limit(1)
        ]);

        const dataToSave = {
          user_id: userId,
          program_id: programId,
          selections_data: JSON.stringify(currentSelections),
          overrides_data: JSON.stringify(currentOverrides)
        };

        if (existing.documents.length > 0) {
          await databases.updateDocument(databaseId, userDataCollectionId, existing.documents[0].$id, dataToSave);
        } else {
          await databases.createDocument(databaseId, userDataCollectionId, ID.unique(), dataToSave);
        }
      } catch (err) {
        console.error('Error saving JSON data:', err);
        setSyncError(err.message || 'Senkronizasyon hatası');
      } finally {
        setSaving(false);
      }
    }, 800);
  }, [userId, programId]);

  // ── Mutation helpers ──
  const updateSelections = useCallback(
    (updater) => {
      setSelections((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        selectionsRef.current = next;
        localStorage.setItem(lsGradesKey, JSON.stringify(next));
        triggerSave();
        return next;
      });
    },
    [triggerSave, lsGradesKey]
  );

  const updateOverrides = useCallback(
    (updater) => {
      setCourseOverrides((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        overridesRef.current = next;
        localStorage.setItem(lsOverridesKey, JSON.stringify(next));
        triggerSave();
        return next;
      });
    },
    [triggerSave, lsOverridesKey]
  );

  // ── Reset ──
  const resetAll = useCallback(async () => {
    setSelections({});
    setCourseOverrides({});
    selectionsRef.current = {};
    overridesRef.current = {};
    localStorage.removeItem(lsGradesKey);
    localStorage.removeItem(lsOverridesKey);

    if (isAppwriteConfigured && userId) {
      try {
        const res = await databases.listDocuments(databaseId, userDataCollectionId, [
          Query.equal('user_id', userId),
          Query.equal('program_id', programId),
          Query.limit(1)
        ]);

        if (res.documents.length > 0) {
          await databases.deleteDocument(databaseId, userDataCollectionId, res.documents[0].$id);
        }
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
