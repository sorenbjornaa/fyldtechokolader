const profiles = [
  {
    words: /^(frisk|friskt|friske)$/,
    references: /^(citron(er)?|lime|citrus|appelsin(er)?|stikkelsbær|rabarber)$/,
  },
  {
    words: /^(syrlig[tse]?|sur[tse]?|syre)$/,
    references: /^(citron(er)?|lime|citrus|stikkelsbær|rabarber|solbær|balsamico)$/,
  },
  {
    words: /^(frugtig[tse]?)$/,
    references: /^(citron(er)?|lime|citrus|appelsin(er)?|stikkelsbær|solbær|kirsebær|amarene|æbl(e|er)|rabarber)$/,
  },
  {
    words: /^(krydret|krydrede)$/,
    references: /^(ingefær|kardemomme|rosenpeber|safran|kanel|chili)$/,
  },
  {
    words: /^(ristet|ristede)$/,
    references: /^(espresso|kaffe|brunetsmør)$/,
  },
];

const filler = new Set(["noget", "en", "et", "chokolade", "chokolader", "med", "smag", "af", "og", "der", "er", "lidt"]);

export function flavourProfiles(terms: string[]) {
  const requested = terms.filter((term) => !filler.has(term));
  const matches = requested.map((term) => profiles.find(({ words }) => words.test(term)));
  if (!matches.length || matches.some((profile) => !profile)) return [];
  return [...new Set(matches)].filter((profile) => profile !== undefined);
}

export function flavourScore(description: string, requested: ReturnType<typeof flavourProfiles>): number {
  const words = description.split(" ");
  let score = 0;
  for (const profile of requested) {
    if (words.some((word) => profile.words.test(word))) score += 2;
    else if (words.some((word) => profile.references.test(word))) score += 1;
    else return 0;
  }
  return score;
}
