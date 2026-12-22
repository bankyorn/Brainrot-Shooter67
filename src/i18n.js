// ข้อความสองภาษาเก็บเป็น [ไทย, อังกฤษ] แล้วเลือกด้วย tr()
import { save, store } from './save.js';
export const tr = v => (Array.isArray(v) ? v[save.lang === 'en' ? 1 : 0] : v);
export function applyLang() {
  const en = save.lang === 'en';
  document.documentElement.lang = save.lang;
  document.querySelectorAll('[data-en]').forEach(el => {
    el.dataset.th ??= el.innerHTML;
    el.innerHTML = en ? el.dataset.en : el.dataset.th;
  });
}
export function setLang(l) { save.lang = l === 'en' ? 'en' : 'th'; store(); applyLang(); }
