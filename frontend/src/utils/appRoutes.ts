/** Routes that render inside the signed-in application shell (sidebar + top bar). */

const APP_PATHS = [
  "/dashboard",
  "/assessments",
  "/role-fit",
  "/zirolab",
  "/ziroworkspace",
  "/zirolearn",
  "/agent-studio",
  "/auto-apply",
  "/resume",
  "/account",
  "/skill-passport",
];

export function isAppRoute(pathname: string) {
  // The public passport lives at /skill-passport/<slug> and keeps the marketing chrome.
  if (pathname.startsWith("/skill-passport/")) return false;
  return APP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
