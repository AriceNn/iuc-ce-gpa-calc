const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Ortalamayı, optik formdaki öğrenci numarası alanı gibi kutucuklarla kodlar. */
export default function NumberGrid({ value }) {
  const digits = value === null ? [] : value.toFixed(2).replace('.', '').split('').map(Number);
  return (
    <div className="number-grid" aria-hidden="true">
      {[0, 1, 2].map((col) => (
        <div key={col} className="number-col">
          {DIGITS.slice(0, col === 0 ? 5 : 10).map((d) => (
            <span key={d} className={digits[col] === d ? 'digit is-filled' : 'digit'}>
              {d}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
