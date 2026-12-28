import preview from '../.storybook/preview';

const meta = preview.meta({ title: 'Foundations/Color' });

export const Palette = meta.story({
  render: () => ({
    props: {
      colors: [
        ['green', 'Bia'],
        ['blue', 'Vitral, Surco'],
        ['orange', 'Block IO'],
        ['pink', 'Free'],
        ['yellow', 'Free'],
        ['red', 'Errors'],
      ],
    },
    template: `
      <div class="ll-story-colors">
        @for (color of colors; track color[0]) {
          <div>
            <i [style.background]="'var(--ll-' + color[0] + ')'"></i>
            <span [style.color]="'var(--ll-' + color[0] + '-text)'">{{ color[0] }}</span>
            <div class="ll-body-sm" style="color: var(--ll-ink-soft)">{{ color[1] }}</div>
          </div>
        }
      </div>`,
  }),
});

export const Type = meta.story({
  render: () => ({
    props: {
      steps: [
        'display-lg',
        'headline-lg',
        'headline-md',
        'title-md',
        'body-md',
        'body-sm',
        'label-md',
        'code-sm',
      ],
    },
    template: `
      <div class="ll-story-stack">
        @for (step of steps; track step) { <div [class]="'ll-' + step">{{ step }}</div> }
      </div>`,
  }),
});
