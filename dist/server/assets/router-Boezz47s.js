import { createRootRoute, Outlet, createFileRoute, lazyRouteComponent, createRouter } from "@tanstack/react-router";
import { jsx } from "react/jsx-runtime";
import { T as TSS_SERVER_FUNCTION, e as getServerFnById, b as createServerFn } from "../server.js";
import { u as userProfileInputSchema, c as completeTaskInputSchema, b as skipTaskInputSchema, p as preGenerateTasksForEligibleUsers } from "./service-D_oT4r9N.js";
import { a as auth } from "./auth-BOo6-pCQ.js";
function RootComponent() {
  return /* @__PURE__ */ jsx(Outlet, {});
}
const Route$7 = createRootRoute({
  component: RootComponent
});
const createSsrRpc = (functionId, importer) => {
  const url = "/_serverFn/" + functionId;
  const serverFnMeta = { id: functionId };
  const fn = async (...args) => {
    const serverFn = await getServerFnById(functionId);
    return serverFn(...args);
  };
  return Object.assign(fn, {
    url,
    serverFnMeta,
    [TSS_SERVER_FUNCTION]: true
  });
};
const getSessionState = createServerFn({
  method: "GET"
}).handler(createSsrRpc("9456b1c8992d988f528959229c43f2a2ee470146003712390472a8dbc05a2572"));
const saveUserProfile = createServerFn({
  method: "POST"
}).inputValidator((input) => userProfileInputSchema.parse(input)).handler(createSsrRpc("0e9801bbc5c5f4bc28db8a602fbbfb953285a97080e2f66d1cb2fa5aa121f83f"));
const getTodayTask = createServerFn({
  method: "GET"
}).handler(createSsrRpc("ee02360efde1fa5d7879fa27b3884fb024b8f28d21fc9d0811f6f97dc6886fb2"));
const completeTask = createServerFn({
  method: "POST"
}).inputValidator((input) => completeTaskInputSchema.parse(input)).handler(createSsrRpc("46bc7c7e8e18463d1bfd6b93273c2f3180bd9c3d6f4292e9f7ed5f5bdb20eb24"));
const skipTask = createServerFn({
  method: "POST"
}).inputValidator((input) => skipTaskInputSchema.parse(input)).handler(createSsrRpc("d583081ca8f86bf23dc931308b709237e332fe6b72cecb81f1e07517aaff123f"));
const getTaskHistory = createServerFn({
  method: "GET"
}).inputValidator((input) => {
  const normalized = input;
  return {
    cursor: normalized.cursor,
    limit: Math.max(1, Math.min(31, normalized.limit ?? 14))
  };
}).handler(createSsrRpc("bd540d39cbb9b13701ce612038c2e8dc7abbbbd55a27bb44097454ff32f8c356"));
const getUserProfile = createServerFn({
  method: "GET"
}).handler(createSsrRpc("15505047528b4e359b0bf16db7535b4e55bcef3ead88be08d0697452a4bb237b"));
const $$splitComponentImporter$3 = () => import("./today-BHyeS3Nt.js");
const Route$6 = createFileRoute("/today")({
  loader: async () => {
    const session = await getSessionState();
    if (!session.authenticated) {
      return {
        session,
        today: null
      };
    }
    if (!session.hasProfile) {
      return {
        session,
        today: null
      };
    }
    const today = await getTodayTask();
    return {
      session,
      today
    };
  },
  component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
const $$splitComponentImporter$2 = () => import("./profile-D2kv0EDW.js");
const Route$5 = createFileRoute("/profile")({
  loader: async () => {
    const session = await getSessionState();
    if (!session.authenticated) {
      return {
        session,
        profile: null
      };
    }
    const profile = await getUserProfile();
    return {
      session,
      profile
    };
  },
  component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
const $$splitComponentImporter$1 = () => import("./history-CNfiAlIM.js");
const Route$4 = createFileRoute("/history")({
  loader: async () => {
    const session = await getSessionState();
    if (!session.authenticated || !session.hasProfile) {
      return {
        session,
        page: null
      };
    }
    const page = await getTaskHistory({
      data: {
        limit: 15
      }
    });
    return {
      session,
      page
    };
  },
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const $$splitComponentImporter = () => import("./index-Df2oEqsS.js");
const Route$3 = createFileRoute("/")({
  loader: () => getSessionState(),
  component: lazyRouteComponent($$splitComponentImporter, "component")
});
const Route$2 = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: () => Response.json({ ok: true })
    }
  }
});
const Route$1 = createFileRoute("/api/jobs/pregenerate-daily")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("x-cron-secret");
        const expected = process.env.CRON_SECRET;
        if (!token || !expected || token !== expected) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }
        const result = await preGenerateTasksForEligibleUsers();
        return Response.json(result);
      }
    }
  }
});
const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      ANY: ({ request }) => auth.handler(request)
    }
  }
});
const TodayRoute = Route$6.update({
  id: "/today",
  path: "/today",
  getParentRoute: () => Route$7
});
const ProfileRoute = Route$5.update({
  id: "/profile",
  path: "/profile",
  getParentRoute: () => Route$7
});
const HistoryRoute = Route$4.update({
  id: "/history",
  path: "/history",
  getParentRoute: () => Route$7
});
const IndexRoute = Route$3.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$7
});
const ApiHealthRoute = Route$2.update({
  id: "/api/health",
  path: "/api/health",
  getParentRoute: () => Route$7
});
const ApiJobsPregenerateDailyRoute = Route$1.update({
  id: "/api/jobs/pregenerate-daily",
  path: "/api/jobs/pregenerate-daily",
  getParentRoute: () => Route$7
});
const ApiAuthSplatRoute = Route.update({
  id: "/api/auth/$",
  path: "/api/auth/$",
  getParentRoute: () => Route$7
});
const rootRouteChildren = {
  IndexRoute,
  HistoryRoute,
  ProfileRoute,
  TodayRoute,
  ApiHealthRoute,
  ApiAuthSplatRoute,
  ApiJobsPregenerateDailyRoute
};
const routeTree = Route$7._addFileChildren(rootRouteChildren)._addFileTypes();
function getRouter() {
  const router2 = createRouter({
    routeTree,
    defaultPreload: "intent",
    scrollRestoration: true
  });
  return router2;
}
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  Route$6 as R,
  skipTask as a,
  Route$5 as b,
  completeTask as c,
  Route$4 as d,
  Route$3 as e,
  getTaskHistory as g,
  router as r,
  saveUserProfile as s
};
