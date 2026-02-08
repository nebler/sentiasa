import { jsx, jsxs } from "react/jsx-runtime";
import { useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { A as AppShell } from "./AppShell-ClqMSRr9.js";
import { d as Route, g as getTaskHistory } from "./router-Boezz47s.js";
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
function statusLabel(status) {
  if (status === "completed") {
    return "Done";
  }
  if (status === "skipped") {
    return "Skipped";
  }
  return "Pending";
}
function statusChip(status) {
  if (status === "completed") {
    return "bg-[#dcebd5] text-[#35522b]";
  }
  if (status === "skipped") {
    return "bg-[#f3dfd2] text-[#70412a]";
  }
  return "bg-[#ede3cf] text-[#684b37]";
}
function HistoryPage() {
  const {
    session,
    page
  } = Route.useLoaderData();
  const router = useRouter();
  const [cursor, setCursor] = useState(page?.nextCursor ?? null);
  const [entries, setEntries] = useState(page?.items ?? []);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  if (!session.authenticated) {
    return /* @__PURE__ */ jsx("main", { className: "app-shell", children: /* @__PURE__ */ jsx("section", { className: "journal-card", children: /* @__PURE__ */ jsx("h1", { className: "text-2xl text-[var(--cedar-700)]", children: "Sign in to view history" }) }) });
  }
  if (!session.hasProfile) {
    return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("section", { className: "journal-card page-intro", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-2xl text-[var(--cedar-700)]", children: "No history yet" }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-[#614633]", children: "Complete onboarding first and generate your first daily task." }),
      /* @__PURE__ */ jsx("button", { type: "button", className: "cta-button mt-4", onClick: () => router.navigate({
        to: "/today"
      }), children: "Go to today" })
    ] }) });
  }
  const loadMore = async () => {
    if (!cursor) {
      return;
    }
    setIsLoadingMore(true);
    try {
      const next = await getTaskHistory({
        data: {
          cursor,
          limit: 15
        }
      });
      setEntries((prev) => [...prev, ...next.items]);
      setCursor(next.nextCursor);
    } finally {
      setIsLoadingMore(false);
    }
  };
  return /* @__PURE__ */ jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxs("section", { className: "journal-card page-intro", children: [
      /* @__PURE__ */ jsx("p", { className: "label", children: "Timeline" }),
      /* @__PURE__ */ jsx("h1", { className: "mt-1 text-3xl text-[var(--cedar-700)]", children: "Your journal history" }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-[#654735]", children: "Track consistency and review what you completed or skipped." })
    ] }),
    /* @__PURE__ */ jsx("section", { className: "mt-3 space-y-3", children: entries.length === 0 ? /* @__PURE__ */ jsx("article", { className: "journal-card fade-in", children: /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6a4b37]", children: "No entries yet. Your first generated task will appear here." }) }) : entries.map((entry, index) => /* @__PURE__ */ jsxs("article", { className: "journal-card fade-in", style: {
      animationDelay: `${index * 45}ms`
    }, children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-2", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-lg text-[var(--cedar-700)]", children: entry.title }),
        /* @__PURE__ */ jsx("span", { className: `rounded-full px-2 py-1 text-xs font-bold ${statusChip(entry.status)}`, children: statusLabel(entry.status) })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "mt-1 text-xs uppercase tracking-wide text-[#72533d]", children: [
        entry.localDate,
        " • ",
        entry.estimatedMinutes,
        " min • ",
        entry.category
      ] }),
      entry.note ? /* @__PURE__ */ jsxs("p", { className: "mt-2 text-sm text-[#604536]", children: [
        "Note: ",
        entry.note
      ] }) : null
    ] }, `${entry.id}-${entry.localDate}`)) }),
    cursor ? /* @__PURE__ */ jsx("button", { type: "button", className: "cta-button ghost mt-4 w-full", disabled: isLoadingMore, onClick: loadMore, children: isLoadingMore ? "Loading..." : "Load more" }) : null
  ] });
}
export {
  HistoryPage as component
};
