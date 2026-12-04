import { Calendar, Clock, MapPin, Plus, Sparkles } from 'lucide-react';
import type { CalculatedGap, StudyPost, TimetableBlock } from '../../types/gonggang';
import {
  WEEKDAYS,
  formatDurationKorean,
  formatHourFloatToTime,
} from '../../utils/gapCalculator';

interface TimetableScreenProps {
  classBlocks: TimetableBlock[];
  calculatedGaps: CalculatedGap[];
  joinedStudies: StudyPost[];
  onCreateFromGap: (gap?: CalculatedGap) => void;
  onJumpToMatchedStudy: (studyId: string) => void;
  onEditOnFirstPage: () => void;
}

export function TimetableScreen({
  classBlocks,
  calculatedGaps,
  joinedStudies,
  onCreateFromGap,
  onJumpToMatchedStudy,
  onEditOnFirstPage,
}: TimetableScreenProps) {
  const totalGapMinutes = calculatedGaps.reduce((sum, g) => sum + g.durationMinutes, 0);

  return (
    <div className="flex flex-col h-full bg-[#F6F7FB]">
      <header className="px-4 pt-4 pb-2.5 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-[20px] font-extrabold tracking-tight text-slate-900">
            내 공강 시간표
          </h1>
          <p className="text-[11.5px] text-slate-500 mt-0.5 tabular-nums">
            등록된 수업 {classBlocks.length}개 · 자동 계산된 공강 {calculatedGaps.length}개
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onEditOnFirstPage}
            className="px-2.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-indigo-200 text-[11.5px] font-bold cursor-pointer"
          >
            시간표 수정
          </button>
          <button
            type="button"
            onClick={() => onCreateFromGap(calculatedGaps[0])}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#4F46E5] text-white text-[12px] font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>공강 모집</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto mobile-scroll px-4 pb-5 space-y-3.5">
        {/* Highlighted Gap Summary */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#4F46E5]" />
              <h2 className="text-[14px] font-extrabold text-slate-900">추출된 주간 핵심 공강</h2>
            </div>
            <span className="text-[11.5px] font-bold text-[#10B981] tabular-nums">
              총 주 {formatDurationKorean(totalGapMinutes)}
            </span>
          </div>

          {calculatedGaps.length === 0 ? (
            <p className="text-[12px] text-slate-500">
              추출된 공강 시간이 없습니다. 시간표 수정에서 수업을 편집하거나 오전·오후 공강 보기를 켜보세요.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {calculatedGaps.slice(0, 4).map((gap) => (
                <button
                  key={gap.id}
                  type="button"
                  onClick={() => onCreateFromGap(gap)}
                  className="text-left bg-indigo-50/80 hover:bg-indigo-100/80 rounded-xl p-2.5 transition-colors cursor-pointer"
                >
                  <p className="text-[12px] font-extrabold text-[#4F46E5] tabular-nums">
                    {gap.day} {gap.startTime}~{gap.endTime}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {gap.durationLabel} · {gap.kindLabel}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Weekly Schedule List by Day */}
        <section className="space-y-2.5">
          {WEEKDAYS.map((day) => {
            const dayClasses = classBlocks
              .filter((b) => b.day === day)
              .map((b) => ({
                id: b.id,
                startHour: b.startHour,
                endHour: b.endHour,
                title: b.title,
                room: b.room,
                kind: 'class' as const,
              }));

            const dayGaps = calculatedGaps
              .filter((g) => g.day === day)
              .map((g) => ({
                id: g.id,
                startHour: g.startMinutes / 60,
                endHour: g.endMinutes / 60,
                title: `${g.durationLabel} ${g.kindLabel}`,
                room: '원탭 모집 가능',
                kind: 'gap' as const,
                rawGap: g,
              }));

            const dayStudies = joinedStudies
              .filter((s) => s.dayKey === day)
              .map((s) => {
                const [sh, sm] = s.slotStart.split(':').map(Number);
                const [eh, em] = s.slotEnd.split(':').map(Number);
                return {
                  id: `joined-${s.id}`,
                  studyId: s.id,
                  startHour: sh + (sm || 0) / 60,
                  endHour: eh + (em || 0) / 60,
                  title: s.title,
                  room: s.locationLabel,
                  kind: 'study' as const,
                };
              });

            const items = [...dayClasses, ...dayGaps, ...dayStudies].sort(
              (a, b) => a.startHour - b.startHour,
            );

            return (
              <div
                key={day}
                className="bg-white rounded-[20px] p-3.5 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-slate-900">
                    <Calendar className="w-3.5 h-3.5 text-[#4F46E5]" />
                    {day}요일
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                    수업 {dayClasses.length} · 공강 {dayGaps.length}
                  </span>
                </div>

                {items.length === 0 ? (
                  <p className="text-[12px] text-slate-400 py-1">등록된 일정이 없어요</p>
                ) : (
                  <div className="space-y-1.5">
                    {items.map((item) => {
                      const cardStyle =
                        item.kind === 'study'
                          ? 'bg-[#4F46E5] text-white cursor-pointer hover:opacity-95'
                          : item.kind === 'gap'
                            ? 'bg-indigo-50 text-[#4F46E5] border border-dashed border-indigo-200 cursor-pointer hover:bg-indigo-100/70'
                            : 'bg-[#F8FAFC] text-slate-800';

                      return (
                        <div
                          key={item.id}
                          onClick={
                            item.kind === 'study'
                              ? () => onJumpToMatchedStudy(item.studyId)
                              : item.kind === 'gap'
                                ? () => onCreateFromGap(item.rawGap)
                                : undefined
                          }
                          className={`rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 ${cardStyle}`}
                        >
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-bold truncate">{item.title}</p>
                            <p
                              className={`flex items-center gap-1 text-[11px] mt-0.5 ${
                                item.kind === 'study' ? 'text-indigo-100' : 'text-slate-500'
                              }`}
                            >
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate">{item.room}</span>
                            </p>
                          </div>

                          <div
                            className={`flex items-center gap-1 text-[11.5px] font-bold tabular-nums shrink-0 ${
                              item.kind === 'study' ? 'text-white' : 'text-slate-600'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            <span>
                              {formatHourFloatToTime(item.startHour)}~
                              {formatHourFloatToTime(item.endHour)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
