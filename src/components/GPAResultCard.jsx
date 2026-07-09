import { useMemo, memo } from 'react';
import { GRADE_MAP } from '../data/gradeMap';

function getGPAColor(gpa) {
  if (gpa >= 3.5) return 'linear-gradient(135deg, #22c55e, #4ade80)';
  if (gpa >= 3.0) return 'linear-gradient(135deg, #4ade80, #86efac)';
  if (gpa >= 2.5) return 'linear-gradient(135deg, #d5a940, #e4c168)';
  if (gpa >= 2.0) return 'linear-gradient(135deg, #fb923c, #f97316)';
  if (gpa >= 1.0) return 'linear-gradient(135deg, #f97316, #ef4444)';
  return 'linear-gradient(135deg, #ef4444, #dc2626)';
}

function getGPAText(gpa) {
  if (gpa >= 3.50) return '🎓 Yüksek Onur';
  if (gpa >= 3.00) return '⭐ Onur Öğrencisi';
  if (gpa >= 2.50) return '✅ Başarılı';
  if (gpa >= 2.00) return '📘 Koşullu Orta';
  if (gpa >= 1.50) return '⚠️ Koşullu';
  if (gpa >= 1.00) return '🔻 Düşük';
  if (gpa > 0) return '❌ Başarısız';
  return '';
}

function GPAResultCard({ currentSemester, selections, curriculum, courseOverrides, effectiveCourses, calculationSystem }) {
  // Calculate semester GPA (effectiveCourses = override uygulanmış aktif dönem)
  const semesterStats = useMemo(() => {
    let weightedSum = 0;
    let totalAkts = 0; // Toplam AKTS (G/M dahil)
    let totalCredits = 0;
    let gpaWeight = 0; // GPA hesabına katılan ağırlık (AA-FF ve K)
    let selectedCount = 0;
    let gradedCount = 0;

    effectiveCourses.forEach((course) => {
      const sel = selections[course.code];
      if (!sel?.selected) return;
      selectedCount++;
      totalAkts += course.AKTS;
      totalCredits += course.TK;

      if (sel.grade && GRADE_MAP[sel.grade]?.point !== null && course.TK > 0) {
        const weight = calculationSystem === 'kredi' ? course.TK : course.AKTS;
        weightedSum += weight * GRADE_MAP[sel.grade].point;
        gpaWeight += weight;
        gradedCount++;
      }
    });

    const gpa = gpaWeight > 0 ? weightedSum / gpaWeight : 0;
    return { gpa, totalAkts, totalCredits, selectedCount, gradedCount };
  }, [effectiveCourses, selections, calculationSystem]);

  // Calculate cumulative GPA (all semesters with overrides)
  const cumulativeStats = useMemo(() => {
    let weightedSum = 0;
    let totalAkts = 0; // Toplam AKTS (G/M dahil)
    let totalCredits = 0;
    let gpaWeight = 0; // GPA hesabına katılan ağırlık
    let selectedCount = 0;
    let gradedCount = 0;

    // Build effective all-courses (with overrides applied)
    const processedCodes = new Set();
    Object.entries(curriculum).forEach(([, courses]) => {
      courses.forEach((course) => {
        if (processedCodes.has(course.code)) return;
        processedCodes.add(course.code);

        const sel = selections[course.code];
        if (!sel?.selected) return;
        selectedCount++;
        totalAkts += course.AKTS;
        totalCredits += course.TK;

        if (sel.grade && GRADE_MAP[sel.grade]?.point !== null && course.TK > 0) {
          const weight = calculationSystem === 'kredi' ? course.TK : course.AKTS;
          weightedSum += weight * GRADE_MAP[sel.grade].point;
          gpaWeight += weight;
          gradedCount++;
        }
      });
    });

    const gpa = gpaWeight > 0 ? weightedSum / gpaWeight : 0;
    return { gpa, totalAkts, totalCredits, selectedCount, gradedCount };
  }, [curriculum, selections, calculationSystem]);

  const semPercent = Math.min((semesterStats.gpa / 4) * 100, 100);
  const cumPercent = Math.min((cumulativeStats.gpa / 4) * 100, 100);

  return (
    <section className="gpa-section" aria-label="GPA sonuçları">
      <div className="gpa-cards-row">
        {/* Semester GPA */}
        <div className="result-card semester-card">
          <div className="result-header">
            <div className="result-icon gold">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <span className="result-label">Dönem Ortalaması (AGO)</span>
          </div>
          <div className="result-top">
            <span className="result-value gold-text">{semesterStats.gpa.toFixed(2)}</span>
          </div>
          <div className="result-details">
            <div className="detail-item">
              <span className="detail-label">AKTS</span>
              <span className="detail-value">{semesterStats.totalAkts}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Ders</span>
              <span className="detail-value">{semesterStats.selectedCount}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Kredi</span>
              <span className="detail-value">{semesterStats.totalCredits}</span>
            </div>
          </div>
          <div className="gpa-bar-wrap">
            <div
              className="gpa-bar"
              style={{ width: `${semPercent}%`, background: getGPAColor(semesterStats.gpa) }}
              role="progressbar"
              aria-valuenow={semesterStats.gpa}
              aria-valuemin={0}
              aria-valuemax={4}
            />
          </div>
          <p className="gpa-letter-label">
            {semesterStats.gradedCount > 0 ? getGPAText(semesterStats.gpa) : ''}
          </p>
        </div>

        {/* Cumulative GPA */}
        <div className="result-card">
          <div className="result-header">
            <div className="result-icon gold">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 10 3 12 0v-5" />
              </svg>
            </div>
            <span className="result-label">Genel Not Ortalaması (AGNO)</span>
          </div>
          <div className="result-top">
            <span className="result-value gold-text">{cumulativeStats.gpa.toFixed(2)}</span>
          </div>
          <div className="result-details">
            <div className="detail-item">
              <span className="detail-label">Toplam AKTS</span>
              <span className="detail-value">{cumulativeStats.totalAkts}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Toplam Ders</span>
              <span className="detail-value">{cumulativeStats.selectedCount}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Toplam Kredi</span>
              <span className="detail-value">{cumulativeStats.totalCredits}</span>
            </div>
          </div>
          <div className="gpa-bar-wrap">
            <div
              className="gpa-bar"
              style={{ width: `${cumPercent}%`, background: getGPAColor(cumulativeStats.gpa) }}
              role="progressbar"
              aria-valuenow={cumulativeStats.gpa}
              aria-valuemin={0}
              aria-valuemax={4}
            />
          </div>
          <p className="gpa-letter-label">
            {cumulativeStats.gradedCount > 0 ? getGPAText(cumulativeStats.gpa) : ''}
          </p>
        </div>
      </div>
    </section>
  );
}

export default memo(GPAResultCard);
