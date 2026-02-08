import { jsx, jsxs } from "react/jsx-runtime";
import { useRouter, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { A as AppShell } from "./AppShell-ClqMSRr9.js";
import { R as Route, s as saveUserProfile, c as completeTask, a as skipTask } from "./router-Boezz47s.js";
import "../server.js";
import "@tanstack/history";
import "@tanstack/router-core/ssr/client";
import "@tanstack/router-core";
import "node:async_hooks";
import "@tanstack/router-core/ssr/server";
import "h3-v2";
import "tiny-invariant";
import "seroval";
import "@tanstack/react-router/ssr/server";
import "./service-D_oT4r9N.js";
import "zod";
import "@tanstack/ai";
import "@tanstack/ai-openai";
import "./auth-BOo6-pCQ.js";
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
function TodayPage() {
  const {
    session,
    today
  } = Route.useLoaderData();
  const router = useRouter();
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isSkipping, setIsSkipping] = useState(false);
  const [note, setNote] = useState("");
  const defaultTimezone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Los_Angeles", []);
  const [profileForm, setProfileForm] = useState({
    timezone: defaultTimezone,
    focusAreas: "focus, organization, movement",
    energyPattern: "More energy in late morning",
    scheduleWindow: "Weekday evenings and quick midday breaks",
    motivationStyle: "Small wins and visible progress",
    constraints: "Short apartment space and occasional busy evenings"
  });
  if (!session.authenticated) {
    return /* @__PURE__ */ jsx("main", { className: "app-shell", children: /* @__PURE__ */ jsxs("section", { className: "journal-card page-intro", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-3xl text-[var(--cedar-700)]", children: "Sign in first" }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 text-[#694a36]", children: "You need a Google session to load your daily task." }),
      /* @__PURE__ */ jsx(Link, { to: "/", className: "cta-button mt-4", children: "Go to login" })
    ] }) });
  }
  const onSaveProfile = async (event) => {
    event.preventDefault();
    setIsSavingProfile(true);
    try {
      await saveUserProfile({
        data: {
          timezone: profileForm.timezone,
          focusAreas: profileForm.focusAreas.split(",").map((item) => item.trim()).filter(Boolean),
          energyPattern: profileForm.energyPattern,
          scheduleWindow: profileForm.scheduleWindow,
          motivationStyle: profileForm.motivationStyle,
          constraints: profileForm.constraints
        }
      });
      await router.invalidate();
    } finally {
      setIsSavingProfile(false);
    }
  };
  const onCompleteTask = async () => {
    if (!today?.task) {
      return;
    }
    setIsCompleting(true);
    try {
      await completeTask({
        data: {
          taskId: today.task.id,
          reflection: note || void 0
        }
      });
      await router.invalidate();
      setNote("");
    } finally {
      setIsCompleting(false);
    }
  };
  const onSkipTask = async () => {
    if (!today?.task) {
      return;
    }
    setIsSkipping(true);
    try {
      await skipTask({
        data: {
          taskId: today.task.id,
          reason: note || void 0
        }
      });
      await router.invalidate();
      setNote("");
    } finally {
      setIsSkipping(false);
    }
  };
  if (!today) {
    return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("section", { className: "journal-card page-intro", children: [
      /* @__PURE__ */ jsx("p", { className: "label", children: "Onboarding" }),
      /* @__PURE__ */ jsx("h1", { className: "mt-2 text-3xl text-[var(--cedar-700)]", children: "Tune your cozy daily task flow" }),
      /* @__PURE__ */ jsx("p", { className: "mt-3 text-sm text-[#674a36]", children: "Share quick context so your tasks feel relevant and doable in your real life." }),
      /* @__PURE__ */ jsxs("form", { onSubmit: onSaveProfile, className: "mt-4 space-y-3", children: [
        /* @__PURE__ */ jsxs("label", { className: "block", children: [
          /* @__PURE__ */ jsx("span", { className: "label", children: "Timezone" }),
          /* @__PURE__ */ jsx("input", { className: "input mt-1", value: profileForm.timezone, onChange: (event) => setProfileForm((prev) => ({
            ...prev,
            timezone: event.target.value
          })), required: true })
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "block", children: [
          /* @__PURE__ */ jsx("span", { className: "label", children: "Focus areas (comma separated)" }),
          /* @__PURE__ */ jsx("input", { className: "input mt-1", value: profileForm.focusAreas, onChange: (event) => setProfileForm((prev) => ({
            ...prev,
            focusAreas: event.target.value
          })), required: true })
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "block", children: [
          /* @__PURE__ */ jsx("span", { className: "label", children: "Energy pattern" }),
          /* @__PURE__ */ jsx("input", { className: "input mt-1", value: profileForm.energyPattern, onChange: (event) => setProfileForm((prev) => ({
            ...prev,
            energyPattern: event.target.value
          })), required: true })
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "block", children: [
          /* @__PURE__ */ jsx("span", { className: "label", children: "Schedule window" }),
          /* @__PURE__ */ jsx("input", { className: "input mt-1", value: profileForm.scheduleWindow, onChange: (event) => setProfileForm((prev) => ({
            ...prev,
            scheduleWindow: event.target.value
          })), required: true })
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "block", children: [
          /* @__PURE__ */ jsx("span", { className: "label", children: "Motivation style" }),
          /* @__PURE__ */ jsx("input", { className: "input mt-1", value: profileForm.motivationStyle, onChange: (event) => setProfileForm((prev) => ({
            ...prev,
            motivationStyle: event.target.value
          })), required: true })
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "block", children: [
          /* @__PURE__ */ jsx("span", { className: "label", children: "Constraints" }),
          /* @__PURE__ */ jsx("textarea", { className: "textarea mt-1", value: profileForm.constraints, onChange: (event) => setProfileForm((prev) => ({
            ...prev,
            constraints: event.target.value
          })), required: true })
        ] }),
        /* @__PURE__ */ jsx("button", { className: "cta-button w-full", type: "submit", disabled: isSavingProfile, children: isSavingProfile ? "Saving profile..." : "Save and generate today's task" })
      ] })
    ] }) });
  }
  return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("section", { className: "journal-card page-intro", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-3", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("p", { className: "label", children: "Today" }),
        /* @__PURE__ */ jsx("h1", { className: "mt-1 text-2xl text-[var(--cedar-700)]", children: today.task.title })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "rounded-2xl bg-[#f3e3c8] px-3 py-2 text-right", children: [
        /* @__PURE__ */ jsx("p", { className: "text-xs font-bold uppercase tracking-wide text-[#705339]", children: "Streak" }),
        /* @__PURE__ */ jsx("p", { className: "text-lg font-bold text-[#4f3425]", children: today.streak.current })
      ] })
    ] }),
    /* @__PURE__ */ jsx("p", { className: "mt-3 text-sm text-[#5f4331]", children: today.task.description }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 rounded-xl bg-[#fff8ea] p-3", children: [
      /* @__PURE__ */ jsxs("p", { className: "text-xs font-bold uppercase tracking-wide text-[#78563f]", children: [
        today.task.category,
        " • ",
        today.task.estimatedMinutes,
        " min"
      ] }),
      /* @__PURE__ */ jsx("ul", { className: "mt-2 space-y-2 text-sm text-[#553b2d]", children: today.task.steps.map((step, index) => /* @__PURE__ */ jsxs("li", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxs("span", { className: "font-bold text-[#8a5a3d]", children: [
          index + 1,
          "."
        ] }),
        /* @__PURE__ */ jsx("span", { children: step })
      ] }, step)) })
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "mt-3 text-xs text-[#6c4c37]", children: [
      "Why this fits: ",
      today.task.reasoning
    ] }),
    /* @__PURE__ */ jsxs("label", { className: "mt-4 block", children: [
      /* @__PURE__ */ jsx("span", { className: "label", children: "Reflection or skip reason (optional)" }),
      /* @__PURE__ */ jsx("textarea", { className: "textarea mt-1", value: note, onChange: (event) => setNote(event.target.value), placeholder: "A short note about how this went..." })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 flex gap-2", children: [
      /* @__PURE__ */ jsx("button", { type: "button", className: "cta-button secondary flex-1", onClick: onCompleteTask, disabled: isCompleting || today.task.status === "completed", children: today.task.status === "completed" ? "Completed" : isCompleting ? "Saving..." : "Mark complete" }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "cta-button ghost flex-1", onClick: onSkipTask, disabled: isSkipping || today.task.status === "skipped", children: today.task.status === "skipped" ? "Skipped" : isSkipping ? "Saving..." : "Skip today" })
    ] })
  ] }) });
}
export {
  TodayPage as component
};
