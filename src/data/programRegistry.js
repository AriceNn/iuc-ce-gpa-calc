/* ══════════════════════════════════════════════════════
   Bölüm Kayıt Defteri — Tüm JSON müfredatlarını
   Vite import.meta.glob ile lazy indeksler
   ══════════════════════════════════════════════════════ */

// Lazy import — her JSON ayrı chunk olarak bundle'lanır
const jsonModules = import.meta.glob('./programOutputJson/*.json');

/**
 * Dosya adından okunabilir bölüm adı ve kısa id üretir.
 * "Computer_Engineering_Program.json" → id: "Computer_Engineering_Program"
 */
function fileNameToId(path) {
  const match = path.match(/\/([^/]+)\.json$/);
  return match ? match[1] : path;
}

/**
 * Dosya adından okunabilir Türkçe bölüm adı üretir.
 * Bu, JSON yüklenene kadar gösterilecek geçici isimdir.
 * JSON yüklendiğinde meta.diploma_program_adi kullanılır.
 */
function fileNameToDisplayName(id) {
  return id
    .replace(/_Program$/, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// Tüm bölümlerin registry'si
export const PROGRAM_REGISTRY = Object.entries(jsonModules).map(([path, loader]) => {
  const id = fileNameToId(path);
  return {
    id,
    displayName: fileNameToDisplayName(id),
    loader, // () => Promise<{ default: ProgramData }>
  };
}).sort((a, b) => a.displayName.localeCompare(b.displayName, 'tr'));

/**
 * ID'ye göre bir programın loader'ını döndürür.
 */
export function getProgramLoader(programId) {
  const entry = PROGRAM_REGISTRY.find((p) => p.id === programId);
  return entry?.loader ?? null;
}
