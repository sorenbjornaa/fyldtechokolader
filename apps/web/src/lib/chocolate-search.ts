import type { SearchableChocolate } from "@/types/chocolate";
import { flavourProfiles, flavourScore } from "./flavour-search";
import { getShellTypes } from "./shell-types";

const searchAliases = new Map([
  ["karl-johan", "svamp svampe"],
]);

function normalize(text: string): string {
  return text.normalize("NFC").toLocaleLowerCase("da-DK")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function indexChocolates(chocolates: SearchableChocolate[]) {
  return chocolates.map((chocolate) => ({
    chocolate,
    fields: [
      normalize(chocolate.title),
      normalize(chocolate.description),
      normalize([...getShellTypes(chocolate).map(({ name }) => name), chocolate.productionYear].join(" ")),
      normalize(chocolate.searchKeywords?.join(" ") ?? searchAliases.get(chocolate.slug) ?? ""),
      normalize(chocolate.recipeText),
    ],
  }));
}

function isOneEditAway(query: string, word: string): boolean {
  if (Math.abs(query.length - word.length) > 1 || query === word) return false;

  const [shorter, longer] = query.length <= word.length ? [query, word] : [word, query];
  let first = 0;
  while (first < shorter.length && shorter[first] === longer[first]) first++;

  if (shorter.length < longer.length) {
    return shorter.slice(first) === longer.slice(first + 1);
  }
  return shorter.slice(first + 1) === longer.slice(first + 1) ||
    (shorter[first] === longer[first + 1] && shorter[first + 1] === longer[first] &&
      shorter.slice(first + 2) === longer.slice(first + 2));
}

export function searchChocolates(index: ReturnType<typeof indexChocolates>, query: string) {
  const normalized = normalize(query);
  if (!normalized) return { results: index.map(({ chocolate }) => chocolate), correctedQuery: null, isFlavourSearch: false };
  const terms = normalized.split(" ");

  const profiles = flavourProfiles(terms);
  if (profiles.length) {
    const results = index
      .map(({ chocolate, fields }) => ({ chocolate, score: flavourScore(fields[1], profiles) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ chocolate }) => chocolate);
    if (results.length) return { results, correctedQuery: null, isFlavourSearch: true };
  }

  function match(words: string[]) {
    return index.flatMap(({ chocolate, fields }) => {
      const positions = words.map((word) => fields.findIndex((field) => field.includes(word)));
      // The least prominent field required for a match determines its rank.
      return positions.includes(-1) ? [] : [{ chocolate, rank: Math.max(...positions) }];
    }).sort((a, b) => a.rank - b.rank).map(({ chocolate }) => chocolate);
  }

  const results = match(terms);
  if (results.length) return { results, correctedQuery: null, isFlavourSearch: false };

  const fields = index.flatMap((entry) => entry.fields);
  const vocabulary = [...new Set(fields.flatMap((field) => field.split(" ")))];
  const corrected = terms.map((term) => {
    if (term.length < 5 || !/^\p{L}+$/u.test(term) ||
      fields.some((field) => field.includes(term))) return term;
    const candidates = vocabulary.filter((word) => isOneEditAway(term, word));
    return candidates.length === 1 ? candidates[0] : term;
  });
  if (corrected.every((term, position) => term === terms[position])) {
    return { results, correctedQuery: null, isFlavourSearch: false };
  }

  const correctedResults = match(corrected);
  return {
    results: correctedResults,
    correctedQuery: correctedResults.length ? corrected.join(" ") : null,
    isFlavourSearch: false,
  };
}
