import { Mark, Icon } from "./ui";
import { RideLiveCard } from "./ride-live";
import type { RideLive } from "@/lib/ride-format";

/** The look of both chats: the visitor on the right in green, answers as plain text, bookings as a card. */
export type ChatRide = { ride: RideLive; key: string };

export function ChatHead({ onClose, onBack }: { onClose: () => void; onBack?: () => void }) {
  const b = "grid size-11 shrink-0 place-items-center rounded-[12px] text-ink hover:bg-surface";
  return (
    <div className="flex shrink-0 items-center gap-2.5 border-b border-line bg-white py-3 pl-5 pr-2.5 text-ink">
      <Mark size={36} />
      <p className="min-w-0 flex-1 leading-tight">
        <span className="block text-[16px] font-bold">Stayshay AI</span>
        <span className="block text-[12px] text-ink-2">Books homes, rides and care</span>
      </p>
      {onBack && <button type="button" onClick={onBack} aria-label="Start over" className={b}><Icon name="chevron-left" size={20} /></button>}
      <button type="button" onClick={onClose} aria-label="Close chat" className={b}><Icon name="close" size={22} /></button>
    </div>
  );
}
export function Mine({ children }: { children: string }) {
  return <p dir="auto" className="ml-auto w-fit max-w-[86%] whitespace-pre-wrap rounded-[16px] rounded-br-[4px] bg-brand px-3.5 py-3 text-[16px] leading-[1.35] text-white">{children}</p>;
}
export function Answer({ team = false, children }: { team?: boolean; children: React.ReactNode }) {
  return (
    <div className="max-w-[92%]">
      {team && <p className="mb-1 text-[12px] font-semibold text-ink-2">Stayshay team</p>}
      <p dir="auto" className="whitespace-pre-line text-[16px] leading-[1.45] text-ink">{children}</p>
    </div>
  );
}
export const BookedCard = ({ b }: { b: ChatRide }) => <RideLiveCard head ride={b.ride} k={b.key} />;
export function Typing() {
  return (
    <p className="flex w-fit gap-1.5 py-2" role="status" aria-label="Writing an answer">
      {[0, 1, 2].map((d) => <span key={d} className="size-2 rounded-full bg-brand" style={{ animation: `shay-dot 1.2s ${d * 0.15}s infinite` }} />)}
    </p>
  );
}
export function ChatInput({ value, onChange, onSend, busy }: { value: string; onChange: (v: string) => void; onSend: (t: string) => void; busy: boolean }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const t = value.trim();
        if (!t || busy) return;
        onChange("");
        onSend(t);
      }}
      className="flex shrink-0 gap-2 border-t border-line bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3"
    >
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Ask or book anything" aria-label="Message" dir="auto" maxLength={2000} enterKeyHint="send" className="place-field h-[52px] min-w-0 flex-1 rounded-[12px] border border-line-strong bg-white px-4 text-[16px] text-ink outline-none placeholder:text-[#5d6d65] focus:border-brand focus:ring-2 focus:ring-lime" />
      <button type="submit" disabled={busy || !value.trim()} aria-label="Send" className="grid size-[52px] shrink-0 place-items-center rounded-[12px] bg-brand text-white disabled:opacity-50"><Icon name="arrow-right" size={22} /></button>
    </form>
  );
}
