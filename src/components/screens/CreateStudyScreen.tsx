import { useState } from 'react';
import {
  Check,
  Clock,
  Layers,
  MapPin,
  Minus,
  Plus,
  Users,
} from 'lucide-react';
import { CAMPUS_ZONES } from '../../data/mockData';
import type { CalculatedGap, StudyCategory, StudyPost, WeekdayKey } from '../../types/gonggang';

interface CreateStudyScreenProps {
  calculatedGaps: CalculatedGap[];
  initialGap?: CalculatedGap | null;
  onCancel: () => void;
  onCreateStudy: (newPost: StudyPost) => void;
}

const CATEGORY_OPTIONS: Exclude<StudyCategory, '전체'>[] = [
  '전공 스터디',
  '시험기간 집중 모드',
  '어학·자격증',
  '팀플 모집',
];

const ZONE_OPTIONS = [
  { id: 'lib', label: '도서관 그룹존 (0원)', zoneName: '도서관 2열람실 스터디존', fee: 0 },
  { id: 'hall', label: '학생회관 라운지 (0원)', zoneName: '학생회관 2층 라운지', fee: 0 },
  { id: 'b7', label: '7호관 빈 강의실 (0원)', zoneName: '7호관 3층 빈 강의실', fee: 0 },
  { id: 'cafe', label: '정문·후문 스터디카페 (1인 2,000원)', zoneName: '후문 포커스 스터디카페 4인룸', fee: 2000 },
];

