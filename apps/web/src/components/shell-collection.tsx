import { ChocolateBrowser } from "@/components/chocolate-browser";
import { SiteHeader } from "@/components/site-header";
import { chocolateSummaries, getChocolates } from "@/lib/api";
import { pageMetadata } from "@/lib/metadata";
import type { ShellPage } from "@/lib/shell-pages";
import { getShellTypes } from "@/lib/shell-types";

async function chocolatesFor(page: ShellPage) {
  return (await getChocolates()).filter((item) =>
    getShellTypes(item).some(({ slug }) => slug === page.slug),
  );
}

export async function shellMetadata(page: ShellPage) {
  const [first] = await chocolatesFor(page);
  return pageMetadata(page.path, {
    title: page.name + " med fyld",
    description: page.description,
    image: first?.image?.src,
  });
}

export async function ShellCollection({ page }: { page: ShellPage }) {
  const chocolates = await chocolatesFor(page);
  return (
    <>
      <SiteHeader />
      <main>
        <ChocolateBrowser fixedShell={page} chocolates={chocolateSummaries(chocolates)} />
      </main>
    </>
  );
}
