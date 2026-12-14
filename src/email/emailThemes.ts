import type { EmailTheme } from '../core'
import { parseColorCombo, TAILWIND_PALETTES } from '../core'
import { EMAIL_CSS_TEMPLATE } from './emailHtml'

export type { EmailTheme }

export const LIGHT_THEME_VARS = `
        :root {
            --color-white: #ffffff;
            --color-surface: #f8fafc;
            --color-row-bg: #ffffff;
            --color-ghost-bg: #f9fafb;
            --color-skeleton: #e5e7eb;
            --color-border: #e2e8f0;
            --color-input-border: #cbd5e1;
            --color-ink: #111827;
            --color-ink-secondary: #64748b;
            --color-ink-muted: #94a3b8;
            --color-brand: #0b57d0;
            --color-brand-hover: #0842a0;
            --color-brand-tint: #eff6ff;
            --color-brand-border: #2563eb;
            --color-on-brand: #ffffff;
            --color-delta: #bfdbfe;
            --color-track: #e2e8f0;
            --color-real: #16a34a;
            --color-real-text: #15803d;
            --color-error: #dc2626;
            --color-streak-bg: #fff7ed;
            --color-streak-text: #ea580c;
            --color-on-accent: #000000;
            --color-update-badge-bg: #bfdbfe;
            --color-link: #2563eb;
            --color-link-hover: #1d4ed8;
        }
`

export const DARK_THEME_VARS = `
        :root {
            --color-white: #121212;
            --color-surface: #18181b;
            --color-row-bg: #18181b;
            --color-ghost-bg: #18181b;
            --color-skeleton: #27272a;
            --color-border: #27272a;
            --color-input-border: #3f3f46;
            --color-ink: #f4f4f5;
            --color-ink-secondary: #a1a1aa;
            --color-ink-muted: #71717a;
            --color-brand: #3b82f6;
            --color-brand-hover: #2563eb;
            --color-brand-tint: #172554;
            --color-brand-border: #60a5fa;
            --color-on-brand: #ffffff;
            --color-delta: #1e3a8a;
            --color-track: #27272a;
            --color-real: #22c55e;
            --color-real-text: #4ade80;
            --color-error: #f87171;
            --color-streak-bg: #431407;
            --color-streak-text: #fb923c;
            --color-on-accent: #000000;
            --color-update-badge-bg: #bfdbfe;
            --color-link: #60a5fa;
            --color-link-hover: #93c5fd;
        }
`

export function parseCssVariables(css: string): Record<string, string> {
  const rootMatch = css.match(/:root\s*\{([\s\S]*?)\}/)
  const vars: Record<string, string> = {}
  if (rootMatch) {
    for (const match of rootMatch[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      vars[match[1].trim()] = match[2].trim()
    }
  }
  return vars
}

export function resolveCssVariables(css: string, vars: Record<string, string>): string {
  let resolved = css.replace(/(?:\/\*[\s\S]*?\*\/\s*)?:root\s*\{[\s\S]*?\}\s*/, '')
  for (let i = 0; i < 3; i++) {
    resolved = resolved.replace(/var\((--[\w-]+)(?:\s*,\s*([^)]+))?\)/g, (fullMatch, varName, fallback) => {
      if (vars[varName]) return vars[varName]
      if (fallback) return fallback.trim()
      return fullMatch
    })
  }
  return resolved
}

export const LIGHT_THEME_VARS_MAP = parseCssVariables(LIGHT_THEME_VARS)
export const DARK_THEME_VARS_MAP = parseCssVariables(DARK_THEME_VARS)

export function getThemeVariables(
  theme: EmailTheme = 'light',
  colorCombo: string = 'amber-blue'
): Record<string, string> {
  const baseVars = theme === 'dark' ? { ...DARK_THEME_VARS_MAP } : { ...LIGHT_THEME_VARS_MAP }

  if (!colorCombo || colorCombo === 'amber-blue' || colorCombo === 'blue-green') {
    return baseVars
  }

  const { primary, secondary } = parseColorCombo(colorCombo)
  const primaryPalette = TAILWIND_PALETTES[primary]
  const secondaryPalette = TAILWIND_PALETTES[secondary]

  if (primaryPalette) {
    baseVars['--color-brand'] = theme === 'dark' ? primaryPalette['400'] : primaryPalette['600']
    baseVars['--color-brand-hover'] = theme === 'dark' ? primaryPalette['500'] : primaryPalette['700']
    baseVars['--color-brand-tint'] = theme === 'dark' ? primaryPalette['950'] : primaryPalette['50']
    baseVars['--color-brand-border'] = theme === 'dark' ? primaryPalette['400'] : primaryPalette['500']
  }

  if (secondaryPalette) {
    baseVars['--color-delta'] = theme === 'dark' ? secondaryPalette['900'] : secondaryPalette['200']
  }

  return baseVars
}

export const DARK_THEME_CSS = resolveCssVariables(EMAIL_CSS_TEMPLATE, DARK_THEME_VARS_MAP).trim()

export function getThemeCss(theme: EmailTheme = 'light', colorCombo: string = 'amber-blue'): string {
  const vars = getThemeVariables(theme, colorCombo)
  return resolveCssVariables(EMAIL_CSS_TEMPLATE, vars).trim()
}

export function applyEmailTheme(
  ampHtml: string,
  theme: EmailTheme = 'light',
  colorCombo: string = 'amber-blue'
): string {
  const isDefault = theme === 'light' && (!colorCombo || colorCombo === 'amber-blue' || colorCombo === 'blue-green')
  if (isDefault) {
    return ampHtml
  }
  const themeCss = getThemeCss(theme, colorCombo)
  return ampHtml.replace(
    /<style amp-custom>[\s\S]*?<\/style>/i,
    `<style amp-custom>\n${themeCss}\n    </style>`
  )
}
