export const colors = {
  primary: '#5ed9f2',       // cyan arcade
  primaryLight: '#0d3840',  // cyan sombre (états sélectionnés)
  secondary: '#6839eb',     // violet
  secondaryLight: '#2d1870', // violet sombre
  accent: '#f5e612',        // jaune néon (XP/or)
  accentLight: '#403800',   // jaune sombre
  bg: '#341b5f',            // violet très sombre (fond)
  card: '#4a2878',          // violet moyen (cards)
  text: '#f0e8ff',          // blanc lavande
  textMuted: '#b090d0',     // violet clair muted
  border: '#ec13a4',        // rose chaud (bordures pixel)
  green: '#5ed9f2',         // cyan = couleur positive
  orange: '#f5e612',        // jaune = avertissement
  red: '#ec13a4',           // rose = danger
} as const;

export const CATEGORY_EMOJI: Record<string, string> = {
  Maison: '🏠',
  Admin: '📋',
  Nourriture: '🛒',
  Santé: '❤️',
  Animaux: '🐾',
  Enfants: '👶',
  Finance: '💰',
  Autre: '📌',
};
