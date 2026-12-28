import { _IdGenerator } from '@angular/cdk/a11y';
import { isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import {
  appLogo,
  COMPACT_BELOW,
  handover,
  LIGHT_COLORS,
  LIGHT_WAVE,
  lightStops,
  litline,
  LL_APPS,
  loading,
  transition,
  waveRadii,
  type LlAppLogo,
  type LlAppName,
  type Shape,
} from './drawing';

const LIGHT = lightStops(LIGHT_COLORS.light);
const DARK = lightStops(LIGHT_COLORS.dark);
const STOPS = LIGHT.map(({ offset, color }, i) => ({
  offset,
  color: `light-dark(${color}, ${DARK[i].color})`,
}));

/** One wave of the loading state, in ms. */
const WAVE = 1800;
/** Waves hurry up to this pace once nothing is loading. */
const LAST_WAVE = 1000;
/** Going back to Litline is quicker than leaving it. */
const RETURN = 0.8;

/**
 * Logo of Litline and of its apps. When `app` changes, the light leaves the Litline logo as a line
 * and draws the logo of the app. From one app to another it goes through Litline, unless one is built
 * on the other: then the lit line of the first draws the second.
 *
 *   <ll-logo />
 *   <ll-logo app="bia" size="32" />
 *   <ll-logo app="vitral" [loading]="!ready()" />   <!-- splash: waits as Litline, then turns into Vitral -->
 *   <ll-logo app="surco" through [loading]="!ready()" />   <!-- Litline, Vitral and Surco -->
 */
@Component({
  selector: 'll-logo',
  exportAs: 'llLogo',
  template: `
    <svg viewBox="0 0 48 48" focusable="false" aria-hidden="true">
      <defs>
        <radialGradient
          [attr.id]="gradientId"
          gradientUnits="userSpaceOnUse"
          spreadMethod="repeat"
          [attr.cx]="wave.cx"
          [attr.cy]="wave.cy"
          [attr.fr]="radii().inner"
          [attr.r]="radii().outer"
        >
          @for (stop of stops; track $index) {
            <stop [attr.offset]="stop.offset" [style.stop-color]="stop.color" />
          }
        </radialGradient>
      </defs>
      @for (shape of shapes(); track $index) {
        <path
          [attr.d]="shape.d"
          [attr.transform]="shape.transform"
          [attr.stroke-width]="shape.width"
          [attr.opacity]="shape.opacity === 1 ? null : shape.opacity"
          [attr.class]="'ll-logo__' + shape.part + (shape.filled ? ' ll-logo--filled' : '')"
          [style.fill]="shape.part === 'light' && !mono() ? 'url(#' + gradientId + ')' : null"
        />
      }
    </svg>
  `,
  styleUrl: 'logo.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'll-logo',
    '[class.ll-logo--mono]': 'mono()',
    '[style.--ll-logo-size.px]': 'size()',
    '[style.--ll-logo-core]': 'coreColor()',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': 'label() ? null : "true"',
    '[attr.aria-busy]': 'loading() ? "true" : null',
  },
})
export class LlLogo {
  /** App to show: one of the known names or your own drawing. Without it, the logo is Litline's. */
  readonly app = input<LlAppName | LlAppLogo | null | undefined>(null);
  /** Shows Litline with its light in waves. `app` waits until it ends. */
  readonly loading = input(false, { transform: booleanAttribute });
  /**
   * From Litline, passes first through the app that this one is built on. It takes twice as long, so
   * keep it for a first visit.
   */
  readonly through = input(false, { transform: booleanAttribute });
  /** Size in px. Below 40 the logo uses a drawing with heavier strokes. */
  readonly size = input(48, { transform: numberAttribute });
  /** One ink, for stamps, engravings and documents. */
  readonly mono = input(false, { transform: booleanAttribute });
  /** Duration of the change into an app, in ms. */
  readonly duration = input(2000, { transform: numberAttribute });
  /** Name for assistive tech. By default, the one of the logo. Empty when a visible text already says it. */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  /** The logo has reached the app, or Litline, and stands still. */
  readonly settled = output<void>();

  protected readonly gradientId = inject(_IdGenerator).getId('ll-logo-light-');
  protected readonly stops = STOPS;
  protected readonly wave = LIGHT_WAVE;

  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly compact = computed(() => this.size() < COMPACT_BELOW);
  private readonly wanted = computed((): LlAppLogo | null => {
    const app = this.app();
    return typeof app === 'string' ? (LL_APPS[app] ?? null) : (app ?? null);
  });

