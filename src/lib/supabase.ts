import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL: string = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY: string = 'YOUR_SUPABASE_ANON_KEY';

const isConfigured =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
  SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY' &&
  SUPABASE_URL.startsWith('http');

export const isSupabaseMockMode = !isConfigured;

let supabaseClient: SupabaseClient | null = null;

if (isConfigured) {
  try {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch {
    supabaseClient = null;
  }
}

export const supabase = supabaseClient;

/**
 * 학번/아이디 입력 시 @itc.ac.kr 도메인을 자동으로 붙여줍니다.
 * 이미 @itc.ac.kr이 포함된 경우 중복으로 붙이지 않습니다.
 */
export function normalizeInhaEmail(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed.endsWith('@itc.ac.kr')) {
    return trimmed;
  }
  if (trimmed.includes('@')) {
    const localPart = trimmed.split('@')[0];
    return localPart ? `${localPart}@itc.ac.kr` : '';
  }
  return `${trimmed}@itc.ac.kr`;
}

function mapSupabaseAuthError(error: { message?: string; status?: number }): string {
  const msg = (error.message || '').toLowerCase();
  if (
    error.status === 429 ||
    msg.includes('rate limit') ||
    msg.includes('too many requests') ||
    msg.includes('over_email_send_rate_limit') ||
    msg.includes('security purposes')
  ) {
    return '인증번호 발송 한도를 잠시 초과했어요. 1분 정도 기다린 뒤 다시 시도해 주세요.';
  }
  if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('fetch')) {
    return '네트워크 연결이 원활하지 않아요. Wi-Fi 또는 모바일 데이터를 확인한 뒤 다시 시도해 주세요.';
  }
  if (msg.includes('invalid') && msg.includes('email')) {
    return '올바른 인하공전 학번 또는 웹메일(@itc.ac.kr) 주소를 입력해 주세요.';
  }
  if (msg.includes('expired') || msg.includes('otp') || msg.includes('token')) {
    return '인증번호가 올바르지 않거나 만료되었어요. 6자리 숫자를 다시 확인해 주세요.';
  }
  return '인증 처리 중 일시적인 오류가 발생했어요. 잠시 후 다시 시도해 주세요.';
}

export interface AuthActionResult {
  ok: boolean;
  email: string;
  isMock: boolean;
  message: string;
}

export async function sendCampusOtp(rawInput: string): Promise<AuthActionResult> {
  const email = normalizeInhaEmail(rawInput);
  if (!email || email === '@itc.ac.kr') {
    return {
      ok: false,
      email: '',
      isMock: isSupabaseMockMode,
      message: '인하공전 학번 또는 웹메일 아이디를 먼저 입력해 주세요.',
    };
  }

  if (!supabase) {
    return {
      ok: true,
      email,
      isMock: true,
      message: `${email}로 6자리 인증번호를 보냈어요! (테스트 모드: 아무 6자리 숫자나 입력하면 바로 인증돼요)`,
    };
  }

  try {
    const { error } = await supabase.auth.signInWithOtp({ email });
    if (error) {
      return {
        ok: false,
        email,
        isMock: false,
        message: mapSupabaseAuthError(error),
      };
    }
    return {
      ok: true,
      email,
      isMock: false,
      message: `${email}로 6자리 인증번호를 발송했어요. 메일함을 확인해 주세요.`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'network error';
    return {
      ok: false,
      email,
      isMock: false,
      message: mapSupabaseAuthError({ message }),
    };
  }
}

export async function verifyCampusOtp(rawInput: string, token: string): Promise<AuthActionResult> {
  const email = normalizeInhaEmail(rawInput);
  const cleanToken = token.replace(/\D/g, '').slice(0, 6);

  if (!email || cleanToken.length !== 6) {
    return {
      ok: false,
      email,
      isMock: isSupabaseMockMode,
      message: '6자리 인증번호를 모두 입력해 주세요.',
    };
  }

  if (!supabase) {
    return {
      ok: true,
      email,
      isMock: true,
      message: '인하공전 재학생 인증이 완료되었어요!',
    };
  }

  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: cleanToken,
      type: 'email',
    });
    if (error || !data.session) {
      return {
        ok: false,
        email,
        isMock: false,
        message: error
          ? mapSupabaseAuthError(error)
          : '인증 세션 확인에 실패했어요. 인증번호를 다시 확인해 주세요.',
      };
    }
    return {
      ok: true,
      email,
      isMock: false,
      message: '인하공전 재학생 인증이 완료되었어요!',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'network error';
    return {
      ok: false,
      email,
      isMock: false,
      message: mapSupabaseAuthError({ message }),
    };
  }
}
