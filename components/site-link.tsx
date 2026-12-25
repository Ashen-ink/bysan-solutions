"use client";

import Link from "next/link";
import { createContext, useContext, type ComponentPropsWithRef, type ReactNode } from "react";
import { pageForEdition, type SiteEdition } from "@/lib/site-edition";

const Edition = createContext<SiteEdition>("public");

export function InternalSite({ children }: { children: ReactNode }) {
  return <Edition value="internal">{children}</Edition>;
}

export function useSiteEdition() {
  return useContext(Edition);
}

export default function SiteLink({ href, prefetch, ...props }: ComponentPropsWithRef<typeof Link>) {
  const edition = useSiteEdition();
  const destination = typeof href === "string" ? pageForEdition(href, edition) : href;
  return <Link {...props} href={destination} prefetch={edition === "internal" ? false : prefetch} />;
}
