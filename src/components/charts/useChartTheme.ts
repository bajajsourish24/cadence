import { useEffect, useState } from 'react';

export type ChartTheme = {
  grid: string;
  axis: string;
  text: string;
  surface: string;
  elevated: string;
  border: string;
  accent: string;
};

function read(): ChartTheme {
  const s = getComputedStyle(document.documentElement);
  const v = (name: string) =>
    `rgb(${s.getPropertyValue(`--${name}`).trim().split(/\s+/).join(',')})`;
  return {
    grid: v('border'),
    axis: v('subtle'),
    text: v('muted'),
    surface: v('surface'),
    elevated: v('elevated'),
    border: v('border'),
    accent: v('accent'),
  };
}

/** Resolved token colors for SVG charts; updates when the theme class changes. */
export function useChartTheme(): ChartTheme {
  const [theme, setTheme] = useState(read);
  useEffect(() => {
    const obs = new MutationObserver(() => setTheme(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);
  return theme;
}
