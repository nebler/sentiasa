import { jsxs, jsx } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { a as authClient } from "./auth-client-COTNtttD.js";
import { e as Route } from "./router-Boezz47s.js";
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
function LandingPage() {
  const session = Route.useLoaderData();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const startGoogleLogin = async () => {
    setIsSigningIn(true);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/today"
      });
    } finally {
      setIsSigningIn(false);
    }
  };
  return /* @__PURE__ */ jsxs("main", { className: "app-shell", children: [
    /* @__PURE__ */ jsxs("section", { className: "journal-card page-intro", children: [
      /* @__PURE__ */ jsx("p", { className: "label", children: "Cozy Daily Goals" }),
      /* @__PURE__ */ jsx("h1", { className: "mt-2 text-4xl leading-tight text-[var(--cedar-700)]", children: "A tiny warm ritual for your day." }),
      /* @__PURE__ */ jsx("p", { className: "mt-3 text-[0.98rem] text-[#5e4333]", children: "Get one AI-guided task each day that fits your energy, schedule, and focus. Every task is intentionally scoped for a calm 15-20 minute win." }),
      /* @__PURE__ */ jsxs("div", { className: "mt-5 flex flex-col gap-2", children: [
        session.authenticated ? /* @__PURE__ */ jsx(Link, { to: "/today", className: "cta-button", children: "Open today's journal" }) : /* @__PURE__ */ jsx("button", { type: "button", className: "cta-button", onClick: startGoogleLogin, disabled: isSigningIn, children: isSigningIn ? "Connecting..." : "Continue with Google" }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-[#725542]", children: "Google-only sign in for v1. Your profile helps tailor each daily task." })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("section", { className: "journal-card mt-4 fade-in", style: {
      animationDelay: "80ms"
    }, children: [
      /* @__PURE__ */ jsx("h2", { className: "text-xl text-[var(--cedar-700)]", children: "How it works" }),
      /* @__PURE__ */ jsxs("ol", { className: "mt-3 space-y-2 text-sm text-[#624532]", children: [
        /* @__PURE__ */ jsx("li", { children: "1. Sign in with Google." }),
        /* @__PURE__ */ jsx("li", { children: "2. Answer five quick personalization prompts." }),
        /* @__PURE__ */ jsx("li", { children: "3. Receive one cozy, realistic task for today." }),
        /* @__PURE__ */ jsx("li", { children: "4. Mark complete or skip and build your streak over time." })
      ] })
    ] })
  ] });
}
export {
  LandingPage as component
};
