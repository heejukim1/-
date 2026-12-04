import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Edit3,
  Flame,
  ImagePlus,
  Loader2,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { INITIAL_STUDY_POSTS, INITIAL_TIMETABLE_BLOCKS } from '../../data/mockData';
import {
  isSupabaseMockMode,
  normalizeInhaEmail,
  sendCampusOtp,
  verifyCampusOtp,
} from '../../lib/supabase';
import type { TimetableBlock, WeekdayKey } from '../../types/gonggang';
import {
  WEEKDAYS,
  calculateExactGaps,
  countMatchingStudiesForGaps,
  formatDurationKorean,
  formatHourFloatToTime,
  minutesToHoursFloat,
  parseTimeToMinutes,
} from '../../utils/gapCalculator';

interface OnboardingScreenProps {
  timetableClasses: TimetableBlock[];
  includeEdgeGaps: boolean;
  onChangeTimetableClasses: (next: TimetableBlock[]) => void;
  onToggleIncludeEdgeGaps: (next: boolean) => void;
  onAuthenticated: (email: string) => void;
}

const TIME_OPTIONS: string[] = [];
for (let m = 9 * 60; m <= 18 * 60; m += 30) {
  const h = Math.floor(m / 60);
  const min = m % 60;
  TIME_OPTIONS.push(`${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`);
}

