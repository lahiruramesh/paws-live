/**
 * @pawslive/shared-ui — Unified Design Tokens
 * ─────────────────────────────────────────────
 * Single source of truth for colours, spacing, typography, and radii
 * across the React Native mobile app and the Vite web dashboard / landing page.
 *
 * Dashboard palette:  Deep Teal accent · dark glassmorphic surfaces
 * Landing page palette: Soft Cream · Coral warmth
 */

// ── Colour Primitives ────────────────────────────────────────────────────────
export const palette = {
    // Brand ─────────────────────────────────────────────────
    teal: '#008080',
    tealLight: '#00B2B2',
    tealDark: '#005F5F',
    tealGlass: 'rgba(0, 128, 128, 0.15)',

    coral: '#FF7F50',
    coralLight: '#FFA07A',
    coralDark: '#E5633A',

    cream: '#FFFDD0',
    creamDark: '#FFF8A0',

    // Neutrals ───────────────────────────────────────────────
    black: '#0A0A0F',
    darkBg: '#0D1117',       // Dashboard background
    darkSurface: '#161B22',       // Dashboard card surface
    darkBorder: 'rgba(255,255,255,0.08)',
    darkOverlay: 'rgba(13,17,23,0.72)',

    white: '#FFFFFF',
    offWhite: '#F0F6FC',
    grey100: '#F8F9FA',
    grey200: '#E1E4E8',
    grey400: '#8B949E',
    grey600: '#6E7681',
    grey800: '#30363D',
    grey900: '#21262D',

    // Semantic ───────────────────────────────────────────────
    success: '#3FB950',
    successBg: 'rgba(63,185,80,0.12)',
    warning: '#D29922',
    warningBg: 'rgba(210,153,34,0.12)',
    error: '#F85149',
    errorBg: 'rgba(248,81,73,0.12)',
    info: '#58A6FF',
    infoBg: 'rgba(88,166,255,0.12)',

    // Glass layers ───────────────────────────────────────────
    glass4: 'rgba(255,255,255,0.04)',
    glass8: 'rgba(255,255,255,0.08)',
    glass12: 'rgba(255,255,255,0.12)',
    glass20: 'rgba(255,255,255,0.20)',
} as const;

// ── Semantic Colour Themes ────────────────────────────────────────────────────
export const dashboardTheme = {
    background: palette.darkBg,
    surface: palette.darkSurface,
    surfaceElevated: palette.grey900,
    border: palette.darkBorder,
    overlay: palette.darkOverlay,

    text: palette.offWhite,
    textSecondary: palette.grey400,
    textMuted: palette.grey600,

    primary: palette.teal,
    primaryLight: palette.tealLight,
    primaryDark: palette.tealDark,
    primaryGlass: palette.tealGlass,

    accent: palette.coral,
    accentLight: palette.coralLight,

    success: palette.success,
    successBg: palette.successBg,
    warning: palette.warning,
    warningBg: palette.warningBg,
    error: palette.error,
    errorBg: palette.errorBg,

    // Glassmorphism
    glassBg: palette.glass8,
    glassBorder: palette.glass12,
    glassBlur: 16,          // px
} as const;

export const landingTheme = {
    background: palette.cream,
    backgroundAlt: palette.creamDark,
    surface: palette.white,
    border: palette.grey200,

    text: '#1A1A2E',
    textSecondary: '#4A4A6A',
    textMuted: palette.grey600,

    primary: palette.coral,
    primaryLight: palette.coralLight,
    primaryDark: palette.coralDark,

    accent: palette.teal,
    accentLight: palette.tealLight,

    success: palette.success,
    warning: palette.warning,
    error: palette.error,
} as const;

// ── Spacing Scale (4-pt grid) ─────────────────────────────────────────────────
export const spacing = {
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    7: 28,
    8: 32,
    10: 40,
    12: 48,
    16: 64,
    20: 80,
    24: 96,
    32: 128,
} as const;

// ── Border Radii ──────────────────────────────────────────────────────────────
export const radius = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    '2xl': 32,
    full: 9999,
} as const;

// ── Typography ────────────────────────────────────────────────────────────────
export const typography = {
    fontFamily: {
        sans: '"Inter", "SF Pro Display", system-ui, -apple-system, sans-serif',
        mono: '"JetBrains Mono", "Fira Code", ui-monospace, monospace',
    },
    fontSize: {
        xs: 11,
        sm: 13,
        base: 15,
        md: 16,
        lg: 18,
        xl: 20,
        '2xl': 24,
        '3xl': 30,
        '4xl': 36,
        '5xl': 48,
        '6xl': 60,
    },
    fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
    },
    lineHeight: {
        tight: 1.2,
        snug: 1.375,
        normal: 1.5,
        relaxed: 1.625,
    },
    letterSpacing: {
        tight: '-0.02em',
        normal: '0em',
        wide: '0.04em',
        wider: '0.08em',
    },
} as const;

// ── Shadows ───────────────────────────────────────────────────────────────────
export const shadows = {
    // Web CSS box-shadow strings
    sm: '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.24)',
    md: '0 4px 12px rgba(0,0,0,0.5)',
    lg: '0 8px 32px rgba(0,0,0,0.6)',
    glow: (color: string) => `0 0 20px ${color}40, 0 0 60px ${color}20`,
    teal: '0 0 20px rgba(0,128,128,0.4), 0 0 60px rgba(0,128,128,0.15)',
} as const;

// ── Animation Durations ───────────────────────────────────────────────────────
export const duration = {
    fast: 150,
    base: 250,
    slow: 400,
    slower: 700,
} as const;

// ── Z-Index Scale ─────────────────────────────────────────────────────────────
export const zIndex = {
    base: 0,
    raised: 10,
    dropdown: 100,
    sticky: 200,
    overlay: 300,
    modal: 400,
    toast: 500,
} as const;

// ── CSS Custom Property Helpers (web only) ────────────────────────────────────
/** Inject dashboard CSS variables onto :root */
export function injectDashboardCssVars(): string {
    const t = dashboardTheme;
    return `
    --color-bg: ${t.background};
    --color-surface: ${t.surface};
    --color-border: ${t.border};
    --color-text: ${t.text};
    --color-text-secondary: ${t.textSecondary};
    --color-primary: ${t.primary};
    --color-primary-glass: ${t.primaryGlass};
    --color-accent: ${t.accent};
    --color-success: ${t.success};
    --color-error: ${t.error};
    --color-warning: ${t.warning};
    --glass-bg: ${t.glassBg};
    --glass-border: ${t.glassBorder};
    --glass-blur: ${t.glassBlur}px;
    --font-sans: ${typography.fontFamily.sans};
    --font-mono: ${typography.fontFamily.mono};
    --radius-md: ${radius.md}px;
    --radius-lg: ${radius.lg}px;
    --radius-xl: ${radius.xl}px;
    --shadow-glow-teal: ${shadows.teal};
  `.trim();
}

export type DashboardTheme = typeof dashboardTheme;
export type LandingTheme = typeof landingTheme;
