import { randomUUID } from "node:crypto";
import type { Gender, ListingType } from "@stayshay/core";
import { readJson, updateJson } from "./store";

/**
 * The renters' board on /wanted: people write what they are looking for, others answer or ask to be introduced.
 * Nothing shows until the team approves it (one tap in Telegram, or /admin/community). Numbers never leave the server.
 */
export interface BoardPost {
  id: string;
  parentId: string | null;
  name: string;
  phone: string;
  text: string;
  areaSlug: string;
  type?: ListingType;
  budget?: number;
  moveIn?: string;
  household?: Gender | "couple";
  status: "pending" | "live" | "hidden";
  createdAt: string;
}
export type PublicReply = Pick<BoardPost, "id" | "name" | "text" | "createdAt">;
export type PublicBoardPost = PublicReply & Pick<BoardPost, "areaSlug" | "type" | "budget" | "moveIn" | "household"> & { replies: PublicReply[] };

const FILE = "board.json";
export const readBoard = () => readJson<BoardPost[]>(FILE, []);

export async function addBoardPost(p: Omit<BoardPost, "id" | "status" | "createdAt">): Promise<BoardPost> {
  const post: BoardPost = { ...p, name: p.name.trim().split(/\s+/)[0].slice(0, 24), id: randomUUID().slice(0, 8), status: "pending", createdAt: new Date().toISOString() };
  await updateJson<BoardPost[]>(FILE, [], (all) => [post, ...all].slice(0, 5000));
  return post;
}

export async function setBoardStatus(id: string, status: BoardPost["status"]): Promise<BoardPost | null> {
  let found: BoardPost | null = null;
  await updateJson<BoardPost[]>(FILE, [], (all) => all.map((p) => (p.id === id ? (found = { ...p, status }) : p)));
  return found;
}

/** Approved posts from the last 45 days with their approved answers. Fields are named one by one so a number can't slip out. */
export async function publicBoard(): Promise<PublicBoardPost[]> {
  const live = (await readBoard()).filter((p) => p.status === "live" && Date.now() - Date.parse(p.createdAt) < 45 * 86_400_000);
  const bare = (p: BoardPost): PublicReply => ({ id: p.id, name: p.name, text: p.text, createdAt: p.createdAt });
  return live
    .filter((p) => !p.parentId)
    .slice(0, 40)
    .map((p) => ({ ...bare(p), areaSlug: p.areaSlug, type: p.type, budget: p.budget, moveIn: p.moveIn, household: p.household, replies: live.filter((r) => r.parentId === p.id).map(bare).reverse() }));
}
