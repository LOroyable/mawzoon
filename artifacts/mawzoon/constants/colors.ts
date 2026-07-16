/**
 * Mawzoon Design Tokens
 * Primary: #d8673d (orange)  Secondary: #212145 (dark navy)
 * Background: #f0f0f0 (light gray)  Green: #a3b565
 */

const colors = {
  light: {
    // Core brand
    primary:           '#d8673d',
    primaryForeground: '#ffffff',

    secondary:           '#212145',
    secondaryForeground: '#ffffff',

    green:      '#a3b565',
    greenLight: '#edf2df',

    // Surfaces
    background: '#f0f0f0',
    card:       '#ffffff',

    // Lavender stat tiles
    lavender:   '#eae8f5',
    lavenderFg: '#212145',

    // Text
    foreground:      '#212145',
    mutedForeground: '#9a9aaa',

    // UI elements
    muted:       '#e8e6e0',
    accent:      '#fceee8',
    border:      '#ddd9d3',
    destructive: '#ef4444',

    // Budget progress
    progressYellow: '#f5c842',
    progressOrange: '#d8673d',
  },
  radius: 16,
} as const;

export type ColorTokens = typeof colors.light & { radius: number };
export default colors;
