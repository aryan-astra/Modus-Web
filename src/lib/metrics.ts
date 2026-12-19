export const actions = ["download", "firefox", "edge", "github", "donate"] as const;
export const milestones = ["features", "exports", "architecture", "privacy", "finish"] as const;
export type Action = typeof actions[number];
export type Metric = Action | `first-${Action}` | typeof milestones[number] | "visit" | "tour" | "install-intent";

export function destination(url: URL): Action | undefined {
  if (url.protocol !== "https:") return;
  if (url.hostname === "github.com" && /^\/aryan-astra\/Modus(\/|$)/i.test(url.pathname)) {
    return url.pathname.includes("/releases") ? "download" : "github";
  }
  if (url.hostname === "buymeacoffee.com") return "donate";
  if (url.hostname === "addons.mozilla.org") return "firefox";
  if (url.hostname === "microsoftedge.microsoft.com") return "edge";
}
