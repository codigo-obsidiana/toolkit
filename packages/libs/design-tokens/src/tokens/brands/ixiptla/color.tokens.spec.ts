/* eslint-disable @typescript-eslint/no-explicit-any */
import colorTokens from './color.tokens.json' assert { type: 'json' };

type ColorToken = {
  value: string;
  type: string;
};

type ColorTheme = {
  [key: string]: ColorToken;
};

type ColorCategory = {
  light: ColorTheme;
  dark: ColorTheme;
};

type ColorTokens = {
  color: {
    [key: string]: ColorCategory;
  };
};

const tokens = colorTokens as unknown as ColorTokens;

describe('Ixiptla Color Tokens', () => {
  describe('Structure', () => {
    it('should have a valid color object structure', () => {
      expect(tokens).toHaveProperty('color');
      expect(typeof tokens.color).toBe('object');
    });

    it('should have all required color categories', () => {
      const requiredCategories = ['base', 'primary', 'secondary', 'accent', 'neutral', 'info', 'success', 'warning', 'error'];
      requiredCategories.forEach(category => {
        expect(tokens.color).toHaveProperty(category);
      });
    });

    it('should have light and dark variants for each category', () => {
      Object.keys(tokens.color).forEach(category => {
        expect(tokens.color[category]).toHaveProperty('light');
        expect(tokens.color[category]).toHaveProperty('dark');
      });
    });
  });

  describe('Color Values', () => {
    const validateOKLCHColor = (value: string) => {
      const oklchRegex = /^oklch\(\d+\.?\d*% \d+\.?\d* \d+\.?\d*( \/ (0|1|0?\.\d+))?\)$/;
      expect(value).toMatch(oklchRegex);

      const matches = value.match(/oklch\((\d+\.?\d*)% (\d+\.?\d*) (\d+\.?\d*)/);
      if (!matches) throw new Error('Invalid OKLCH format');

      const [, lightness, chroma, hue] = matches.map(Number);

      expect(lightness).toBeGreaterThanOrEqual(0);
      expect(lightness).toBeLessThanOrEqual(100);
      expect(chroma).toBeGreaterThanOrEqual(0);
      expect(hue).toBeGreaterThanOrEqual(0);
      expect(hue).toBeLessThanOrEqual(360);
    };

    it('should have valid OKLCH color values', () => {
      const validateColorObject = (obj: any) => {
        if (obj.value && obj.type === 'color') {
          validateOKLCHColor(obj.value);
        }
        Object.values(obj).forEach(value => {
          if (typeof value === 'object' && value !== null) {
            validateColorObject(value);
          }
        });
      };

      validateColorObject(tokens.color);
    });
  });

  describe('Token Properties', () => {
    const validateTokenProperties = (token: ColorToken) => {
      expect(token).toHaveProperty('value');
      expect(token).toHaveProperty('type');
      expect(token.type).toBe('color');
    };

    it('should have required properties for each token', () => {
      const validateObject = (obj: any) => {
        if (obj.value && obj.type) {
          validateTokenProperties(obj);
        }
        Object.values(obj).forEach(value => {
          if (typeof value === 'object' && value !== null) {
            validateObject(value);
          }
        });
      };

      validateObject(tokens.color);
    });
  });

  describe('Theme Consistency', () => {
    it('should have matching properties in light and dark themes', () => {
      Object.keys(tokens.color).forEach(category => {
        const lightKeys = Object.keys(tokens.color[category].light);
        const darkKeys = Object.keys(tokens.color[category].dark);
        expect(lightKeys).toEqual(darkKeys);
      });
    });

    it('should have consistent token structure across themes', () => {
      Object.keys(tokens.color).forEach(category => {
        const lightTokens = tokens.color[category].light;
        const darkTokens = tokens.color[category].dark;

        Object.keys(lightTokens).forEach(tokenKey => {
          expect(lightTokens[tokenKey].type).toBe(darkTokens[tokenKey].type);
        });
      });
    });
  });

  describe('Color Token Naming', () => {
    it('should follow consistent naming patterns', () => {
      const validateNaming = (obj: any, path: string[] = []) => {
        Object.entries(obj).forEach(([key, value]) => {
          if (typeof value === 'object' && value !== null) {
            if ('value' in value && 'type' in value) {
              expect(key).toMatch(/^(default|content|text|muted|subtle|lowest|low|container|high|highest|bright|\d+)$/);
            }
            validateNaming(value, [...path, key]);
          }
        });
      };

      validateNaming(tokens.color);
    });
  });

  describe('Color Token Completeness', () => {
    it('should have all required color variants', () => {
      const requiredVariants = ['default', 'content'];
      const baseVariants = ['100', '200', '300', 'content', 'muted'];

      const roles = ['primary', 'secondary', 'accent', 'neutral', 'info', 'success', 'warning', 'error'];
      const textRoles = roles.filter((role) => role !== 'neutral');

      expect(tokens.color.border.light).toHaveProperty('default');
      expect(tokens.color.border.dark).toHaveProperty('default');
      expect(tokens.color.ring.light).toHaveProperty('default');
      expect(tokens.color.ring.dark).toHaveProperty('default');

      Object.entries(tokens.color).forEach(([category, themes]) => {
        if (!roles.includes(category) && category !== 'base') return;
        if (category === 'base') {
          expect(Object.keys(themes.light)).toEqual(expect.arrayContaining(baseVariants));
          expect(Object.keys(themes.dark)).toEqual(expect.arrayContaining(baseVariants));
        } else {
          if (textRoles.includes(category)) {
            expect(themes.light).toHaveProperty('text');
            expect(themes.dark).toHaveProperty('text');
          }
          expect(Object.keys(themes.light)).toEqual(expect.arrayContaining(requiredVariants));
          expect(Object.keys(themes.dark)).toEqual(expect.arrayContaining(requiredVariants));
        }
      });
    });
  });

  describe('Ixiptla Brand Specific Validations', () => {
    const hue = (value: string) => Number(value.match(/oklch\([\d.]+% [\d.]+ ([\d.]+)\)/)?.[1]);
    const lightness = (value: string) => Number(value.match(/oklch\(([\d.]+)%/)?.[1]);

    const chroma = (value: string) => Number(value.match(/oklch\([\d.]+% ([\d.]+)/)?.[1]);

    it('should use the Vitrina text-on-background inversion for the primary button', () => {
      (['light', 'dark'] as const).forEach((mode) => {
        expect(tokens.color.primary[mode].default.value).toBe(tokens.color.base[mode].content.value);
        expect(tokens.color.primary[mode].content.value).toBe(tokens.color.base[mode]['100'].value);
        expect(chroma(tokens.color.primary[mode].default.value)).toBeLessThan(0.03);
      });
    });

    it('should use jade as the accent in both modes', () => {
      expect(tokens.color.accent.dark.default.value).toBe('oklch(67.8% 0.08 173.2)'); // #5FA893
      expect(tokens.color.accent.light.default.value).toBe('oklch(48.2% 0.07 174)'); // #2C6B5B
      (['light', 'dark'] as const).forEach((mode) => {
        expect(hue(tokens.color.accent[mode].text.value)).toBeGreaterThanOrEqual(170);
        expect(hue(tokens.color.accent[mode].text.value)).toBeLessThanOrEqual(178);
        expect(tokens.color.ring[mode].default.value).toBe(tokens.color.accent[mode].default.value);
      });
    });

    it('should map the Vitrina palette onto the base tokens', () => {
      expect(tokens.color.base.dark['100'].value).toBe('oklch(23.7% 0.004 128.7)'); // #1E1F1D basalto
      expect(tokens.color.base.dark['200'].value).toBe('oklch(27.5% 0.006 121.8)'); // #272825
      expect(tokens.color.base.dark.content.value).toBe('oklch(92.9% 0.017 88)'); // #ECE7DB hueso
      expect(tokens.color.base.dark.muted.value).toBe('oklch(72.2% 0.019 89.4)'); // #AAA598
      expect(tokens.color.border.dark.subtle.value).toBe('oklch(35% 0.007 118.2)'); // #3A3B37
      expect(tokens.color.base.light['100'].value).toBe('oklch(92.3% 0.013 86.8)'); // #E9E5DC estuco
      expect(tokens.color.base.light['200'].value).toBe('oklch(88.3% 0.016 86.4)'); // #DDD8CD
      expect(tokens.color.base.light.content.value).toBe('oklch(25.4% 0.007 118.3)'); // #22231F
      expect(tokens.color.base.light.muted.value).toBe('oklch(45.4% 0.014 84.6)'); // #5A564E
      expect(tokens.color.border.light.subtle.value).toBe('oklch(82.5% 0.019 86.2)'); // #CBC5B8
    });

    it('should expose the stage spotlight and contact shadow in both modes', () => {
      expect(tokens.color.stage.dark['1'].value).toBe('oklch(40.7% 0.01 106.8)'); // #4A4A44
      expect(tokens.color.stage.dark['2'].value).toBe('oklch(29.1% 0.006 121.8)'); // #2B2C29
      expect(tokens.color.stage.light['1'].value).toBe('oklch(100% 0 0)'); // #FFFFFF
      expect(tokens.color.stage.light['2'].value).toBe('oklch(95% 0.01 87.5)'); // #F1EEE7
      expect(tokens.color.shadow.dark.default.value).toBe('oklch(0% 0 0 / 0.55)'); // rgba(0,0,0,.55)
      expect(tokens.color.shadow.light.default.value).toBe('oklch(33% 0.023 77.8 / 0.28)'); // rgba(60,52,40,.28)
    });

    it('should default to a dark basalt canvas in dark and stucco in light', () => {
      expect(lightness(tokens.color.base.dark['100'].value)).toBeLessThan(25);
      expect(lightness(tokens.color.base.light['100'].value)).toBeGreaterThan(90);
      expect(lightness(tokens.color.base.light.content.value)).toBeLessThan(50);
      expect(lightness(tokens.color.base.dark.content.value)).toBeGreaterThan(50);
    });

    it('should provide the tonal surface ladder in both modes', () => {
      const ladder = ['lowest', 'low', 'container', 'high', 'highest', 'bright'];
      expect(Object.keys(tokens.color.surface.light)).toEqual(ladder);
      expect(Object.keys(tokens.color.surface.dark)).toEqual(ladder);
    });

    it('should maintain semantic hues for status colors', () => {
      (['light', 'dark'] as const).forEach((mode) => {
        expect(hue(tokens.color.info[mode].default.value)).toBe(220);
        expect(hue(tokens.color.success[mode].default.value)).toBe(140);
        expect(hue(tokens.color.warning[mode].default.value)).toBe(80);
        expect(hue(tokens.color.error[mode].default.value)).toBeGreaterThanOrEqual(25);
        expect(hue(tokens.color.error[mode].default.value)).toBeLessThanOrEqual(30);
      });
    });
  });
});
