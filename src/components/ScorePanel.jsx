import { gpaLabel } from '../lib/gpa';
import NumberGrid from './NumberGrid';

const show = (stats) => (stats.graded > 0 ? stats.gpa.toFixed(2) : '–');

export default function ScorePanel({ semester, semesterStats, totalStats, system, onSystemChange }) {
  return (
    <aside className="score" id="ortalama" aria-label="Ortalamalar">
      <div className="score-main">
        <div>
          <h2>Genel ortalama (AGNO)</h2>
          <output className="score-value">{show(totalStats)}</output>
          <p className="score-label">{totalStats.graded > 0 ? gpaLabel(totalStats.gpa) : 'Bir harf notu işaretle'}</p>
        </div>
        <NumberGrid value={totalStats.graded > 0 ? totalStats.gpa : null} />
      </div>
      <Totals stats={totalStats} />

      <div className="score-semester">
        <h2>{semester}. yarıyıl (AGO)</h2>
        <output className="score-value score-value-small">{show(semesterStats)}</output>
        {semesterStats.graded > 0 && <p className="score-label">{gpaLabel(semesterStats.gpa)}</p>}
      </div>
      <Totals stats={semesterStats} />

      <fieldset className="score-system">
        <legend>Ağırlık</legend>
        <div className="segmented">
          {[['akts', "AKTS'ye göre"], ['kredi', 'Krediye göre']].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={system === value} onClick={() => onSystemChange(value)}>
              {label}
            </button>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}

function Totals({ stats }) {
  return (
    <dl className="totals">
      <div><dt>AKTS</dt><dd>{stats.akts}</dd></div>
      <div><dt>Kredi</dt><dd>{stats.credits}</dd></div>
      <div><dt>Ders</dt><dd>{stats.selected}</dd></div>
    </dl>
  );
}

/** Mobilde ekranın altında sabit duran özet. */
export function ScoreBar({ semester, semesterStats, totalStats }) {
  return (
    <a className="score-bar" href="#ortalama">
      <span>{semester}. yarıyıl <strong>{show(semesterStats)}</strong></span>
      <span>Genel (AGNO) <strong>{show(totalStats)}</strong></span>
    </a>
  );
}
