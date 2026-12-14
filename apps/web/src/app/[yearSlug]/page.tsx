import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChocolateBrowser } from "@/components/chocolate-browser";
import { SiteHeader } from "@/components/site-header";
import { chocolateSummaries, getChocolates, getYearPages } from "@/lib/api";
import { pageMetadata } from "@/lib/metadata";

type YearPageProps = PageProps<"/[yearSlug]">;
const drawing2026 = "https://cms.fyldtechokolader.dk/wp-content/uploads/2026/12/Aarets-smagsoversigt-2026-scaled.png";
const fallbackImage = { src: "/year-collection.png", alt: "" };

async function findYearPage(params: YearPageProps["params"]) {
  const [{ yearSlug }, pages] = await Promise.all([params, getYearPages()]);
  return pages.find(({ slug }) => decodeURIComponent(slug) === yearSlug);
}

export async function generateMetadata({ params }: YearPageProps) {
  const page = await findYearPage(params);
  if (!page) notFound();

  return pageMetadata(`/${page.slug}`, {
    title: page.heading,
    description: page.description || `Se de håndlavede fyldte chokolader fra ${page.year}.`,
    image: (page.image ?? fallbackImage).src,
  }, page.seo);
}

async function YearCollection({ params }: YearPageProps) {
  const page = await findYearPage(params);
  if (!page) notFound();

  const chocolates = (await getChocolates()).filter(({ productionYear }) => productionYear === page.year);
  const image = page.image ?? fallbackImage;

  return (
    <>
      <SiteHeader overlay currentYearSlug={page.slug} />
      <main>
        <section className="hero hero--year" aria-labelledby="year-heading">
          <a className="hero__media" href="#chokolader" aria-label={`Se chokoladerne fra ${page.year}`}>
            <Image src={image.src} alt={image.alt} fill fetchPriority="high" loading="eager" sizes="(min-width: 1200px) 115vw, 100vw" className="hero__image" />
          </a>
          <div className="hero__veil" aria-hidden="true" />
          <div className="hero__content page-shell">
            <p className="eyebrow hero__eyebrow">{page.eyebrow || `Chokolader – ${page.year}`}</p>
            <h1 id="year-heading">{page.heading}</h1>
            {page.description && <p className="hero__description">{page.description}</p>}
          </div>
        </section>
        {page.slug === "julechokolade-2026" && (
          <section className="page-shell year-guide" aria-labelledby="year-guide-title">
            <div>
              <h2 id="year-guide-title">Find dit stykke</h2>
              <p>Brug tegningen til at finde det stykke, du har i hånden. Tryk på billedet af din favorit, og giv den fra 1 til 7 stjerner. Du kan også bedømme de to karameller hver for sig.</p>
              <a href={drawing2026} target="_blank" rel="noopener">Forstør tegningen (åbner i ny fane)</a>
            </div>
            <a href={drawing2026} target="_blank" rel="noopener" aria-label="Forstør årets smagsoversigt i en ny fane">
              <Image src={drawing2026} alt="Familietegning med de ni chokoladers former, smage og skaltyper samt de to karameller" width={1811} height={2560} sizes="(max-width: 700px) 90vw, 460px" />
            </a>
          </section>
        )}
        <ChocolateBrowser key={page.slug} chocolates={chocolateSummaries(chocolates)} fixedYear={page.year} />
      </main>
    </>
  );
}

export default function YearPage(props: YearPageProps) {
  return (
    <Suspense fallback={<div className="loading-page__hero" aria-hidden="true" />}>
      <YearCollection {...props} />
    </Suspense>
  );
}
