import type { CalculatedGap, StudyPost, TimetableBlock, WeekdayKey } from '../types/gonggang';

export const WEEKDAYS: WeekdayKey[] = ['월', '화', '수', '목', '금'];

export function parseTimeToMinutes(timeStr: string): number {
  const [hStr, mStr] = timeStr.trim().split(':');
  const hours = Number(hStr);
  const mins = Number(mStr ?? 0);
  if (Number.isNaN(hours) || Number.isNaN(mins)) return 9 * 60;
  return hours * 60 + mins;
}

export function minutesToHoursFloat(minutes: number): number {
  return Math.round((minutes / 60) * 100) / 100;
}

export function formatMinutesToTime(minutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(minutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatHourFloatToTime(hourFloat: number): string {
  return formatMinutesToTime(Math.round(hourFloat * 60));
}

export function formatDurationKorean(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0 && mins > 0) return `${hrs}시간 ${mins}분`;
  if (hrs > 0) return `${hrs}시간`;
  return `${mins}분`;
}

export interface GapCalculationOptions {
  dayStartMinutes?: number; // default 09:00 (540)
  dayEndMinutes?: number;   // default 18:00 (1080)
  minGapMinutes?: number;   // default 50 minutes
  includeEdgeGaps?: boolean; // morning/afternoon/allday outside between-class gaps
}

/**
 * 실제 수업 시간표 블록을 기반으로 요일별 정확한 공강 시간대를 계산합니다.
 * 겹치는 수업 시간대는 자동으로 병합하고, 수업 사이 공강(between)을 우선으로 계산합니다.
 */
export function calculateExactGaps(
  blocks: TimetableBlock[],
  options: GapCalculationOptions = {},
): CalculatedGap[] {
  const dayStart = options.dayStartMinutes ?? 9 * 60;
  const dayEnd = options.dayEndMinutes ?? 18 * 60;
  const minGap = options.minGapMinutes ?? 50;
  const includeEdgeGaps = options.includeEdgeGaps ?? false;

  const classBlocks = blocks.filter((b) => b.type === 'class');
  const results: CalculatedGap[] = [];

  for (const day of WEEKDAYS) {
    const rawIntervals = classBlocks
      .filter((b) => b.day === day)
      .map((b) => ({
        start: Math.round(b.startHour * 60),
        end: Math.round(b.endHour * 60),
      }))
      .filter((interval) => interval.end > interval.start)
      .sort((a, b) => a.start - b.start);

    // Merge overlapping or adjacent class intervals
    const merged: Array<{ start: number; end: number }> = [];
    for (const curr of rawIntervals) {
      const prev = merged[merged.length - 1];
      if (!prev || curr.start > prev.end) {
        merged.push({ ...curr });
      } else {
        prev.end = Math.max(prev.end, curr.end);
      }
    }

    if (merged.length === 0) {
      if (includeEdgeGaps) {
        const dur = dayEnd - dayStart;
        results.push({
          id: `gap-${day}-allday`,
          day,
          startMinutes: dayStart,
          endMinutes: dayEnd,
          startTime: formatMinutesToTime(dayStart),
          endTime: formatMinutesToTime(dayEnd),
          durationMinutes: dur,
          durationLabel: formatDurationKorean(dur),
          gapKind: 'allday',
          kindLabel: '종일 공강',
        });
      }
      continue;
    }

    // 1. Morning gap (09:00 ~ first class)
    if (includeEdgeGaps) {
      const firstStart = merged[0].start;
      if (firstStart - dayStart >= minGap) {
        const dur = firstStart - dayStart;
        results.push({
          id: `gap-${day}-morning`,
          day,
          startMinutes: dayStart,
          endMinutes: firstStart,
          startTime: formatMinutesToTime(dayStart),
          endTime: formatMinutesToTime(firstStart),
          durationMinutes: dur,
          durationLabel: formatDurationKorean(dur),
          gapKind: 'morning',
          kindLabel: '오전 공강',
        });
      }
    }

    // 2. Exact between-class gaps
    for (let i = 0; i < merged.length - 1; i++) {
      const gapStart = merged[i].end;
      const gapEnd = merged[i + 1].start;
      const dur = gapEnd - gapStart;
      if (dur >= minGap) {
        results.push({
          id: `gap-${day}-between-${i}`,
          day,
          startMinutes: gapStart,
          endMinutes: gapEnd,
          startTime: formatMinutesToTime(gapStart),
          endTime: formatMinutesToTime(gapEnd),
          durationMinutes: dur,
          durationLabel: formatDurationKorean(dur),
          gapKind: 'between',
          kindLabel: '수업 사이 공강',
        });
      }
    }

    // 3. Afternoon gap (last class ~ 18:00)
    if (includeEdgeGaps) {
      const lastEnd = merged[merged.length - 1].end;
      if (dayEnd - lastEnd >= minGap) {
        const dur = dayEnd - lastEnd;
        results.push({
          id: `gap-${day}-afternoon`,
          day,
          startMinutes: lastEnd,
          endMinutes: dayEnd,
          startTime: formatMinutesToTime(lastEnd),
          endTime: formatMinutesToTime(dayEnd),
          durationMinutes: dur,
          durationLabel: formatDurationKorean(dur),
          gapKind: 'afternoon',
          kindLabel: '오후 공강',
        });
      }
    }
  }

  return results;
}

/**
 * 추출된 공강 시간과 겹치는 교내 스터디 건수를 계산합니다.
 */
export function countMatchingStudiesForGaps(
  gaps: CalculatedGap[],
  posts: StudyPost[],
): number {
  if (gaps.length === 0) return 0;

  return posts.filter((post) => {
    const postStart = parseTimeToMinutes(post.slotStart);
    const postEnd = parseTimeToMinutes(post.slotEnd);

    return gaps.some((gap) => {
      if (gap.day !== post.dayKey) return false;
      const overlapStart = Math.max(gap.startMinutes, postStart);
      const overlapEnd = Math.min(gap.endMinutes, postEnd);
      return overlapEnd - overlapStart >= 30;
    });
  }).length;
}
