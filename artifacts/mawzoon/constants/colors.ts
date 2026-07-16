/**
 * Mawzoon Design Tokens
 * Primary: #d8673d (orange)  Secondary: #212145 (dark navy)
 * Background: #f0f0f0 (light gray — from brand mockups)
 */

const colors = {
  light: {
    // Core brand
    primary:           '#d8673d',   // orange buttons, accents
    primaryForeground: '#ffffff',

    secondary:           '#212145', // dark navy
    secondaryForeground: '#ffffff',

    // Surfaces
    background: '#f0f0f0',  // light gray page bg (matches mockup)
    cream:      '#faf7f2',  // login gradient start
    card:       '#ffffff',
    cardShadow: 'rgba(33,33,69,0.08)',

    // Lavender stat tiles
    lavender:   '#eae8f5',  // tile background
    lavenderFg: '#212145',  // tile text

    // Text
    foreground:      '#212145',
    mutedForeground: '#9a9aaa',

    // UI elements
    muted:       '#e8e6e0',
    accent:      '#fceee8',     // light orange tint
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
