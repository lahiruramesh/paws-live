/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * PawsLive Design System: Muted sage/teal primary, warm clay accents, warm off-white backgrounds
 */

import { Platform } from 'react-native';

export const Colors = {
  light: {
    primary: '#5F8D88',       // Muted teal
    primaryLight: '#8fa3a3',
    secondary: '#D9AE8E',     // Warm clay (secondary)
    accent: '#D9AE8E',        // Warm clay
    accentLight: '#e8b495',
    background: '#FAF9F6',    // Warm off-white
    surface: '#FFFFFF',
    text: '#2d3436',
    textSecondary: '#636e72',
    border: '#dfe6e9',
    error: '#d63031',
    success: '#00b894',
    tint: '#5F8D88',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#5F8D88',
  },
  dark: {
    primary: '#7ba399',       // Lighter teal for dark mode
    primaryLight: '#a3b8b5',
    secondary: '#e8b495',     // Warm clay (secondary for dark)
    accent: '#e8b495',        // Warm clay (same)
    accentLight: '#f2d4c0',
    background: '#1a1f1e',    // Dark sage background
    surface: '#2d3436',
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    border: '#404040',
    error: '#ff7675',
    success: '#55efc4',
    tint: '#7ba399',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#7ba399',
  },
};

export const BorderRadius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
