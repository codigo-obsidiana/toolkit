/* eslint-disable @typescript-eslint/no-explicit-any */
import fontTokens from './font.tokens.json' assert { type: 'json' };

describe('Ixiptla Font Tokens', () => {
  describe('Structure', () => {
    it('should have a font object', () => {
      expect(fontTokens).toHaveProperty('font');
    });

    it('should have family and weight properties', () => {
      const { font } = fontTokens;
      expect(font).toHaveProperty('family');
      expect(font).toHaveProperty('weight');
    });
  });

  describe('Font Family Tokens', () => {
    it('should only define the headers and base families (Vitrina has no label family)', () => {
      const { family } = fontTokens.font;
      expect(Object.keys(family)).toEqual(['headers', 'base']);
    });

    it('should use Bodoni Moda for headers and Public Sans for text', () => {
      const { family } = fontTokens.font;

      expect(family.headers).toEqual({
        value: ['Bodoni Moda', 'ui-serif', 'Georgia', 'serif'],
        type: 'fontFamily',
      });

      expect(family.base).toEqual({
        value: ['Public Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        type: 'fontFamily',
      });
    });

    it('should include proper fallback fonts', () => {
      const { family } = fontTokens.font;

      expect(family.headers.value).toEqual(expect.arrayContaining(['ui-serif', 'Georgia', 'serif']));
      expect(family.base.value).toEqual(expect.arrayContaining(['ui-sans-serif', 'system-ui', 'sans-serif']));
    });
  });

  describe('Font Weight Tokens', () => {
    it('should set Bodoni Moda display weights to 400 and 500', () => {
      const { weight } = fontTokens.font;
      expect(weight.headers.default).toEqual({ value: '400', type: 'fontWeight' });
      expect(weight.headers.medium).toEqual({ value: '500', type: 'fontWeight' });
    });

    it('should only expose the Public Sans weights the site loads (400/500/600)', () => {
      const { weight } = fontTokens.font;
      expect(Object.keys(weight.base)).toEqual(['regular', 'medium', 'semibold']);
      expect(weight.base.regular.value).toBe('400');
      expect(weight.base.medium.value).toBe('500');
      expect(weight.base.semibold.value).toBe('600');
    });

    it('should keep every weight a fontWeight multiple of 100', () => {
      const { weight } = fontTokens.font;
      [...Object.values(weight.headers), ...Object.values(weight.base)].forEach((token: any) => {
        expect(token.type).toBe('fontWeight');
        const numeric = parseInt(token.value, 10);
        expect(numeric).toBeGreaterThanOrEqual(100);
        expect(numeric).toBeLessThanOrEqual(900);
        expect(numeric % 100).toBe(0);
      });
    });

    it('should maintain a consistent weight hierarchy', () => {
      const { weight } = fontTokens.font;
      const [regular, medium, semibold] = [weight.base.regular, weight.base.medium, weight.base.semibold].map((t) =>
        parseInt(t.value, 10)
      );
      expect(regular).toBeLessThan(medium);
      expect(medium).toBeLessThan(semibold);
    });
  });
});
