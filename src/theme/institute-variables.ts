import type { CSSVariablesResolver } from '@mantine/core';
import { appCssVariablesResolver } from './css-variables';
import { foreground, mix, platformBrand, shades } from './institute-brand';
import { darkTokens, lightTokens, tokenVar, type ThemeSemanticTokens } from './tokens';

type Palette = Pick<typeof platformBrand, 'primaryColor' | 'secondaryColor'>;

export function instituteVariables({ primaryColor, secondaryColor }: Palette): CSSVariablesResolver {
  return (theme) => {
    const base = appCssVariablesResolver(theme);
    const accent = shades(secondaryColor);

    function overrides(tokens: ThemeSemanticTokens, dark: boolean) {
      const button = dark ? secondaryColor : primaryColor;
      const text = dark ? accent[2] : mix(secondaryColor, '#000000', 0.55);
      const values = {
        brandPrimary: button,
        brandPrimaryHover: mix(button, foreground(button), 0.13),
        brandAccent: secondaryColor,
        brandAccentHover: accent[7],
        brandAccentText: text,
        brandAccentSoft: dark ? mix(secondaryColor, tokens.bg, 0.78) : accent[0],
        brandAccentRing: dark ? mix(secondaryColor, tokens.bg, 0.55) : accent[1],
        buttonBg: button,
        buttonHover: mix(button, foreground(button), 0.13),
        textOnBrand: foreground(button),
        navActiveDot: foreground(button),
        blobStart: accent[3],
        blobMid: secondaryColor,
        blobEnd: accent[7],
        badgeBg: dark ? mix(secondaryColor, tokens.bg, 0.78) : accent[0],
        badgeText: text,
        inputFocusBorder: button,
        inputFocusRing: `0 0 0 4px ${secondaryColor}30`,
        brandGlow: `0 12px 32px ${secondaryColor}40`,
      };
      return {
        ...Object.fromEntries(Object.entries(values).map(([key, value]) => [tokenVar(key), value])),
        '--mantine-color-primary-filled': values.buttonBg,
        '--mantine-color-primary-filled-hover': values.buttonHover,
      };
    }

    return {
      ...base,
      light: { ...base.light, ...overrides(lightTokens, false) },
      dark: { ...base.dark, ...overrides(darkTokens, true) },
    };
  };
}
