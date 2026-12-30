export type AuthProvider = 'password' | 'google';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  provider: AuthProvider;
  emailVerified: boolean;
  googleSub?: string;
  picture?: string;
  passwordHash?: string;
  passwordSalt?: string;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  initials: string;
  provider: AuthProvider;
  emailVerified: boolean;
  picture?: string;
  issuedAt: number; // epoch ms
  expiresAt: number; // epoch ms
  rememberMe: boolean;
}

export interface AuthAlert {
  type: 'success' | 'info' | 'warning' | 'danger';
  title: string;
  message: string;
}

export interface PasswordRuleResult {
  id: string;
  label: string;
  passed: boolean;
}

export interface PasswordValidation {
  rules: PasswordRuleResult[];
  score: number; // 0..5
  isValid: boolean;
  label: 'Very weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
}

export interface GoogleJwtPayload {
  iss: string;
  aud: string;
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  iat: number;
  exp: number;
}

const USERS_KEY = 'taskly_users_v1';
const SESSION_KEY = 'taskly_session_v1';
const LEGACY_AUTH_KEY = 'taskly_auth_v1';
const ATTEMPTS_KEY = 'taskly_auth_attempts_v1';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30_000; // 30 seconds
const SESSION_SHORT_MS = 2 * 60 * 60 * 1000; // 2 hours
const SESSION_REMEMBER_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// Strict email format validation
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const clean = normalizeEmail(email);
  return clean.length >= 5 && clean.length <= 254 && EMAIL_REGEX.test(clean);
}

export function isValidName(name: string): boolean {
  const clean = name.trim();
  return clean.length >= 2 && clean.length <= 80;
}

export function deriveInitials(name: string, email?: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return 'U';
}

export function validatePasswordPolicy(password: string): PasswordValidation {
  const rules: PasswordRuleResult[] = [
    { id: 'length', label: 'At least 8 characters', passed: password.length >= 8 },
    { id: 'upper', label: 'One uppercase letter (A–Z)', passed: /[A-Z]/.test(password) },
    { id: 'lower', label: 'One lowercase letter (a–z)', passed: /[a-z]/.test(password) },
    { id: 'number', label: 'One number (0–9)', passed: /\d/.test(password) },
    {
      id: 'special',
      label: 'One special character (!@#$%^&*...)',
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];
  const score = rules.filter((r) => r.passed).length;
  const labels: PasswordValidation['label'][] = [
    'Very weak',
    'Weak',
    'Fair',
    'Fair',
    'Strong',
    'Very strong',
  ];
  return {
    rules,
    score,
    isValid: score === rules.length,
    label: labels[score] ?? 'Very weak',
  };
}

// --- Web Crypto PBKDF2-SHA256 Password Hashing ---
function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function hashPassword(
  password: string,
  saltBase64?: string
): Promise<{ hash: string; salt: string }> {
  if (!window.crypto?.subtle) {
    throw new Error('Secure Web Crypto API is unavailable in this browser context (requires HTTPS or localhost).');
  }
  const saltBytes = saltBase64
    ? fromBase64(saltBase64)
    : window.crypto.getRandomValues(new Uint8Array(16));

  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations: 120_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    hash: toBase64(new Uint8Array(derivedBits)),
    salt: toBase64(saltBytes),
  };
}

export async function verifyPassword(
  password: string,
  expectedHash: string,
  salt: string
): Promise<boolean> {
  const { hash } = await hashPassword(password, salt);
  return timingSafeEqual(fromBase64(hash), fromBase64(expectedHash));
}

// --- Local User Store (hashed passwords only; never plaintext) ---
export function loadUsers(): AuthUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AuthUser[]) : [];
  } catch {
    return [];
  }
}

export function saveUsers(users: AuthUser[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
}

export function findUserByEmail(email: string): AuthUser | undefined {
  const normalized = normalizeEmail(email);
  return loadUsers().find((u) => normalizeEmail(u.email) === normalized);
}

export function upsertUser(user: AuthUser): void {
  const users = loadUsers();
  const idx = users.findIndex((u) => normalizeEmail(u.email) === normalizeEmail(user.email));
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...user };
  } else {
    users.push(user);
  }
  saveUsers(users);
}

// --- Brute-Force Attempt Tracker & Lockout ---
interface AttemptRecord {
  count: number;
  lockedUntil: number;
}

function loadAttemptsMap(): Record<string, AttemptRecord> {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, AttemptRecord>;
  } catch {
    return {};
  }
}

