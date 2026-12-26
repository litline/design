import { TestBed } from '@angular/core/testing';
import { LL_THEME_OPTIONS, LlTheme } from './theme';

describe('LlTheme', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('ll-dark', 'll-light', 'll-app-bia');
  });

  it('forces a scheme with a class on <html> and remembers it', () => {
    const theme = TestBed.inject(LlTheme);
    theme.setMode('dark');
    TestBed.tick();
    expect(document.documentElement.classList.contains('ll-dark')).toBe(true);
    expect(theme.scheme()).toBe('dark');
    expect(localStorage.getItem('ll-theme')).toBe('dark');
  });

  it('follows the system when mode is system', () => {
    const theme = TestBed.inject(LlTheme);
    theme.setMode('system');
    TestBed.tick();
    const classes = document.documentElement.classList;
    expect(classes.contains('ll-dark') || classes.contains('ll-light')).toBe(false);
    expect(theme.scheme()).toBe('light'); // matchMedia mock reports light
  });

  it('toggles between light and dark', () => {
    const theme = TestBed.inject(LlTheme);
    theme.setMode('light');
    theme.toggle();
    expect(theme.mode()).toBe('dark');
  });

  it('puts the color of the app on <html>', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: LL_THEME_OPTIONS, useValue: { app: 'bia' } }],
    });
    TestBed.inject(LlTheme);
    expect(document.documentElement.classList.contains('ll-app-bia')).toBe(true);
  });
});
