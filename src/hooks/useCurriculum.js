import { useState, useEffect } from 'react';
import { getCurriculumAsync } from '../data/curriculums/index';

export function useCurriculum(departmentId) {
  const [curriculum, setCurriculum] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    if (!departmentId) {
      setCurriculum(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    getCurriculumAsync(departmentId)
      .then((data) => {
        if (isMounted) {
          setCurriculum(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error loading curriculum:", err);
        if (isMounted) {
          setCurriculum(null);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [departmentId]);

  return { curriculum, loading };
}