function saveAttemptsMap(map: Record<string, AttemptRecord>): void {
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function getLockoutStatus(email: string): {
  locked: boolean;
  remainingSeconds: number;
  attemptsUsed: number;
  attemptsLeft: number;
} {
  const key = normalizeEmail(email) || '__global__';
  const rec = loadAttemptsMap()[key];
  if (!rec) {
    return {
      locked: false,
      remainingSeconds: 0,
      attemptsUsed: 0,
      attemptsLeft: MAX_FAILED_ATTEMPTS,
    };
  }
  const now = Date.now();
  if (rec.lockedUntil > now) {
    return {
      locked: true,
      remainingSeconds: Math.ceil((rec.lockedUntil - now) / 1000),
      attemptsUsed: rec.count,
      attemptsLeft: 0,
    };
  }
  // Expired lockout resets count
  if (rec.lockedUntil > 0 && rec.lockedUntil <= now) {
    clearFailedAttempts(key);
    return {
      locked: false,
      remainingSeconds: 0,
      attemptsUsed: 0,
      attemptsLeft: MAX_FAILED_ATTEMPTS,
    };
  }
  return {
    locked: false,
    remainingSeconds: 0,
    attemptsUsed: rec.count,
    attemptsLeft: Math.max(0, MAX_FAILED_ATTEMPTS - rec.count),
  };
}

export function recordFailedAttempt(email: string): {
  locked: boolean;
  remainingSeconds: number;
  attemptsLeft: number;
} {
  const key = normalizeEmail(email) || '__global__';
  const map = loadAttemptsMap();
  const prev = map[key] ?? { count: 0, lockedUntil: 0 };
  const now = Date.now();
  const count = prev.lockedUntil > 0 && prev.lockedUntil <= now ? 1 : prev.count + 1;
  const lockedUntil = count >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_DURATION_MS : 0;
  map[key] = { count, lockedUntil };
  saveAttemptsMap(map);
  return {
    locked: lockedUntil > now,
    remainingSeconds: lockedUntil > now ? Math.ceil((lockedUntil - now) / 1000) : 0,
    attemptsLeft: Math.max(0, MAX_FAILED_ATTEMPTS - count),
  };
}

export function clearFailedAttempts(email: string): void {
  const key = normalizeEmail(email) || '__global__';
  const map = loadAttemptsMap();
  if (key in map) {
    delete map[key];
    saveAttemptsMap(map);
  }
}

// --- Strict Session Management ---
export function isSessionValid(session: unknown): session is AuthSession {
  if (!session || typeof session !== 'object') return false;
  const s = session as Partial<AuthSession>;
  if (
    typeof s.userId !== 'string' ||
    !s.userId ||
    typeof s.email !== 'string' ||
    !isValidEmail(s.email) ||
    typeof s.name !== 'string' ||
    !s.name ||
    (s.provider !== 'password' && s.provider !== 'google') ||
    typeof s.issuedAt !== 'number' ||
    typeof s.expiresAt !== 'number' ||
    typeof s.rememberMe !== 'boolean'
  ) {
    return false;
  }
  const now = Date.now();
  return s.issuedAt <= now + 60_000 && s.expiresAt > now;
}

export function createSession(user: AuthUser, rememberMe: boolean): AuthSession {
  const now = Date.now();
  const session: AuthSession = {
    userId: user.id,
    name: user.name,
    email: normalizeEmail(user.email),
    initials: user.initials || deriveInitials(user.name, user.email),
    provider: user.provider,
    emailVerified: user.emailVerified,
    picture: user.picture,
    issuedAt: now,
    expiresAt: now + (rememberMe ? SESSION_REMEMBER_MS : SESSION_SHORT_MS),
    rememberMe,
  };
  persistSession(session);
  return session;
}

export function persistSession(session: AuthSession): void {
  try {
    localStorage.removeItem(LEGACY_AUTH_KEY);
    if (session.rememberMe) {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // ignore storage errors
  }
}

export function loadValidSession(): AuthSession | null {
  try {
    localStorage.removeItem(LEGACY_AUTH_KEY);
    const rawSession = sessionStorage.getItem(SESSION_KEY);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      if (isSessionValid(parsed)) return parsed;
      sessionStorage.removeItem(SESSION_KEY);
    }
    const rawLocal = localStorage.getItem(SESSION_KEY);
    if (rawLocal) {
      const parsed = JSON.parse(rawLocal);
      if (isSessionValid(parsed)) return parsed;
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    clearSession();
  }
  return null;
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(LEGACY_AUTH_KEY);
  } catch {
    // ignore
  }
}

// --- Google ID Token JWT Decoder & Strict Claim Validator ---
function decodeBase64Url(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return atob(padded + '='.repeat(padLen));
}

export function decodeAndValidateGoogleJwt(
  credential: string,
  expectedClientId: string
): { ok: true; payload: GoogleJwtPayload } | { ok: false; error: string } {
  if (!credential || typeof credential !== 'string') {
    return { ok: false, error: 'Missing Google ID token.' };
  }
  const parts = credential.split('.');
  if (parts.length !== 3) {
    return { ok: false, error: 'Invalid Google JWT structure.' };
  }

  let payload: Partial<GoogleJwtPayload>;
  try {
    payload = JSON.parse(decodeBase64Url(parts[1])) as Partial<GoogleJwtPayload>;
  } catch {
    return { ok: false, error: 'Could not decode Google ID token payload.' };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const validIssuers = ['https://accounts.google.com', 'accounts.google.com'];

  if (!payload.iss || !validIssuers.includes(payload.iss)) {
    return { ok: false, error: 'Google token issuer (iss) verification failed.' };
  }
  if (!payload.aud || payload.aud !== expectedClientId) {
    return { ok: false, error: 'Google token audience (aud) does not match this app Client ID.' };
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    return { ok: false, error: 'Google token has expired. Please sign in again.' };
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 120) {
    return { ok: false, error: 'Google token issued-at (iat) timestamp is invalid.' };
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    return { ok: false, error: 'Google account subject identifier (sub) is missing.' };
  }
  if (!payload.email || !isValidEmail(payload.email)) {
    return { ok: false, error: 'Google account email is missing or invalid.' };
  }
  if (payload.email_verified !== true) {
    return { ok: false, error: 'Your Google email address is not verified.' };
  }

  return { ok: true, payload: payload as GoogleJwtPayload };
}
