"use client";

import { useAuth } from "@/context/AuthContext";
import { AppNavbar } from "./AppNavbar";
import { MarketingNavbar } from "./MarketingNavbar";

/**
 * Signed-out visitors get the marketing mega-menu (Students, Professionals,
 * Jobs, Recruiters, Universities, Pricing); signed-in users get the product nav.
 */
export function Navbar() {
  const { user } = useAuth();
  return user ? <AppNavbar /> : <MarketingNavbar />;
}
