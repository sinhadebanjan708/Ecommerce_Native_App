import { Dimensions } from 'react-native';

const { width: SCREEN_W } = Dimensions.get('window');

export const colors = {
  bg: '#FAFAFA',
  surface: '#F1F1F1',
  surfaceBorder: '#E9E9E9',
  ink: '#111111',
  muted: '#8A8A8A',
  hairline: '#EDEDED',
  white: '#FFFFFF',
  accent: '#B8402F', // "EDITORIAL LOOKBOOK" eyebrow
  concierge: '#B5603A', // "ATELIER CONCIERGE" eyebrow + icon
  conciergeTint: '#FBE4DA',
  alert: '#E5392B',
  bone: '#E6E6E6', // skeleton base
};

export const PAD = 16;
export const GRID_GAP = 12;

// All sizes are derived from the screen width so the real screen and the
// skeleton always occupy exactly the same boxes (no layout jump on load).
const lookbookW = Math.round(SCREEN_W * 0.692); // 270 on a 390pt screen
const tileW = Math.floor((SCREEN_W - PAD * 2 - GRID_GAP) / 2); // 173 on 390pt

export const layout = {
  screenW: SCREEN_W,
  lookbookW,
  lookbookH: Math.round(lookbookW * 1.252),
  tileW,
  tileH: Math.round(tileW * 1.329),
  designerSize: 56,
  tabBarH: 64,
};
