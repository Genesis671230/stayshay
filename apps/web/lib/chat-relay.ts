import { appendTeamReply, getChat, setAiPause, type Chat } from "./agent";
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
  const who = [chat.contact.name, chat.contact.phone && `+${chat.contact.phone.replace(/\D/g, "")}`].filter(Boolean).join(" · ") || "Visitor";
  const id = await sendTelegramId(
    [
      `💬 <b>${esc(who)}</b>${opts.page ? ` on ${esc(opts.page)}` : ""}`,
      esc(text.slice(0, 1500)),
      opts.reply ? `\n<i>AI: ${esc(opts.reply.slice(0, 1200))}</i>` : "\n⚠️ <b>Waiting for you.</b> The AI has not answered.",
      "\nReply to this message to answer. Reply /ai to hand the chat back to the AI.",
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

/** With no AI to do it, a chat that leaves a number still becomes a lead. */
export async function leadFromChat(chat: Chat, text: string) {
  if (!chat.contact.phone || chat.leadId || chat.rides) return;
  const rec = await addLead("chat", { name: chat.contact.name ?? "Chat visitor", phone: chat.contact.phone, looking_for: text.slice(0, 1000), chatId: chat.id }, { email: chat.contact.email ?? null, userId: chat.userId });
  chat.leadId = rec.id;
}
