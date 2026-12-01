import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, signSessionToken } from "@/lib/auth";
import { formatSafeUserResponse } from "@/lib/progression";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const identifier = String(body.email || body.identifier || "").trim();
    const password = String(body.password || "");

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email/Username and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier.toLowerCase() }, { username: identifier }],
      },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid Hunter credentials." }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid Hunter credentials." }, { status: 401 });
    }

    const token = await signSessionToken({ userId: user.id, username: user.username });
    await setSessionCookie(token);

    const safeUser = await formatSafeUserResponse(user.id);
    return NextResponse.json({ user: safeUser });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "System login failed." }, { status: 500 });
  }
}
