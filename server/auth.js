import { betterAuth } from 'better-auth';
import { getPool } from './db.js';
import { isMailConfigured, sendMail } from './mail.js';

const DAY = 60 * 60 * 24;

const PRODUCTION_HOSTS = ['www.iucgpa.com.tr', 'iucgpa.com.tr', 'iuc-ce-gpa-calc.vercel.app'];

function allowedHosts() {
  const env = process.env;
  const hosts = [
    ...PRODUCTION_HOSTS,
    env.VERCEL_URL,
    env.VERCEL_BRANCH_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL,
  ];
  if (!env.VERCEL) hosts.push('localhost:*', '127.0.0.1:*');
  return hosts.filter(Boolean);
}

export const isGoogleConfigured = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export function authOptions() {
  return {
    appName: 'İÜC GPA',
    basePath: '/api/auth',
    baseURL: {
      allowedHosts: allowedHosts(),
      protocol: process.env.VERCEL ? 'https' : 'http',
    },
    secret: process.env.BETTER_AUTH_SECRET,
    database: getPool(),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: isMailConfigured()
        ? ({ user, url }) =>
            sendMail({
              to: user.email,
              subject: 'İÜC GPA şifre sıfırlama',
              text: `Yeni şifreni belirlemek için bu bağlantıyı aç (1 saat geçerli):\n\n${url}\n\nBu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.`,
            })
        : undefined,
    },
    socialProviders: isGoogleConfigured()
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},
    user: { deleteUser: { enabled: true } },
    // Notlar cihazda da durduğu için uzun oturum: kullanıcı dönem arasında düşmesin
    session: { expiresIn: 180 * DAY, updateAge: DAY, freshAge: 0 },
    rateLimit: {
      enabled: true,
      storage: 'database',
      // Kampüs ağında çok sayıda öğrenci aynı IP'den çıkar; varsayılan (10 sn'de 3) onları kilitler
      customRules: {
        '/sign-in/*': { window: 60, max: 40 },
        '/sign-up/*': { window: 60, max: 40 },
        '/get-session': { window: 60, max: 2000 },
      },
    },
    advanced: { ipAddress: { ipAddressHeaders: ['x-vercel-forwarded-for', 'x-forwarded-for'] } },
  };
}

let auth;
export function getAuth() {
  auth ??= betterAuth(authOptions());
  return auth;
}
