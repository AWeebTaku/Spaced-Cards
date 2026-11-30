import { useColorScheme } from 'react-native';

// Washi-paper palette, shared token-for-token with site/styles.css: beige paper, sumi ink, one warm umber accent. No blues. Rating colours stay muted so they read on paper.
const light = {
  bg: '#EFE7D6', card: '#FBF7EC', text: '#26262B', sub: '#5F5A4F', border: '#D6CAB2',
  primary: '#5B4636', onPrimary: '#FBF7EC', shadow: 'rgba(91, 70, 54, 0.14)',
  again: '#9C3F3F', hard: '#8F6320', good: '#4E6B43', easy: '#7A5468', onRating: '#FBF7EC', danger: '#9C3F3F',
};
const dark: typeof light = {
  bg: '#16171B', card: '#25262C', text: '#EDE7DA', sub: '#AAA498', border: '#383941',
  primary: '#D9BE9C', onPrimary: '#16171B', shadow: 'rgba(0, 0, 0, 0.35)',
  again: '#E39A9A', hard: '#DDB56A', good: '#A8C79A', easy: '#D1A9BF', onRating: '#16171B', danger: '#E39A9A',
};

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
export const space = { xs: 4, sm: 8, md: 16, lg: 24 };
// One corner scale for the whole app.
export const radius = { sm: 10, md: 14, lg: 20 };
