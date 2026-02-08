import { c as createServerRpc } from "./createServerRpc-Bd3B-Ah9.js";
import { a as auth, d as db } from "./auth-BOo6-pCQ.js";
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
const getSessionState_createServerFn_handler = createServerRpc({
  id: "9456b1c8992d988f528959229c43f2a2ee470146003712390472a8dbc05a2572",
  name: "getSessionState",
  filename: "src/lib/auth/actions.ts"
}, (opts) => getSessionState.__executeServer(opts));
const getSessionState = createServerFn({
  method: "GET"
}).handler(getSessionState_createServerFn_handler, async () => {
  const headers = getRequestHeaders();
  const session = await auth.api.getSession({
    headers
  });
  if (!session?.user || !session?.session) {
    return {
      authenticated: false,
      user: null,
      hasProfile: false
    };
  }
  const profile = await db.selectFrom("user_profiles").select("user_id").where("user_id", "=", session.user.id).executeTakeFirst();
  return {
    authenticated: true,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      image: session.user.image
    },
    hasProfile: Boolean(profile)
  };
});
export {
  getSessionState_createServerFn_handler
};
