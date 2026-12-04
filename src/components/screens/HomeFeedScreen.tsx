import { useState } from 'react';
import { Bell, Clock, MapPin, Users, X } from 'lucide-react';
import type { StudyCategory, StudyPost } from '../../types/gonggang';
import { StudentAvatar } from '../Avatars';

interface HomeFeedScreenProps {
  posts: StudyPost[];
  joinedStudyIds: string[];
  onSelectStudy: (study: StudyPost) => void;
}

const CATEGORIES: StudyCategory[] = [
  '전체',
  '전공 스터디',
  '시험기간 집중 모드',
  '어학·자격증',
  '팀플 모집',
];

export function HomeFeedScreen({ posts, joinedStudyIds, onSelectStudy }: HomeFeedScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<StudyCategory>('전체');
  const [onlyRecommendedGap, setOnlyRecommendedGap] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const filteredPosts = posts.filter((post) => {
    const matchesCat =
      selectedCategory === '전체' ||
      post.category === selectedCategory ||
      post.subBadge === selectedCategory ||
      (selectedCategory === '시험기간 집중 모드' && post.subBadge === '시험기간 집중');
    if (!matchesCat) return false;
    if (onlyRecommendedGap) {
      return post.timeLabel.includes('오늘 13:00');
    }
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-[#F6F7FB] relative">
      {/* Top Bar */}
      <header className="px-4 pt-4 pb-2.5 flex items-center justify-between shrink-0 bg-[#F6F7FB]">
        <h1 className="text-[20px] font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
          공강메이트
        </h1>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50/90 border border-indigo-200/80 text-[#4F46E5] text-[11.5px] font-semibold whitespace-nowrap">
            <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
            <span>인천 미추홀구 · 인하공전</span>
          </span>

          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="알림 열기"
            className="relative w-9 h-9 rounded-full hover:bg-white flex items-center justify-center text-slate-800 transition-colors cursor-pointer"
          >
            <Bell className="w-[20px] h-[20px]" strokeWidth={2} />
            <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#FF5A36] ring-2 ring-[#F6F7FB]" />
          </button>
        </div>
      </header>

      {/* Notification Popover */}
      {showNotifications && (
        <div className="mx-4 mb-2 bg-white rounded-2xl p-3.5 border border-indigo-100 shadow-lg z-20 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-bold text-slate-900">캠퍼스 실시간 알림</span>
            <button
              type="button"
              onClick={() => setShowNotifications(false)}
              className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="text-[12px] text-slate-600 bg-indigo-50/70 rounded-xl p-2.5">
            <span className="font-bold text-[#4F46E5]">토익 800+ 파트5 타임어택</span> 잔여 1석이 남았어요! 도서관 2열람실에서 13:00 시작 예정입니다.
          </div>
        </div>
      )}

      {/* Scrollable Feed */}
      <div className="flex-1 overflow-y-auto mobile-scroll px-4 pb-5 space-y-3.5">
        {/* Hero Banner */}
        <section className="rounded-[20px] p-4.5 text-white bg-gradient-to-br from-[#4F46E5] via-[#3730A3] to-[#1E1B4B] shadow-[0_8px_22px_rgba(79,70,229,0.22)]">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11.5px] font-semibold text-white/95">
            <Users className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>실시간 캠퍼스 공강 현황</span>
          </div>

          <h2 className="mt-2.5 text-[18.5px] font-extrabold leading-[1.35] tracking-tight text-balance">
            지금 인하공전 214명이 공강 루틴을 지키고 있어요
          </h2>

          <p className="mt-2 text-[12px] font-medium text-indigo-100/90 tabular-nums">
            오늘 도서관·7호관 매칭 38건 성사 · 참가비 0원~2,000원
          </p>
        </section>

        {/* Next Gap Countdown Strip */}
        <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-slate-100 shadow-[0_1px_6px_rgba(15,23,42,0.03)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Clock className="w-4 h-4 text-[#4F46E5] shrink-0" strokeWidth={2.3} />
            <span className="text-[13px] font-bold text-slate-900 truncate tabular-nums">
              내 다음 공강까지 45분
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOnlyRecommendedGap((prev) => !prev)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors shrink-0 cursor-pointer tabular-nums ${
              onlyRecommendedGap
                ? 'bg-[#4F46E5] text-white'
                : 'bg-indigo-50 text-[#4F46E5] hover:bg-indigo-100'
            }`}
          >
            오늘 13:00~15:00 추천
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto mobile-scroll py-0.5">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200/80 hover:border-indigo-200'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Study / Teamplay Cards */}
        <div className="space-y-3">
          {filteredPosts.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center border border-slate-100">
              <p className="text-[13.5px] font-bold text-slate-800">
                선택한 조건에 맞는 공강 스터디가 아직 없어요
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('전체');
                  setOnlyRecommendedGap(false);
                }}
                className="mt-2.5 px-3.5 py-1.5 rounded-full bg-indigo-50 text-[#4F46E5] text-[12px] font-bold cursor-pointer"
              >
                전체 스터디 보기
              </button>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const isJoined = joinedStudyIds.includes(post.id);
              const seatsLeft = Math.max(0, post.maxMembers - post.currentMembers);
              const feeText = post.feeWon === 0 ? '무료(0원)' : `1인 ${post.feeWon.toLocaleString()}원`;

              return (
                <article
                  key={post.id}
                  onClick={() => onSelectStudy(post)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStudy(post);
                    }
                  }}
                  className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.035)] hover:border-indigo-200 active:scale-[0.995] transition-all cursor-pointer"
                >
                  {/* Top Badges */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] text-[11px] font-bold">
                      {post.category}
                    </span>

                    {post.isUrgent && seatsLeft > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FF5A36] text-white text-[11px] font-bold tabular-nums">
                        잔여 {seatsLeft}석
                      </span>
                    )}

                    {post.subBadge && (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                        {post.subBadge}
                      </span>
                    )}

                    {isJoined && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] text-[11px] font-bold">
                        참여 중
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="mt-2.5 text-[15.5px] font-extrabold text-slate-900 leading-snug">
                    {post.title}
                  </h3>

                  {/* Time & Location */}
                  <div className="mt-2.5 space-y-1.5 text-[12.5px] text-slate-600">
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" strokeWidth={2.2} />
                      <span>{post.timeLabel}</span>
                    </div>
                    <div className="flex items-center gap-1.5 tabular-nums">
                      <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0" strokeWidth={2.2} />
                      <span className="truncate">
                        {post.locationLabel} · {feeText}
                      </span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <StudentAvatar variant={post.avatarVariant} size={24} />
                      <span className="text-[12px] font-medium text-slate-600 truncate">
                        {post.hostVerifiedLabel}
                      </span>
                    </div>
                    <span className="text-[12.5px] font-extrabold text-[#4F46E5] shrink-0 tabular-nums">
                      {post.currentMembers}/{post.maxMembers}명
                    </span>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
