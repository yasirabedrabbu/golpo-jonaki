import {loadFont} from '@remotion/google-fonts/HindSiliguri';

export const {fontFamily} = loadFont('normal', {
  weights: ['400', '700'],
  subsets: ['bengali', 'latin'],
});

export const theme = {bg: '#f3ead8', card: '#fffaf0', ink: '#2b2118', accent: '#e8a317'};