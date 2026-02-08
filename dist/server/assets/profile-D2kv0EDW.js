import { jsx, jsxs } from "react/jsx-runtime";
import { useRouter, Link } from "@tanstack/react-router";
import { useState } from "react";
import { a as authClient } from "./auth-client-COTNtttD.js";
import { A as AppShell } from "./AppShell-ClqMSRr9.js";
import { b as Route, s as saveUserProfile } from "./router-Boezz47s.js";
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
import "nanostores";
import "@better-fetch/fetch";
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
import "@tanstack/ai";
import "@tanstack/ai-openai";
function ProfilePage() {
  const {
    session,
    profile
  } = Route.useLoaderData();
  const router = useRouter();
  const [form, setForm] = useState({
    timezone: profile?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    focusAreas: profile?.focusAreas.join(", ") ?? "",
    energyPattern: profile?.energyPattern ?? "",
    scheduleWindow: profile?.scheduleWindow ?? "",
    motivationStyle: profile?.motivationStyle ?? "",
    constraints: profile?.constraints ?? ""
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  if (!session.authenticated) {
    return /* @__PURE__ */ jsx("main", { className: "app-shell", children: /* @__PURE__ */ jsxs("section", { className: "journal-card page-intro", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-2xl text-[var(--cedar-700)]", children: "You're signed out" }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-[#6a4a35]", children: "Sign in to set your personalization profile." }),
      /* @__PURE__ */ jsx(Link, { to: "/", className: "cta-button mt-4", children: "Back to login" })
    ] }) });
  }
  const onSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await saveUserProfile({
        data: {
          timezone: form.timezone,
          focusAreas: form.focusAreas.split(",").map((item) => item.trim()).filter(Boolean),
          energyPattern: form.energyPattern,
          scheduleWindow: form.scheduleWindow,
          motivationStyle: form.motivationStyle,
          constraints: form.constraints
        }
      });
      await router.invalidate();
    } finally {
      setIsSaving(false);
    }
  };
  const onSignOut = async () => {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      await router.navigate({
        to: "/"
      });
      await router.invalidate();
    } finally {
      setIsSigningOut(false);
    }
  };
  return /* @__PURE__ */ jsx(AppShell, { children: /* @__PURE__ */ jsxs("section", { className: "journal-card page-intro", children: [
    /* @__PURE__ */ jsx("p", { className: "label", children: "Profile" }),
    /* @__PURE__ */ jsx("h1", { className: "mt-1 text-3xl text-[var(--cedar-700)]", children: "Personalization prompts" }),
    /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-[#634533]", children: "Edit the profile that shapes your daily AI-generated tasks." }),
    /* @__PURE__ */ jsxs("form", { className: "mt-4 space-y-3", onSubmit, children: [
      /* @__PURE__ */ jsxs("label", { className: "block", children: [
        /* @__PURE__ */ jsx("span", { className: "label", children: "Timezone" }),
        /* @__PURE__ */ jsx("input", { className: "input mt-1", value: form.timezone, onChange: (event) => setForm((prev) => ({
          ...prev,
          timezone: event.target.value
        })), required: true })
      ] }),
      /* @__PURE__ */ jsxs("label", { className: "block", children: [
        /* @__PURE__ */ jsx("span", { className: "label", children: "Focus areas" }),
        /* @__PURE__ */ jsx("input", { className: "input mt-1", value: form.focusAreas, onChange: (event) => setForm((prev) => ({
          ...prev,
          focusAreas: event.target.value
        })), required: true })
      ] }),
      /* @__PURE__ */ jsxs("label", { className: "block", children: [
        /* @__PURE__ */ jsx("span", { className: "label", children: "Energy pattern" }),
        /* @__PURE__ */ jsx("input", { className: "input mt-1", value: form.energyPattern, onChange: (event) => setForm((prev) => ({
          ...prev,
          energyPattern: event.target.value
        })), required: true })
      ] }),
      /* @__PURE__ */ jsxs("label", { className: "block", children: [
        /* @__PURE__ */ jsx("span", { className: "label", children: "Schedule window" }),
        /* @__PURE__ */ jsx("input", { className: "input mt-1", value: form.scheduleWindow, onChange: (event) => setForm((prev) => ({
          ...prev,
          scheduleWindow: event.target.value
        })), required: true })
      ] }),
      /* @__PURE__ */ jsxs("label", { className: "block", children: [
        /* @__PURE__ */ jsx("span", { className: "label", children: "Motivation style" }),
        /* @__PURE__ */ jsx("input", { className: "input mt-1", value: form.motivationStyle, onChange: (event) => setForm((prev) => ({
          ...prev,
          motivationStyle: event.target.value
        })), required: true })
      ] }),
      /* @__PURE__ */ jsxs("label", { className: "block", children: [
        /* @__PURE__ */ jsx("span", { className: "label", children: "Constraints" }),
        /* @__PURE__ */ jsx("textarea", { className: "textarea mt-1", value: form.constraints, onChange: (event) => setForm((prev) => ({
          ...prev,
          constraints: event.target.value
        })), required: true })
      ] }),
      /* @__PURE__ */ jsx("button", { className: "cta-button w-full", type: "submit", disabled: isSaving, children: isSaving ? "Saving profile..." : "Update profile" })
    ] }),
    /* @__PURE__ */ jsx("button", { type: "button", className: "cta-button ghost mt-3 w-full", onClick: onSignOut, disabled: isSigningOut, children: isSigningOut ? "Signing out..." : "Sign out" })
  ] }) });
}
export {
  ProfilePage as component
};
