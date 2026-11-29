import { NextResponse } from "next/server";
import { readStore, mutualMatches } from "@/lib/store";

export async function GET() {
  const store = await readStore();
  return NextResponse.json(mutualMatches(store));
}
