import { useMemo } from 'react';
import { GRADE_MAP } from '../data/gradeMap';

function getGPAColor(gpa) {
  if (gpa >= 3.5) return '#22c55e';
  if (gpa >= 3.0) return '#4ade80';
  if (gpa >= 2.5) return '#d5a940';
  if (gpa >= 2.0) return '#fb923c';
  if (gpa >= 1.0) return '#f97316';
  return '#ef4444';
}

function getGPAText(gpa) {
  if (gpa >= 3.50) return '🎓 Yüksek Onur';
  if (gpa >= 3.00) return '⭐ Onur Öğrencisi';
  if (gpa >= 2.50) return '✅ Başarılı';
  if (gpa >= 2.00) return '📘 Orta';
  if (gpa >= 1.50) return '⚠️ Koşullu';
  if (gpa >= 1.00) return '🔻 Düşük';
  if (gpa > 0) return '❌ Başarısız';
  return '';
}

/**
 * Not Kartı (Transkript) Görünümü
 * Dönem dönem ders listesi, not bilgisi, AGO ve AGNO
 */
export default function TranscriptView({ curriculum, semesterNumbers, selections, courseOverrides, calculationSystem }) {
  // Effective curriculum = course overrides uygulanmış hali
  const effectiveCurriculum = useMemo(() => {
    const result = {};
    semesterNumbers.forEach((sem) => {
      result[sem] = [];
    });

    // Tüm dersleri yerleştir
    Object.entries(curriculum).forEach(([semStr, courses]) => {
      const sem = Number(semStr);
      courses.forEach((course) => {
        const override = courseOverrides[course.code];
        const targetSem = override ? override.targetSemester : sem;
        if (result[targetSem]) {
          result[targetSem].push({
            ...course,
            movedFrom: override ? sem : null,
          });
        } else {
          // Hedef dönem yoksa (edge case) orijinal dönemde bırak
          if (result[sem]) {
            result[sem].push({ ...course, movedFrom: null });
          }
        }
      });
    });

    return result;
  }, [curriculum, semesterNumbers, courseOverrides]);

  // Dönem bazlı istatistikler
  const semesterStats = useMemo(() => {
    const stats = {};
    semesterNumbers.forEach((sem) => {
      const courses = effectiveCurriculum[sem] || [];
      let weightedSum = 0;
      let totalAkts = 0;
      let gpaWeight = 0;
      let totalCredits = 0;
      let gradedCount = 0;
      let selectedCount = 0;

      courses.forEach((course) => {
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
      stats[sem] = { gpa, totalAkts, totalCredits, gradedCount, selectedCount };
    });
    return stats;
  }, [effectiveCurriculum, semesterNumbers, selections, calculationSystem]);

  // AGNO (Genel Ortalama)
  const agno = useMemo(() => {
    let weightedSum = 0;
    let totalAkts = 0;
    let gpaWeight = 0;
    let totalCredits = 0;
    let gradedCount = 0;
    let selectedCount = 0;

    Object.values(effectiveCurriculum).forEach((courses) => {
      courses.forEach((course) => {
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
    return { gpa, totalAkts, totalCredits, gradedCount, selectedCount };
  }, [effectiveCurriculum, selections, calculationSystem]);

  return (
    <div className="transcript-view">
      <div className="transcript-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
          <div>
            <h2 className="transcript-title">Not Kartı (Transkript)</h2>
            <p className="transcript-subtitle">Genel Akademik Not Ortalaması ve Dönem İstatistikleri</p>
          </div>
          <button 
            className="print-btn" 
            onClick={() => window.print()}
            title="PDF Olarak Kaydet / Yazdır"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9"></polyline>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
              <rect x="6" y="14" width="12" height="8"></rect>
            </svg>
            PDF İndir
          </button>
        </div>
      </div>

      <div className="transcript-semesters">
        {semesterNumbers.map((sem) => {
          const courses = effectiveCurriculum[sem] || [];
          const stats = semesterStats[sem];
          const hasCourses = courses.some((c) => selections[c.code]?.selected);

          return (
            <div key={sem} className={`transcript-semester ${hasCourses ? '' : 'transcript-semester-empty'}`}>
              <div className="transcript-sem-header">
                <h3 className="transcript-sem-title">{sem}. Yarıyıl</h3>
                {stats.gradedCount > 0 && (
                  <div className="transcript-sem-gpa">
                    <span className="transcript-ago-label">AGO:</span>
                    <span className="transcript-ago-value" style={{ color: getGPAColor(stats.gpa) }}>
                      {stats.gpa.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>

              {hasCourses ? (
                <div className="transcript-table-wrap">
                  <table className="transcript-table">
                    <thead>
                      <tr>
                        <th className="tt-code">Ders Kodu</th>
                        <th className="tt-name">Ders Adı</th>
                        <th className="tt-num">T</th>
                        <th className="tt-num">U</th>
                        <th className="tt-num">L</th>
                        <th className="tt-num">TK</th>
                        <th className="tt-num">AKTS</th>
                        <th className="tt-grade">Not</th>
                      </tr>
                    </thead>
                    <tbody>
                      {courses.map((course) => {
                        const sel = selections[course.code];
                        if (!sel?.selected) return null;
                        const grade = sel.grade || '';
                        const gradeInfo = GRADE_MAP[grade];
                        const hasGrade = grade !== '';

                        return (
                          <tr key={course.code} className={hasGrade ? '' : 'transcript-no-grade'}>
                            <td className="tt-code">
                              {course.code}
                              {course.movedFrom && (
                                <span className="tt-moved" title={`${course.movedFrom}. dönemden taşındı`}>↗</span>
                              )}
                            </td>
                            <td className="tt-name">{course.name}</td>
                            <td className="tt-num">{course.T}</td>
                            <td className="tt-num">{course.U}</td>
                            <td className="tt-num">{course.L}</td>
                            <td className="tt-num">{course.TK}</td>
                            <td className="tt-num">{course.AKTS}</td>
                            <td className="tt-grade">
                              {hasGrade ? (
                                <span className="tt-grade-badge" style={{ color: gradeInfo?.point === null ? getGPAColor(4.0) : getGPAColor(gradeInfo.point) }}>
                                  {grade}
                                </span>
                              ) : (
                                <span className="tt-grade-empty">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div className="transcript-sem-summary">
                    <span>AKTS: <strong>{stats.totalAkts}</strong></span>
                    <span>Kredi: <strong>{stats.totalCredits}</strong></span>
                    <span>Ders: <strong>{stats.selectedCount}</strong></span>
                  </div>
                </div>
              ) : (
                <p className="transcript-sem-placeholder">Seçili ders yok</p>
              )}
            </div>
          );
        })}
      </div>

      {/* AGNO Özet */}
      <div className="transcript-agno">
        <div className="agno-card">
          <div className="agno-header">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 10 3 12 0v-5" />
            </svg>
            <span>Genel Not Ortalaması (AGNO)</span>
          </div>
          <div className="agno-value" style={{ color: agno.gradedCount > 0 ? getGPAColor(agno.gpa) : undefined }}>
            {agno.gradedCount > 0 ? agno.gpa.toFixed(2) : '—'}
          </div>
          {agno.gradedCount > 0 && (
            <div className="agno-text">{getGPAText(agno.gpa)}</div>
          )}
          <div className="agno-stats">
            <div className="agno-stat">
              <span className="agno-stat-label">Toplam AKTS</span>
              <span className="agno-stat-value">{agno.totalAkts}</span>
            </div>
            <div className="agno-stat">
              <span className="agno-stat-label">Toplam Kredi</span>
              <span className="agno-stat-value">{agno.totalCredits}</span>
            </div>
            <div className="agno-stat">
              <span className="agno-stat-label">Toplam Ders</span>
              <span className="agno-stat-value">{agno.selectedCount}</span>
            </div>
            <div className="agno-stat">
              <span className="agno-stat-label">Notlandırılan</span>
              <span className="agno-stat-value">{agno.gradedCount}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Uyarı Mesajı */}
      <div className="transcript-disclaimer">
        * Bu veriler kesin transkript yerine geçmez. Kesin veriler için Öğrenci İşleri'ne başvurun.
      </div>
    </div>
  );
}
