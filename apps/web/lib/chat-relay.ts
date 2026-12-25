import { appendTeamReply, getChat, readChats, setAiPause, type Chat } from "./agent";
import { addLead, readJson, updateJson } from "./store";
import { esc, sendTelegramId } from "./telegram";

/**
 * Website chat ↔ @Stayshay_bot. Every visitor message lands in the owner's Telegram; replying to that message there
 * puts the answer in the visitor's chat. While the owner is talking, the AI stays quiet.
 */
const FILE = "telegram-chats.json";
/** The AI stays out of the conversation this long after a person's last reply. */
const PAUSE_MS = 30 * 60_000;

export const humanActive = (c: Chat) => !!c.aiPausedUntil && c.aiPausedUntil > new Date().toISOString();

/** Send one exchange to the owner. Returns false when Telegram did not take it, so the visitor is never told otherwise. */
export async function relayToTeam(chat: Chat, text: string, opts: { reply?: string; page?: string | null } = {}): Promise<boolean> {
  const from = [chat.contact.name, chat.contact.phone && `+${chat.contact.phone.replace(/\D/g, "")}`].filter(Boolean).join(" · ") || "Visitor";
  const id = await sendTelegramId(
    [
      `💬 <b>${esc(from)}</b>${opts.page ? ` on ${esc(opts.page)}` : ""}`,
      esc(text.slice(0, 1500)),
      opts.reply ? `\n<i>AI: ${esc(opts.reply.slice(0, 1200))}</i>` : "\n⚠️ <b>Waiting for you.</b> The AI has not answered.",
      opts.reply ? "\nTo step in, reply to this message." : "\nType your answer here and it goes to the visitor. If several are waiting, reply to the right message.",
    ].join("\n"),
  );
  if (!id) return false;
  await updateJson<[number, string][]>(FILE, [], (all) => [[id, chat.id] as [number, string], ...all].slice(0, 3000));
  return true;
}

/** The owner replied in Telegram. Null when the message they replied to is not a website chat. */
export async function fromTeam(repliedTo: number, text: string): Promise<string | null> {
  const chatId = (await readJson<[number, string][]>(FILE, [])).find(([m]) => m === repliedTo)?.[1];
  if (!chatId) return null;
  if (!(await getChat(chatId))) return "That chat is no longer stored.";
  if (/^\/ai\b/i.test(text)) {
    await setAiPause(chatId, null);
    return "The AI is answering this chat again.";
  }
  await appendTeamReply(chatId, text.slice(0, 2000), new Date(Date.now() + PAUSE_MS).toISOString());
  return "Sent to the visitor's chat.";
}

const WAITING_MS = 2 * 3_600_000;
const PENDING = "telegram-pending.json";
const who = (c: Chat) => c.contact.name || (c.contact.phone ? `+${c.contact.phone.replace(/\D/g, "")}` : "Visitor");
const lastWords = (c: Chat) => esc((c.transcript.at(-1)?.text ?? "").slice(0, 60));

/** Chats where the visitor spoke last and nobody has answered, newest first. */
async function waitingChats(): Promise<Chat[]> {
  const since = new Date(Date.now() - WAITING_MS).toISOString();
  return (await readChats())
    .filter((c) => c.transcript.at(-1)?.role === "user" && c.transcript.at(-1)!.at > since)
    .sort((a, b) => b.transcript.at(-1)!.at.localeCompare(a.transcript.at(-1)!.at));
}

/**
 * The owner typed without using Telegram's reply. One visitor waiting: it is for them. Several: ask which, so an answer
 * never lands in the wrong chat. Null when nobody is waiting.
 */
export async function fromTeamTyped(text: string): Promise<{ note: string; pick?: { text: string; data: string }[] } | null> {
  const open = await waitingChats();
  if (!open.length) return null;
  if (open.length === 1) {
    await appendTeamReply(open[0].id, text.slice(0, 2000), new Date(Date.now() + PAUSE_MS).toISOString());
    return { note: `Sent to ${esc(who(open[0]))}, who asked: <i>${lastWords(open[0])}</i>` };
  }
  await updateJson<{ text: string }>(PENDING, { text: "" }, () => ({ text: text.slice(0, 2000) }));
  return { note: `<b>${open.length} visitors are waiting.</b> Who is this for?`, pick: open.slice(0, 6).map((c) => ({ text: `${who(c)}: ${(c.transcript.at(-1)?.text ?? "").slice(0, 40)}`, data: `to:${c.id}` })) };
}

/** The owner tapped who the last typed answer is for. */
export async function sendPending(chatId: string): Promise<string> {
  const { text } = await readJson<{ text: string }>(PENDING, { text: "" });
  if (!text) return "That answer was already sent.";
  const chat = await getChat(chatId);
  if (!chat) return "That chat is no longer stored.";
  await updateJson<{ text: string }>(PENDING, { text: "" }, () => ({ text: "" }));
  await appendTeamReply(chatId, text, new Date(Date.now() + PAUSE_MS).toISOString());
  return `Sent to ${esc(who(chat))}.`;
}

/** With no AI to do it, a chat that leaves a number still becomes a lead. */
export async function leadFromChat(chat: Chat, text: string) {
  if (!chat.contact.phone || chat.leadId || chat.rides) return;
  const rec = await addLead("chat", { name: chat.contact.name ?? "Chat visitor", phone: chat.contact.phone, looking_for: text.slice(0, 1000), chatId: chat.id }, { email: chat.contact.email ?? null, userId: chat.userId });
  chat.leadId = rec.id;
}
