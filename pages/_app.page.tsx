import '../styles/globals.css';
import 'tailwindcss/tailwind.css';
import React from 'react';
import type { AppProps } from 'next/app';
import { ThemeProvider } from 'next-themes';
import MetaTags from '~/components/MetaTags';

function MyApp({ Component, pageProps }: AppProps) {
  // @ts-ignore
  const getLayout = Component.getLayout || ((page: JSX.Element) => page);
  const AnyComponent = Component as any;
  return (
    <ThemeProvider attribute='class'>
      {/* Site-wide defaults. next/head keeps the last tag rendered for each key,
          so these must come before the page and outside of the layout, which
          re-renders after mount and would override the page's own tags. */}
      <MetaTags />
      {getLayout(<AnyComponent {...pageProps} />, pageProps)}
    </ThemeProvider>
  );
}

export default MyApp;
