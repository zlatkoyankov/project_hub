import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot } from '@angular/router';
import { CALCULATORS, checkedIsoFor, formatChecked, SOURCES_CHECKED, SOURCES_CHECKED_ISO } from '../data/calculators';
import { SeoService, SITE_BASE_URL } from './seo.service';

function snapshot(segments: string[], data: Record<string, unknown>, title: string): ActivatedRouteSnapshot {
  const route = {
    title,
    data,
    firstChild: null,
    url: segments.map((path) => ({ path })),
  } as unknown as ActivatedRouteSnapshot;
  (route as { pathFromRoot: ActivatedRouteSnapshot[] }).pathFromRoot = [route];
  return route;
}

describe('SeoService', () => {
  const document = () => TestBed.inject(DOCUMENT);

  it('emits canonical, social tags and linked structured data for a calculator', () => {
    TestBed.inject(SeoService).updateFromRoute(
      snapshot(['gravel-calculator'], { description: 'Gravel estimates.' }, 'Gravel Calculator | BuildCalc'),
    );
    const doc = document();
    expect(doc.title).toBe('Gravel Calculator | BuildCalc');
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`${SITE_BASE_URL}/gravel-calculator/`);
    expect(doc.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(`${SITE_BASE_URL}/images/gravel.webp`);
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('index, follow');
    const json = JSON.parse(doc.getElementById('buildcalc-json-ld')!.textContent!) as {
      '@type': string;
      name?: string;
      dateModified?: string;
      author?: { name: string };
    }[];
    expect(json.map((item) => item['@type'])).toEqual(['WebApplication', 'FAQPage', 'BreadcrumbList']);
    expect(json[0].dateModified).toBe(checkedIsoFor(CALCULATORS.find((item) => item.slug === 'gravel-calculator')!));
    expect(json[0].author?.name).toBe('Zlatko Yankov');
  });

  it('uses a calculator\'s own checked date when it has one, and shows it in words', () => {
    const gravel = CALCULATORS.find((item) => item.slug === 'gravel-calculator')!;
    expect(checkedIsoFor({ ...gravel, checkedIso: undefined })).toBe(SOURCES_CHECKED_ISO);
    expect(checkedIsoFor({ ...gravel, checkedIso: '2026-11-15' })).toBe('2026-11-15');
    expect(formatChecked('2026-11-15')).toBe('15 November 2026');
  });

  it('shows the checked date in words', () => {
    expect(SOURCES_CHECKED_ISO).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(SOURCES_CHECKED).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
  });

  it('gives a guide the checked date of its calculator', () => {
    const seo = TestBed.inject(SeoService);
    seo.updateFromRoute(snapshot(['guides', 'laminate-flooring-calculator-guide'], { description: 'Laminate.' }, 'Laminate guide | BuildCalc'));
    const json = JSON.parse(document().getElementById('buildcalc-json-ld')!.textContent!) as { '@type': string; dateModified?: string }[];
    const article = json.find((item) => item['@type'] === 'Article')!;
    expect(article.dateModified).toBe(checkedIsoFor(CALCULATORS.find((item) => item.slug === 'laminate-flooring-calculator')!));
  });

  it('names section breadcrumbs and drops canonical for noindex pages', () => {
    const seo = TestBed.inject(SeoService);
    seo.updateFromRoute(snapshot(['guides', 'tile-calculator-guide'], { description: 'Tile.' }, 'Tile estimating guide | BuildCalc'));
    const crumbs = JSON.parse(document().getElementById('buildcalc-json-ld')!.textContent!) as { itemListElement?: { name: string }[] }[];
    const breadcrumb = crumbs.find((item) => item.itemListElement)!;
    expect(breadcrumb.itemListElement!.map((item) => item.name)).toEqual(['Home', 'Material guides', 'Tile estimating guide']);

    seo.updateFromRoute(snapshot(['missing'], { noindex: true, description: 'x' }, 'Page not found | BuildCalc'));
    expect(document().querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
    expect(document().querySelector('link[rel="canonical"]')).toBeNull();
    expect(document().getElementById('buildcalc-json-ld')).toBeNull();
  });
});
