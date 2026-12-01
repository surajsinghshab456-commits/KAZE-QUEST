import { QUEST_RANK_CONFIG, QuestRank } from "./rpg";

export interface GeneratedQuestDraft {
  id: string;
  title: string;
  subject: string;
  rank: QuestRank;
  durationLabel: string;
  xpReward: number;
  goldReward: number;
  isDaily: boolean;
}

export function generateQuestsFromSyllabus(rawInput: string): GeneratedQuestDraft[] {
  const cleaned = rawInput.trim();
  if (!cleaned) return [];

  let subject = "Study Focus";
  let topicBlob = cleaned;

  // Detect "Subject: topic1, topic2, topic3" pattern
  const colonIdx = cleaned.indexOf(":");
  if (colonIdx > 1 && colonIdx < 48) {
    subject = cleaned.slice(0, colonIdx).trim();
    topicBlob = cleaned.slice(colonIdx + 1).trim();
  }

  // Split by commas, semicolons, newlines, or bullet markers
  const rawSegments = topicBlob
    .split(/[\n,;•]+|\s+-\s+|\s+\d+\.\s+/)
    .map((s) => s.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter((s) => s.length >= 2);

  const uniqueTopics: string[] = [];
  const seen = new Set<string>();
  for (const seg of rawSegments) {
    const key = seg.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTopics.push(seg);
    }
  }

  if (subject === "Study Focus" && uniqueTopics.length === 1) {
    subject = uniqueTopics[0].slice(0, 42);
  }

  const drafts: GeneratedQuestDraft[] = [];

  if (uniqueTopics.length >= 3) {
    const picked = uniqueTopics.slice(0, 3);
    const ranks: QuestRank[] = ["E", "C", "C"];
    const prefixes = [
      "Core Concepts & Notes",
      "Practice Exercises & Drills",
      "Deep Problem Solving",
    ];

    picked.forEach((topic, idx) => {
      const rank = ranks[idx];
      const cfg = QUEST_RANK_CONFIG[rank];
      drafts.push({
        id: `gen-${Date.now()}-${idx}`,
        title: `${prefixes[idx]}: ${topic}`,
        subject: subject.slice(0, 46),
        rank,
        durationLabel: cfg.durationLabel,
        xpReward: cfg.xp,
        goldReward: cfg.gold,
        isDaily: idx === 0,
      });
    });

    const bossCfg = QUEST_RANK_CONFIG.A;
    drafts.push({
      id: `gen-${Date.now()}-boss`,
      title: `Full Synthesis & Timed Review: ${subject}`,
      subject: subject.slice(0, 46),
      rank: "A",
      durationLabel: bossCfg.durationLabel,
      xpReward: bossCfg.xp,
      goldReward: bossCfg.gold,
      isDaily: false,
    });
  } else if (uniqueTopics.length === 2) {
    const [t1, t2] = uniqueTopics;
    const plan: { rank: QuestRank; title: string; isDaily: boolean }[] = [
      { rank: "E", title: `Quick Concept Map: ${t1}`, isDaily: true },
      { rank: "C", title: `Worked Examples & Practice: ${t1}`, isDaily: false },
      { rank: "C", title: `Active Recall & Drills: ${t2}`, isDaily: false },
      { rank: "A", title: `Mastery Assessment: ${subject}`, isDaily: false },
    ];
    plan.forEach((p, idx) => {
      const cfg = QUEST_RANK_CONFIG[p.rank];
      drafts.push({
        id: `gen-${Date.now()}-${idx}`,
        title: p.title,
        subject: subject.slice(0, 46),
        rank: p.rank,
        durationLabel: cfg.durationLabel,
        xpReward: cfg.xp,
        goldReward: cfg.gold,
        isDaily: p.isDaily,
      });
    });
  } else {
    const coreTopic = uniqueTopics[0] || cleaned.slice(0, 48);
    const plan: { rank: QuestRank; title: string; isDaily: boolean }[] = [
      { rank: "E", title: `15m Warmup Overview & Flashcards: ${coreTopic}`, isDaily: true },
      { rank: "C", title: `45m Deep Reading & Key Takeaways: ${coreTopic}`, isDaily: false },
      { rank: "A", title: `2h Applied Practice Set: ${coreTopic}`, isDaily: false },
    ];
    plan.forEach((p, idx) => {
      const cfg = QUEST_RANK_CONFIG[p.rank];
      drafts.push({
        id: `gen-${Date.now()}-${idx}`,
        title: p.title,
        subject: subject.slice(0, 46),
        rank: p.rank,
        durationLabel: cfg.durationLabel,
        xpReward: cfg.xp,
        goldReward: cfg.gold,
        isDaily: p.isDaily,
      });
    });
  }

  return drafts;
}
