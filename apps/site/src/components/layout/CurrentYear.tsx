'use client';

import { useEffect, useState } from 'react';

// The site is a static export, so a year computed at build time goes stale until the next deploy.
// Render the build-time year, then correct it in the browser.
export function CurrentYear(): JSX.Element {
  const [year, setYear] = useState(() => new Date().getFullYear());
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year}</>;
}
