import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateQuestsFromSyllabus } from "@/lib/questGenerator";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const syllabus = String(body.syllabus || "").trim();

    if (!syllabus || syllabus.length < 3) {
      return NextResponse.json(
        { error: "Please enter a study topic or syllabus notes." },
        { status: 400 }
      );
    }

    const drafts = generateQuestsFromSyllabus(syllabus);
    return NextResponse.json({ quests: drafts });
  } catch (error) {
    console.error("Generate quests error:", error);
    return NextResponse.json(
      { error: "Failed to synthesize quests from syllabus." },
      { status: 500 }
    );
  }
}
