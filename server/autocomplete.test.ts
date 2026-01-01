import { describe, it, expect } from 'vitest';
import { searchCodesSH, chapitresSH, positionsSH } from '../shared/data/codesSH';
import { searchPays, listePays, getPays, paysFrequents } from '../shared/data/pays';

describe('Codes SH Data', () => {
  describe('chapitresSH', () => {
    it('should have all 97 chapters', () => {
      // Les chapitres vont de 01 à 97 (77 n'existe pas dans la nomenclature SH)
      expect(chapitresSH.length).toBeGreaterThanOrEqual(90);
    });

    it('should have valid structure for each chapter', () => {
      chapitresSH.forEach(chapitre => {
        expect(chapitre.code).toBeDefined();
        expect(chapitre.code.length).toBe(2);
        expect(chapitre.description).toBeDefined();
        expect(chapitre.chapitre).toBe(chapitre.code);
      });
    });
  });

  describe('positionsSH', () => {
    it('should have positions with 4-digit codes', () => {
      positionsSH.forEach(position => {
        expect(position.code).toBeDefined();
        expect(position.code.length).toBe(4);
        expect(position.description).toBeDefined();
        expect(position.chapitre).toBeDefined();
        expect(position.chapitre.length).toBe(2);
      });
    });

    it('should have position codes starting with valid chapter codes', () => {
      positionsSH.forEach(position => {
        const chapterCode = position.code.substring(0, 2);
        expect(chapterCode).toBe(position.chapitre);
      });
    });
  });

  describe('searchCodesSH', () => {
    it('should return empty array for empty query', () => {
      const results = searchCodesSH('');
      expect(results).toEqual([]);
    });

    it('should find chapters by code prefix', () => {
      const results = searchCodesSH('01');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].code).toBe('01');
    });

    it('should find positions by code prefix', () => {
      const results = searchCodesSH('8703');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].code).toBe('8703');
    });

    it('should find codes by description keyword', () => {
      const results = searchCodesSH('voiture');
      expect(results.length).toBeGreaterThan(0);
      // Should find chapter 87 or position 8703
      const hasVoiture = results.some(r => 
        r.description.toLowerCase().includes('voiture') ||
        r.keywords?.some(k => k.includes('voiture'))
      );
      expect(hasVoiture).toBe(true);
    });

    it('should find codes by keywords', () => {
      const results = searchCodesSH('café');
      expect(results.length).toBeGreaterThan(0);
      // Should find chapter 09 (Café, thé, maté et épices)
      const hasCafe = results.some(r => r.code === '09' || r.code === '0901');
      expect(hasCafe).toBe(true);
    });

    it('should respect limit parameter', () => {
      const results = searchCodesSH('0', 5);
      expect(results.length).toBeLessThanOrEqual(5);
    });

    it('should prioritize exact code matches', () => {
      const results = searchCodesSH('87');
      expect(results[0].code).toBe('87');
    });
  });
});

describe('Pays Data', () => {
  describe('listePays', () => {
    it('should have a comprehensive list of countries', () => {
      expect(listePays.length).toBeGreaterThan(150);
    });

    it('should have valid structure for each country', () => {
      listePays.forEach(pays => {
        expect(pays.code).toBeDefined();
        expect(pays.code.length).toBe(2);
        expect(pays.code).toBe(pays.code.toUpperCase());
        expect(pays.nom).toBeDefined();
        expect(pays.nom.length).toBeGreaterThan(0);
      });
    });

    it('should include Morocco', () => {
      const maroc = listePays.find(p => p.code === 'MA');
      expect(maroc).toBeDefined();
      expect(maroc?.nom).toBe('Maroc');
    });

    it('should include major trading partners', () => {
      const majorPartners = ['FR', 'ES', 'DE', 'CN', 'US', 'IT'];
      majorPartners.forEach(code => {
        const country = listePays.find(p => p.code === code);
        expect(country).toBeDefined();
      });
    });
  });

  describe('paysFrequents', () => {
    it('should contain frequent trading partners for Morocco', () => {
      expect(paysFrequents).toContain('FR');
      expect(paysFrequents).toContain('ES');
      expect(paysFrequents).toContain('CN');
      expect(paysFrequents).toContain('DE');
    });

    it('should have all codes present in listePays', () => {
      paysFrequents.forEach(code => {
        const country = listePays.find(p => p.code === code);
        expect(country).toBeDefined();
      });
    });
  });

  describe('searchPays', () => {
    it('should return frequent countries for empty query', () => {
      const results = searchPays('');
      expect(results.length).toBeGreaterThan(0);
      // Should return frequent countries
      const allFrequent = results.every(r => paysFrequents.includes(r.code));
      expect(allFrequent).toBe(true);
    });

    it('should find country by exact code', () => {
      const results = searchPays('FR');
      expect(results.length).toBe(1);
      expect(results[0].code).toBe('FR');
      expect(results[0].nom).toBe('France');
    });

    it('should find country by name', () => {
      const results = searchPays('France');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].code).toBe('FR');
    });

    it('should find country by partial name', () => {
      const results = searchPays('Alle');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].code).toBe('DE');
    });

    it('should find country by keyword', () => {
      const results = searchPays('usa');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].code).toBe('US');
    });

    it('should prioritize frequent countries in results', () => {
      const results = searchPays('a');
      // Check that frequent countries appear before non-frequent ones
      const frequentResults = results.filter(r => paysFrequents.includes(r.code));
      const nonFrequentResults = results.filter(r => !paysFrequents.includes(r.code));
      
      if (frequentResults.length > 0 && nonFrequentResults.length > 0) {
        const firstFrequentIndex = results.findIndex(r => paysFrequents.includes(r.code));
        const firstNonFrequentIndex = results.findIndex(r => !paysFrequents.includes(r.code));
        expect(firstFrequentIndex).toBeLessThan(firstNonFrequentIndex);
      }
    });

    it('should respect limit parameter', () => {
      const results = searchPays('a', 5);
      expect(results.length).toBeLessThanOrEqual(5);
    });

    it('should be case insensitive', () => {
      const results1 = searchPays('france');
      const results2 = searchPays('FRANCE');
      const results3 = searchPays('France');
      
      expect(results1[0].code).toBe(results2[0].code);
      expect(results2[0].code).toBe(results3[0].code);
    });
  });

  describe('getPays', () => {
    it('should return country for valid code', () => {
      const pays = getPays('FR');
      expect(pays).toBeDefined();
      expect(pays?.nom).toBe('France');
    });

    it('should be case insensitive', () => {
      const pays1 = getPays('fr');
      const pays2 = getPays('FR');
      expect(pays1).toEqual(pays2);
    });

    it('should return undefined for invalid code', () => {
      const pays = getPays('XX');
      expect(pays).toBeUndefined();
    });
  });
});
