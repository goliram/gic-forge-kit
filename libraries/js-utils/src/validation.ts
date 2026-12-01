/** Pure validators. Angular validators in @gic-forge-kit/ngx wrap these. Empty values pass – combine with `isRequired`. */

const isEmpty = (v: unknown): boolean => v == null || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);

export const isRequired = (v: unknown): boolean => !isEmpty(v);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (v: unknown): boolean => isEmpty(v) || (typeof v === 'string' && EMAIL.test(v.trim()));

export const minLength = (min: number) => (v: unknown): boolean => isEmpty(v) || String(v).length >= min;
export const maxLength = (max: number) => (v: unknown): boolean => isEmpty(v) || String(v).length <= max;
export const matches = (re: RegExp) => (v: unknown): boolean => isEmpty(v) || re.test(String(v));

export const isNumeric = (v: unknown): boolean => isEmpty(v) || (!Number.isNaN(Number(v)) && Number.isFinite(Number(v)));
export const min = (m: number) => (v: unknown): boolean => isEmpty(v) || Number(v) >= m;
export const max = (m: number) => (v: unknown): boolean => isEmpty(v) || Number(v) <= m;

export const isUrl = (v: unknown): boolean => {
  if (isEmpty(v)) return true;
  try {
    const u = new URL(String(v));
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Password strength 0–4 (length, lower+upper, digit, symbol).
 * @example passwordStrength('Abcdef12!') // 4
 */
export function passwordStrength(value: string): 0 | 1 | 2 | 3 | 4 {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 8) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return score as 0 | 1 | 2 | 3 | 4;
}
