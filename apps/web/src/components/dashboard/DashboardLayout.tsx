"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { DashboardSidebar } from "./DashboardSidebar";
import type { UserRole } from "@aitutor/shared";
import { DashboardHeader } from "./DashboardHeader";

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: UserRole;
}

export function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const student = role === "student";
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!student || previousPath.current === pathname) return;
    previousPath.current = pathname;
    const content = main.current;
    if (!content) return;
    content.scrollTop = 0;

    function focusHeading() {
      const heading = content?.querySelector<HTMLElement>("h1");
      if (!heading) return false;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      return true;
    }

    let observer: MutationObserver | undefined;
    const frame = requestAnimationFrame(() => {
      if (focusHeading()) return;
      content.focus({ preventScroll: true });
      observer = new MutationObserver(() => {
        if (document.activeElement !== content || focusHeading()) observer?.disconnect();
      });
      observer.observe(content, { childList: true, subtree: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [pathname, student]);

  return (
    <div data-student-dashboard={student || undefined} className="fixed inset-0 flex overflow-hidden bg-background text-foreground">
      {student && (
        <a href="#student-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-card focus:p-3">
          Skip to content
        </a>
      )}
      <aside className="hidden md:flex">
        <DashboardSidebar
          role={role}
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <DashboardHeader role={role} />
        <main
          ref={main}
          id={student ? "student-content" : undefined}
          tabIndex={student ? -1 : undefined}
          className="min-w-0 flex-1 overflow-y-auto bg-background"
        >
          {children}
        </main>
      </div>
    </div>
  );
}