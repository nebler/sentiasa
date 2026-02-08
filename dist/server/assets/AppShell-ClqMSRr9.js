import { jsxs, jsx } from "react/jsx-runtime";
import { useRouterState, Link } from "@tanstack/react-router";
import { useMemo } from "react";
function AppShell(props) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname
  });
  const navItems = useMemo(
    () => [
      { label: "Today", href: "/today" },
      { label: "History", href: "/history" },
      { label: "Profile", href: "/profile" }
    ],
    []
  );
  return /* @__PURE__ */ jsxs("main", { className: "app-shell", children: [
    props.children,
    /* @__PURE__ */ jsx("nav", { className: "bottom-nav", "aria-label": "Primary", children: navItems.map((item) => /* @__PURE__ */ jsx(
      Link,
      {
        to: item.href,
        "data-active": pathname.startsWith(item.href) ? "true" : "false",
        children: item.label
      },
      item.href
    )) })
  ] });
}
export {
  AppShell as A
};
