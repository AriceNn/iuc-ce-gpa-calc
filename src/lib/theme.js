const KEY = 'gpa-calc-theme';
const root = document.documentElement;

// İlk tema index.html içindeki satır içi betikte, sayfa çizilmeden uygulanır
export function toggleTheme() {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem(KEY, next);
}
