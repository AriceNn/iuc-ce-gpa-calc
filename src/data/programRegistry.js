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

const displayNameMap = {
  "Chemical_Engineering_Program": "Kimya Mühendisliği",
  "Civil_Engineering_Program": "İnşaat Mühendisliği",
  "Computer_Engineering_Program": "Bilgisayar Mühendisliği",
  "Deniz_Ulastirma_Isletme_Muhendisligi_Program": "Deniz Ulaştırma İşletme Mühendisliği",
  "Dentistry_English_Program": "Diş Hekimliği (İngilizce)",
  "Electrical-Electronics_Engineering_Program": "Elektrik-Elektronik Mühendisliği",
  "Environmental_Engineering_English_Program": "Çevre Mühendisliği (İngilizce)",
  "Industrial_Engineering_Program": "Endüstri Mühendisliği",
  "Jeofizik_Muhendisligi_Program": "Jeofizik Mühendisliği",
  "Jeoloji_Muhendisligi_Program": "Jeoloji Mühendisliği",
  "Kimya_Program": "Kimya",
  "Maden_Muhendisligi_Program": "Maden Mühendisliği",
  "Mechanical_Engineering_Program": "Makine Mühendisliği",
  "Medicine_English_Program": "Tıp (İngilizce)",
  "Medicine_Turkish_Program": "Tıp",
  "Metallurgical_and_Materials_Engineering_Program": "Metalurji ve Malzeme Mühendisliği",
  "Midwifery_Program": "Ebelik",
  "Nursing_English_Program": "Hemşirelik (İngilizce)",
  "Nursing_Program": "Hemşirelik",
  "Orman_Muhendisligi_Program": "Orman Mühendisliği",
  "Pharmacy_English_Program": "Eczacılık (İngilizce)",
  "Physiotherapy_and_Rehabilitation_Program": "Fizyoterapi ve Rehabilitasyon",
  "Veteriner_English_Program": "Veteriner Hekimliği (İngilizce)",
  "Veteriner_Program": "Veteriner Hekimliği"
};

const facultyMap = {
  "Chemical_Engineering_Program": "Mühendislik Fakültesi",
  "Civil_Engineering_Program": "Mühendislik Fakültesi",
  "Computer_Engineering_Program": "Mühendislik Fakültesi",
  "Deniz_Ulastirma_Isletme_Muhendisligi_Program": "Mühendislik Fakültesi",
  "Dentistry_English_Program": "Diş Hekimliği Fakültesi",
  "Electrical-Electronics_Engineering_Program": "Mühendislik Fakültesi",
  "Environmental_Engineering_English_Program": "Mühendislik Fakültesi",
  "Industrial_Engineering_Program": "Mühendislik Fakültesi",
  "Jeofizik_Muhendisligi_Program": "Mühendislik Fakültesi",
  "Jeoloji_Muhendisligi_Program": "Mühendislik Fakültesi",
  "Kimya_Program": "Mühendislik Fakültesi",
  "Maden_Muhendisligi_Program": "Mühendislik Fakültesi",
  "Mechanical_Engineering_Program": "Mühendislik Fakültesi",
  "Medicine_English_Program": "Cerrahpaşa Tıp Fakültesi",
  "Medicine_Turkish_Program": "Cerrahpaşa Tıp Fakültesi",
  "Metallurgical_and_Materials_Engineering_Program": "Mühendislik Fakültesi",
  "Midwifery_Program": "Sağlık Bilimleri Fakültesi",
  "Nursing_English_Program": "Florence Nightingale Hemşirelik Fakültesi",
  "Nursing_Program": "Florence Nightingale Hemşirelik Fakültesi",
  "Orman_Muhendisligi_Program": "Orman Fakültesi",
  "Pharmacy_English_Program": "Eczacılık Fakültesi",
  "Physiotherapy_and_Rehabilitation_Program": "Sağlık Bilimleri Fakültesi",
  "Veteriner_English_Program": "Veteriner Fakültesi",
  "Veteriner_Program": "Veteriner Fakültesi"
};

/**
 * Dosya adından okunabilir Türkçe bölüm adı üretir.
 */
function fileNameToDisplayName(id) {
  if (displayNameMap[id]) return displayNameMap[id];
  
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
    faculty: facultyMap[id] || "Diğer",
    loader, // () => Promise<{ default: ProgramData }>
  };
}).sort((a, b) => a.displayName.localeCompare(b.displayName, 'tr'));

export const PROGRAM_IDS = PROGRAM_REGISTRY.map((p) => p.id);

/** Fakülteye göre gruplanmış bölümler: [{ faculty, programs }] */
export const FACULTIES = [...new Set(PROGRAM_REGISTRY.map((p) => p.faculty))]
  .map((faculty) => ({ faculty, programs: PROGRAM_REGISTRY.filter((p) => p.faculty === faculty) }))
  .sort((a, b) => a.faculty.localeCompare(b.faculty, 'tr'));

/**
 * ID'ye göre bir programın loader'ını döndürür.
 */
export function getProgramLoader(programId) {
  const entry = PROGRAM_REGISTRY.find((p) => p.id === programId);
  return entry?.loader ?? null;
}
