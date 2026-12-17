export const shellPages = [
  {
    slug: "hvid",
    path: "/hvid-chokolade",
    name: "Hvid chokolade",
    description: "Hvad passer til en sød skal af hvid chokolade? Smag dig frem fra syrlige stikkelsbær og citron med lakrids til rødbede med aronia.",
  },
  {
    slug: "lys",
    path: "/lys-chokolade",
    name: "Lys chokolade",
    description: "I en skal af lys mælkechokolade finder du blandt andet blåbær med skovbærbalsamico, æble Tarte Tatin og safran med kardemomme.",
  },
  {
    slug: "moerk",
    path: "/moerk-chokolade",
    name: "Mørk chokolade",
    description: "Gå på opdagelse i fyldte chokolader med en skal af mørk chokolade. Prøv hasselnød og espresso, ingefær eller en blød misokaramel.",
  },
] as const;

export type ShellPage = (typeof shellPages)[number];