export function CreateStudyScreen({
  calculatedGaps,
  initialGap,
  onCancel,
  onCreateStudy,
}: CreateStudyScreenProps) {
  const dynamicSlots = calculatedGaps.map((g) => ({
    id: g.id,
    label: `${g.day} ${g.startTime}~${g.endTime}`,
    dayKey: g.day,
    start: g.startTime,
    end: g.endTime,
    duration: g.durationMinutes,
  }));

  const fallbackSlots =
    dynamicSlots.length > 0
      ? dynamicSlots
      : [
          {
            id: 'wed-13',
            label: '오늘(수) 13:00~15:00',
            dayKey: '수' as WeekdayKey,
            start: '13:00',
            end: '15:00',
            duration: 120,
          },
          {
            id: 'thu-10',
            label: '목 10:00~12:00',
            dayKey: '목' as WeekdayKey,
            start: '10:00',
            end: '12:00',
            duration: 120,
          },
        ];

  const timeSlots = [
    ...fallbackSlots,
    {
      id: 'custom',
      label: '직접 입력',
      dayKey: '금' as WeekdayKey,
      start: '14:00',
      end: '15:30',
      duration: 90,
    },
  ];

  const defaultSelectedId =
    initialGap && timeSlots.some((s) => s.id === initialGap.id)
      ? initialGap.id
      : timeSlots[0].id;

  const [selectedSlotId, setSelectedSlotId] = useState(defaultSelectedId);
  const [customTime, setCustomTime] = useState('금 14:00~15:30');
  const [matchOnlyOverlapping, setMatchOnlyOverlapping] = useState(true);
  const [category, setCategory] = useState<Exclude<StudyCategory, '전체'>>('어학·자격증');
  const [goalTitle, setGoalTitle] = useState('');
  const [selectedZoneId, setSelectedZoneId] = useState('lib');
  const [memberLimit, setMemberLimit] = useState(4);
  const [requireHighSincerity, setRequireHighSincerity] = useState(true);
  const [preferZeroNoShow, setPreferZeroNoShow] = useState(true);
  const [draftSaved, setDraftSaved] = useState(false);

  const selectedSlot = timeSlots.find((s) => s.id === selectedSlotId) ?? timeSlots[0];
  const selectedZone = ZONE_OPTIONS.find((z) => z.id === selectedZoneId) ?? ZONE_OPTIONS[0];

  const handleSaveDraft = () => {
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 1800);
  };

  const handleSubmit = () => {
    const cleanTitle = goalTitle.trim() || '토익 RC 파트5 30문제 타임어택';
    const timeLabel =
      selectedSlotId === 'custom' ? customTime.trim() || '금 14:00~15:30' : selectedSlot.label;

    const newPost: StudyPost = {
      id: `study-custom-${Date.now()}`,
      category,
      isUrgent: true,
      remainingSeats: memberLimit - 1,
      title: cleanTitle,
      timeLabel,
      detailTimeLabel: `${timeLabel} (${selectedSlot.duration}분)`,
      durationMinutes: selectedSlot.duration,
      locationLabel: selectedZone.zoneName,
      feeWon: selectedZone.fee,
      feeDescription:
        selectedZone.fee === 0
          ? '0원 (교내 무료 학습 공간)'
          : `1인 ${selectedZone.fee.toLocaleString()}원 (스터디카페 1/N)`,
      hostDept: '컴퓨터정보공학과',
      hostGradeYear: '24',
      hostSincerityGpa: 4.42,
      hostNoShowCount: 0,
      hostVerifiedLabel: '컴퓨터정보공학과 24 · 성실학점 4.42',
      avatarVariant: 'male-cs',
      currentMembers: 1,
      maxMembers: memberLimit,
      dayKey: selectedSlot.dayKey,
      slotStart: selectedSlot.start,
      slotEnd: selectedSlot.end,
      description: `${
        matchOnlyOverlapping ? '내 공강 시간표와 겹치는 학우 우선 매칭 · ' : ''
      }${requireHighSincerity ? '성실학점 4.0 이상 우선 · ' : ''}${
        preferZeroNoShow ? '노쇼 0회 학우 우대' : ''
      }`.replace(/ · $/, ''),
      recommendedZones: CAMPUS_ZONES.slice(0, 3),
      requiresHighSincerity: requireHighSincerity,
      prefersZeroNoShow: preferZeroNoShow,
    };

    onCreateStudy(newPost);
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F7FB]">
      {/* Top Bar */}
      <header className="px-4 pt-4 pb-2.5 flex items-center justify-between shrink-0 bg-[#F6F7FB]">
        <button
          type="button"
          onClick={onCancel}
          className="text-[14px] font-medium text-slate-600 hover:text-slate-900 py-1.5 px-1 cursor-pointer"
        >
          취소
        </button>

        <h1 className="text-[16px] font-extrabold text-slate-900">새 공강 모집 등록</h1>

        <button
          type="button"
          onClick={handleSaveDraft}
          className="text-[14px] font-bold text-[#4F46E5] hover:text-[#4338CA] py-1.5 px-1 cursor-pointer"
        >
          임시저장
        </button>
      </header>

      {draftSaved && (
        <div className="mx-4 mb-2 rounded-xl bg-indigo-50 text-[#4F46E5] text-[12px] font-bold px-3 py-2 text-center">
          작성 중인 공강 모집글이 임시저장되었어요
        </div>
      )}

      {/* Scrollable Form Cards */}
      <div className="flex-1 overflow-y-auto mobile-scroll px-4 pb-5 space-y-3.5">
        {/* Card 1: One-tap Gap Time */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#4F46E5]" strokeWidth={2.2} />
              <h2 className="text-[14px] font-extrabold text-slate-900">내 공강 시간 원탭 선택</h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] text-[11px] font-bold">
              시간표 연동
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {timeSlots.map((slot) => {
              const active = slot.id === selectedSlotId;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelectedSlotId(slot.id)}
                  className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-200'
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>

          {selectedSlotId === 'custom' && (
            <input
              type="text"
              value={customTime}
              onChange={(e) => setCustomTime(e.target.value)}
              placeholder="예: 금 14:00~15:30"
              className="w-full bg-[#F8FAFC] border border-slate-200 focus:border-[#4F46E5] rounded-xl px-3 py-2 text-[13px] font-medium text-slate-900 outline-none"
            />
          )}

          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-slate-600">
              내 공강과 겹치는 학우에게만 우선 노출
            </span>
            <ToggleSwitch
              checked={matchOnlyOverlapping}
              onChange={() => setMatchOnlyOverlapping((prev) => !prev)}
              label="내 공강과 겹치는 학우에게만 우선 노출"
            />
          </div>
        </section>

        {/* Card 2: Category & Goal */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
          <div className="flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#4F46E5]" strokeWidth={2.2} />
            <h2 className="text-[14px] font-extrabold text-slate-900">카테고리 및 목표</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((item) => {
              const active = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-200'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={goalTitle}
            onChange={(e) => setGoalTitle(e.target.value)}
            placeholder="예: 토익 RC 파트5 30문제 타임어택"
            className="w-full bg-[#F8FAFC] border border-slate-200/80 focus:border-[#4F46E5] focus:bg-white rounded-xl px-3.5 py-3 text-[13px] font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-colors"
          />
        </section>

        {/* Card 3: Campus Zones */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#4F46E5]" strokeWidth={2.2} />
              <h2 className="text-[14px] font-extrabold text-slate-900">캠퍼스 추천 학습 구역</h2>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] text-[11px] font-bold tabular-nums">
              예상 1인 비용: {selectedZone.fee.toLocaleString()}원
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {ZONE_OPTIONS.map((zone) => {
              const active = zone.id === selectedZoneId;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#4F46E5] text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-200'
                  }`}
                >
                  {zone.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Card 4: Member Limit & Trust Filter */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#4F46E5]" strokeWidth={2.2} />
            <h2 className="text-[14px] font-extrabold text-slate-900">모집 인원 및 신뢰 조건</h2>
          </div>

          <div className="bg-[#F8FAFC] rounded-2xl px-4 py-2.5 flex items-center justify-between">
            <span className="text-[13px] font-semibold text-slate-700">모집 정원</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="정원 감소"
                onClick={() => setMemberLimit((n) => Math.max(2, n - 1))}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-600 flex items-center justify-center hover:border-[#4F46E5] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-[14px] font-extrabold text-slate-900 tabular-nums min-w-[92px] text-center">
                {memberLimit}명 (본인 포함)
              </span>
              <button
                type="button"
                aria-label="정원 증가"
                onClick={() => setMemberLimit((n) => Math.min(8, n + 1))}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-600 flex items-center justify-center hover:border-[#4F46E5] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-4.5 h-4.5 rounded-full bg-[#4F46E5] text-white flex items-center justify-center">
                  <Check className="w-3 h-3" strokeWidth={3} />
                </span>
                <span className="text-[13px] font-medium text-slate-700">
                  성실학점 4.0 이상 우선
                </span>
              </div>
              <ToggleSwitch
                checked={requireHighSincerity}
                onChange={() => setRequireHighSincerity((prev) => !prev)}
                label="성실학점 4.0 이상 우선"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-4.5 h-4.5 rounded-full bg-[#10B981] text-white flex items-center justify-center">
                  <Check className="w-3 h-3" strokeWidth={3} />
                </span>
                <span className="text-[13px] font-medium text-slate-700">
                  노쇼 0회 학우 우대
                </span>
              </div>
              <ToggleSwitch
                checked={preferZeroNoShow}
                onChange={() => setPreferZeroNoShow((prev) => !prev)}
                label="노쇼 0회 학우 우대"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Submit CTA */}
      <div className="px-4 pt-2 pb-5 bg-gradient-to-t from-[#F6F7FB] via-[#F6F7FB] to-transparent shrink-0">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full h-[52px] rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white text-[15px] font-bold shadow-[0_10px_24px_rgba(79,70,229,0.28)] transition-all cursor-pointer"
        >
          공강 모집글 바로 등록하기
        </button>
      </div>
    </div>
  );
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
        checked ? 'bg-[#4F46E5]' : 'bg-slate-200'
      }`}
    >
      <span
        className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}
