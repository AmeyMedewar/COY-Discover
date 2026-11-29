import { NextRequest, NextResponse } from "next/server";
import { seededLikes } from "@/lib/data";
import { readStore, writeStore } from "@/lib/store";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const profileId = String(body.profileId ?? "");
  const direction = body.direction;
  if (!profileId || !["like", "pass"].includes(direction)) {
    return NextResponse.json({ error: "Invalid swipe" }, { status: 400 });
  }

  const store = await readStore();
  if (!store.swipes.some((swipe) => swipe.profileId === profileId)) {
    store.swipes.push({ profileId, direction });
    await writeStore(store);
  }

  const matched = direction === "like" && seededLikes.has(profileId);
  return NextResponse.json({ matched });
}
