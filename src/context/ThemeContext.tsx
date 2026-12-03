/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Theme = 'deep-space' | 'midnight-blue';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('slotis_theme');
      if (saved === 'deep-space' || saved === 'midnight-blue') {
        return saved;
      }
    } catch (e) {
      // Ignored
    }
    return 'deep-space';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'midnight-blue') {
      root.classList.add('theme-midnight');
      root.classList.remove('theme-deepspace');
    } else {
      root.classList.add('theme-deepspace');
      root.classList.remove('theme-midnight');
    }
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem('slotis_theme', newTheme);
    } catch (e) {
      // Ignored
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'deep-space' ? 'midnight-blue' : 'deep-space');
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
