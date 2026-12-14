import Link from "next/link";
import { CookieSettings } from "@/components/cookie-settings";

export function SiteFooter({ measurementId }: { measurementId?: string }) {
  return (
    <footer className="site-footer page-shell">
      <div className="site-footer__identity">
        <a
          className="site-footer__instagram"
          href="https://www.instagram.com/fyldtechokolader/"
          aria-label="Fyldte chokolader på Instagram"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="6" stroke="currentColor" strokeWidth="2" />
            <circle cx="12" cy="12" r="4.65" stroke="currentColor" strokeWidth="2" />
            <circle cx="17.95" cy="6.05" r="1.25" fill="currentColor" />
          </svg>
        </a>
        <div className="brand brand--footer">Fyldte chokolader</div>
      </div>
      <p>Et privat chokoladeprojekt af Christian Munch og Søren Bjørnaa</p>
      <div className="site-footer__links">
        <Link href="/privatlivspolitik">Privatlivspolitik</Link>
        {measurementId && <CookieSettings measurementId={measurementId} />}
      </div>
    </footer>
  );
}
