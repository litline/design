import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
import { createElement, useEffect, useState, type PropsWithChildren } from 'react';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import { prefersDark, storybookTheme, type Scheme } from './theme';

const current = (): Scheme => {
  const { classList } = document.documentElement;
  return classList.contains('ll-dark')
    ? 'dark'
    : classList.contains('ll-light')
      ? 'light'
      : 'system';
};

/** Docs pages in the Litline colors, following the scheme switch. */
export function LlDocsContainer(props: PropsWithChildren<DocsContainerProps>) {
  const [scheme, setScheme] = useState<Scheme>(current);
  const [, setSystemDark] = useState(prefersDark.matches);

  useEffect(() => {
    const channel = addons.getChannel();
    const onGlobals = ({ globals }: { globals: Record<string, unknown> }) =>
      setScheme(globals['scheme'] as Scheme);
    const onSystem = () => setSystemDark(prefersDark.matches);
    channel.on(GLOBALS_UPDATED, onGlobals);
    prefersDark.addEventListener('change', onSystem);
    return () => {
      channel.off(GLOBALS_UPDATED, onGlobals);
      prefersDark.removeEventListener('change', onSystem);
    };
  }, []);

  return createElement(DocsContainer, { ...props, theme: storybookTheme(scheme) });
}
