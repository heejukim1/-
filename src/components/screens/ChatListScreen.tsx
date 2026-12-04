import { CheckCircle2, ChevronRight, Clock, MapPin, MessageSquare } from 'lucide-react';
import type { ChatMessage, StudyPost } from '../../types/gonggang';
import { StudentAvatar } from '../Avatars';

interface ChatListScreenProps {
  posts: StudyPost[];
  joinedStudyIds: string[];
  pledgedStudyIds: string[];
  messages: ChatMessage[];
  onOpenChatRoom: (studyId: string) => void;
  onOpenStudyDetail: (study: StudyPost) => void;
}

export function ChatListScreen({
  posts,
  joinedStudyIds,
  pledgedStudyIds,
  messages,
  onOpenChatRoom,
  onOpenStudyDetail,
}: ChatListScreenProps) {
  const joinedPosts = posts.filter((p) => joinedStudyIds.includes(p.id));
  const otherPosts = posts.filter((p) => !joinedStudyIds.includes(p.id));

  const getLastMessage = (studyId: string) => {
    const roomMsgs = messages.filter((m) => m.studyId === studyId);
    return roomMsgs[roomMsgs.length - 1] ?? null;
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F7FB]">
      <header className="px-4 pt-4 pb-2.5 flex items-center justify-between shrink-0 bg-[#F6F7FB]">
        <div>
          <h1 className="text-[20px] font-extrabold tracking-tight text-slate-900">
            공강 팀 채팅
          </h1>
          <p className="text-[11.5px] text-slate-500 mt-0.5 tabular-nums">
            참여 중인 공강 스터디 채팅방 {joinedPosts.length}개
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F46E5] text-[11px] font-bold">
          실시간 약속 동기화
        </span>
      </header>

      <div className="flex-1 overflow-y-auto mobile-scroll px-4 pb-5 space-y-4">
        {/* Joined Chat Rooms */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[13px] font-extrabold text-slate-800">참여 중인 채팅방</h2>
            <span className="text-[11px] font-medium text-slate-400">
              방 선택 시 해당 스터디로 이동
            </span>
          </div>

          {joinedPosts.map((post) => {
            const lastMsg = getLastMessage(post.id);
            const hasPledged = pledgedStudyIds.includes(post.id);

            return (
              <button
                key={post.id}
                type="button"
                onClick={() => onOpenChatRoom(post.id)}
                className="w-full text-left bg-white rounded-[20px] p-3.5 border border-slate-100 hover:border-indigo-200 shadow-[0_2px_10px_rgba(15,23,42,0.035)] flex items-start gap-3 transition-all active:scale-[0.995] cursor-pointer"
              >
                <div className="relative shrink-0 mt-0.5">
                  <StudentAvatar variant={post.avatarVariant} size={46} />
                  {!hasPledged && (
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#FF5A36] ring-2 ring-white" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-extrabold text-slate-900 truncate">
                      {post.title}
                    </h3>
                    <span className="text-[11px] font-bold text-[#4F46E5] shrink-0 tabular-nums">
                      {post.currentMembers}/{post.maxMembers}명
                    </span>
                  </div>

                  <p className="mt-1 text-[12.5px] text-slate-600 truncate">
                    {lastMsg ? lastMsg.text : `${post.locationLabel}에서 만나요!`}
                  </p>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 min-w-0">
                      <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                        <Clock className="w-3 h-3 text-[#4F46E5]" />
                        {post.dayKey} {post.slotStart}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 text-[#4F46E5] shrink-0" />
                        <span className="truncate">{post.locationLabel}</span>
                      </span>
                    </div>

                    {hasPledged ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] text-[10.5px] font-bold shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        서약 완료
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-[#FFF1EE] text-[#C2410C] text-[10.5px] font-bold shrink-0">
                        서약 대기
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Other Studies you can join to enter their chat rooms */}
        {otherPosts.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-[13px] font-extrabold text-slate-700">
                참여 가능한 다른 스터디 채팅방
              </h2>
              <span className="text-[11px] font-medium text-slate-400">
                참여 신청 후 바로 입장
              </span>
            </div>

            <div className="space-y-2">
              {otherPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onOpenStudyDetail(post)}
                  className="w-full text-left bg-white/85 hover:bg-white rounded-2xl p-3 border border-slate-200/70 hover:border-indigo-200 flex items-center justify-between gap-3 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-slate-900 truncate">
                        {post.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate tabular-nums">
                        {post.timeLabel} · {post.locationLabel} ({post.currentMembers}/
                        {post.maxMembers}명)
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
