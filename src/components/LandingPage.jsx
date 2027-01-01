import { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { FACULTIES } from '../data/programRegistry';
import { computeStats, EMPTY_SELECTION, gpaLabel } from '../lib/gpa';
import { readProgram } from '../lib/storage';
import GradeBubbles from './GradeBubbles';
import Mark from './Mark';
import NumberGrid from './NumberGrid';

// Bilgisayar Mühendisliği 1. yarıyıldan gerçek dersler
const SAMPLE = [
  { id: 'BIMU1059', name: 'CALCULUS', TK: 5, AKTS: 6 },
  { id: 'BIMU1900', name: 'FİZİK I', TK: 4, AKTS: 6 },
  { id: 'BIMU1017', name: 'DISCRETE MATHEMATICS', TK: 3, AKTS: 5 },
];

export default function LandingPage() {
  const [params] = useSearchParams();
  const [selections, setSelections] = useState({
    BIMU1059: { selected: true, grade: 'BB' },
    BIMU1900: { selected: true, grade: 'BA' },
    BIMU1017: { selected: true, grade: 'AA' },
  });

  // Bölümünü seçmiş kullanıcı doğrudan notlarına gider; logoya basıp geldiyse ana sayfada kalır
  if (readProgram() && !params.has('anasayfa')) return <Navigate to="/app" replace />;

  const stats = computeStats(SAMPLE, selections, 'akts');
  const hasGrade = stats.graded > 0;

  return (
    <div className="landing">
      <header className="landing-top">
        <span className="brand"><Mark /><span>İÜC GPA</span></span>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>Notunu işaretle, ortalaman çıksın.</h1>
            <p>
              İstanbul Üniversitesi-Cerrahpaşa'nın 24 bölümünün 2025-2026 müfredatı hazır. Dersinin yanındaki harfi
              işaretle; dönem ortalaman ve AGNO'n anında hesaplansın.
            </p>
            <Link className="btn btn-primary btn-large" to="/app">Notlarını gir</Link>
          </div>

          <div className="demo" aria-label="Deneme formu">
            <div className="demo-rows">
              {SAMPLE.map((course) => {
                const { grade } = selections[course.id] ?? EMPTY_SELECTION;
                return (
                  <div key={course.id} className={grade ? 'demo-row is-graded' : 'demo-row'}>
                    <p>{course.name} <span>{course.AKTS} AKTS</span></p>
                    <GradeBubbles
                      course={course}
                      grade={grade}
                      onChange={(g) => setSelections((s) => ({ ...s, [course.id]: { selected: true, grade: g } }))}
                    />
                  </div>
                );
              })}
            </div>
            <div className="demo-score">
              <div>
                <h2>Dönem ortalaması</h2>
                <output className="score-value">{hasGrade ? stats.gpa.toFixed(2) : '–'}</output>
                <p className="score-label">{hasGrade ? gpaLabel(stats.gpa) : 'Bir harf notu işaretle'}</p>
              </div>
              <NumberGrid value={hasGrade ? stats.gpa : null} />
            </div>
          </div>
        </section>

        <section className="facts" aria-label="Nasıl çalışır">
          <div>
            <h2>Notların sende kalır</h2>
            <p>Hesap yok, kayıt yok. Notların yalnızca kendi cihazında saklanır.</p>
          </div>
          <div>
            <h2>İnternet yokken de açılır</h2>
            <p>Bir kez girdikten sonra sayfa ve tüm müfredatlar cihazında kalır.</p>
          </div>
          <div>
            <h2>Dersi istediğin döneme taşı</h2>
            <p>Alttan veya üstten aldığın dersi ara, aldığın döneme ekle. Not kartın PDF olarak hazır.</p>
          </div>
        </section>

        <section className="programs" aria-label="Bölümler">
          <h2>Bölümünle başla</h2>
          <div className="programs-list">
            {FACULTIES.map(({ faculty, programs }) => (
              <div key={faculty}>
                <h3>{faculty}</h3>
                <ul>
                  {programs.map((p) => (
                    <li key={p.id}><Link to={`/app?bolum=${p.id}`}>{p.displayName}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>“To be The best”</p>
        <p>Coded by AriceN © {new Date().getFullYear()}. Tüm hakları saklıdır. Üniversitenin resmî uygulaması değildir.</p>
      </footer>
    </div>
  );
}
