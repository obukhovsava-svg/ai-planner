import { isInTelegram } from '@/lib/telegram';
import type { TabId } from '@/types';
import { useUIStore } from '@/store/useUIStore';
import { haptic } from '@/lib/telegram';
import assistantIcon from '@/assets/telegram-assistant.svg?raw';

function TabIcon({ id }: { id: TabId }) {
  if (id === 'assistant') return <span aria-hidden className="size-[26px] [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: assistantIcon }} />;
  if (id === 'calendar') return (
    <svg aria-hidden className="size-[26px]" viewBox="0 0 24 24" fill="none">
      <rect x="2.5" y="3" width="19" height="18" rx="3" stroke="currentColor" strokeWidth="2.6" />
      <path d="M3 7h18" stroke="currentColor" strokeWidth="3" />
      {[11, 14.5, 18].flatMap(y => [6.5, 10.2, 13.9, 17.6].map(x =>
        <rect key={x + ':' + y} x={x - 0.8} y={y - 0.8} width="1.6" height="1.6" rx=".35" fill="currentColor" />
      ))}
    </svg>
  );
  return <svg aria-hidden className="size-[26px]" viewBox="0 0 24 24" fill="none">
    <circle cx="5" cy="6" r="4" fill="currentColor" />
    <path d="m3.3 6 1.2 1.3L6.9 4.5" stroke="var(--tabbar)" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="5" cy="17" r="3" stroke="currentColor" strokeWidth="2" />
    <path d="M12 6h10M12 17h10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>;
}

const TABS: { id: TabId; label: string }[] = [
  { id: 'calendar', label: 'План' },
  { id: 'assistant', label: 'Ассистент' },
  { id: 'tasks', label: 'Задачи' },
];

/**
 * Floating "liquid glass" tab bar (iOS 26 / Telegram style): a translucent capsule with
 * a lighter pill that glides to the selected tab.
 */
export function TabBar() {
  const tab = useUIStore((s) => s.tab);
  const setTab = useUIStore((s) => s.setTab);
  const goCalendarHome = useUIStore((s) => s.goCalendarHome);
  const index = TABS.findIndex((t) => t.id === tab);

  return (
    <nav data-telegram-nav={isInTelegram() || undefined} aria-label="Основная навигация" className="tabbar pb-safe pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3">
      <div className="tab-glass pointer-events-auto relative mx-auto mb-2 max-w-md rounded-full border-[0.5px] border-[var(--glass-edge)] bg-[var(--tabbar)] p-[5px] shadow-[0_10px_40px_-10px_rgb(0_0_0/0.35),inset_0_1px_0_rgb(255_255_255/0.08)] backdrop-blur-2xl backdrop-saturate-200">
        {/* the gliding pill */}
        <span
          aria-hidden
          className="tab-selection absolute inset-y-[5px] left-[5px] rounded-full bg-[var(--tab-pill)] shadow-[inset_0_0.5px_0_rgb(255_255_255/0.15)] transition-transform duration-500 ease-spring"
          style={{ width: 'calc((100% - 10px) / 3)', transform: `translateX(${index * 100}%)` }}
        />
        <ul className="relative grid h-[54px] grid-cols-3">
          {TABS.map(({ id, label }) => {
            const active = tab === id;
            return (
              <li key={id} className="flex">
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    // The calendar icon always brings the calendar back to today's month.
                    if (id === 'calendar') goCalendarHome();
                    if (id === tab && id !== 'calendar') return;
                    haptic.impact('light');
                    setTab(id);
                  }}
                  className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full transition-[color,transform] duration-300 ease-spring active:scale-90 ${
                    active ? 'text-blue' : 'text-fg/80'
                  }`}
                >
                  <TabIcon id={id} />
                  <span className="text-[11px] font-semibold tracking-[0.01em]">{label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
