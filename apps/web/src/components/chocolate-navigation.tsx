"use client";

import Link from "next/link";
import { useLayoutEffect, type ComponentProps } from "react";

let pendingDetail: string | null = null;

export function ChocolateLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onNavigate" | "scroll"> & { href: string }) {
  return <Link {...props} href={href} scroll={false} onNavigate={() => { pendingDetail = href; }} />;
}

export function ChocolateScrollTop({ slug }: { slug: string }) {
  useLayoutEffect(() => {
    if (pendingDetail === `/chokolade/${slug}`) {
      pendingDetail = null;
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [slug]);
  return null;
}
