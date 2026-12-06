'use client';

import { ReactNode, useMemo } from 'react';
import { MantineProvider } from '@mantine/core';
import { baseTheme, createInstituteTheme } from './index';
import { appCssVariablesResolver } from './css-variables';
import { platformBrand, resolvedBrand, shades, type InstituteBrand } from './institute-brand';
import { instituteVariables } from './institute-variables';

/**
 * Client boundary for Mantine: the CSS variables resolver is a function,
 * which cannot be passed from the (server) root layout directly.
 */
export function AppThemeProvider({ children, brand }: { children: ReactNode; brand?: InstituteBrand | null }) {
  const { primaryColor, secondaryColor } = resolvedBrand(brand);
  const { theme, resolver } = useMemo(() => {
    if (primaryColor.toLowerCase() === platformBrand.primaryColor.toLowerCase() &&
        secondaryColor.toLowerCase() === platformBrand.secondaryColor.toLowerCase()) {
      return { theme: baseTheme, resolver: appCssVariablesResolver };
    }
    return {
      theme: createInstituteTheme({
        name: '',
        primaryShades: primaryColor === platformBrand.primaryColor ? undefined : shades(primaryColor),
        accentShades: secondaryColor === platformBrand.secondaryColor ? undefined : shades(secondaryColor),
      }),
      resolver: instituteVariables({ primaryColor, secondaryColor }),
    };
  }, [primaryColor, secondaryColor]);
  return (
    <MantineProvider theme={theme} defaultColorScheme="light" cssVariablesResolver={resolver}>
      {children}
    </MantineProvider>
  );
}
