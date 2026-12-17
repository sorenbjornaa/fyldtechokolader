import { ShellCollection, shellMetadata } from "@/components/shell-collection";
import { shellPages } from "@/lib/shell-pages";

const page = shellPages.find(({ slug }) => slug === "moerk")!;

export const generateMetadata = () => shellMetadata(page);

export default function CollectionPage() {
  return <ShellCollection page={page} />;
}
