'use client';

import { useEffect, useState } from 'react';

// The site is a static export, so the year is computed at build time and goes stale until the next deploy.
// The server passes the build year as a prop, so hydration matches; the effect then corrects it in the browser.
export function CurrentYear({ buildYear }: { buildYear: number }): JSX.Element {
  const [year, setYear] = useState(buildYear);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year}</>;
}
