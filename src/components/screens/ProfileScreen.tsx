import { useState } from 'react';
import {
  BadgeCheck,
  Check,
  ChevronRight,
  Flame,
  GraduationCap,
  LogOut,
  PiggyBank,
  ScanLine,
  Settings,
  ThumbsUp,
  X,
} from 'lucide-react';
import type { StudentProfile } from '../../types/gonggang';
import { StudentAvatar } from '../Avatars';

interface ProfileScreenProps {
  profile: StudentProfile;
  onReanalyzeTimetable: () => void;
  onManageVerification: () => void;
  onSignOut: () => void;
}

export function ProfileScreen({
  profile,
  onReanalyzeTimetable,
  onManageVerification,
  onSignOut,
}: ProfileScreenProps) {
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Progress ring math (4.42 / 4.5)
  const radius = 37;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, profile.sincerityGpa / 4.5);
  const strokeDashoffset = circumference * (1 - ratio);

  return (
    <div className="flex flex-col h-full bg-[#F6F7FB] relative">
      {/* Top Header */}
      <header className="px-4 pt-4 pb-2.5 flex items-center justify-between shrink-0 bg-[#F6F7FB]">
        <h1 className="text-[20px] font-extrabold tracking-tight text-slate-900">
          마이 공강 프로필
        </h1>
        <button
          type="button"
          onClick={() => setShowSettingsModal(true)}
          aria-label="설정 열기"
          className="w-9 h-9 rounded-full hover:bg-white flex items-center justify-center text-slate-800 transition-colors cursor-pointer"
        >
          <Settings className="w-[21px] h-[21px]" strokeWidth={2} />
        </button>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto mobile-scroll px-4 pb-5 space-y-3.5">
        {/* Card 1: Profile Identity */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.035)] flex items-center gap-3.5">
          <StudentAvatar
            variant={profile.avatarVariant}
            size={68}
            className="ring-3 ring-indigo-100 shrink-0"
          />

          <div className="min-w-0 space-y-1.5">
            <h2 className="text-[19px] font-extrabold text-slate-900 leading-none">
              {profile.name}
            </h2>

            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#047857] text-[11px] font-bold max-w-full">
              <span className="w-3.5 h-3.5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
                <Check className="w-2.5 h-2.5" strokeWidth={3} />
              </span>
              <span className="truncate">인하공전 재학생 인증됨 (@itc.ac.kr)</span>
            </div>

            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F46E5] text-[11px] font-bold">
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{profile.gradeLabel}</span>
            </div>
          </div>
        </section>

        {/* Card 2: Sincerity GPA & Behavioral Metrics */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.035)] flex items-center gap-4">
          {/* Left Ring */}
          <div className="flex flex-col items-center shrink-0">
            <div className="relative w-[92px] h-[92px] flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 92 92">
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="#EEF2FF"
                  strokeWidth="8"
                />
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="#4F46E5"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10.5px] font-semibold text-slate-500">성실학점</span>
                <span className="text-[19px] font-extrabold text-[#4F46E5] leading-tight tabular-nums">
                  {profile.sincerityGpa.toFixed(2)}
                </span>
                <span className="text-[10.5px] font-medium text-slate-400 tabular-nums">/ 4.5</span>
              </div>
            </div>

            <span className="mt-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] text-[10.5px] font-bold">
              {profile.topPercentLabel}
            </span>
          </div>

          <div className="w-px self-stretch bg-slate-100" />

          {/* Right 3 Metric Rows */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="bg-[#ECFDF5] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[12px] font-bold text-[#047857] tabular-nums">
                노쇼 {profile.noShowCount}회
              </span>
              <span className="text-[11.5px] font-bold text-[#059669] tabular-nums whitespace-nowrap">
                연속 {profile.consecutiveAttendance}회 출석
              </span>
            </div>

            <div className="bg-[#F8FAFC] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-slate-500">누적 스터디</span>
              <span className="text-[13px] font-extrabold text-slate-900 tabular-nums">
                {profile.totalStudyHours}시간
              </span>
            </div>

            <div className="bg-[#F8FAFC] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-slate-500">매칭 성사</span>
              <span className="text-[13px] font-extrabold text-slate-900 tabular-nums">
                {profile.matchedCount}건
              </span>
            </div>
          </div>
        </section>

        {/* Card 3: Peer Review Keywords */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.035)] space-y-3">
          <div className="flex items-center gap-1.5">
            <ThumbsUp className="w-4 h-4 text-[#4F46E5]" strokeWidth={2.2} />
            <h2 className="text-[14px] font-extrabold text-slate-900">
              함께한 학우들이 남긴 키워드
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {profile.reviewKeywords.map((kw) => (
              <span
                key={kw.tag}
                className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 tabular-nums"
              >
                {kw.tag} <span className="font-bold text-slate-900">{kw.count}</span>
              </span>
            ))}
          </div>
        </section>

        {/* Card 4: Cafe Cost Savings & Weekly Streak */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.035)] space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#FFF1EE] text-[#FF5A36] flex items-center justify-center shrink-0">
              <PiggyBank className="w-4.5 h-4.5" strokeWidth={2.2} />
            </div>
            <p className="text-[13px] font-medium text-slate-700 leading-snug">
              이번 달 교내 무료 공간 활용으로 카페비 약{' '}
              <strong className="font-extrabold text-slate-900 tabular-nums">
                {profile.savedCafeWon.toLocaleString()}원
              </strong>
              을 아꼈어요!
            </p>
          </div>

          <div className="bg-[#F8FAFC] rounded-2xl p-3 grid grid-cols-5 gap-2 text-center">
            {profile.weeklyStreak.map((item) => (
              <div key={item.day} className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-white ${
                    item.status === 'today' ? 'bg-[#FF5A36]' : 'bg-[#4F46E5]'
                  }`}
                >
                  {item.status === 'today' ? (
                    <Flame className="w-4.5 h-4.5 text-slate-950" fill="#111827" />
                  ) : (
                    <Check className="w-4.5 h-4.5" strokeWidth={3} />
                  )}
                </div>
                <span className="text-[11.5px] font-semibold text-slate-600">{item.day}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Card 5: Bottom Action List */}
        <section className="bg-white rounded-[20px] border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.035)] overflow-hidden">
          <button
            type="button"
            onClick={onReanalyzeTimetable}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <ScanLine className="w-4.5 h-4.5 text-[#4F46E5]" strokeWidth={2.2} />
              <span className="text-[13.5px] font-bold text-slate-900">
                시간표 이미지 다시 분석하기
              </span>
            </div>
            <ChevronRight className="w-4.5 h-4.5 text-slate-400" />
          </button>

          <div className="h-px bg-slate-100 mx-4" />

          <button
            type="button"
            onClick={onManageVerification}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <BadgeCheck className="w-4.5 h-4.5 text-[#10B981]" strokeWidth={2.2} />
              <span className="text-[13.5px] font-bold text-slate-900">
                웹메일·학생증 인증 관리
              </span>
            </div>
            <ChevronRight className="w-4.5 h-4.5 text-slate-400" />
          </button>
        </section>
      </div>

      {/* Settings Sheet */}
      {showSettingsModal && (
        <div className="absolute inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-slate-900">계정 및 알림 설정</h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl p-3.5 text-[12.5px] space-y-1">
              <p className="font-bold text-slate-800">인증된 학교 웹메일</p>
              <p className="text-[#4F46E5] font-semibold">{profile.email}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowSettingsModal(false);
                onSignOut();
              }}
              className="w-full py-3 rounded-2xl bg-[#FFF1EE] text-[#C2410C] text-[13.5px] font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>로그아웃 및 온보딩 화면으로 이동</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