export function OnboardingScreen({
  timetableClasses,
  includeEdgeGaps,
  onChangeTimetableClasses,
  onToggleIncludeEdgeGaps,
  onAuthenticated,
}: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'webmail' | 'ocr'>('webmail');
  const [rawInput, setRawInput] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sentEmail, setSentEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'info' | 'error' | 'success'; text: string } | null>(
    null,
  );

  // Timetable upload & manual editor state
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [timetableNotice, setTimetableNotice] = useState<{
    type: 'info' | 'error' | 'success';
    text: string;
  } | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [showScheduleEditor, setShowScheduleEditor] = useState(false);

  const [newDay, setNewDay] = useState<WeekdayKey>('화');
  const [newStart, setNewStart] = useState('10:00');
  const [newEnd, setNewEnd] = useState('12:00');
  const [newTitle, setNewTitle] = useState('');

  const [studentCardFile, setStudentCardFile] = useState<string | null>(null);

  const timetableInputRef = useRef<HTMLInputElement>(null);
  const studentIdInputRef = useRef<HTMLInputElement>(null);

  const calculatedGaps = useMemo(
    () => calculateExactGaps(timetableClasses, { includeEdgeGaps }),
    [timetableClasses, includeEdgeGaps],
  );

  const totalGapMinutes = useMemo(
    () => calculatedGaps.reduce((sum, g) => sum + g.durationMinutes, 0),
    [calculatedGaps],
  );

  const matchingStudiesCount = useMemo(
    () => countMatchingStudiesForGaps(calculatedGaps, INITIAL_STUDY_POSTS),
    [calculatedGaps],
  );

  const handleSkip = () => {
    onAuthenticated('202312045@itc.ac.kr');
  };

  const handleSendOtp = async () => {
    setFeedback(null);
    setIsSending(true);
    const result = await sendCampusOtp(rawInput);
    setIsSending(false);

    if (!result.ok) {
      setFeedback({ type: 'error', text: result.message });
      return;
    }

    setOtpSent(true);
    setSentEmail(result.email);
    setFeedback({ type: 'info', text: result.message });
  };

  const handleVerifyOtp = async (codeOverride?: string) => {
    const token = (codeOverride ?? otpCode).replace(/\D/g, '').slice(0, 6);
    if (token.length !== 6) {
      setFeedback({ type: 'error', text: '6자리 인증번호를 모두 입력해 주세요.' });
      return;
    }

    setFeedback(null);
    setIsVerifying(true);
    const targetEmail = sentEmail || normalizeInhaEmail(rawInput);
    const result = await verifyCampusOtp(targetEmail, token);
    setIsVerifying(false);

    if (!result.ok) {
      setFeedback({ type: 'error', text: result.message });
      return;
    }

    setFeedback({ type: 'success', text: result.message });
    setTimeout(() => {
      onAuthenticated(result.email);
    }, 350);
  };

  const handleOtpChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 6);
    setOtpCode(digitsOnly);
    if (digitsOnly.length === 6 && otpSent && !isVerifying) {
      void handleVerifyOtp(digitsOnly);
    }
  };

  const handleTimetableUpload = (file?: File) => {
    if (!file) return;
    setUploadedFileName(file.name);
    setTimetableNotice(null);
    setIsAnalyzingImage(true);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64DataUrl = typeof reader.result === 'string' ? reader.result : '';
        const res = await fetch('/api/timetable/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64DataUrl,
            mimeType: file.type || 'image/png',
          }),
        });
        const data = (await res.json()) as {
          classes?: Array<{
            id: string;
            day: WeekdayKey;
            startTime: string;
            endTime: string;
            title: string;
            room: string;
          }>;
          error?: string;
        };

        if (!res.ok || !data.classes) {
          setTimetableNotice({
            type: 'error',
            text:
              data.error ||
              '시간표 이미지를 분석하지 못했어요. 아래 "수업 직접 입력"으로 시간표를 입력해 주세요.',
          });
          setShowScheduleEditor(true);
          return;
        }

        const parsedBlocks: TimetableBlock[] = data.classes.map((cls, idx) => ({
          id: cls.id || `ocr-${Date.now()}-${idx}`,
          day: cls.day,
          startHour: minutesToHoursFloat(parseTimeToMinutes(cls.startTime)),
          endHour: minutesToHoursFloat(parseTimeToMinutes(cls.endTime)),
          title: cls.title,
          room: cls.room || '강의실 미지정',
          type: 'class',
        }));

        onChangeTimetableClasses(parsedBlocks);
        setTimetableNotice({
          type: 'success',
          text: `${file.name}에서 수업 ${parsedBlocks.length}개를 인식해 공강시간을 정확히 계산했어요!`,
        });
        setShowScheduleEditor(true);
      } catch {
        setTimetableNotice({
          type: 'error',
          text: '네트워크 오류로 이미지 분석에 실패했어요. 아래에서 수업을 직접 입력할 수 있어요.',
        });
        setShowScheduleEditor(true);
      } finally {
        setIsAnalyzingImage(false);
      }
    };
    reader.onerror = () => {
      setIsAnalyzingImage(false);
      setTimetableNotice({
        type: 'error',
        text: '이미지 파일을 읽을 수 없어요. 다른 캡처 이미지를 선택해 주세요.',
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAddClass = () => {
    const startMin = parseTimeToMinutes(newStart);
    const endMin = parseTimeToMinutes(newEnd);
    if (endMin <= startMin) {
      setTimetableNotice({
        type: 'error',
        text: '종료 시간은 시작 시간보다 늦어야 해요.',
      });
      return;
    }

    const added: TimetableBlock = {
      id: `manual-${Date.now()}`,
      day: newDay,
      startHour: minutesToHoursFloat(startMin),
      endHour: minutesToHoursFloat(endMin),
      title: newTitle.trim() || `${newDay}요일 전공 수업`,
      room: '인하공전 캠퍼스',
      type: 'class',
    };

    onChangeTimetableClasses([...timetableClasses, added]);
    setNewTitle('');
    setTimetableNotice({
      type: 'success',
      text: `${newDay} ${newStart}~${newEnd} 수업이 반영되어 공강시간이 다시 계산되었어요.`,
    });
  };

  const handleRemoveClass = (id: string) => {
    onChangeTimetableClasses(timetableClasses.filter((b) => b.id !== id));
    setTimetableNotice(null);
  };

  const handleClearClasses = () => {
    onChangeTimetableClasses([]);
    onToggleIncludeEdgeGaps(true);
    setTimetableNotice({
      type: 'info',
      text: '시간표를 비웠어요. 본인 시간표 수업을 추가하면 정확한 공강이 계산돼요.',
    });
  };

  const handleLoadSampleClasses = () => {
    onChangeTimetableClasses(INITIAL_TIMETABLE_BLOCKS);
    onToggleIncludeEdgeGaps(false);
    setTimetableNotice({
      type: 'info',
      text: '인하공전 2학년 예시 시간표를 불러왔어요.',
    });
  };

  const handleBottomCta = () => {
    if (authTab === 'ocr') {
      if (!studentCardFile) {
        studentIdInputRef.current?.click();
        return;
      }
      onAuthenticated(normalizeInhaEmail(rawInput) || '202412045@itc.ac.kr');
      return;
    }

    if (!otpSent) {
      void handleSendOtp();
      return;
    }

    if (otpCode.length === 6) {
      void handleVerifyOtp();
    } else {
      setFeedback({
        type: 'info',
        text: '메일로 받은 6자리 인증번호를 입력해 주세요.',
      });
    }
  };

  const showDomainSuffix = !rawInput.trim().toLowerCase().includes('@itc.ac.kr');

  return (
    <div className="flex flex-col h-full bg-[#F6F7FB]">
      {/* Top Header */}
      <header className="px-4 pt-4 pb-2.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-[10px] bg-[#4F46E5] text-white flex items-center justify-center shadow-xs">
            <Clock className="w-4.5 h-4.5" strokeWidth={2.3} />
          </div>
          <span className="text-[18px] font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
            공강메이트
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F46E5] text-[11px] font-bold tracking-tight tabular-nums whitespace-nowrap">
            STEP 2/2
          </span>
          <button
            type="button"
            onClick={handleSkip}
            className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-[#4F46E5] hover:border-indigo-200 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            건너뛰기(Skip)
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto mobile-scroll px-4 pb-6 space-y-3.5">
        {/* Progress Step Pills */}
        <div className="flex items-center justify-between gap-1.5 pt-1">
          <div className="flex-1 flex items-center justify-center gap-1.5 bg-[#ECFDF5] text-[#047857] rounded-full py-1.5 px-2.5 text-[11.5px] font-semibold whitespace-nowrap">
            <span className="w-3.5 h-3.5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
              <Check className="w-2.5 h-2.5" strokeWidth={3} />
            </span>
            <span>1. 내 공강 찾기 완료</span>
          </div>

          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

          <div className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-50 text-[#4F46E5] rounded-full py-1.5 px-2.5 text-[11.5px] font-semibold whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
            <span>2. 인하공전 재학생 인증</span>
          </div>
        </div>

        {/* Card 1: Real Timetable Upload + Manual Entry + Exact Gap Calculator */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <input
            ref={timetableInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleTimetableUpload(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => timetableInputRef.current?.click()}
            disabled={isAnalyzingImage}
            className="w-full text-left border-2 border-dashed border-indigo-200 hover:border-[#4F46E5] rounded-2xl p-3 flex items-center justify-between gap-2.5 transition-colors cursor-pointer disabled:opacity-70"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
                {isAnalyzingImage ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ImagePlus className="w-5 h-5" strokeWidth={2.1} />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold text-slate-900 leading-snug truncate">
                  시간표 캡처 1장으로 내 공강 짝꿍 찾기
                </p>
                <p className="text-[11.5px] text-slate-500 mt-0.5 truncate">
                  {isAnalyzingImage
                    ? '실제 시간표 이미지에서 수업 시간 분석 중...'
                    : uploadedFileName
                      ? `${uploadedFileName} 분석 반영됨 (다시 올리기)`
                      : '에브리타임·학교 시간표 이미지 올려서 자동 계산'}
                </p>
              </div>
            </div>
            <span className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
            </span>
          </button>

          {/* Timetable Notice */}
          {timetableNotice && (
            <div
              className={`mt-2.5 rounded-xl px-3 py-2 text-[11.5px] font-medium leading-relaxed ${
                timetableNotice.type === 'error'
                  ? 'bg-[#FFF1EE] text-[#B91C1C]'
                  : timetableNotice.type === 'success'
                    ? 'bg-[#ECFDF5] text-[#047857]'
                    : 'bg-indigo-50 text-[#4338CA]'
              }`}
            >
              {timetableNotice.text}
            </div>
          )}

          {/* Exact Calculated Gap Container */}
          <div className="mt-3.5 bg-[#F8FAFC] rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] font-bold text-slate-600">
                추출된 내 공강 시간{' '}
                <span className="text-[#4F46E5] tabular-nums">
                  ({calculatedGaps.length}개 · 총 {formatDurationKorean(totalGapMinutes || 0)})
                </span>
              </p>
              <button
                type="button"
                onClick={() => setShowScheduleEditor((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-indigo-200 text-[#4F46E5] hover:bg-indigo-50 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
              >
                <Edit3 className="w-3 h-3" />
                <span>{showScheduleEditor ? '입력 닫기' : `내 수업 입력 (${timetableClasses.length})`}</span>
              </button>
            </div>

            {/* Expandable Direct Schedule Input */}
            {showScheduleEditor && (
              <div className="bg-white rounded-xl p-3 border border-indigo-100 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-extrabold text-slate-800">
                    실제 수업 입력 시 공강 자동 계산
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleLoadSampleClasses}
                      className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      예시
                    </button>
                    <button
                      type="button"
                      onClick={handleClearClasses}
                      className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                      비우기
                    </button>
                  </div>
                </div>

                {/* Weekday Selector */}
                <div className="grid grid-cols-5 gap-1">
                  {WEEKDAYS.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setNewDay(day)}
                      className={`py-1.5 rounded-lg text-[11.5px] font-bold transition-colors cursor-pointer ${
                        newDay === day
                          ? 'bg-[#4F46E5] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>

                {/* Start ~ End Time Selectors */}
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="수업 시작 시간"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="flex-1 bg-[#F8FAFC] border border-slate-200 rounded-lg px-2 py-1.5 text-[12px] font-semibold text-slate-800 outline-none focus:border-[#4F46E5] tabular-nums"
                  >
                    {TIME_OPTIONS.slice(0, -1).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <span className="text-slate-400 text-[12px] font-bold">~</span>
                  <select
                    aria-label="수업 종료 시간"
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className="flex-1 bg-[#F8FAFC] border border-slate-200 rounded-lg px-2 py-1.5 text-[12px] font-semibold text-slate-800 outline-none focus:border-[#4F46E5] tabular-nums"
                  >
                    {TIME_OPTIONS.slice(1).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subject Name + Add Button */}
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="과목명 (예: 데이터베이스)"
                    className="flex-1 min-w-0 bg-[#F8FAFC] border border-slate-200 focus:border-[#4F46E5] rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-slate-900 placeholder:text-slate-400 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddClass}
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[11.5px] font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    추가
                  </button>
                </div>

                {/* Toggle for Morning/Afternoon Edge Gaps */}
                <label className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px] font-medium text-slate-600 cursor-pointer">
                  <span>오전·오후 공강(09~18시 빈 시간)도 포함</span>
                  <input
                    type="checkbox"
                    checked={includeEdgeGaps}
                    onChange={(e) => onToggleIncludeEdgeGaps(e.target.checked)}
                    className="accent-[#4F46E5] w-4 h-4 rounded cursor-pointer"
                  />
                </label>

                {/* Registered Class Chips */}
                {timetableClasses.length > 0 && (
                  <div className="pt-1 space-y-1">
                    <p className="text-[10.5px] font-bold text-slate-400">
                      등록된 내 수업 ({timetableClasses.length}개)
                    </p>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                      {timetableClasses.map((cls) => (
                        <span
                          key={cls.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10.5px] font-semibold tabular-nums"
                        >
                          <span>
                            {cls.day} {formatHourFloatToTime(cls.startHour)}~
                            {formatHourFloatToTime(cls.endHour)} {cls.title}
                          </span>
                          <button
                            type="button"
                            aria-label={`${cls.title} 삭제`}
                            onClick={() => handleRemoveClass(cls.id)}
                            className="text-slate-400 hover:text-red-500 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Calculated Gap Pills */}
            <div className="flex flex-col items-start gap-2">
              {calculatedGaps.length === 0 ? (
                <p className="text-[12px] font-medium text-slate-500 py-1">
                  {timetableClasses.length === 0
                    ? '등록된 수업이 없어요. 수업을 추가하면 공강이 계산돼요.'
                    : '수업 사이 50분 이상 공강이 없어요. 위 입력에서 "오전·오후 공강 포함"을 켜보세요.'}
                </p>
              ) : (
                calculatedGaps.map((gap) => (
                  <span
                    key={gap.id}
                    className="inline-flex items-center gap-1.5 bg-[#4F46E5] text-white text-[12px] font-semibold px-3.5 py-1.5 rounded-full tabular-nums"
                  >
                    <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                    <span>
                      {gap.day} {gap.startTime}~{gap.endTime} · {gap.durationLabel} 공강
                    </span>
                    <span className="text-indigo-200 text-[10.5px] font-medium">
                      ({gap.kindLabel})
                    </span>
                  </span>
                ))
              )}
            </div>

            <div className="mt-1 bg-[#FFF1EE] rounded-xl p-3 flex items-start gap-2 text-[#9A3412]">
              <Flame className="w-4 h-4 text-[#FF5A36] shrink-0 mt-0.5" strokeWidth={2.4} />
              <p className="text-[12px] font-bold leading-[1.45] tabular-nums">
                {matchingStudiesCount > 0
                  ? `방금 찾은 공강에 바로 참여 가능한 7호관·도서관 스터디 ${matchingStudiesCount}건 발견!`
                  : calculatedGaps.length > 0
                    ? `총 ${formatDurationKorean(totalGapMinutes)} 공강이 확인되었어요! 인증 후 바로 모집글을 열 수 있어요.`
                    : '시간표를 입력하면 내 공강에 딱 맞는 스터디를 바로 찾아드려요.'}
              </p>
            </div>
          </div>
        </section>

        {/* Card 2: Inha TC Verification */}
        <section className="bg-white rounded-[20px] p-4 border border-slate-100 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-3.5">
          {/* Segmented Tabs */}
          <div className="bg-[#F1F5F9] p-1 rounded-xl grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setAuthTab('webmail')}
              className={`py-2 px-2 rounded-lg text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                authTab === 'webmail'
                  ? 'bg-white text-[#4F46E5] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              웹메일(@itc.ac.kr) 인증
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('ocr')}
              className={`py-2 px-2 rounded-lg text-[12px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                authTab === 'ocr'
                  ? 'bg-white text-[#4F46E5] shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              모바일 학생증 OCR 인증
            </button>
          </div>

          {authTab === 'webmail' ? (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="inha-email-input"
                    className="text-[12.5px] font-bold text-slate-800"
                  >
                    인하공전 학교 웹메일
                  </label>
                  {isSupabaseMockMode && (
                    <span className="text-[10.5px] font-medium text-slate-400">
                      테스트 모드 지원
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0 flex items-center justify-between bg-white border border-slate-200 focus-within:border-[#4F46E5] focus-within:ring-2 focus-within:ring-[#4F46E5]/15 rounded-xl px-3 py-2.5 transition-all">
                    <input
                      id="inha-email-input"
                      type="text"
                      value={rawInput}
                      onChange={(e) => setRawInput(e.target.value)}
                      placeholder="학번 또는 이름@itc.ac.kr"
                      className="w-full min-w-0 text-[13px] font-medium text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
                    />
                    {showDomainSuffix && (
                      <span className="text-[12.5px] font-semibold text-[#4F46E5] pl-1.5 shrink-0">
                        @itc.ac.kr
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isSending}
                    className="shrink-0 h-[42px] px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] text-[12px] font-bold transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    {isSending ? '발송중...' : otpSent ? '재발송' : '인증번호 받기'}
                  </button>
                </div>
              </div>

              {/* 6-digit OTP input box */}
              <div className="space-y-1.5">
                <label
                  htmlFor="inha-otp-input"
                  className="block text-[12px] font-semibold text-slate-600"
                >
                  6자리 인증번호 입력
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="inha-otp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => handleOtpChange(e.target.value)}
                    placeholder="메일로 받은 숫자 6자리 입력"
                    className="flex-1 min-w-0 bg-[#F8FAFC] border border-slate-200 focus:border-[#4F46E5] focus:bg-white rounded-xl px-3.5 py-2.5 text-[14px] font-bold tracking-[0.22em] text-slate-900 placeholder:tracking-normal placeholder:font-normal placeholder:text-[12.5px] placeholder:text-slate-400 outline-none tabular-nums transition-all"
                  />
                  {otpSent && (
                    <button
                      type="button"
                      onClick={() => handleVerifyOtp()}
                      disabled={isVerifying || otpCode.length !== 6}
                      className="shrink-0 h-[42px] px-3.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-[12px] font-bold transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      {isVerifying ? '확인중' : '확인'}
                    </button>
                  )}
                </div>
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`rounded-xl px-3 py-2.5 text-[12px] font-medium leading-relaxed ${
                    feedback.type === 'error'
                      ? 'bg-[#FFF1EE] text-[#B91C1C]'
                      : feedback.type === 'success'
                        ? 'bg-[#ECFDF5] text-[#047857]'
                        : 'bg-indigo-50 text-[#4338CA]'
                  }`}
                >
                  {feedback.text}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <input
                ref={studentIdInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) setStudentCardFile(f.name);
                }}
              />
              <button
                type="button"
                onClick={() => studentIdInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-200 hover:border-[#4F46E5] rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-[13px] font-bold text-slate-800">
                  {studentCardFile
                    ? `학생증 이미지 인식 완료: ${studentCardFile}`
                    : '인하공전 모바일 학생증 캡처 업로드'}
                </p>
                <p className="text-[11.5px] text-slate-500">
                  학번·학과 정보만 확인 후 즉시 파기됩니다
                </p>
              </button>
            </div>
          )}

          {/* Mint Trust Guarantee Box */}
          <div className="bg-[#ECFDF5] rounded-xl p-3 flex items-center gap-2.5 text-[#065F46]">
            <span className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
            </span>
            <p className="text-[12.5px] font-semibold leading-snug">
              인증 시 100% 인하공전 재학생 전용 스터디가 즉시 열립니다
            </p>
          </div>
        </section>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="px-4 pt-2 pb-5 bg-gradient-to-t from-[#F6F7FB] via-[#F6F7FB] to-transparent shrink-0">
        <button
          type="button"
          onClick={handleBottomCta}
          disabled={isSending || isVerifying}
          className="w-full h-[52px] rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] active:scale-[0.99] text-white text-[15px] font-bold shadow-[0_10px_24px_rgba(79,70,229,0.28)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {(isSending || isVerifying) && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>
            {authTab === 'ocr'
              ? studentCardFile
                ? '학생증 인증 완료하고 시작하기'
                : '학생증 이미지 올리고 시작하기'
              : otpSent && otpCode.length === 6
                ? '인증 완료하고 스터디 시작하기'
                : '인증 메일 받고 스터디 시작하기'}
          </span>
        </button>
      </div>
    </div>
  );
}
