import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { profiles, seededLikes } from "./data";

export type Swipe = { profileId: string; direction: "like" | "pass" };
export type Store = { swipes: Swipe[] };

const storePath = path.join(process.cwd(), ".data", "store.json");

export async function readStore(): Promise<Store> {
  try {
    return JSON.parse(await readFile(storePath, "utf8"));
  } catch {
    return { swipes: [] };
  }
}

export async function writeStore(store: Store) {
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(store, null, 2), "utf8");
}

export function mutualMatches(store: Store) {
  return store.swipes
    .filter((swipe) => swipe.direction === "like" && seededLikes.has(swipe.profileId))
    .map((swipe) => profiles.find((profile) => profile.id === swipe.profileId))
    .filter((profile) => profile !== undefined);
}
