"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/navbar/Navbar";
import { Footer } from "@/components/footer/Footer";
import { isAppRoute } from "@/utils/appRoutes";

/**
 * Root chrome: marketing navigation and footer for public pages, nothing for the
 * signed-in app shell (which renders its own top bar + sidebar).
 */
export function Chrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const app = isAppRoute(pathname);

  return (
    <>
      {!app && <Navbar />}
      <main className={app ? "" : "min-h-[70vh]"}>{children}</main>
      {!app && <Footer />}
    </>
  );
}
