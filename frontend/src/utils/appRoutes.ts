/** Routes that render inside the signed-in application shell (sidebar + top bar). */

const APP_PATHS = [
  "/dashboard",
  "/my-path",
  "/career-progress",
  "/skill-passport",
  "/points",
  "/refer-earn",
  "/practice",
  "/zilolab",
  "/ai-mentors",
  "/ai-tools",
  "/role-fit",
  "/company-sets",
  "/assessments",
  "/placement-readiness",
  "/my-results",
  "/buildai-projects",
  "/agent-studio",
  "/ziroworkspace",
  "/careerpilot",
  // Legacy / alias routes kept inside AppShell
  "/zirolearn",
  "/auto-apply",
  "/resume",
  "/account",
];

export function isAppRoute(pathname: string) {
  // The public passport lives at /skill-passport/<slug> and keeps the marketing chrome.
  if (pathname.startsWith("/skill-passport/")) return false;
  return APP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
