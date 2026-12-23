import { addTransitionType } from "react";

// Back/forward navigations bypass Link's transitionTypes. Next invokes this
// hook inside the router transition, before hiding the outgoing page.
export function onRouterTransitionStart(url: string, type: "push" | "replace" | "traverse") {
  if (type !== "traverse" || new URL(url, location.href).pathname !== "/projects") return;

  // Activity also retains hidden project pages in the DOM.
  for (const detail of document.querySelectorAll(".project-detail")) {
    if (detail.getClientRects().length) {
      addTransitionType("close-project");
      return;
    }
  }
}
