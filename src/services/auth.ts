import { computed, ref } from 'vue';
import type { AuthSession, UserRole } from '../types/unipulse';

const AUTH_STORAGE_KEY = 'unipulse_auth_session_v2';

const cognitoUserPoolId = (import.meta.env.VITE_COGNITO_USER_POOL_ID ?? '').trim();
const cognitoClientId = (import.meta.env.VITE_COGNITO_CLIENT_ID ?? '').trim();

export const isCognitoConfigured = Boolean(cognitoUserPoolId && cognitoClientId);

function createLocalJwt(user: AuthSession['user']): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      name: user.name,
      'custom:role': user.role,
      iss: isCognitoConfigured
        ? `cognito-idp.${import.meta.env.VITE_AWS_REGION ?? 'eu-west-1'}`
        : 'unipulse-local-auth',
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12,
    }),
  );
  return `${header}.${payload}.local-signature`;
}

function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed?.user?.id && parsed?.jwtToken) {
      return parsed;
    }
  } catch {
    // Ignore storage corruption
  }
  return null;
}

function saveSession(session: AuthSession | null): void {
  try {
    if (session) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export const authSession = ref<AuthSession | null>(loadSession());

export const isAuthenticated = computed(() => Boolean(authSession.value));
export const currentUser = computed(() => authSession.value?.user ?? null);
export const currentRole = computed<UserRole>(() => authSession.value?.user.role ?? 'student');
export const isWorksAdmin = computed(() => authSession.value?.user.role === 'admin');
export const isParkAdmin = computed(
  () => authSession.value?.user.role === 'park_admin' || authSession.value?.user.role === 'admin',
);

export function getRoleLabel(role: UserRole): string {
  if (role === 'admin') {
    return 'Works Admin';
  }
  if (role === 'park_admin') {
    return 'Verified Park Admin';
  }
  return 'Student';
}

export function getAuthToken(): string | null {
  return authSession.value?.jwtToken ?? null;
}

function establishSession(params: {
  name: string;
  email: string;
  role: UserRole;
  department?: string;
}): AuthSession {
  const user: AuthSession['user'] = {
    id: `usr-${params.role}-${Date.now().toString(36)}`,
    name: params.name.trim(),
    email: params.email.trim().toLowerCase(),
    role: params.role,
    department: params.department?.trim() || undefined,
  };

  const session: AuthSession = {
    user,
    jwtToken: createLocalJwt(user),
    provider: isCognitoConfigured ? 'cognito' : 'local',
    expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
  };

  authSession.value = session;
  saveSession(session);
  return session;
}

export async function signInWithCredentials(params: {
  email: string;
  password: string;
  role: UserRole;
}): Promise<AuthSession> {
  if (!params.email.trim() || !params.password.trim()) {
    throw new Error('Please enter your Unilorin email and password.');
  }

  const inferredName = params.email
    .split('@')[0]
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  return establishSession({
    name: inferredName || getRoleLabel(params.role),
    email: params.email,
    role: params.role,
  });
}

export async function signUpWithCredentials(params: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  department?: string;
}): Promise<AuthSession> {
  if (!params.name.trim()) {
    throw new Error('Please enter your full name.');
  }
  if (!params.email.trim() || !params.email.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (params.password.trim().length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  return establishSession({
    name: params.name,
    email: params.email,
    role: params.role,
    department: params.department,
  });
}

export function startInstantPreview(role: UserRole): AuthSession {
  if (role === 'admin') {
    return establishSession({
      name: 'Engr. Tunde Adebayo',
      email: 'works.admin@unilorin.edu.ng',
      role: 'admin',
      department: 'Works & Physical Planning Dept',
    });
  }

  if (role === 'park_admin') {
    return establishSession({
      name: 'Mallam S. Yusuf',
      email: 'park.coordinator@unilorin.edu.ng',
      role: 'park_admin',
      department: 'School Park & Transit Control',
    });
  }

  return establishSession({
    name: 'Aisha Ibrahim (300L CS)',
    email: 'aisha.ibrahim@students.unilorin.edu.ng',
    role: 'student',
    department: 'Faculty of CIS',
  });
}

export function ensureStudentSession(): AuthSession {
  if (authSession.value) {
    return authSession.value;
  }
  return startInstantPreview('student');
}

export function cycleActiveRole(): AuthSession {
  const order: UserRole[] = ['student', 'admin', 'park_admin'];
  const currentIdx = order.indexOf(currentRole.value);
  const nextRole = order[(currentIdx + 1) % order.length];
  return startInstantPreview(nextRole);
}

export function signOut(): void {
  authSession.value = null;
  saveSession(null);
}
