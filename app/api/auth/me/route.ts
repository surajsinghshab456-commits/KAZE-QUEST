import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { formatSafeUserResponse } from "@/lib/progression";

export async function GET() {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await formatSafeUserResponse(sessionUser.id);
  return NextResponse.json({ user });
}
