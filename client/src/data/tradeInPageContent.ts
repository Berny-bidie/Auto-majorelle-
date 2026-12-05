export const tradeInPageContent = {
  mileageOptions: [
    [0, "Moins de 50 000 km"],
    [50000, "50 000 à 99 999 km"],
    [100000, "100 000 à 149 999 km"],
    [150000, "150 000 à 199 999 km"],
    [200000, "200 000 km et plus"],
  ] as const,
  conditionOptions: [
    "Très bon état, aucun frais à prévoir",
    "Bon état, entretien courant à prévoir",
    "Défauts visibles à signaler",
    "Accidenté ou à remettre en état",
    "Non roulant",
  ],
  modelPlaceholder: "Ex. Série 3, Clio, RAV4…",
  headings: {
    eyebrow: "UNE ÉTUDE CLAIRE",
    title: "De la demande à la proposition.",
    intro: "La reprise dépend de l’examen des informations transmises, de l’état réel du véhicule et des conditions convenues avec l’équipe.",
  },
  steps: [
    ["01", "Décrivez", "Renseignez l’identité du véhicule, son kilométrage, sa motorisation, son état et ses photos."],
    ["02", "Échangez", "L’équipe peut vous demander des précisions ou des documents complémentaires."],
    ["03", "Examinez", "Une éventuelle proposition est liée à l’examen et aux informations réellement vérifiées."],
    ["04", "Décidez", "Vous restez libre d’accepter ou non les conditions écrites qui vous sont présentées."],
  ] as const,
} as const;
