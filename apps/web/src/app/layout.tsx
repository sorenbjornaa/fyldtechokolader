import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import "vanilla-cookieconsent/dist/cookieconsent.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.fyldtechokolader.dk"),
  title: {
    default: "Fyldte chokolader",
    template: "%s · Fyldte chokolader",
  },
  description:
    "Håndlavede fyldte chokolader, smagskombinationer, opskrifter og vurderinger.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fieldworkPreview = process.env.VERCEL_ENV === "preview" &&
    process.env.VERCEL_GIT_COMMIT_REF === "staging";
  const measurementId = process.env.GA_MEASUREMENT_ID;
  const statisticsId = !["preview", "development"].includes(process.env.VERCEL_ENV ?? "") &&
    measurementId && /^G-[A-Z0-9]+$/.test(measurementId) ? measurementId : undefined;
  return (
    <html lang="da" className={fieldworkPreview ? "fieldwork-preview" : undefined}>
      <head>
        <link rel="preconnect" href="https://use.typekit.net" />
        <link rel="preconnect" href="https://p.typekit.net" />
        <link
          rel="stylesheet"
          href="https://use.typekit.net/ojv2mga.css"
        />
        {fieldworkPreview && (
          <link rel="stylesheet" href="https://use.typekit.net/tpd4vjc.css" />
        )}
      </head>
      <body>
        {children}
        <SiteFooter measurementId={statisticsId} />
      </body>
    </html>
  );
}
