import { gpaLabel } from '../lib/gpa';
import Icon from './Icon';

export default function TranscriptView({ programName, semesters, effective, selections, stats, totalStats, system }) {
  return (
    <section className="transcript">
      <header className="transcript-head">
        <div>
          <h2>Not kartı</h2>
          <p>{programName}, {system === 'kredi' ? 'krediye' : "AKTS'ye"} göre hesaplandı</p>
        </div>
        <button type="button" className="btn btn-primary no-print" onClick={() => window.print()}>
          <Icon name="print" />
          PDF indir
        </button>
      </header>

      <div className="transcript-total">
        <div>
          <h3>Genel ortalama (AGNO)</h3>
          <p className="score-value">{totalStats.graded > 0 ? totalStats.gpa.toFixed(2) : '–'}</p>
          {totalStats.graded > 0 && <p className="score-label">{gpaLabel(totalStats.gpa)}</p>}
        </div>
        <dl className="totals">
          <div><dt>Toplam AKTS</dt><dd>{totalStats.akts}</dd></div>
          <div><dt>Toplam kredi</dt><dd>{totalStats.credits}</dd></div>
          <div><dt>Toplam ders</dt><dd>{totalStats.selected}</dd></div>
          <div><dt>Notlandırılan</dt><dd>{totalStats.graded}</dd></div>
        </dl>
      </div>

      {semesters.map((sem) => (
        <SemesterTable
          key={sem}
          semester={sem}
          courses={effective[sem].filter((c) => selections[c.id]?.selected)}
          selections={selections}
          stats={stats[sem]}
        />
      ))}

      <p className="disclaimer">
        Bu veriler resmî transkript yerine geçmez. Kesin bilgi için Öğrenci İşleri'ne başvur.
      </p>
    </section>
  );
}

function SemesterTable({ semester, courses, selections, stats }) {
  if (courses.length === 0) {
    return (
      <div className="term term-empty">
        <h3>{semester}. yarıyıl</h3>
        <p>Seçili ders yok</p>
      </div>
    );
  }
  return (
    <div className="term">
      <div className="term-head">
        <h3>{semester}. yarıyıl</h3>
        {stats.graded > 0 && <p>AGO <strong>{stats.gpa.toFixed(2)}</strong></p>}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Kod</th>
              <th className="t-name">Ders</th>
              <th className="t-hours"><abbr title="Teorik">T</abbr></th>
              <th className="t-hours"><abbr title="Uygulama">U</abbr></th>
              <th className="t-hours"><abbr title="Laboratuvar">L</abbr></th>
              <th>Kredi</th>
              <th>AKTS</th>
              <th>Not</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => {
              const { grade } = selections[c.id];
              return (
                <tr key={c.id}>
                  <td>{c.code}</td>
                  <td className="t-name">
                    {c.name}
                    {c.movedFrom && <span className="t-moved no-print">{c.movedFrom}. yarıyıldan</span>}
                  </td>
                  <td className="t-hours">{c.T}</td>
                  <td className="t-hours">{c.U}</td>
                  <td className="t-hours">{c.L}</td>
                  <td>{c.TK}</td>
                  <td>{c.AKTS}</td>
                  <td>{grade ? <span className="t-grade">{grade}</span> : '–'}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan="2">{stats.selected} ders</td>
              <td className="t-hours" colSpan="3" />
              <td>{stats.credits}</td>
              <td>{stats.akts}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
