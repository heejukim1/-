export type MainTabKey = 'home' | 'timetable' | 'create' | 'chat' | 'profile';

export type StudyCategory = '전체' | '전공 스터디' | '시험기간 집중 모드' | '어학·자격증' | '팀플 모집';

export type AvatarVariant = 'female-flight' | 'male-cs' | 'female-sw' | 'male-ie';

export type WeekdayKey = '월' | '화' | '수' | '목' | '금';

export interface CampusZone {
  id: string;
  name: string;
  badgeText: string;
  badgeTone: 'emerald' | 'neutral' | 'indigo';
  walkMinutes: number;
  feeWon: number;
}

export interface StudyPost {
  id: string;
  category: Exclude<StudyCategory, '전체'>;
  subBadge?: string;
  isUrgent?: boolean;
  remainingSeats?: number;
  title: string;
  timeLabel: string;
  detailTimeLabel: string;
  durationMinutes: number;
  locationLabel: string;
  feeWon: number;
  feeDescription: string;
  hostDept: string;
  hostGradeYear: string;
  hostSincerityGpa?: number;
  hostNoShowCount: number;
  hostVerifiedLabel: string;
  avatarVariant: AvatarVariant;
  currentMembers: number;
  maxMembers: number;
  dayKey: WeekdayKey;
  slotStart: string;
  slotEnd: string;
  description: string;
  recommendedZones: CampusZone[];
  isBookmarked?: boolean;
  requiresHighSincerity?: boolean;
  prefersZeroNoShow?: boolean;
}

export interface ChatMessage {
  id: string;
  studyId: string;
  senderType: 'system' | 'peer' | 'me';
  senderLabel?: string;
  senderVerified?: boolean;
  avatarVariant?: AvatarVariant;
  text: string;
  timestamp: string;
}

export interface TimetableBlock {
  id: string;
  day: WeekdayKey;
  startHour: number;
  endHour: number;
  title: string;
  room: string;
  type: 'class' | 'gap' | 'study';
}

export interface CalculatedGap {
  id: string;
  day: WeekdayKey;
  startMinutes: number;
  endMinutes: number;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  durationLabel: string;
  gapKind: 'between' | 'morning' | 'afternoon' | 'allday';
  kindLabel: string;
}

export interface StudentProfile {
  name: string;
  email: string;
  studentId: string;
  department: string;
  gradeLabel: string;
  sincerityGpa: number;
  topPercentLabel: string;
  noShowCount: number;
  consecutiveAttendance: number;
  totalStudyHours: number;
  matchedCount: number;
  savedCafeWon: number;
  reviewKeywords: Array<{ tag: string; count: number }>;
  weeklyStreak: Array<{ day: WeekdayKey; status: 'done' | 'today' }>;
  avatarVariant: AvatarVariant;
}