  // What is on screen: an app and how far the change into it is, or Litline and its wave.
  private readonly shown = signal<LlAppLogo | null>(null);
  /** The app that the change starts from. Without it, it starts from Litline. */
  private readonly base = signal<LlAppLogo | null>(null);
  private readonly progress = signal(0);
  private readonly phase = signal(0);
  private readonly amount = signal(0);
  private started = false;
  private frame = 0;
  private before = 0;
  /** How the waves end: the turns left and how strong they were. */
  private ending: { turns: number; left: number; amount: number } | null = null;

  protected readonly radii = computed(() => waveRadii(this.phase()));
  protected readonly shapes = computed((): Shape[] => {
    const app = this.shown();
    const compact = this.compact();
    if (app) {
      const base = this.base();
      const progress = this.progress();
      if (progress >= 1) return appLogo(app, compact);
      return base ? handover(base, app, progress, compact) : transition(app, progress, compact);
    }
    return this.amount() ? loading(this.phase(), this.amount(), compact) : litline(compact);
  });
  protected readonly coreColor = computed(() => {
    const app = this.shown();
    const base = this.base();
    if (!app || !base || base.color === app.color) return app?.color ?? null;
    return `color-mix(in oklab, ${app.color} ${Math.round(this.progress() * 100)}%, ${base.color})`;
  });
  protected readonly label = computed(() => {
    const own = this.ariaLabel();
    return own ?? (this.loading() ? 'Litline' : (this.wanted()?.name ?? 'Litline'));
  });

  constructor() {
    effect(() => {
      const wanted = this.wanted();
      const waiting = this.loading();
      untracked(() => this.follow(wanted, waiting));
    });
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  private follow(wanted: LlAppLogo | null, waiting: boolean): void {
    const first = !this.started;
    this.started = true;
    if (first || !this.browser || this.still()) {
      this.stop();
      this.jump(waiting ? null : wanted);
      if (waiting && this.browser && !this.still()) this.run();
      return;
    }
    if (waiting) this.ending = null;
    this.run();
  }

  private jump(app: LlAppLogo | null): void {
    this.shown.set(app);
    this.base.set(null);
    this.progress.set(app ? 1 : 0);
    this.phase.set(0);
    this.amount.set(0);
    this.ending = null;
    this.settled.emit();
  }

  private run(): void {
    if (this.frame) return;
    this.before = 0;
    const tick = (now: number) => {
      // A tab that comes back from the background goes on where it was.
      const elapsed = this.before ? Math.min(now - this.before, 64) : 0;
      this.before = now;
      if (this.advance(elapsed)) {
        this.frame = requestAnimationFrame(tick);
      } else {
        this.frame = 0;
        this.settled.emit();
      }
    };
    this.frame = requestAnimationFrame(tick);
  }

  private stop(): void {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** Moves the drawing forward. Returns whether there is something left to move. */
  private advance(elapsed: number): boolean {
    const waiting = this.loading();
    const goal = waiting ? null : this.wanted();
    const shown = this.shown();

    // An app is also on the way to the ones built on it.
    if (shown && (shown === goal || goal?.on === shown)) {
      this.progress.update((p) => Math.min(1, p + elapsed / this.duration()));
      if (this.progress() < 1) return true;
      this.base.set(null);
      if (shown === goal) return false;
      this.change(shown, goal);
      return true;
    }
    if (shown) {
      if (goal && this.progress() === 1 && shown.on === goal) this.base.set(goal);
      this.progress.update((p) => Math.max(0, p - elapsed / (this.duration() * RETURN)));
      if (this.progress() === 0) {
        const base = this.base();
        this.change(null, base);
        if (base) this.progress.set(1);
      }
      return true;
    }

    if (waiting) {
      this.phase.update((p) => (p + elapsed / WAVE) % 1);
      this.amount.update((a) => Math.min(1, a + elapsed / 400));
      return true;
    }
    if (this.amount()) {
      if (!this.ending) {
        // The colors have to end where they rest. With little left there is no time to fade.
        const rest = 1 - this.phase();
        const turns = rest < 0.4 ? rest + 1 : rest;
        this.ending = { turns, left: turns, amount: this.amount() };
      }
      const { turns, amount } = this.ending;
      const left = Math.max(0, this.ending.left - elapsed / LAST_WAVE);
      this.ending.left = left;
      this.phase.set((2 - left) % 1);
      this.amount.set((amount * left) / turns);
      if (!left) this.ending = null;
      return true;
    }
    if (goal) this.change(null, (this.through() && goal.on) || goal);
    return !!goal;
  }

  private change(from: LlAppLogo | null, to: LlAppLogo | null): void {
    this.base.set(from);
    this.shown.set(to);
    this.progress.set(0);
  }

  private still(): boolean {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
