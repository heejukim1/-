import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  Clock,
  Flame,
  Share2,
  Ticket,
} from 'lucide-react';
import type { StudyPost } from '../../types/gonggang';
import { StudentAvatar } from '../Avatars';

interface StudyDetailScreenProps {
  study: StudyPost;
  isJoined: boolean;
  isBookmarked: boolean;
  onBack: () => void;
  onToggleBookmark: (studyId: string) => void;
  onJoinStudy: (studyId: string, selectedZoneName: string, selectedZoneFee: number) => void;
  onOpenChat: (studyId: string) => void;
}

export function StudyDetailScreen({
  study,
  isJoined,
  isBookmarked,
  onBack,
  onToggleBookmark,
  onJoinStudy,
  onOpenChat,
}: StudyDetailScreenProps) {
  const [selectedZoneId, setSelectedZoneId] = useState(
    study.recommendedZones[0]?.id ?? 'lib-2f',
  );
  const [showTrustDetail, setShowTrustDetail] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(1 * 3600 + 40 * 60 + 22);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const selectedZone =
    study.recommendedZones.find((z) => z.id === selectedZoneId) ?? study.recommendedZones[0];

  const effectiveFee = selectedZone ? selectedZone.feeWon : study.feeWon;
  const seatsLeft = Math.max(0, study.maxMembers - study.currentMembers);

  const handleShare = () => {
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F7FB] relative">
      {/* Top Bar */}
      <header className="px-3 pt-4 pb-2.5 flex items-center justify-between shrink-0 bg-[#F6F7FB]">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center text-slate-800 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={2.2} />
        </button>

        <h1 className="text-[16px] font-bold text-slate-900 truncate">공강 스터디 상세</h1>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onToggleBookmark(study.id)}
            aria-label="북마크"
            className="w-9 h-9 rounded-full hover:bg-white flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
          >
            <Bookmark
              className={`w-[19px] h-[19px] ${isBookmarked ? 'text-[#4F46E5]' : ''}`}
              fill={isBookmarked ? '#4F46E5' : 'none'}
              strokeWidth={2}
            />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="공유하기"
            className="w-9 h-9 rounded-full hover:bg-white flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
          >
            <Share2 className="w-[19px] h-[19px]" strokeWidth={2} />
          </button>
        </div>
      </header>

      {shareCopied && (
        <div className="mx-4 mb-2 rounded-xl bg-slate-900 text-white text-[12px] font-semibold px-3 py-2 text-center">
          인하공전 공강 스터디 초대 링크가 복사되었어요
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto mobile-scroll px-4 pb-6 space-y-4">
        {/* Urgency Banner */}
        <div className="bg-[#FFF1EE] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[#9A3412]">
            <Flame className="w-4 h-4 text-[#FF5A36] shrink-0" strokeWidth={2.4} />
            <span className="text-[12.5px] font-extrabold tabular-nums">
              {seatsLeft > 0 ? `마감 임박 · 잔여 ${seatsLeft}자리` : '모집 정원 마감'}
            </span>
          </div>
          <span className="text-[11.5px] font-semibold text-[#C2410C] tabular-nums whitespace-nowrap">
            다음 교시 시작까지 {hours}:{mins}:{secs} 남음
          </span>
        </div>

        {/* Main Study Card */}
        <section className="bg-white rounded-[20px] p-4.5 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.035)] space-y-3.5">
          <span className="inline-block px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F46E5] text-[11.5px] font-bold">
            {study.category}
          </span>

          <h2 className="text-[19px] font-extrabold text-slate-900 leading-snug">
            {study.title}
          </h2>

          <div className="pt-3 border-t border-slate-100 space-y-2.5 text-[13px]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-500">
                <Clock className="w-4 h-4 text-[#4F46E5]" strokeWidth={2.1} />
                <span>일시</span>
              </div>
              <span className="font-bold text-slate-900 tabular-nums">
                {study.detailTimeLabel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-500">
                <Ticket className="w-4 h-4 text-[#4F46E5]" strokeWidth={2.1} />
                <span>예상 비용</span>
              </div>
              <span className="font-bold text-[#4F46E5] tabular-nums">
                {effectiveFee === 0
                  ? '0원 (교내 무료 학습 공간)'
                  : `${effectiveFee.toLocaleString()}원 (1/N 스터디룸)`}
              </span>
            </div>
          </div>

          <p className="text-[12.5px] leading-relaxed text-slate-600 bg-slate-50 rounded-xl p-3">
            {study.description}
          </p>
        </section>

        {/* Campus Recommended Zones */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[14.5px] font-extrabold text-slate-900">
              인하공전 캠퍼스 추천 학습 구역
            </h3>
            <span className="text-[11.5px] font-medium text-slate-500">장소 1개 선택</span>
          </div>

          <div className="flex items-stretch gap-2.5 overflow-x-auto mobile-scroll pb-1">
            {study.recommendedZones.map((zone) => {
              const selected = zone.id === selectedZoneId;
              const badgeClass =
                zone.badgeTone === 'emerald'
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : zone.badgeTone === 'indigo'
                    ? 'bg-indigo-50 text-[#4F46E5]'
                    : 'bg-slate-100 text-slate-600';

              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`min-w-[196px] text-left bg-white rounded-2xl p-3.5 transition-all cursor-pointer shrink-0 ${
                    selected
                      ? 'border-2 border-[#4F46E5] shadow-[0_4px_14px_rgba(79,70,229,0.12)]'
                      : 'border border-slate-200/80 hover:border-indigo-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeClass}`}
                    >
                      {zone.badgeTone === 'emerald' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                      )}
                      {zone.badgeText}
                    </span>

                    {selected && (
                      <span className="w-5 h-5 rounded-full bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 text-[14px] font-extrabold text-slate-900 truncate">
                    {zone.name}
                  </p>
                  <p className="mt-1 text-[12px] text-slate-500 tabular-nums">
                    도보 {zone.walkMinutes}분 ·{' '}
                    {zone.feeWon === 0 ? '무료 0원' : `1인 ${zone.feeWon.toLocaleString()}원`}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Host & Participants Trust Card */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.035)] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14.5px] font-extrabold text-slate-900 tabular-nums">
              함께하는 인하공전 학우 ({study.currentMembers}/{study.maxMembers}명)
            </h3>
            <button
              type="button"
              onClick={() => setShowTrustDetail((prev) => !prev)}
              className="text-[12px] font-semibold text-[#4F46E5] hover:underline cursor-pointer"
            >
              개설자 신뢰 정보
            </button>
          </div>

          <div className="flex items-center gap-3">
            <StudentAvatar variant="male-cs" size={48} className="ring-2 ring-indigo-100" />
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[14px] font-extrabold text-slate-900">
                  {study.hostDept} {study.hostGradeYear}학번
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-bold">
                  <Check className="w-3 h-3" strokeWidth={3} />
                  재학생 인증
                </span>
              </div>

              <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] text-[11.5px] font-bold tabular-nums">
                성실학점 {(study.hostSincerityGpa ?? 4.48).toFixed(2)} · 노쇼 {study.hostNoShowCount}회
              </span>
            </div>
          </div>

          {showTrustDetail && (
            <div className="bg-slate-50 rounded-xl p-3 text-[12px] text-slate-600 space-y-1">
              <p className="font-bold text-slate-800">인하공전 재학생 신뢰 리포트</p>
              <p>학교 웹메일(@itc.ac.kr) 인증 완료 · 최근 18회 연속 출석 약속 이행</p>
              <p>추천 키워드: #시간엄수 #자료준비철저</p>
            </div>
          )}
        </section>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="bg-white border-t border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3 shrink-0 shadow-[0_-4px_18px_rgba(15,23,42,0.05)]">
        <div className="shrink-0">
          <p className="text-[15px] font-extrabold text-slate-900 tabular-nums">
            참가비 {effectiveFee.toLocaleString()}원
          </p>
          <p className="text-[11.5px] text-slate-500 tabular-nums">
            {study.currentMembers}/{study.maxMembers}명 참여 중
          </p>
        </div>

        {isJoined ? (
          <button
            type="button"
            onClick={() => onOpenChat(study.id)}
            className="flex-1 h-[48px] rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[14.5px] font-bold shadow-[0_8px_18px_rgba(79,70,229,0.28)] transition-all cursor-pointer whitespace-nowrap"
          >
            참여 완료 · 팀 채팅방 이동
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              onJoinStudy(
                study.id,
                selectedZone?.name ?? study.locationLabel,
                effectiveFee,
              )
            }
            disabled={seatsLeft === 0}
            className="flex-1 h-[48px] rounded-full bg-[#FF5A36] hover:bg-[#EA4C28] active:scale-[0.98] text-white text-[14.5px] font-bold shadow-[0_8px_18px_rgba(255,90,54,0.3)] transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            지금 바로 참여 신청하기
          </button>
        )}
      </div>
    </div>
  );
}
