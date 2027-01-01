/** Uygulama işareti: biri doldurulmuş üç optik form kutucuğu. */
export default function Mark({ size = 30 }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle className="mark-empty" cx="8" cy="23" r="5.6" />
      <circle className="mark-full" cx="16" cy="9" r="6.8" />
      <circle className="mark-empty" cx="24" cy="23" r="5.6" />
    </svg>
  );
}
