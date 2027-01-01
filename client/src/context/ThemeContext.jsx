import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

function resolveMode(mode) {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return mode === 'dark' ? 'dark' : 'light';
}

function applyThemeToDom(resolved) {
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.style.colorScheme = resolved;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('flowstate-theme') || 'system';
  });

  const [resolvedTheme, setResolvedTheme] = useState(() => {
    const initial = localStorage.getItem('flowstate-theme') || 'system';
    return resolveMode(initial);
  });

  const setTheme = useCallback((mode) => {
    const normalized = mode === 'dark' || mode === 'light' || mode === 'system' ? mode : 'system';
    localStorage.setItem('flowstate-theme', normalized);
    setThemeState(normalized);
    const next = resolveMode(normalized);
    setResolvedTheme(next);
    applyThemeToDom(next);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const next = resolveMode(theme);
      setResolvedTheme(next);
      applyThemeToDom(next);
    };

    apply();
    localStorage.setItem('flowstate-theme', theme);
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    return next;
  }, [resolvedTheme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
