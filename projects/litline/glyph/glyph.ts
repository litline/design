import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { LL_GLYPHS, type LlGlyphDrawing, type LlGlyphName } from './drawings';

/**
 * Symbol drawn by Litline, for what Material Symbols does not have. It goes wherever an `ll-icon` does.
 *
 *   <ll-glyph name="smart-list" />
 *   <ll-glyph name="needle" lit size="24" aria-label="Playing" />
 */
@Component({
  selector: 'll-glyph',
  exportAs: 'llGlyph',
  template: `
    <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
      <path [attr.d]="drawing().ink" />
      <path class="ll-glyph__lit" [attr.d]="drawing().lit" />
    </svg>
  `,
  styleUrl: 'glyph.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // Buttons, menus and lists place anything with this class as an icon.
    class: 'll-icon ll-glyph',
    '[class.ll-glyph--lit]': 'lit()',
    '[attr.aria-hidden]': 'ariaLabel() ? null : "true"',
    '[attr.role]': 'ariaLabel() ? "img" : null',
    '[attr.aria-label]': 'ariaLabel()',
    '[style.font-size.px]': 'size()',
  },
})
export class LlGlyph {
  /** One of the known names, or your own drawing. */
  readonly name = input.required<LlGlyphName | LlGlyphDrawing>();
  /** Lights up its main part with the color of the app: it is active. */
  readonly lit = input(false, { transform: booleanAttribute });
  /** Size in px. Defaults to the surrounding context (20px standalone). */
  readonly size = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) => (v == null || v === '' ? undefined : numberAttribute(v)),
  });
  /** Accessible label. Without it the glyph is decorative and hidden from assistive tech. */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  protected readonly drawing = computed((): LlGlyphDrawing => {
    const name = this.name();
    return typeof name === 'string' ? LL_GLYPHS[name] : name;
  });
}
