import { Calendar, Home, MessageSquare, Plus, User } from 'lucide-react';
import type { MainTabKey } from '../types/gonggang';

interface BottomNavProps {
  activeTab: MainTabKey;
  onSelectTab: (tab: MainTabKey) => void;
  unreadChatCount?: number;
}

export function BottomNav({ activeTab, onSelectTab, unreadChatCount = 0 }: BottomNavProps) {
  return (
    <nav
      aria-label="하단 주 메뉴"
      className="relative z-30 shrink-0 bg-white border-t border-slate-200/80 px-2 pb-2 pt-1.5 shadow-[0_-4px_20px_rgba(15,23,42,0.04)]"
    >
      <div className="grid grid-cols-5 items-end">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'home' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Home className="w-[21px] h-[21px]" strokeWidth={activeTab === 'home' ? 2.4 : 1.9} />
          <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">홈</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('timetable')}
          className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'timetable' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Calendar className="w-[21px] h-[21px]" strokeWidth={activeTab === 'timetable' ? 2.4 : 1.9} />
          <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">시간표</span>
        </button>

        <div className="flex flex-col items-center justify-end pb-0.5">
          <button
            type="button"
            onClick={() => onSelectTab('create')}
            aria-label="새 공강 모집 등록"
            className="-mt-6 w-12 h-12 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] active:scale-95 text-white flex items-center justify-center shadow-[0_8px_20px_rgba(79,70,229,0.38)] transition-all cursor-pointer"
          >
            <Plus className="w-6 h-6" strokeWidth={2.5} />
          </button>
          <span className="mt-1 text-[11px] font-semibold text-slate-500 tracking-tight whitespace-nowrap">
            모집
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('chat')}
          className={`relative min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'chat' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="relative">
            <MessageSquare
              className="w-[21px] h-[21px]"
              strokeWidth={activeTab === 'chat' ? 2.4 : 1.9}
              fill={activeTab === 'chat' ? '#4F46E5' : 'none'}
            />
            {unreadChatCount > 0 && activeTab !== 'chat' && (
              <span className="absolute -top-1 -right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#FF5A36] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {unreadChatCount}
              </span>
            )}
          </div>
          <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">채팅</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'profile' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <User
            className="w-[21px] h-[21px]"
            strokeWidth={activeTab === 'profile' ? 2.4 : 1.9}
            fill={activeTab === 'profile' ? '#4F46E5' : 'none'}
          />
          <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">마이</span>
        </button>
      </div>
    </nav>
  );
}
