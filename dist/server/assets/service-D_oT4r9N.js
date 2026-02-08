import { z } from "zod";
import { chat } from "@tanstack/ai";
import { createOpenaiChat } from "@tanstack/ai-openai";
import { d as db } from "./auth-BOo6-pCQ.js";
const generatedTaskSchema = z.object({
  title: z.string().min(6).max(120),
  description: z.string().min(20).max(600),
  steps: z.array(z.string().min(4).max(180)).min(3).max(6),
  estimatedMinutes: z.number().int().min(15).max(20),
  category: z.string().min(3).max(60),
  whyThisFits: z.string().min(12).max(250)
});
const fallbackByFocusArea = {
  mindfulness: {
    title: "Reset your desk and breathing cadence",
    description: "Spend 18 minutes doing a two-part reset: declutter your primary workspace, then do a slow breathing cycle to settle your attention.",
    steps: [
      "Set a timer for 8 minutes and clear all non-essential items from your workspace.",
      "Set a timer for 5 minutes and write a one-line intention for your next focused block.",
      "Finish with 5 minutes of slow inhale/exhale breathing while seated upright."
    ],
    estimatedMinutes: 18,
    category: "Mindfulness"
  },
  movement: {
    title: "Warm mobility micro-routine",
    description: "Do a light, low-impact body reset to improve energy and posture using a short mobility sequence.",
    steps: [
      "Spend 6 minutes on neck, shoulder, and wrist mobility in slow controlled reps.",
      "Spend 6 minutes alternating bodyweight squats and standing hip openers.",
      "Spend 5 minutes walking indoors or outside while maintaining relaxed breathing."
    ],
    estimatedMinutes: 17,
    category: "Movement"
  },
  default: {
    title: "Tiny progress session on your most important goal",
    description: "Run a focused 20-minute session to move one meaningful piece of your current priority forward.",
    steps: [
      "Write down the single smallest meaningful outcome you can finish today.",
      "Focus for 14 uninterrupted minutes on only that outcome.",
      "Use the last 6 minutes to clean up and decide your next tiny step for tomorrow."
    ],
    estimatedMinutes: 20,
    category: "Focus"
  }
};
function pickFallback(profile) {
  const focusAreas = safelyParseJson(profile.focus_areas);
  const primary = (focusAreas[0] ?? "").toLowerCase();
  const match = Object.keys(fallbackByFocusArea).find((key) => primary.includes(key)) ?? "default";
  const chosen = fallbackByFocusArea[match];
  return {
    ...chosen,
    whyThisFits: `This matches your ${profile.energy_pattern} energy pattern and your ${profile.schedule_window} availability.`
  };
}
function safelyParseJson(value) {
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}
function buildPrompt(input) {
  const focusAreas = safelyParseJson(input.profile.focus_areas);
  return [
    "Generate exactly one daily task for this user.",
    "The task must take between 15 and 20 minutes inclusive.",
    "Keep it practical, actionable, and safe (no medical, legal, or risky instructions).",
    "Avoid repetition from recent task titles when possible.",
    "",
    "User profile:",
    `- Timezone: ${input.profile.timezone}`,
    `- Focus areas: ${focusAreas.join(", ") || "General personal growth"}`,
    `- Energy pattern: ${input.profile.energy_pattern}`,
    `- Schedule window: ${input.profile.schedule_window}`,
    `- Motivation style: ${input.profile.motivation_style}`,
    `- Constraints: ${input.profile.constraints}`,
    `- Recent tasks to avoid repeating: ${input.recentTaskTitles.join(" | ") || "None"}`,
    "",
    "Return output matching the schema exactly."
  ].join("\n");
}
async function generateTask(input) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return pickFallback(input.profile);
    }
    const adapter = createOpenaiChat("gpt-4.1-mini", apiKey);
    const result = await chat({
      adapter,
      stream: false,
      outputSchema: generatedTaskSchema,
      messages: [
        {
          role: "user",
          content: `You generate short personalized daily tasks that are concrete, encouraging, and finishable in one session.

${buildPrompt(input)}`
        }
      ]
    });
    const parsed = generatedTaskSchema.safeParse(result);
    if (!parsed.success) {
      return pickFallback(input.profile);
    }
    return parsed.data;
  } catch {
    return pickFallback(input.profile);
  }
}
const localDateFormatterCache = /* @__PURE__ */ new Map();
function getFormatter(timezone) {
  if (!localDateFormatterCache.has(timezone)) {
    localDateFormatterCache.set(
      timezone,
      new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      })
    );
  }
  return localDateFormatterCache.get(timezone);
}
function getLocalDateString(timezone, now = /* @__PURE__ */ new Date()) {
  const parts = getFormatter(timezone).formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) {
    throw new Error(`Failed to resolve local date for timezone: ${timezone}`);
  }
  return `${year}-${month}-${day}`;
}
function shiftDateString(localDate, offsetDays) {
  const [year, month, day] = localDate.split("-").map(Number);
  const value = new Date(Date.UTC(year, month - 1, day));
  value.setUTCDate(value.getUTCDate() + offsetDays);
  return value.toISOString().slice(0, 10);
}
function calculateCurrentStreak(completedDates, anchorDate) {
  const completed = new Set(completedDates);
  let streak = 0;
  let cursor = anchorDate;
  while (completed.has(cursor)) {
    streak += 1;
    cursor = shiftDateString(cursor, -1);
  }
  return streak;
}
function calculateLongestStreak(completedDates) {
  if (!completedDates.length) {
    return 0;
  }
  const ordered = [...completedDates].sort();
  let longest = 1;
  let current = 1;
  for (let index = 1; index < ordered.length; index += 1) {
    const previous = ordered[index - 1];
    const expectedNext = shiftDateString(previous, 1);
    if (ordered[index] === expectedNext) {
      current += 1;
      longest = Math.max(longest, current);
      continue;
    }
    current = 1;
  }
  return longest;
}
function deriveStreak(completedDates, anchorDate) {
  return {
    current: calculateCurrentStreak(completedDates, anchorDate),
    longest: calculateLongestStreak(completedDates)
  };
}
const userProfileInputSchema = z.object({
  timezone: z.string().min(2),
  focusAreas: z.array(z.string().min(2)).min(1).max(6),
  energyPattern: z.string().min(3).max(140),
  scheduleWindow: z.string().min(3).max(140),
  motivationStyle: z.string().min(3).max(160),
  constraints: z.string().min(2).max(240)
});
const completeTaskInputSchema = z.object({
  taskId: z.number().int().positive(),
  reflection: z.string().max(300).optional()
});
const skipTaskInputSchema = z.object({
  taskId: z.number().int().positive(),
  reason: z.string().max(220).optional()
});
class MissingProfileError extends Error {
  constructor() {
    super("Onboarding must be completed before generating tasks");
    this.name = "MissingProfileError";
  }
}
function nowIso() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function parseSteps(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((entry) => String(entry));
    }
  } catch {
  }
  return [];
}
async function getProfile(userId) {
  return db.selectFrom("user_profiles").selectAll().where("user_id", "=", userId).executeTakeFirst();
}
async function getStreak(userId, anchorDate) {
  const completed = await db.selectFrom("daily_tasks").select("local_date").where("user_id", "=", userId).where("status", "=", "completed").where("local_date", "<=", anchorDate).orderBy("local_date", "asc").execute();
  const streak = deriveStreak(
    completed.map((row) => row.local_date),
    anchorDate
  );
  await db.insertInto("streak_snapshots").values({
    user_id: userId,
    current_streak: streak.current,
    longest_streak: streak.longest,
    updated_at: nowIso()
  }).onConflict(
    (oc) => oc.column("user_id").doUpdateSet({
      current_streak: streak.current,
      longest_streak: streak.longest,
      updated_at: nowIso()
    })
  ).execute();
  return streak;
}
function toView(task, streak) {
  return {
    task: {
      id: task.id,
      localDate: task.local_date,
      title: task.title,
      description: task.description,
      steps: parseSteps(task.steps),
      estimatedMinutes: task.estimated_minutes,
      category: task.category,
      status: task.status,
      reasoning: task.reasoning
    },
    streak,
    generatedAtLocal: task.created_at
  };
}
async function saveUserProfileForUser(userId, input) {
  const parsed = userProfileInputSchema.parse(input);
  await db.insertInto("user_profiles").values({
    user_id: userId,
    timezone: parsed.timezone,
    focus_areas: JSON.stringify(parsed.focusAreas),
    energy_pattern: parsed.energyPattern,
    schedule_window: parsed.scheduleWindow,
    motivation_style: parsed.motivationStyle,
    constraints: parsed.constraints,
    created_at: nowIso(),
    updated_at: nowIso()
  }).onConflict(
    (oc) => oc.column("user_id").doUpdateSet({
      timezone: parsed.timezone,
      focus_areas: JSON.stringify(parsed.focusAreas),
      energy_pattern: parsed.energyPattern,
      schedule_window: parsed.scheduleWindow,
      motivation_style: parsed.motivationStyle,
      constraints: parsed.constraints,
      updated_at: nowIso()
    })
  ).execute();
  return { ok: true };
}
async function fetchExistingTask(userId, localDate) {
  return db.selectFrom("daily_tasks").selectAll().where("user_id", "=", userId).where("local_date", "=", localDate).executeTakeFirst();
}
async function ensureTodayTaskForUser(userId) {
  const profile = await getProfile(userId);
  if (!profile) {
    throw new MissingProfileError();
  }
  const localDate = getLocalDateString(profile.timezone);
  const existing = await fetchExistingTask(userId, localDate);
  if (existing) {
    const streak2 = await getStreak(userId, localDate);
    return toView(existing, streak2);
  }
  const recentTitles = await db.selectFrom("daily_tasks").select("title").where("user_id", "=", userId).orderBy("local_date", "desc").limit(7).execute();
  const generated = await generateTask({
    profile,
    recentTaskTitles: recentTitles.map((row) => row.title)
  });
  await db.insertInto("daily_tasks").values({
    user_id: userId,
    local_date: localDate,
    title: generated.title,
    description: generated.description,
    steps: JSON.stringify(generated.steps),
    estimated_minutes: generated.estimatedMinutes,
    category: generated.category,
    reasoning: generated.whyThisFits,
    status: "pending",
    created_at: nowIso(),
    updated_at: nowIso()
  }).onConflict((oc) => oc.columns(["user_id", "local_date"]).doNothing()).execute();
  const task = await fetchExistingTask(userId, localDate);
  if (!task) {
    throw new Error("Failed to create or load daily task");
  }
  if (task.status === "pending") {
    await db.insertInto("task_events").values({
      task_id: task.id,
      event_type: "generated",
      note: null,
      created_at: nowIso()
    }).execute();
  }
  const streak = await getStreak(userId, localDate);
  return toView(task, streak);
}
async function setTaskStatusForUser(userId, taskId, status, note) {
  const task = await db.selectFrom("daily_tasks").selectAll().where("id", "=", taskId).where("user_id", "=", userId).executeTakeFirst();
  if (!task) {
    throw new Error("Task not found");
  }
  await db.updateTable("daily_tasks").set({
    status,
    updated_at: nowIso()
  }).where("id", "=", taskId).execute();
  await db.insertInto("task_events").values({
    task_id: taskId,
    event_type: status,
    note: note ?? null,
    created_at: nowIso()
  }).execute();
  const streak = await getStreak(userId, task.local_date);
  return { ok: true, streak: streak.current };
}
async function completeTaskForUser(userId, input) {
  const parsed = completeTaskInputSchema.parse(input);
  return setTaskStatusForUser(userId, parsed.taskId, "completed", parsed.reflection);
}
async function skipTaskForUser(userId, input) {
  const parsed = skipTaskInputSchema.parse(input);
  return setTaskStatusForUser(userId, parsed.taskId, "skipped", parsed.reason);
}
async function getTaskHistoryForUser(userId, options) {
  const limit = Math.max(1, Math.min(31, options.limit));
  let query = db.selectFrom("daily_tasks as task").leftJoin(
    "task_events as event",
    (join) => join.onRef("event.task_id", "=", "task.id").on("event.event_type", "in", ["completed", "skipped"])
  ).select([
    "task.id as id",
    "task.local_date as local_date",
    "task.title as title",
    "task.status as status",
    "task.estimated_minutes as estimated_minutes",
    "task.category as category",
    "event.note as note"
  ]).where("task.user_id", "=", userId);
  if (options.cursor) {
    query = query.where("task.local_date", "<", options.cursor);
  }
  const rows = await query.orderBy("task.local_date", "desc").orderBy("task.id", "desc").limit(limit + 1).execute();
  const page = rows.slice(0, limit);
  const nextCursor = rows.length > limit ? rows[limit].local_date : null;
  return {
    items: page.map((row) => ({
      id: row.id,
      localDate: row.local_date,
      title: row.title,
      status: row.status,
      estimatedMinutes: row.estimated_minutes,
      category: row.category,
      note: row.note
    })),
    nextCursor
  };
}
async function preGenerateTasksForEligibleUsers() {
  const profiles = await db.selectFrom("user_profiles").selectAll().execute();
  let generated = 0;
  for (const profile of profiles) {
    const localDate = getLocalDateString(profile.timezone);
    const existing = await fetchExistingTask(profile.user_id, localDate);
    if (existing) {
      continue;
    }
    await ensureTodayTaskForUser(profile.user_id);
    generated += 1;
  }
  return { generated };
}
export {
  completeTaskForUser as a,
  skipTaskInputSchema as b,
  completeTaskInputSchema as c,
  skipTaskForUser as d,
  ensureTodayTaskForUser as e,
  getTaskHistoryForUser as g,
  preGenerateTasksForEligibleUsers as p,
  saveUserProfileForUser as s,
  userProfileInputSchema as u
};
