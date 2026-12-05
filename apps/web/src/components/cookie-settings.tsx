"use client";

import { useEffect } from "react";
import { acceptedCategory, run, showPreferences } from "vanilla-cookieconsent";

type ConsentWindow = Window & {
  dataLayer?: unknown[];
};

const analyticsTagId = "ft-google-analytics";

export function CookieSettings({ measurementId }: { measurementId: string }) {
  useEffect(() => {
    const id = measurementId;
    const consentWindow = window as ConsentWindow;
    const dataLayer = (consentWindow.dataLayer ??= []);
    function gtag() {
      // eslint-disable-next-line prefer-rest-params -- Use Google's gtag queue format.
      dataLayer.push(arguments);
    }
    const enqueue = gtag as (...args: unknown[]) => void;

    function updateStatistics() {
      const accepted = acceptedCategory("statistics");
      Object.assign(consentWindow, { [`ga-disable-${id}`]: !accepted });
      const loaded = Boolean(document.getElementById(analyticsTagId));
      if (!accepted) {
        for (const name of ["_ga", `_ga_${id.slice(2)}`]) {
          document.cookie = `${name}=; Max-Age=0; path=/`;
          document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}`;
          if (window.location.hostname.endsWith(".fyldtechokolader.dk")) {
            document.cookie = `${name}=; Max-Age=0; path=/; domain=fyldtechokolader.dk`;
          }
        }
        return;
      }

      if (loaded) return;
      enqueue("consent", "default", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      enqueue("consent", "update", { analytics_storage: "granted" });
      enqueue("js", new Date());
      enqueue("config", id, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_domain: window.location.hostname,
      });

      const script = document.createElement("script");
      script.id = analyticsTagId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      document.head.append(script);
    }

    void run({
      mode: "opt-in",
      cookie: { name: "ft_cookie_consent", expiresAfterDays: 180 },
      categories: {
        necessary: { enabled: true, readOnly: true },
        statistics: {},
      },
      guiOptions: {
        consentModal: { layout: "box", position: "bottom center", equalWeightButtons: true },
        preferencesModal: { equalWeightButtons: true },
      },
      onConsent: updateStatistics,
      onChange: updateStatistics,
      language: {
        default: "da",
        translations: {
          da: {
            consentModal: {
              title: "Cookies på Fyldte chokolader",
              description: "Vi bruger nødvendige cookies til at huske dine valg. Hvis du siger ja til statistik, bruger vi Google Analytics til at måle, hvordan siden bliver brugt.",
              acceptAllBtn: "Ja til statistik",
              acceptNecessaryBtn: "Kun nødvendige",
              showPreferencesBtn: "Cookieindstillinger",
            },
            preferencesModal: {
              title: "Cookieindstillinger",
              acceptAllBtn: "Ja til statistik",
              acceptNecessaryBtn: "Kun nødvendige",
              savePreferencesBtn: "Gem mine valg",
              closeIconLabel: "Luk cookieindstillinger",
              sections: [
                {
                  description: 'Du kan altid ændre dit valg via Cookieindstillinger nederst på siden. Læs mere i vores <a href="/privatlivspolitik">privatlivspolitik</a>.',
                },
                {
                  title: "Nødvendige",
                  description: "Vi gemmer dit cookievalg i 180 dage. Når du bedømmer en chokolade, bruger vi en cookie til at huske din bedømmelse i browseren.",
                  linkedCategory: "necessary",
                },
                {
                  title: "Statistik",
                  description: 'Google Analytics måler besøg og brug af siden. Google modtager statistikdata, når du har givet samtykke. Cookies (_ga og _ga_*) har som standard en levetid på op til to år, som din browser kan forkorte. <a href="https://policies.google.com/technologies/partner-sites?hl=da">Læs om Googles brug af data</a>.',
                  linkedCategory: "statistics",
                },
              ],
            },
          },
        },
      },
    });
  }, [measurementId]);

  return (
    <button className="site-footer__cookies" type="button" onClick={() => showPreferences()}>
      Cookieindstillinger
    </button>
  );
}
