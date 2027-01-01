const TIMEOUT = 12000;

const MESSAGES = {
  INVALID_EMAIL_OR_PASSWORD: 'E-posta veya şifre hatalı.',
  USER_ALREADY_EXISTS: 'Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.',
  INVALID_EMAIL: 'Geçerli bir e-posta adresi yaz.',
  PASSWORD_TOO_SHORT: 'Şifre en az 8 karakter olmalı.',
  PASSWORD_TOO_LONG: 'Şifre en fazla 128 karakter olabilir.',
  INVALID_TOKEN: 'Sıfırlama bağlantısının süresi dolmuş. Yeni bir bağlantı iste.',
  RESET_PASSWORD_DISABLED: 'Şifre sıfırlama şu an kullanılamıyor.',
};

export class ApiError extends Error {
  /** @param {'offline'|'expired'|'rejected'} kind */
  constructor(kind, message) {
    super(message);
    this.kind = kind;
  }
}

const offline = () =>
  new ApiError('offline', 'Sunucuya ulaşılamıyor. Notların bu cihazda kayıtlı, sonra tekrar dene.');

/** Hata türleri: offline → sunucu yok/uyanıyor, expired → oturum bitti, rejected → istek reddedildi */
export async function api(path, { body, method = body ? 'POST' : 'GET' } = {}) {
  let res;
  let data;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT),
    });
    // JSON olmayan yanıt (proxy sayfası, statik barındırma) da "sunucu yok" demektir
    data = await res.json();
  } catch {
    throw offline();
  }
  if (res.ok) return data;
  if (res.status >= 500) throw offline();
  if (res.status === 429) throw new ApiError('rejected', 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.');
  const message = MESSAGES[data?.code] ?? 'İşlem tamamlanamadı. Bilgileri kontrol edip tekrar dene.';
  throw new ApiError(res.status === 401 && !MESSAGES[data?.code] ? 'expired' : 'rejected', message);
}
