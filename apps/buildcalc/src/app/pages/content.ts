import { Component, inject } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { GUIDES, Guide } from '../data/guides';
import { MaterialArtComponent } from '../shared/material-art.component';
import { ARTICLES, CALCULATORS, SOURCES_CHECKED, checkedIsoFor, formatChecked } from '../data/calculators';

interface ContentSection {
  title: string;
  paragraphs: string[];
}

interface PageContent {
  title: string;
  kicker: string;
  intro: string;
  sections: ContentSection[];
}

const PAGES: Record<string, PageContent> = {
  about: {
    title: 'About BuildCalc', kicker: 'PLAN SMARTER',
    intro: 'BuildCalc is an independent project by Zlatko Yankov, based in Bulgaria, that helps people make an initial materials plan for common home improvement and construction jobs.',
    sections: [
      { title: 'What the calculators do', paragraphs: ['BuildCalc has calculators for gravel, paint, tile, concrete, square footage, mulch, laminate flooring, drywall, tile adhesive and grout, wallpaper, screed and plaster, insulation boards, and bricks and blocks. Calculations run in your browser and do not require an account. Your measurements are not sent to a BuildCalc application server.', 'Each calculator shows its calculation method, an example, and important limitations. The calculation functions are covered by automated tests; the tests check expected results and input validation, but cannot account for every product or job-site condition.'] },
      { title: 'Where the numbers come from', paragraphs: ['Every default rate, such as paint coverage, gravel density, adhesive consumption or the number of bricks per square meter, comes from a manufacturer’s datasheet, a standard, a university extension service or a reputable trade source. Each calculator that uses such a rate links its sources under the result, together with the date they were last checked, and shows the formula it uses.', 'Change any default to the number on your product’s label or your supplier’s quote and the result follows it.'] },
      { title: 'How a number gets onto a page', paragraphs: ['Before a calculator goes live, each default is traced to a source: a manufacturer datasheet, a standard, an extension service or a trade article. When the best available figure is a range, the page shows the range and says which end the default uses. If a source cannot be found for a number, the number is not published.', 'A number that is our own estimate, such as a middle value between two published figures, is labelled as an estimate on the page. Every source list carries a checked date, and that date is also the last-modified date the page reports to search engines. When sources are re-checked the date moves; when a source changes, the default and the worked example change together.'] },
      { title: 'What the tests cover', paragraphs: ['Each calculator is built around a worked example done by hand first, and the automated tests must reproduce it. If the code and the hand calculation disagree, the code is wrong until shown otherwise. The tests check the arithmetic, rounding up to whole packs and input validation. They cannot check that your product matches the default, which is why every default can be overridden.'] },
      { title: 'Rounding and waste', paragraphs: ['Materials are sold in whole units, so results round up: 6.94 boxes means 7 boxes. Waste allowances are a separate input, and the defaults are the common middle figure retailers quote. Raise the allowance for small rooms, many cuts, large-format tile or diagonal layouts, and keep a few extra units from the same batch for later repairs.'] },
      { title: 'How to use an estimate', paragraphs: ['Treat results as a starting point for planning. Product coverage, material density, packaging, layout, cutting, site preparation, and waste vary. Check manufacturer instructions and confirm quantities with your supplier before ordering.', 'BuildCalc does not provide structural design, building-code advice, a supplier quote, or professional construction advice. For safety or structural decisions, consult a qualified professional.'] },
      { title: 'Feedback', paragraphs: ['If you find an error, have a question, or want to suggest a calculator, email hello@zyankov.eu. Include the calculator name and enough detail to reproduce the issue; please do not include sensitive information.', 'When a reported error checks out, the number is fixed, the checked date is updated and, if the error came from a source, the source is replaced.'] },
    ],
  },
};

/** Guides that belong together (same job or next step). Each guide links to these under its own text. */
export const RELATED_GUIDES: Record<string, string[]> = {
  'gravel-calculator-guide': ['concrete-calculator-guide', 'mulch-calculator-guide', 'square-footage-calculator-guide'],
  'paint-calculator-guide': ['wallpaper-calculator-guide', 'drywall-calculator-guide', 'square-footage-calculator-guide'],
  'tile-calculator-guide': ['tile-adhesive-grout-calculator-guide', 'screed-plaster-calculator-guide', 'laminate-flooring-calculator-guide'],
  'concrete-calculator-guide': ['gravel-calculator-guide', 'brick-block-calculator-guide', 'screed-plaster-calculator-guide'],
  'square-footage-calculator-guide': ['laminate-flooring-calculator-guide', 'paint-calculator-guide', 'tile-calculator-guide'],
  'mulch-calculator-guide': ['gravel-calculator-guide', 'square-footage-calculator-guide', 'concrete-calculator-guide'],
  'laminate-flooring-calculator-guide': ['screed-plaster-calculator-guide', 'tile-calculator-guide', 'square-footage-calculator-guide'],
  'drywall-calculator-guide': ['paint-calculator-guide', 'insulation-board-calculator-guide', 'brick-block-calculator-guide'],
  'tile-adhesive-grout-calculator-guide': ['tile-calculator-guide', 'screed-plaster-calculator-guide', 'laminate-flooring-calculator-guide'],
  'wallpaper-calculator-guide': ['paint-calculator-guide', 'drywall-calculator-guide', 'square-footage-calculator-guide'],
  'screed-plaster-calculator-guide': ['laminate-flooring-calculator-guide', 'tile-calculator-guide', 'concrete-calculator-guide'],
  'insulation-board-calculator-guide': ['brick-block-calculator-guide', 'drywall-calculator-guide', 'paint-calculator-guide'],
  'brick-block-calculator-guide': ['insulation-board-calculator-guide', 'concrete-calculator-guide', 'drywall-calculator-guide'],
}

@Component({
  standalone: true,
  imports: [RouterLink, MaterialArtComponent],
  templateUrl: './content.html',
})
export class ContentPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly pageKey = this.route.snapshot.paramMap.get('slug') ?? this.route.snapshot.data['contentKey'] as string;
  protected readonly guides = GUIDES;
  protected readonly isGuideIndex = this.pageKey === 'guides';
  protected readonly guide: Guide | undefined = GUIDES.find((item) => item.slug === this.pageKey);
  /** A guide cites its calculator's sources, so it shows that calculator's checked date. */
  protected readonly sourcesChecked = (() => {
    const calculator = CALCULATORS.find((item) => item.slug === this.guide?.calculatorSlug);
    return calculator ? formatChecked(checkedIsoFor(calculator)) : SOURCES_CHECKED;
  })();
  /** The hub article that walks through the same calculation in plain language. */
  protected readonly article = this.guide ? ARTICLES[this.guide.calculatorSlug] : undefined;
  protected readonly relatedGuides: Guide[] = (RELATED_GUIDES[this.pageKey] ?? []).flatMap((slug) => GUIDES.filter((item) => item.slug === slug));
  protected readonly page: PageContent = this.guide
    ? { title: this.guide.title, kicker: this.guide.kicker, intro: this.guide.intro, sections: this.guide.sections }
    : this.isGuideIndex
      ? { title: 'Material guides', kicker: 'PROJECT KNOW-HOW', intro: 'Understand the assumptions behind common material estimates and learn what to confirm before placing an order.', sections: [] }
      : PAGES[this.pageKey] ?? PAGES['about'];
  protected readonly bannerImage = `url(images/${this.guide?.kind ?? 'hero'}.webp)`;
}
