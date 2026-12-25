import type { Metadata } from "next";
import type { ReactNode } from "react";
import { InternalSite } from "@/components/site-link";
import AccessMonitor from "./access-monitor";

export const metadata: Metadata = {
  title: "内部版 · 彼山",
  description: "",
  robots: { index: false, follow: false },
};

// This layout scopes navigation only. Each page performs its own live access check.
export default function PrivateLayout({ children }: { children: ReactNode }) {
  return (
    <InternalSite>
      <AccessMonitor />
      {children}
    </InternalSite>
  );
}
