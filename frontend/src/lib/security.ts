// Input sanitization for frontend
export const sanitize = (str: string): string =>
  str.replace(/[<>'"&]/g, c => ({
    "<": "&lt;", ">": "&gt;",
    "'": "&#39;", '"': "&quot;",
    "&": "&amp;",
  }[c] || c));

// Validate email
export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Validate phone (Indian)
export const isValidPhone = (phone: string): boolean =>
  /^(\+91|91|0)?[6-9]\d{9}$/.test(phone.replace(/\s/g, ""));

// Password strength checker
export const checkPasswordStrength = (password: string): {
  score: number; label: string; color: string;
} => {
  let score = 0;
  if (password.length >= 8)                       score++;
  if (password.length >= 12)                      score++;
  if (/[A-Z]/.test(password))                    score++;
  if (/[a-z]/.test(password))                    score++;
  if (/\d/.test(password))                        score++;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password))  score++;

  const labels = ["Very Weak","Weak","Fair","Good","Strong","Very Strong"];
  const colors = ["#ef4444","#f97316","#eab308","#84cc16","#22c55e","#10b981"];

  return {
    score,
    label: labels[Math.min(score, 5)],
    color: colors[Math.min(score, 5)],
  };
};

// Detect if running in a secure context
export const isSecureContext = (): boolean =>
  typeof window !== "undefined" && window.isSecureContext;

// Safe localStorage wrapper
export const safeStorage = {
  get: (key: string): string | null => {
    try { return localStorage.getItem(key); }
    catch { return null; }
  },
  set: (key: string, value: string): void => {
    try { localStorage.setItem(key, value); }
    catch { console.warn("localStorage unavailable"); }
  },
  remove: (key: string): void => {
    try { localStorage.removeItem(key); }
    catch {}
  },
  clear: (): void => {
    try { localStorage.clear(); }
    catch {}
  },
};

// CSRF token generator (for forms)
export const generateCSRFToken = (): string => {
  const arr = new Uint8Array(32);
  if (typeof window !== "undefined" && window.crypto) {
    window.crypto.getRandomValues(arr);
  }
  return Array.from(arr).map(b => b.toString(16).padStart(2, "0")).join("");
};