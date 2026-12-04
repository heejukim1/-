import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  MapPin,
  Receipt,
  Send,
  Sparkles,
} from 'lucide-react';
import type { ChatMessage, StudyPost } from '../../types/gonggang';
import { StudentAvatar } from '../Avatars';

interface TeamChatScreenProps {
  study: StudyPost;
  messages: ChatMessage[];
  hasPledged: boolean;
  joinedCount: number;
  onBack: () => void;
  onPledgeAttendance: () => void;
  onSendMessage: (text: string) => void;
}

const WEEKDAY_ORDER: Array<'월' | '화' | '수' | '목' | '금'> = ['월', '화', '수', '목', '금'];

export function TeamChatScreen({
  study,
  messages,
  hasPledged,
  joinedCount,
  onBack,
  onPledgeAttendance,
  onSendMessage,
}: TeamChatScreenProps) {
  const [draft, setDraft] = useState('');
  const [showSplitInfo, setShowSplitInfo] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, study.id]);

  // Dynamic pledge metrics per study
  const memberDenominator = Math.max(study.currentMembers, 1);
  const pledgedCount = hasPledged ? memberDenominator : Math.max(1, memberDenominator - 1);
  const pledgePercent = Math.round((pledgedCount / memberDenominator) * 100);

  // Dynamic settlement card per study
  const hasPaidRoom = study.feeWon > 0;
  const totalRoomCost = hasPaidRoom ? study.feeWon * study.maxMembers : 6000;
  const perPersonCost = hasPaidRoom
    ? study.feeWon
    : Math.round(totalRoomCost / Math.max(study.maxMembers, 1));

  const shortLocation = study.locationLabel
    .replace('인하공전 ', '')
    .replace(' 스터디존', '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setDraft('');
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F7FB]">
      {/* Top Header */}
      <header className="px-3 pt-4 pb-2.5 bg-white border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="채팅방 목록으로 돌아가기"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2.2} />
          </button>

          <div className="min-w-0">
            <h1 className="text-[14.5px] font-extrabold text-slate-900 truncate">
              {study.title} ({study.currentMembers}/{study.maxMembers}명)
            </h1>
            <p className="flex items-center gap-1 text-[11.5px] text-slate-500 truncate">
              <MapPin className="w-3 h-3 text-[#4F46E5] shrink-0" />
              <span className="truncate">{shortLocation}</span>
              {joinedCount > 1 && (
                <span className="text-slate-400 shrink-0">· 채팅방 {joinedCount}개</span>
              )}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F46E5] text-[11px] font-bold shrink-0 whitespace-nowrap">
          <CalendarCheck className="w-3.5 h-3.5" />
          매칭 완료
        </span>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto mobile-scroll px-3.5 pt-3 pb-3 space-y-3">
        {/* Intersection Schedule & Attendance Pledge Card */}
        <section className="bg-white rounded-[20px] p-3.5 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.035)] space-y-3">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#4F46E5]" strokeWidth={2.2} />
            <h2 className="text-[13.5px] font-extrabold text-slate-900 tabular-nums">
              팀원 {study.currentMembers}명 시간표 교집합 자동 분석
            </h2>
          </div>

          {/* Mon-Fri Grid */}
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {WEEKDAY_ORDER.map((day) => {
              const isMatchDay = day === study.dayKey;
              return (
                <div key={day} className="space-y-1">
                  <span
                    className={`block text-[11.5px] font-bold ${
                      isMatchDay ? 'text-[#4F46E5]' : 'text-slate-500'
                    }`}
                  >
                    {day}
                  </span>
                  <div
                    className={`h-7 rounded-xl flex items-center justify-center text-[11px] font-bold tabular-nums ${
                      isMatchDay
                        ? 'bg-[#4F46E5] text-white shadow-xs'
                        : 'bg-[#E2E8F0]/75 text-transparent'
                    }`}
                  >
                    {isMatchDay ? study.slotStart : '-'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Intersection Summary Pill */}
          <div className="bg-indigo-50 rounded-xl px-3 py-2 flex items-center justify-between text-[12px] text-[#4F46E5]">
            <span className="font-extrabold tabular-nums">
              {study.dayKey} {study.slotStart}~{study.slotEnd}
            </span>
            <span className="font-bold">전원 공강 일치!</span>
          </div>

          {/* Pledge Progress */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-bold text-[#047857] tabular-nums">
                {pledgedCount}/{memberDenominator}명 출석 약속 서약 완료
              </span>
              <span className="font-bold text-[#059669] tabular-nums">{pledgePercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                style={{ width: `${pledgePercent}%` }}
              />
            </div>
          </div>

          {/* Coral Pledge CTA */}
          {hasPledged ? (
            <div className="w-full py-2.5 px-3 rounded-xl bg-[#ECFDF5] text-[#047857] text-[12.5px] font-bold flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>출석 약속 서약 완료 · {study.slotStart} 정각에 만나요!</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onPledgeAttendance}
              className="w-full py-2.5 px-3 rounded-xl bg-[#FF5A36] hover:bg-[#EA4C28] active:scale-[0.99] text-white text-[12.5px] font-bold flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(255,90,54,0.24)] transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>이번 공강 출석 서약하기 (노쇼 시 성실학점 -0.2)</span>
            </button>
          )}
        </section>

        {/* Chat Messages */}
        <div className="space-y-3 pt-1">
          {messages.map((msg) => {
            if (msg.senderType === 'system') {
              return (
                <div key={msg.id} className="flex justify-center">
                  <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200/70 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-slate-600 shadow-2xs text-center">
                    <Sparkles className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" />
                    <span>{msg.text}</span>
                  </div>
                </div>
              );
            }

            if (msg.senderType === 'peer') {
              return (
                <div key={msg.id} className="flex items-start gap-2">
                  <StudentAvatar variant={msg.avatarVariant ?? study.avatarVariant} size={34} />
                  <div className="space-y-1 max-w-[78%]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] text-[11px] font-bold">
                      <span className="w-3.5 h-3.5 rounded-full bg-[#10B981] text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                      {msg.senderLabel ?? `${study.hostDept.replace('학과', '')} ${study.hostGradeYear} · 인증됨`}
                    </span>

                    <div className="flex items-end gap-1.5">
                      <div className="bg-white rounded-2xl rounded-tl-xs px-3.5 py-2.5 text-[13px] font-medium text-slate-800 leading-relaxed border border-slate-100 shadow-2xs">
                        {msg.text}
                      </div>
                      <span className="text-[10.5px] text-slate-400 shrink-0 pb-0.5 tabular-nums">
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-end justify-end gap-1.5">
                <span className="text-[10.5px] text-slate-400 shrink-0 pb-0.5 tabular-nums">
                  {msg.timestamp}
                </span>
                <div className="max-w-[72%] bg-[#4F46E5] text-white rounded-2xl rounded-tr-xs px-3.5 py-2.5 text-[13px] font-medium leading-relaxed shadow-xs">
                  {msg.text}
                </div>
              </div>
            );
          })}

          {/* Dynamic Settlement Card */}
          <button
            type="button"
            onClick={() => setShowSplitInfo((prev) => !prev)}
            className="w-full text-left bg-white rounded-2xl px-3.5 py-3 border border-slate-100 shadow-2xs flex items-center justify-between gap-2 hover:border-indigo-200 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
                <Receipt className="w-4 h-4" />
              </div>
              <span className="text-[12.5px] font-medium text-slate-600 leading-snug tabular-nums">
                {hasPaidRoom
                  ? `스터디룸 예상 정산 · 총 ${totalRoomCost.toLocaleString()}원`
                  : `${shortLocation} 무료 이용 · 스터디룸 전환 시`}
              </span>
            </div>
            <span className="text-[12.5px] font-extrabold text-[#4F46E5] shrink-0 whitespace-nowrap tabular-nums">
              {hasPaidRoom
                ? `→ 1인 ${perPersonCost.toLocaleString()}원`
                : `0원 (룸 ${perPersonCost.toLocaleString()}원)`}
            </span>
          </button>

          {showSplitInfo && (
            <div className="bg-indigo-50/80 rounded-xl px-3.5 py-2.5 text-[12px] text-[#3730A3] leading-relaxed">
              {hasPaidRoom ? (
                <>
                  <strong>{study.locationLabel}</strong> 이용 시 총{' '}
                  <strong>{totalRoomCost.toLocaleString()}원</strong>을 {study.maxMembers}명으로 자동 1/N 정산해 1인당{' '}
                  <strong>{perPersonCost.toLocaleString()}원</strong>입니다.
                </>
              ) : (
                <>
                  현재 선택된 <strong>{study.locationLabel}</strong>은 참가비 <strong>0원</strong> 무료 공간이며, 유료 스터디룸 전환 시 1인{' '}
                  <strong>{perPersonCost.toLocaleString()}원</strong>으로 자동 정산됩니다.
                </>
              )}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Chat Composer */}
      <form
        onSubmit={handleSubmit}
        className="px-3.5 py-2.5 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`${study.title.slice(0, 14)}... 팀에 메시지 보내기`}
          className="flex-1 min-w-0 bg-[#F1F5F9] focus:bg-white border border-transparent focus:border-[#4F46E5] rounded-full px-4 py-2.5 text-[13px] font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-all"
        />
        <button
          type="submit"
          aria-label="메시지 전송"
          className="w-10 h-10 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] active:scale-95 text-white flex items-center justify-center shrink-0 shadow-xs transition-all cursor-pointer"
        >
          <Send className="w-4 h-4 -ml-0.5" strokeWidth={2.2} />
        </button>
      </form>
    </div>
  );
}
