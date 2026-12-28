import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  DestroyRef,
  effect,
  EnvironmentProviders,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
  PLATFORM_ID,
  provideAppInitializer,
  signal,
} from '@angular/core';

/** `system` follows `prefers-color-scheme`; `light` and `dark` force a scheme. */
export type LlThemeMode = 'system' | 'light' | 'dark';

/** Apps with a known color. Surco has the one of Vitral, because it is built on it. */
export type LlAppId = 'bia' | 'vitral' | 'block-io' | 'surco';

export interface LlThemeOptions {
  /** App that lends its color to lines and sparks. Without it they are blue. */
  app?: LlAppId;
  /** Mode used when nothing was persisted. Defaults to `system`. */
  defaultMode?: LlThemeMode;
  /** localStorage key used to persist the chosen mode. `null` disables persistence. */
  storageKey?: string | null;
}

export const LL_THEME_OPTIONS = new InjectionToken<LlThemeOptions>('LL_THEME_OPTIONS');

/**
 * Configures the theme service and applies the stored mode as soon as the app boots.
 *
 *   bootstrapApplication(App, { providers: [provideLlTheme({ app: 'vitral' })] });
 */
export function provideLlTheme(options: LlThemeOptions = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: LL_THEME_OPTIONS, useValue: options },
    provideAppInitializer(() => void inject(LlTheme)),
  ]);
}

/**
 * Light/dark mode controller. Toggles `.ll-light` / `.ll-dark` on `<html>`;
 * with neither class the page follows the operating system.
 */
@Injectable({ providedIn: 'root' })
export class LlTheme {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly options = inject(LL_THEME_OPTIONS, { optional: true }) ?? {};
  private readonly storageKey =
    this.options.storageKey === undefined ? 'll-theme' : this.options.storageKey;
  private readonly systemDark = signal(false);

  /** Selected mode. */
  readonly mode = signal<LlThemeMode>(this.read() ?? this.options.defaultMode ?? 'system');

  /** Scheme actually in use after resolving `system`. */
  readonly scheme = computed(() => {
    const mode = this.mode();
    return mode === 'system' ? (this.systemDark() ? 'dark' : 'light') : mode;
  });

  constructor() {
    const media = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    if (media) {
      this.systemDark.set(media.matches);
      const listener = (event: MediaQueryListEvent) => this.systemDark.set(event.matches);
      media.addEventListener('change', listener);
      inject(DestroyRef).onDestroy(() => media.removeEventListener('change', listener));
    }

    if (this.options.app) this.document.documentElement.classList.add(`ll-app-${this.options.app}`);

    effect(() => {
      const mode = this.mode();
      const root = this.document.documentElement;
      root.classList.toggle('ll-dark', mode === 'dark');
      root.classList.toggle('ll-light', mode === 'light');
      this.write(mode);
    });
  }

  setMode(mode: LlThemeMode): void {
    this.mode.set(mode);
  }

  /** Switches to the opposite of the scheme currently on screen. */
  toggle(): void {
    this.mode.set(this.scheme() === 'dark' ? 'light' : 'dark');
  }

  private read(): LlThemeMode | null {
    if (!this.browser || !this.storageKey) return null;
    try {
      const value = localStorage.getItem(this.storageKey);
      return value === 'light' || value === 'dark' || value === 'system' ? value : null;
    } catch {
      return null;
    }
  }

  private write(mode: LlThemeMode): void {
    if (!this.browser || !this.storageKey) return;
    try {
      localStorage.setItem(this.storageKey, mode);
    } catch {
      // Storage can be unavailable (private mode, quotas). The mode still applies.
    }
  }
}
