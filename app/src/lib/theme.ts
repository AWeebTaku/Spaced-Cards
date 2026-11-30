import { useColorScheme } from 'react-native';

// Washi-paper palette: beige paper, sumi ink, one indigo accent. Rating colours stay muted so they read on paper.
const light = {
  bg: '#F1EADB', card: '#FBF7EC', text: '#26262B', sub: '#6B665A', border: '#DDD2BC',
  primary: '#2E4A6B', onPrimary: '#FBF7EC', shadow: 'rgba(46, 74, 107, 0.12)',
  again: '#9C3F3F', hard: '#8A6420', good: '#3F6B4A', easy: '#2E4A6B', onRating: '#FBF7EC', danger: '#9C3F3F',
};
const dark: typeof light = {
  bg: '#17181C', card: '#212228', text: '#ECE6D8', sub: '#A29C8E', border: '#34353D',
  primary: '#9DB4D3', onPrimary: '#17181C', shadow: 'rgba(0, 0, 0, 0.35)',
  again: '#E39A9A', hard: '#DDB56A', good: '#8FC49B', easy: '#9DB4D3', onRating: '#17181C', danger: '#E39A9A',
};

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
export const space = { xs: 4, sm: 8, md: 16, lg: 24 };
// One corner scale for the whole app.
export const radius = { sm: 10, md: 14, lg: 20 };
