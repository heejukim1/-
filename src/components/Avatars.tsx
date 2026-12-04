import type { AvatarVariant } from '../types/gonggang';

interface StudentAvatarProps {
  variant: AvatarVariant;
  size?: number;
  className?: string;
}

export function StudentAvatar({ variant, size = 36, className = '' }: StudentAvatarProps) {
  if (variant === 'female-flight') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`rounded-full shrink-0 ${className}`}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="32" fill="#EEF2FF" />
        <path d="M16 58C16 48 23 42 32 42C41 42 48 48 48 58" fill="#F8FAFC" />
        <path d="M24 44L32 54L40 44" fill="#FDE68A" />
        <path d="M20 28C20 19 25 14 32 14C39 14 44 19 44 28V35H20V28Z" fill="#3B2F2F" />
        <circle cx="32" cy="29" r="10" fill="#FDE2C8" />
        <path d="M22 25C24 18 30 16 36 17C41 18 43 22 43 25C39 22 27 21 22 25Z" fill="#3B2F2F" />
        <circle cx="28.5" cy="29.5" r="1.3" fill="#1F2937" />
        <circle cx="35.5" cy="29.5" r="1.3" fill="#1F2937" />
        <path d="M29.5 34C31 35.3 33 35.3 34.5 34" stroke="#B45309" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'female-sw') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`rounded-full shrink-0 ${className}`}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="32" fill="#FFF1EE" />
        <path d="M15 58C15 47 22 41 32 41C42 41 49 47 49 58" fill="#4F46E5" />
        <path d="M19 29C19 18 25 13 32 13C39 13 45 18 45 29V40H19V29Z" fill="#1E293B" />
        <circle cx="32" cy="29" r="10" fill="#FDE2C8" />
        <path d="M22 24C25 18 39 18 42 24C37 21 27 21 22 24Z" fill="#1E293B" />
        <circle cx="28.5" cy="29.5" r="1.3" fill="#1F2937" />
        <circle cx="35.5" cy="29.5" r="1.3" fill="#1F2937" />
        <path d="M29.5 34C31 35.2 33 35.2 34.5 34" stroke="#C2410C" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === 'male-ie') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={`rounded-full shrink-0 ${className}`}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="32" fill="#ECFDF5" />
        <path d="M16 58C16 48 23 42 32 42C41 42 48 48 48 58" fill="#334155" />
        <circle cx="32" cy="29" r="10" fill="#FCD9B6" />
        <path d="M21 27C21 19 26 14 32 14C39 14 43 19 43 27C39 22 26 22 21 27Z" fill="#1F2937" />
        <rect x="25.5" y="27" width="5" height="4" rx="1.5" stroke="#334155" strokeWidth="1.2" />
        <rect x="33.5" y="27" width="5" height="4" rx="1.5" stroke="#334155" strokeWidth="1.2" />
        <path d="M30.5 29H33.5" stroke="#334155" strokeWidth="1.2" />
        <path d="M29.5 34C31 35.2 33 35.2 34.5 34" stroke="#9A3412" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  // Default: male-cs (Hoodie Inha student matching screenshot 3 & 6)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`rounded-full shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="32" fill="#DCE4FA" />
      <rect x="10" y="16" width="8" height="22" rx="1.5" fill="#C7D2FE" />
      <rect x="46" y="14" width="9" height="24" rx="1.5" fill="#C7D2FE" />
      <path d="M14 58C14 47 22 41 32 41C42 41 50 47 50 58" fill="#64748B" />
      <path d="M23 42C26 45 38 45 41 42" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="28" y1="45" x2="28" y2="53" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="36" y1="45" x2="36" y2="53" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="29" y="37" width="6" height="6" rx="2" fill="#FDE2C8" />
      <circle cx="32" cy="28" r="10.5" fill="#FDE2C8" />
      <path
        d="M21 26C21 18 26 14 32 14C39 14 43 19 43 26C40 21 34 20 29 21C25 22 23 24 21 26Z"
        fill="#1E293B"
      />
      <circle cx="28.5" cy="28.5" r="1.3" fill="#0F172A" />
      <circle cx="35.5" cy="28.5" r="1.3" fill="#0F172A" />
      <path d="M29.5 33C31 34.4 33 34.4 34.5 33" stroke="#B45309" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
