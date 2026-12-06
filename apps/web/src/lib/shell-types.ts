import type { ChocolateSummary } from "@/types/chocolate";

export function getShellTypes({ shellTypes, shellType }: Pick<ChocolateSummary, "shellTypes" | "shellType">) {
  return shellTypes ?? (shellType ? [shellType] : []);
}
