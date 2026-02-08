import { c as createServerRpc } from "./createServerRpc-Bd3B-Ah9.js";
import { r as requireSession, d as db } from "./auth-BOo6-pCQ.js";
import { u as userProfileInputSchema, s as saveUserProfileForUser, e as ensureTodayTaskForUser, c as completeTaskInputSchema, a as completeTaskForUser, b as skipTaskInputSchema, d as skipTaskForUser, g as getTaskHistoryForUser } from "./service-D_oT4r9N.js";
import { b as createServerFn, g as getRequestHeaders } from "../server.js";
import "@better-auth/utils/random";
import "@better-auth/core/error";
import "@better-auth/utils/hex";
import "@better-auth/utils";
import "@better-auth/utils/hash";
import "@noble/ciphers/chacha.js";
import "@noble/ciphers/utils.js";
import "@better-auth/core/db";
import "better-call";
import "@noble/hashes/hkdf.js";
import "@noble/hashes/sha2.js";
import "jose";
import "@better-auth/core/utils";
import "zod";
import "@better-auth/core/env";
import "@better-auth/utils/base64";
import "@better-auth/utils/binary";
import "@better-auth/utils/hmac";
import "@better-auth/core/context";
import "@better-auth/core/api";
import "kysely";
import "@better-auth/core/db/adapter";
import "@better-auth/core/social-providers";
import "jose/errors";
import "defu";
import "@noble/hashes/scrypt.js";
import "@noble/hashes/utils.js";
import "@better-auth/telemetry";
import "@better-auth/core";
import "@better-auth/core/oauth2";
import "node:path";
import "better-sqlite3";
import "@tanstack/ai";
import "@tanstack/ai-openai";
import "@tanstack/history";
import "@tanstack/router-core/ssr/client";
import "@tanstack/router-core";
import "node:async_hooks";
import "@tanstack/router-core/ssr/server";
import "h3-v2";
import "tiny-invariant";
import "seroval";
import "react/jsx-runtime";
import "@tanstack/react-router/ssr/server";
import "@tanstack/react-router";
const saveUserProfile_createServerFn_handler = createServerRpc({
  id: "0e9801bbc5c5f4bc28db8a602fbbfb953285a97080e2f66d1cb2fa5aa121f83f",
  name: "saveUserProfile",
  filename: "src/lib/tasks/actions.ts"
}, (opts) => saveUserProfile.__executeServer(opts));
const saveUserProfile = createServerFn({
  method: "POST"
}).inputValidator((input) => userProfileInputSchema.parse(input)).handler(saveUserProfile_createServerFn_handler, async ({
  data
}) => {
  const headers = getRequestHeaders();
  const session = await requireSession(headers);
  return saveUserProfileForUser(session.user.id, data);
});
const getTodayTask_createServerFn_handler = createServerRpc({
  id: "ee02360efde1fa5d7879fa27b3884fb024b8f28d21fc9d0811f6f97dc6886fb2",
  name: "getTodayTask",
  filename: "src/lib/tasks/actions.ts"
}, (opts) => getTodayTask.__executeServer(opts));
const getTodayTask = createServerFn({
  method: "GET"
}).handler(getTodayTask_createServerFn_handler, async () => {
  const headers = getRequestHeaders();
  const session = await requireSession(headers);
  return ensureTodayTaskForUser(session.user.id);
});
const completeTask_createServerFn_handler = createServerRpc({
  id: "46bc7c7e8e18463d1bfd6b93273c2f3180bd9c3d6f4292e9f7ed5f5bdb20eb24",
  name: "completeTask",
  filename: "src/lib/tasks/actions.ts"
}, (opts) => completeTask.__executeServer(opts));
const completeTask = createServerFn({
  method: "POST"
}).inputValidator((input) => completeTaskInputSchema.parse(input)).handler(completeTask_createServerFn_handler, async ({
  data
}) => {
  const headers = getRequestHeaders();
  const session = await requireSession(headers);
  return completeTaskForUser(session.user.id, data);
});
const skipTask_createServerFn_handler = createServerRpc({
  id: "d583081ca8f86bf23dc931308b709237e332fe6b72cecb81f1e07517aaff123f",
  name: "skipTask",
  filename: "src/lib/tasks/actions.ts"
}, (opts) => skipTask.__executeServer(opts));
const skipTask = createServerFn({
  method: "POST"
}).inputValidator((input) => skipTaskInputSchema.parse(input)).handler(skipTask_createServerFn_handler, async ({
  data
}) => {
  const headers = getRequestHeaders();
  const session = await requireSession(headers);
  return skipTaskForUser(session.user.id, data);
});
const getTaskHistory_createServerFn_handler = createServerRpc({
  id: "bd540d39cbb9b13701ce612038c2e8dc7abbbbd55a27bb44097454ff32f8c356",
  name: "getTaskHistory",
  filename: "src/lib/tasks/actions.ts"
}, (opts) => getTaskHistory.__executeServer(opts));
const getTaskHistory = createServerFn({
  method: "GET"
}).inputValidator((input) => {
  const normalized = input;
  return {
    cursor: normalized.cursor,
    limit: Math.max(1, Math.min(31, normalized.limit ?? 14))
  };
}).handler(getTaskHistory_createServerFn_handler, async ({
  data
}) => {
  const headers = getRequestHeaders();
  const session = await requireSession(headers);
  return getTaskHistoryForUser(session.user.id, data);
});
const getUserProfile_createServerFn_handler = createServerRpc({
  id: "15505047528b4e359b0bf16db7535b4e55bcef3ead88be08d0697452a4bb237b",
  name: "getUserProfile",
  filename: "src/lib/tasks/actions.ts"
}, (opts) => getUserProfile.__executeServer(opts));
const getUserProfile = createServerFn({
  method: "GET"
}).handler(getUserProfile_createServerFn_handler, async () => {
  const headers = getRequestHeaders();
  const session = await requireSession(headers);
  const profile = await db.selectFrom("user_profiles").selectAll().where("user_id", "=", session.user.id).executeTakeFirst();
  if (!profile) {
    return null;
  }
  let focusAreas = [];
  try {
    focusAreas = JSON.parse(profile.focus_areas);
  } catch {
    focusAreas = [];
  }
  return {
    timezone: profile.timezone,
    focusAreas,
    energyPattern: profile.energy_pattern,
    scheduleWindow: profile.schedule_window,
    motivationStyle: profile.motivation_style,
    constraints: profile.constraints
  };
});
export {
  completeTask_createServerFn_handler,
  getTaskHistory_createServerFn_handler,
  getTodayTask_createServerFn_handler,
  getUserProfile_createServerFn_handler,
  saveUserProfile_createServerFn_handler,
  skipTask_createServerFn_handler
};
