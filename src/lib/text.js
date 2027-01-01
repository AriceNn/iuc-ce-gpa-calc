const MAP = { ı: 'i', ş: 's', ğ: 'g', ü: 'u', ö: 'o', ç: 'c', â: 'a', î: 'i', û: 'u' };

/** "BİLGİSAYAR", "bilgisayar" ve "bılgısayar" aramada eşleşsin. */
export function fold(text) {
  return text
    .toLocaleLowerCase('tr')
    .replace(/[ışğüöçâîû]/g, (ch) => MAP[ch])
    .replace(/\s+/g, ' ')
    .trim();
}
