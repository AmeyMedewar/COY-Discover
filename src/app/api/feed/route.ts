import { NextResponse } from "next/server";
import { profiles } from "@/lib/data";
import { readStore } from "@/lib/store";

export async function GET() {
  const store = await readStore();
  const swiped = new Set(store.swipes.map((swipe) => swipe.profileId));
  return NextResponse.json(profiles.filter((profile) => !swiped.has(profile.id)));
}
