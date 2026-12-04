import { useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ChatListScreen } from './components/screens/ChatListScreen';
import { CreateStudyScreen } from './components/screens/CreateStudyScreen';
import { HomeFeedScreen } from './components/screens/HomeFeedScreen';
import { OnboardingScreen } from './components/screens/OnboardingScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';
import { StudyDetailScreen } from './components/screens/StudyDetailScreen';
import { TeamChatScreen } from './components/screens/TeamChatScreen';
import { TimetableScreen } from './components/screens/TimetableScreen';
import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_STUDENT_PROFILE,
  INITIAL_STUDY_POSTS,
  INITIAL_TIMETABLE_BLOCKS,
} from './data/mockData';
import type {
  CalculatedGap,
  ChatMessage,
  MainTabKey,
  StudentProfile,
  StudyPost,
  TimetableBlock,
} from './types/gonggang';
import { calculateExactGaps } from './utils/gapCalculator';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<MainTabKey>('home');
  const [previousTab, setPreviousTab] = useState<MainTabKey>('home');
  const [detailStudyId, setDetailStudyId] = useState<string | null>(null);

  const [chatViewMode, setChatViewMode] = useState<'list' | 'room'>('list');
  const [activeChatStudyId, setActiveChatStudyId] = useState<string>('study-toeic-part5');

  const [timetableClasses, setTimetableClasses] = useState<TimetableBlock[]>(
    INITIAL_TIMETABLE_BLOCKS,
  );
  const [includeEdgeGaps, setIncludeEdgeGaps] = useState(false);
  const [preselectedGapForCreate, setPreselectedGapForCreate] =
    useState<CalculatedGap | null>(null);

  const [posts, setPosts] = useState<StudyPost[]>(INITIAL_STUDY_POSTS);
  const [joinedStudyIds, setJoinedStudyIds] = useState<string[]>(['study-toeic-part5']);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [pledgedStudyIds, setPledgedStudyIds] = useState<string[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_STUDENT_PROFILE);
  const [toastText, setToastText] = useState<string | null>(null);

  const calculatedGaps = useMemo(
    () => calculateExactGaps(timetableClasses, { includeEdgeGaps }),
    [timetableClasses, includeEdgeGaps],
  );

  const showToast = (msg: string) => {
    setToastText(msg);
    window.setTimeout(() => {
      setToastText((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleAuthenticated = (email: string) => {
    const localId = email.split('@')[0] || '202312045';
    const yearPrefix = localId.slice(2, 4);
    const gradeYear = /^\d{2}$/.test(yearPrefix) ? yearPrefix : '23';

    setProfile((prev) => ({
      ...prev,
      email,
      studentId: localId,
      gradeLabel: `컴퓨터정보공학과 · 2학년 (${gradeYear}학번)`,
    }));
    setIsAuthenticated(true);
    setActiveTab('home');
    setDetailStudyId(null);
    showToast(`${email} 재학생 인증이 완료되었어요!`);
  };

  const handleSelectTab = (tab: MainTabKey) => {
    setDetailStudyId(null);
    if (tab === 'create') {
      if (activeTab !== 'create') {
        setPreviousTab(activeTab);
      }
      setPreselectedGapForCreate(null);
      setActiveTab('create');
      return;
    }
    if (tab === 'chat') {
      setChatViewMode('list');
      setActiveTab('chat');
      return;
    }
    setActiveTab(tab);
  };

  const handleOpenStudyDetail = (study: StudyPost) => {
    setDetailStudyId(study.id);
  };

  const handleToggleBookmark = (studyId: string) => {
    setBookmarkedIds((prev) => {
      const exists = prev.includes(studyId);
      showToast(exists ? '북마크를 해제했어요' : '관심 공강 스터디에 저장했어요');
      return exists ? prev.filter((id) => id !== studyId) : [...prev, studyId];
    });
  };

  const handleJoinStudy = (
    studyId: string,
    selectedZoneName: string,
    selectedZoneFee: number,
  ) => {
    const targetStudy = posts.find((p) => p.id === studyId);

    if (!joinedStudyIds.includes(studyId)) {
      setJoinedStudyIds((prev) => [...prev, studyId]);
      setPosts((prev) =>
        prev.map((post) => {
          if (post.id !== studyId) return post;
          const nextMembers = Math.min(post.maxMembers, post.currentMembers + 1);
          return {
            ...post,
            currentMembers: nextMembers,
            remainingSeats: Math.max(0, post.maxMembers - nextMembers),
            locationLabel: selectedZoneName,
            feeWon: selectedZoneFee,
          };
        }),
      );

      if (targetStudy) {
        const hasAnyMessages = chatMessages.some((m) => m.studyId === studyId);
        if (!hasAnyMessages) {
          setChatMessages((prev) => [
            ...prev,
            {
              id: `msg-sys-${Date.now()}`,
              studyId,
              senderType: 'system',
              text: `전원 공강 시간이 ${targetStudy.dayKey}요일 ${targetStudy.slotStart}~${targetStudy.slotEnd}으로 자동 확정되었어요`,
              timestamp: '방금',
            },
            {
              id: `msg-peer-${Date.now() + 1}`,
              studyId,
              senderType: 'peer',
              senderLabel: `${targetStudy.hostDept.replace('학과', '')} ${targetStudy.hostGradeYear} · 인증됨`,
              senderVerified: true,
              avatarVariant: targetStudy.avatarVariant,
              text: `참여 환영해요! ${selectedZoneName} 앞에서 시간에 맞춰 만나요.`,
              timestamp: '방금',
            },
          ]);
        } else {
          setChatMessages((prev) => [
            ...prev,
            {
              id: `msg-join-${Date.now()}`,
              studyId,
              senderType: 'system',
              text: `${profile.name}님이 '${targetStudy.title}' 채팅방에 참여했어요`,
              timestamp: '방금',
            },
          ]);
        }
      }
    }

    setActiveChatStudyId(studyId);
    setChatViewMode('room');
    setDetailStudyId(null);
    setActiveTab('chat');
    showToast(`'${targetStudy?.title ?? '스터디'}' 채팅방으로 이동했어요`);
  };

  const handleCreateStudy = (newPost: StudyPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setJoinedStudyIds((prev) => [...prev, newPost.id]);
    setActiveChatStudyId(newPost.id);
    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-sys-new-${Date.now()}`,
        studyId: newPost.id,
        senderType: 'system',
        text: `새 공강 모집 '${newPost.title}' 채팅방이 개설되었어요`,
        timestamp: '방금',
      },
    ]);
    setActiveTab('home');
    setDetailStudyId(null);
    showToast('새 공강 모집글이 홈 피드에 등록되었어요!');
  };

  const handlePledgeAttendance = (studyId: string) => {
    if (pledgedStudyIds.includes(studyId)) return;
    setPledgedStudyIds((prev) => [...prev, studyId]);
    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-pledge-${Date.now()}`,
        studyId,
        senderType: 'system',
        text: `${profile.name}님이 출석 약속 서약을 완료했어요 (전원 서약 달성!)`,
        timestamp: '방금',
      },
    ]);
    showToast('출석 약속 서약이 완료되었어요!');
  };

  const handleSendChatMessage = (studyId: string, text: string) => {
    const now = new Date();
    const hour = now.getHours();
    const minute = String(now.getMinutes()).padStart(2, '0');
    const period = hour >= 12 ? '오후' : '오전';
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;

    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-me-${Date.now()}`,
        studyId,
        senderType: 'me',
        text,
        timestamp: `${period} ${hour12}:${minute}`,
      },
    ]);
  };

  const detailStudy = detailStudyId
    ? posts.find((p) => p.id === detailStudyId) ?? null
    : null;

  const activeChatStudy =
    posts.find((p) => p.id === activeChatStudyId) ?? posts[0];

  const unpledgedJoinedCount = joinedStudyIds.filter(
    (id) => !pledgedStudyIds.includes(id),
  ).length;

  const joinedStudies = posts.filter((p) => joinedStudyIds.includes(p.id));

  const showBottomNav = isAuthenticated && !detailStudy && activeTab !== 'create';

  return (
    <div className="min-h-dvh w-full bg-[#E9EDF5] flex items-center justify-center sm:p-5">
      {/* Centered 390px Mobile Smartphone Frame */}
      <main className="relative w-full h-dvh sm:w-[390px] sm:h-[844px] sm:max-h-[92dvh] bg-[#F6F7FB] sm:rounded-[40px] sm:border-[8px] sm:border-[#1E293B] sm:shadow-[0_28px_72px_rgba(15,23,42,0.22)] overflow-hidden flex flex-col">
        {/* Global Toast */}
        {toastText && (
          <div className="pointer-events-none absolute top-14 left-4 right-4 z-50 flex justify-center">
            <div className="px-4 py-2 rounded-full bg-slate-900/92 text-white text-[12px] font-semibold shadow-lg text-center">
              {toastText}
            </div>
          </div>
        )}

        {/* Active Screen Viewport */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {!isAuthenticated ? (
            <OnboardingScreen
              timetableClasses={timetableClasses}
              includeEdgeGaps={includeEdgeGaps}
              onChangeTimetableClasses={setTimetableClasses}
              onToggleIncludeEdgeGaps={setIncludeEdgeGaps}
              onAuthenticated={handleAuthenticated}
            />
          ) : detailStudy ? (
            <StudyDetailScreen
              study={detailStudy}
              isJoined={joinedStudyIds.includes(detailStudy.id)}
              isBookmarked={bookmarkedIds.includes(detailStudy.id)}
              onBack={() => setDetailStudyId(null)}
              onToggleBookmark={handleToggleBookmark}
              onJoinStudy={handleJoinStudy}
              onOpenChat={(studyId) => {
                setActiveChatStudyId(studyId);
                setChatViewMode('room');
                setDetailStudyId(null);
                setActiveTab('chat');
              }}
            />
          ) : activeTab === 'home' ? (
            <HomeFeedScreen
              posts={posts}
              joinedStudyIds={joinedStudyIds}
              onSelectStudy={handleOpenStudyDetail}
            />
          ) : activeTab === 'timetable' ? (
            <TimetableScreen
              classBlocks={timetableClasses}
              calculatedGaps={calculatedGaps}
              joinedStudies={joinedStudies}
              onCreateFromGap={(gap) => {
                setPreviousTab('timetable');
                setPreselectedGapForCreate(gap ?? null);
                setActiveTab('create');
              }}
              onJumpToMatchedStudy={(studyId) => {
                setActiveChatStudyId(studyId);
                setChatViewMode('room');
                setActiveTab('chat');
              }}
              onEditOnFirstPage={() => setIsAuthenticated(false)}
            />
          ) : activeTab === 'create' ? (
            <CreateStudyScreen
              calculatedGaps={calculatedGaps}
              initialGap={preselectedGapForCreate}
              onCancel={() => setActiveTab(previousTab)}
              onCreateStudy={handleCreateStudy}
            />
          ) : activeTab === 'chat' ? (
            chatViewMode === 'list' ? (
              <ChatListScreen
                posts={posts}
                joinedStudyIds={joinedStudyIds}
                pledgedStudyIds={pledgedStudyIds}
                messages={chatMessages}
                onOpenChatRoom={(studyId) => {
                  setActiveChatStudyId(studyId);
                  setChatViewMode('room');
                }}
                onOpenStudyDetail={handleOpenStudyDetail}
              />
            ) : (
              <TeamChatScreen
                study={activeChatStudy}
                messages={chatMessages.filter((m) => m.studyId === activeChatStudy.id)}
                hasPledged={pledgedStudyIds.includes(activeChatStudy.id)}
                joinedCount={joinedStudyIds.length}
                onBack={() => setChatViewMode('list')}
                onPledgeAttendance={() => handlePledgeAttendance(activeChatStudy.id)}
                onSendMessage={(text) => handleSendChatMessage(activeChatStudy.id, text)}
              />
            )
          ) : (
            <ProfileScreen
              profile={profile}
              onReanalyzeTimetable={() => {
                setIsAuthenticated(false);
                showToast('첫 페이지에서 시간표를 다시 업로드하거나 수정할 수 있어요');
              }}
              onManageVerification={() => setIsAuthenticated(false)}
              onSignOut={() => {
                setIsAuthenticated(false);
                showToast('로그아웃되었어요. 학교 웹메일로 다시 인증해 주세요.');
              }}
            />
          )}
        </div>

        {/* Bottom 5-Tab Navigation Bar */}
        {showBottomNav && (
          <BottomNav
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            unreadChatCount={unpledgedJoinedCount}
          />
        )}
      </main>
    </div>
  );
}
