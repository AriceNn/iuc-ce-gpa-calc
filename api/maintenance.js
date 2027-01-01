import { handleSchedule } from '@vercel/schedules';
import { runMaintenance } from '../server/maintenance.js';

// Yalnızca Vercel'in zamanlayıcısı çağırabilir (vercel.json → schedules)
export const POST = handleSchedule(async () => {
  console.log('Bakım:', JSON.stringify(await runMaintenance()));
});
