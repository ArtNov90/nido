export const colors = {
  primary: '#5B7F6A',       // vert forêt
  primaryLight: '#E8F2EC',
  secondary: '#C4773A',     // orange terre cuite
  secondaryLight: '#F7EBD8',
  accent: '#D4A843',        // or miel
  accentLight: '#FDF3D0',
  bg: '#FDF6E3',            // parchemin chaud
  card: '#FFFDF6',          // blanc ivoire
  text: '#2C1F10',          // encre brune
  textMuted: '#9B8468',     // sépia doux
  border: '#DDD0B3',        // parchemin
  green: '#5B7F6A',
  orange: '#C4773A',
  red: '#B84C3C',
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
