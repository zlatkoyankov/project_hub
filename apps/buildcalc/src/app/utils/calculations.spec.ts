import {
  calculateAdhesive, TROWEL_NOTCHES, calculateArea, calculateInsulation, calculateMasonry, MASONRY_UNITS, masonryPerSquareFoot, calculateScreed, calculateWallpaper, calculateConcrete, calculateDrywall, estimateFraming, groutPerSquareMeter, suggestedNotch, calculateFlooring, calculateGravel, calculateMulch, calculatePaint, calculateTile,
} from './calculations';
import { CALCULATORS } from '../data/calculators';

describe('calculation utilities', () => {
  it('converts gravel volume and density to tons', () => {
    const result = calculateGravel({
      length: 20, width: 10, depth: 3, density: 2700, waste: 10, price: 0, priceUnit: 0,
    });
    const volume = result.rows.find((row) => row.label === 'Volume with waste');
    const tons = result.rows.find((row) => row.label === 'Estimated weight');
    expect(volume?.value).toBeCloseTo(2.04, 2);
    expect(tons?.value).toBeCloseTo(2.75, 2);
  });

  it('computes paint coverage and rounds gallons up', () => {
    const result = calculatePaint({
      width: 12, height: 8, openings: 20, coats: 2, coverage: 350, waste: 0, price: 40,
    });
    const gallons = result.rows.find((row) => row.label === 'Estimated paint');
    const purchase = result.rows.find((row) => row.label === 'Whole-gallon purchase');
    const cost = result.rows.find((row) => row.label === 'Estimated cost');
    expect(gallons?.value).toBeCloseTo(0.4342857, 6);
    expect(purchase?.value).toBe(1);
    expect(cost?.value).toBe(40);
  });

  it('computes tile quantities and rounds packages', () => {
    const result = calculateTile({
      length: 10, width: 12, tileLength: 12, tileWidth: 12, grout: 0.125, waste: 10, boxSize: 10, price: 0, priceUnit: 0,
    });
    const tiles = result.rows.find((row) => row.label === 'Estimated tiles');
    const boxes = result.rows.find((row) => row.label === 'Estimated boxes');
    expect(tiles?.value).toBeGreaterThanOrEqual(130);
    expect(boxes?.value).toBe(Math.ceil((tiles?.value ?? 0) / 10));
  });

  it('converts concrete cubic feet to cubic yards', () => {
    const result = calculateConcrete({
      length: 10, width: 10, depth: 4, waste: 0, price: 0,
    });
    const cubicFeet = result.rows.find((row) => row.label === 'Volume');
    const cubicYards = result.rows.find((row) => row.label === 'Volume before waste');
    expect(cubicFeet?.value).toBeCloseTo(33.3333, 3);
    expect(cubicYards?.value).toBeCloseTo(1.2346, 3);
  });

  it('totals square footage across multiple rooms', () => {
    const result = calculateArea([
      { length: 12, width: 10, unit: 'ft' },
      { length: 120, width: 120, unit: 'in' },
    ]);
    const combined = result.rows.find((row) => row.label === 'Combined area');
    expect(combined?.value).toBeCloseTo(220, 4);
  });

  it('converts mulch depth to cubic yards', () => {
    const result = calculateMulch({
      length: 10, width: 10, depth: 3, waste: 10, price: 0,
    });
    const cubicYards = result.rows.find((row) => row.label === 'Volume with waste');
    expect(cubicYards?.value).toBeCloseTo(1.0185, 3);
  });

  it('applies waste allowance consistently', () => {
    const noWaste = calculateConcrete({ length: 10, width: 10, depth: 4, waste: 0, price: 0 });
    const withWaste = calculateConcrete({ length: 10, width: 10, depth: 4, waste: 10, price: 0 });
    const base = noWaste.rows.find((row) => row.label === 'Volume before waste')?.value ?? 0;
    const adjusted = withWaste.rows.find((row) => row.label === 'Volume with waste')?.value ?? 0;
    expect(adjusted).toBeCloseTo(base * 1.1, 6);
  });

  it('normalizes metric measurements before estimating', () => {
    const imperial = calculateConcrete({ length: 10, width: 10, depth: 4, waste: 0, price: 0 });
    const metric = calculateConcrete({
      length: 3.048, width: 3.048, depth: 10.16, waste: 0, price: 0, dimensionUnit: 2, depthUnit: 3,
    });
    const imperialVolume = imperial.rows.find((row) => row.label === 'Volume before waste')?.value;
    const metricVolume = metric.rows.find((row) => row.label === 'Volume before waste')?.value;
    expect(metricVolume).toBeCloseTo(imperialVolume ?? 0, 6);
  });

  it('supports metric gravel density and paint coverage inputs', () => {
    const gravel = calculateGravel({
      length: 6.096, width: 3.048, depth: 7.62, density: 1600, waste: 10,
      dimensionUnit: 2, depthUnit: 3, densityUnit: 1,
    });
    const volume = gravel.rows.find((row) => row.label === 'Volume with waste')?.value;
    const weight = gravel.rows.find((row) => row.label === 'Estimated weight')?.value;
    expect(volume).toBeCloseTo(2.04, 2);
    expect(weight).toBeCloseTo(2.75, 1);

    const paint = calculatePaint({
      width: 3.6576, height: 2.4384, openings: 1.858, coats: 2,
      coverage: 8.59, waste: 0, dimensionUnit: 2, openingsUnit: 2, coverageUnit: 1,
    });
    const gallons = paint.rows.find((row) => row.label === 'Estimated paint')?.value;
    expect(gallons).toBeCloseTo(0.434, 2);
  });

  it('throws for zero, negative, missing, or invalid inputs', () => {
    expect(() => calculateConcrete({ length: 0, width: 10, depth: 4, waste: 0, price: 0 })).toThrow();
    expect(() => calculatePaint({ width: 10, height: 8, openings: 1000, coats: 2, coverage: 350, waste: 0, price: 0 })).toThrow();
    expect(() => calculateArea([{ length: -2, width: 5, unit: 'ft' }])).toThrow();
    expect(() => calculateMulch({ length: 10, width: 10, depth: Number.NaN, waste: 0, price: 0 })).toThrow();
  });

  it('reports a metric paint purchase in whole liters that matches the cost basis', () => {
    const result = calculatePaint({
      width: 12, height: 8, openings: 0, coats: 2, coverage: 350, waste: 0, price: 10, metricPrice: true,
    });
    const purchase = result.rows.find((row) => row.label === 'Whole-liter purchase');
    const cost = result.rows.find((row) => row.label === 'Estimated cost');
    expect(purchase?.value).toBe(3);
    expect(purchase?.unit).toBe('L');
    expect(cost?.value).toBe(30);
    expect(result.rows.some((row) => row.label === 'Whole-gallon purchase')).toBe(false);
  });

  it('rejects pricing by the box without a box size and negative box sizes', () => {
    const base = { length: 10, width: 12, tileLength: 12, tileWidth: 12, grout: 0.125, waste: 10 };
    expect(() => calculateTile({ ...base, boxSize: 0, price: 5, priceUnit: 1 })).toThrow(/tiles per box/i);
    expect(() => calculateTile({ ...base, boxSize: -4 })).toThrow();
    expect(calculateTile({ ...base, boxSize: 10, price: 5, priceUnit: 1 }).rows.find((row) => row.label === 'Estimated material cost')?.value).toBe(65);
  });

  it('converts centimeter and millimeter inputs to the same estimate as inches', () => {
    const inches = calculateTile({ length: 10, width: 12, tileLength: 12, tileWidth: 12, grout: 0.125, waste: 0 });
    const millimeters = calculateTile({
      length: 10, width: 12, tileLength: 304.8, tileWidth: 304.8, grout: 3.175, waste: 0, tileUnit: 4, groutUnit: 4,
    });
    expect(millimeters.rows.find((row) => row.label === 'Estimated tiles')?.value)
      .toBe(inches.rows.find((row) => row.label === 'Estimated tiles')?.value);
  });

  it('rounds laminate up to whole boxes after waste', () => {
    const result = calculateFlooring({ length: 14, width: 12, waste: 10, boxArea: 20 });
    expect(result.rows.find((row) => row.label === 'Floor area')?.value).toBeCloseTo(168, 6);
    expect(result.rows.find((row) => row.label === 'Area with waste')?.value).toBeCloseTo(184.8, 6);
    expect(result.rows.find((row) => row.label === 'Boxes needed')?.value).toBe(10);
    expect(result.rows.find((row) => row.label === 'Flooring in those boxes')?.value).toBeCloseTo(200, 6);
  });

  it('reads metric laminate inputs', () => {
    // 4 m × 3 m = 12 m², +10% = 13.2 m², boxes of 2.2 m² → exactly 6 boxes.
    const result = calculateFlooring({ length: 4, width: 3, waste: 10, boxArea: 2.2, dimensionUnit: 2, boxAreaUnit: 2 });
    expect(result.rows.find((row) => row.label === 'Boxes needed')?.value).toBe(6);
  });

  it('adds studs, tracks and finishing supplies to the drywall estimate', () => {
    const result = calculateDrywall({ length: 12, width: 10, height: 8, openings: 21, includeCeiling: false, sheetSize: 0, waste: 10, supplies: true, studSpacing: 16, spacingUnit: 1, studLength: 8 });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value;
    // 12 ft wall: 9 spaces of 16 in + 1 = 10 studs; 10 ft wall: 8 + 1 = 9; two of each.
    expect(row('Studs')).toBe(38);
    expect(row('Stud pieces to buy')).toBe(38);
    expect(row('Floor and ceiling track')).toBeCloseTo(96.8);
    expect(row('Track pieces to buy')).toBe(13);
    expect(row('Drywall screws')).toBe(331);
    expect(row('Joint tape')).toBeCloseTo(331 * 0.37);
    expect(row('Joint compound')).toBe(1);
  });

  it('works out framing in metric, with studs taller than one piece', () => {
    const framing = estimateFraming(4 * 3.280839895, 3.5 * 3.280839895, 3.2 * 3.280839895, 0.6 * 3.280839895, 3 * 3.280839895, 0);
    expect(framing.studs).toBe(2 * (7 + 1) + 2 * (6 + 1));
    expect(framing.studPieces).toBe(framing.studs * 2);
  });

  it('counts drywall sheets for walls, minus openings, plus ceiling when asked', () => {
    const walls = calculateDrywall({ length: 12, width: 10, height: 8, openings: 21, includeCeiling: false, sheetSize: 0, waste: 10 });
    expect(walls.rows.find((row) => row.label === 'Wall area')?.value).toBeCloseTo(352, 6);
    expect(walls.rows.find((row) => row.label === 'Area to cover')?.value).toBeCloseTo(331, 6);
    expect(walls.rows.find((row) => row.label === 'Sheets needed')?.value).toBe(12);
    const withCeiling = calculateDrywall({ length: 12, width: 10, height: 8, openings: 21, includeCeiling: true, sheetSize: 0, waste: 10 });
    expect(withCeiling.rows.find((row) => row.label === 'Ceiling area')?.value).toBeCloseTo(120, 6);
    expect(withCeiling.rows.find((row) => row.label === 'Sheets needed')?.value).toBe(16);
  });

  it('rejects openings larger than the walls', () => {
    expect(() => calculateDrywall({ length: 2, width: 2, height: 2, openings: 100, includeCeiling: false, sheetSize: 0, waste: 0 })).toThrow();
  });

  it('adds baseboard pieces, corners, end caps and connectors for laminate', () => {
    const result = calculateFlooring({
      length: 14, width: 12, waste: 10, boxArea: 20,
      baseboards: true, doorways: 1, doorWidth: 3, pieceLength: 8, insideCorners: 4, outsideCorners: 0, transitions: 1,
    });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value;
    expect(row('Room perimeter')).toBeCloseTo(52, 6);
    expect(row('Baseboard length')).toBeCloseTo(53.9, 6);
    expect(row('Baseboard pieces')).toBe(7);
    expect(row('Inside corners')).toBe(4);
    expect(row('Outside corners')).toBeUndefined();
    expect(row('End caps')).toBe(2);
    expect(row('Connectors')).toBe(4);
    expect(row('Transition strips')).toBe(1);
    expect(result.summary).toContain('7 baseboard pieces');
  });

  it('leaves trim out when baseboards are off', () => {
    const result = calculateFlooring({ length: 14, width: 12, waste: 10, boxArea: 20, baseboards: false });
    expect(result.rows.some((item) => item.label === 'Baseboard pieces')).toBe(false);
  });

  it('works out grout per m² with the manufacturers’ formula', () => {
    // 300 × 300 mm tile, 4 mm joint, 10 mm deep: 0.426 kg/m² (the worked example tilers use).
    expect(groutPerSquareMeter(300, 300, 4, 10)).toBeCloseTo(0.4267, 3);
  });

  it('picks the trowel notch from the tile size', () => {
    expect(suggestedNotch(10)).toBe(0);
    expect(suggestedNotch(20)).toBe(2);
    expect(suggestedNotch(30.48)).toBe(3);
    expect(suggestedNotch(60)).toBe(4);
  });

  it('estimates adhesive and grout bags in metric', () => {
    const result = calculateAdhesive({ surfaceArea: 12, openingsUnit: 2, tileLength: 600, tileWidth: 600, tileThickness: 10, tileUnit: 4, grout: 3, groutUnit: 4, notch: -1, waste: 10, adhesiveBag: 25, groutBag: 5, weightUnit: 1 });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value ?? 0;
    expect(row('Trowel notch')).toBe(12);
    expect(row('Tile adhesive') * 0.45359237).toBeCloseTo(12 * 1.1 * 4.8, 3);
    expect(row('Adhesive bags')).toBe(3);
    expect(row('Grout') * 0.45359237).toBeCloseTo(12 * 1.1 * 0.16, 3);
    expect(row('Grout bags')).toBe(1);
  });

  it('estimates adhesive and grout bags in US units', () => {
    const result = calculateAdhesive({ surfaceArea: 120, openingsUnit: 0, tileLength: 12, tileWidth: 12, tileThickness: 0.375, tileUnit: 1, grout: 0.125, groutUnit: 1, notch: -1, waste: 10, adhesiveBag: 50, groutBag: 25, weightUnit: 0 });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value ?? 0;
    expect(row('Trowel notch')).toBe(10);
    expect(row('Adhesive bags')).toBe(3);
    expect(row('Grout bags')).toBe(1);
  });

  it('counts wallpaper rolls by strips', () => {
    const result = calculateWallpaper({ length: 12, width: 10, height: 8, openings: 21, rollWidth: 20.5, rollLength: 33, patternRepeat: 0, rollUnit: 1 });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value;
    // 44 ft of wall minus 21 sq ft ÷ 8 ft of openings = 41.4 ft ÷ 20.5 in = 25 strips; 33 ft ÷ 8 ft 4 in = 3 per roll.
    expect(row('Strips needed')).toBe(25);
    expect(row('Strips per roll')).toBe(3);
    expect(row('Rolls needed')).toBe(9);
  });

  it('rounds wallpaper strips up to whole pattern repeats, in metric', () => {
    const result = calculateWallpaper({ length: 4, width: 3.5, height: 2.6, openings: 1.8, rollWidth: 53, rollLength: 10.05, patternRepeat: 64, dimensionUnit: 2, openingsUnit: 2, rollUnit: 3 });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value ?? 0;
    expect(row('Strips needed')).toBe(27);
    // 2.6 m in 0.64 m repeats is 3.2 m, plus 10 cm trim.
    expect(row('Strip length') * 0.3048).toBeCloseTo(3.2 + 0.1016, 3);
    expect(row('Strips per roll')).toBe(3);
    expect(row('Rolls needed')).toBe(9);
  });

  it('estimates screed bags from area, thickness and consumption per mm', () => {
    // 15 m² × 40 mm × 2.0 kg/m²/mm = 1,200 kg, + 10% = 1,320 kg = 53 bags of 25 kg.
    const result = calculateScreed({ surfaceArea: 15, thickness: 40, material: 0, waste: 10, bagSize: 25, openingsUnit: 2, depthUnit: 4, weightUnit: 1 });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value ?? 0;
    expect(row('Dry mix') * 0.45359237).toBeCloseTo(1320, 3);
    expect(row('Bags')).toBe(53);
    expect(row('Volume') * 0.0283168466).toBeCloseTo(0.6, 3);
  });

  it('uses a custom consumption and US units for screed', () => {
    // 100 sq ft at 1/4 in of leveler at 1.6 kg/m²/mm, no waste, in 50 lb bags.
    const result = calculateScreed({ surfaceArea: 100, thickness: 0.25, material: 1, consumption: 1.6, waste: 0, bagSize: 50, openingsUnit: 0, depthUnit: 1, weightUnit: 0 });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value ?? 0;
    const kg = (100 / 10.7639104) * 6.35 * 1.6;
    expect(row('Dry mix') * 0.45359237).toBeCloseTo(kg, 3);
    expect(row('Bags')).toBe(Math.ceil(kg / (50 * 0.45359237)));
  });

  it('counts insulation boards and EIFS supplies', () => {
    // 100 m² of wall minus 15 m² of openings = 85 m²; +5% = 89.25 m² ÷ 0.5 m² = 179 boards.
    const result = calculateInsulation({ surfaceArea: 100, openings: 15, board: 2, thickness: 10, waste: 5, supplies: true, openingsUnit: 2, depthUnit: 3 });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value ?? 0;
    expect(row('Boards')).toBe(179);
    expect(row('Insulation volume') * 0.0283168466).toBeCloseTo(179 * 0.5 * 0.1, 3);
    expect(row('Board adhesive') * 0.45359237).toBeCloseTo(85 * 5, 3);
    expect(row('Base coat') * 0.45359237).toBeCloseTo(85 * 4, 3);
    expect(row('Reinforcing mesh') * 0.09290304).toBeCloseTo(93.5, 3);
    expect(row('Anchors')).toBe(510);
  });

  it('matches the usual units per area for bricks and blocks', () => {
    const perM2 = (index: number) => masonryPerSquareFoot(MASONRY_UNITS[index]).units * 10.7639104;
    // 8 × 2-5/8 in with joints; 6.75 is quoted for 3 courses in 8 in.
    expect(masonryPerSquareFoot(MASONRY_UNITS[0]).units).toBeCloseTo(6.86, 2);
    expect(masonryPerSquareFoot(MASONRY_UNITS[1]).units).toBeCloseTo(1.125, 3);
    expect(perM2(4)).toBeCloseTo(10.7, 1);
    expect(perM2(5)).toBeCloseTo(8, 1);
  });

  it('works out mortar close to the Brick Industry Association figure', () => {
    // BIA: about 7.5 cu ft of mortar per 1,000 modular bricks with 3/8 in joints.
    const rate = masonryPerSquareFoot(MASONRY_UNITS[0]);
    expect((rate.mortar / rate.units) * 1000).toBeGreaterThan(7);
    expect((rate.mortar / rate.units) * 1000).toBeLessThan(9);
  });

  it('counts bricks and mortar bags for a metric wall', () => {
    // 10 m × 2.8 m wall minus 4 m² openings = 24 m² of 12 cm solid brick wall.
    const result = calculateMasonry({ length: 10, height: 2.8, openings: 4, unit: 2, waste: 5, mortarYield: 16, dimensionUnit: 2, openingsUnit: 2, yieldUnit: 1 });
    const row = (label: string) => result.rows.find((item) => item.label === label)?.value ?? 0;
    const perM2 = 1 / (0.26 * 0.075);
    expect(row('Bricks or blocks')).toBe(Math.ceil(24 * perM2 * 1.05));
    const litres = row('Mortar') * 28.3168466;
    expect(litres / 24 / 1.05).toBeCloseTo(0.12 * 0.01 / 0.075 * 1000 + perM2 * 0.065 * 0.01 * 0.12 * 1000, 1);
    expect(row('Mortar bags')).toBe(Math.ceil(litres / 16));
  });
});

describe('UK bricks and packs', () => {
  it('gives about 60 UK bricks and 10 UK blocks per m²', () => {
    const uk = MASONRY_UNITS.findIndex((unit) => unit.label.startsWith('UK brick'));
    const block = MASONRY_UNITS.findIndex((unit) => unit.label.startsWith('UK concrete block'));
    expect(masonryPerSquareFoot(MASONRY_UNITS[uk]).units * 10.7639104).toBeCloseTo(1 / (0.225 * 0.075), 6);
    expect(masonryPerSquareFoot(MASONRY_UNITS[block]).units * 10.7639104).toBeCloseTo(1 / (0.45 * 0.225), 6);
  });

  it('rounds up to whole packs', () => {
    const uk = MASONRY_UNITS.findIndex((unit) => unit.label.startsWith('UK brick'));
    // 5 m × 2.4 m = 12 m² at 59.26 per m² with 5% waste = 747 bricks; packs of 500 → 2 packs.
    const rows = calculateMasonry({ length: 5, height: 2.4, openings: 0, unit: uk, waste: 5, mortarYield: 16, packSize: 500, dimensionUnit: 2, openingsUnit: 2, yieldUnit: 1 }).rows;
    const value = (label: string) => rows.find((row) => row.label === label)?.value;
    expect(value('Bricks or blocks')).toBe(Math.ceil(12 / (0.225 * 0.075) * 1.05));
    expect(value('Packs')).toBe(2);
    const without = calculateMasonry({ length: 5, height: 2.4, openings: 0, unit: uk, waste: 5, mortarYield: 16, dimensionUnit: 2, openingsUnit: 2, yieldUnit: 1 }).rows;
    expect(without.some((row) => row.label === 'Packs')).toBe(false);
  });
});

describe('worked examples in the "In short" answers', () => {
  it('matches the paint calculator answer', () => {
    const answer = CALCULATORS.find((item) => item.slug === 'paint-calculator')!.answer!;
    const rows = calculatePaint({ width: 44, height: 8, openings: 32, coats: 2, coverage: 350, waste: 0 }).rows;
    const value = (label: string) => rows.find((row) => row.label === label)!.value;
    expect(value('Gross wall area')).toBe(352);
    expect(value('Net wall area')).toBe(320);
    expect(value('Estimated paint').toFixed(2)).toBe('1.83');
    expect(value('Whole-gallon purchase')).toBe(2);
    for (const text of ['352 sq ft', '320 sq ft', '350 sq ft per gallon', '1.83 gallons', 'buy 2']) expect(answer).toContain(text);
  });

  const answerOf = (slug: string) => CALCULATORS.find((item) => item.slug === slug)!.answer!;
  const kgOf = (lb: number) => lb * 0.45359237;

  it('matches the laminate flooring answer', () => {
    const rows = calculateFlooring({ length: 14, width: 12, waste: 10, boxArea: 20, baseboards: false }).rows;
    const value = (label: string) => rows.find((row) => row.label === label)!.value;
    expect(value('Floor area')).toBe(168);
    expect(value('Area with waste')).toBeCloseTo(184.8, 5);
    expect(value('Boxes needed')).toBe(10);
    const metric = calculateFlooring({ length: 4, width: 3, waste: 10, boxArea: 2.2, dimensionUnit: 2, boxAreaUnit: 2, baseboards: false }).rows;
    expect(metric.find((row) => row.label === 'Floor area')!.value).toBeCloseTo(12 * 10.7639104, 4);
    expect(metric.find((row) => row.label === 'Boxes needed')!.value).toBe(6);
    for (const text of ['168 sq ft', '184.8 sq ft', '20 sq ft boxes', '10 boxes', '12 m²', '13.2 m²', '6 packs of 2.2 m²']) expect(answerOf('laminate-flooring-calculator')).toContain(text);
  });

  it('matches the tile adhesive and grout answer', () => {
    const rows = calculateAdhesive({ surfaceArea: 10, openingsUnit: 2, tileLength: 300, tileWidth: 300, tileThickness: 8, tileUnit: 4, grout: 3, groutUnit: 4, notch: -1, waste: 0, adhesiveBag: 25, groutBag: 5, weightUnit: 1 }).rows;
    const value = (label: string) => rows.find((row) => row.label === label)!.value;
    expect(value('Trowel notch')).toBe(10);
    expect(kgOf(value('Tile adhesive'))).toBeCloseTo(42, 5);
    expect(value('Adhesive bags')).toBe(2);
    expect(kgOf(value('Grout')).toFixed(1)).toBe('2.6');
    expect(TROWEL_NOTCHES.find((notch) => notch.mm === 6)!.kgPerM2).toBe(2.7);
    expect(groutPerSquareMeter(300, 300, 3, 8).toFixed(2)).toBe('0.26');
    for (const text of ['4.2 kg per m²', '0.86 lb per sq ft', '2.7 kg per m²', '0.26 kg per m²', '42 kg', '2 bags of 25 kg', '2.6 kg']) expect(answerOf('tile-adhesive-grout-calculator')).toContain(text);
  });

  it('matches the self-leveling compound answer', () => {
    const metric = calculateScreed({ surfaceArea: 10, thickness: 5, material: 1, waste: 0, bagSize: 25, openingsUnit: 2, depthUnit: 4, weightUnit: 1 }).rows;
    const us = calculateScreed({ surfaceArea: 100, thickness: 0.25, material: 1, waste: 0, bagSize: 50, openingsUnit: 0, depthUnit: 1, weightUnit: 0 }).rows;
    const value = (rows: typeof metric, label: string) => rows.find((row) => row.label === label)!.value;
    expect(kgOf(value(metric, 'Dry mix'))).toBeCloseTo(80, 5);
    expect(value(metric, 'Bags')).toBe(4);
    expect(Math.round(value(us, 'Dry mix'))).toBe(208);
    expect(value(us, 'Bags')).toBe(5);
    for (const text of ['1.5 to 1.6 kg per m²', '80 kg', '4 bags of 25 kg', '208 lb', '5 bags of 50 lb']) expect(answerOf('screed-plaster-calculator')).toContain(text);
  });

  it('matches the brick answer', () => {
    const rows = calculateMasonry({ length: 20, height: 6, openings: 0, unit: 0, waste: 0, mortarYield: 0.65, dimensionUnit: 0, openingsUnit: 0, yieldUnit: 0 }).rows;
    const value = (label: string) => rows.find((row) => row.label === label)!.value;
    expect(value('Units per sq ft').toFixed(1)).toBe('6.9');
    expect(value('Bricks or blocks')).toBe(823);
    expect(Math.round(masonryPerSquareFoot(MASONRY_UNITS[2]).units * 10.7639104)).toBe(51);
    for (const text of ['6.9 bricks per sq ft', '823 bricks', '51 bricks per m²']) expect(answerOf('brick-block-calculator')).toContain(text);
  });

  const rowsOf = (estimate: { rows: { label: string; value: number }[] }) => (label: string) => estimate.rows.find((row) => row.label === label)!.value;

  it('matches the gravel, concrete and mulch answers', () => {
    const gravel = rowsOf(calculateGravel({ length: 20, width: 10, depth: 3, density: 2700, waste: 10, price: 0, priceUnit: 0, dimensionUnit: 0, depthUnit: 1 } as never));
    expect(gravel('Base volume')).toBe(50);
    expect(gravel('Volume before waste').toFixed(2)).toBe('1.85');
    expect(gravel('Volume with waste').toFixed(2)).toBe('2.04');
    expect(gravel('Estimated weight').toFixed(2)).toBe('2.75');
    for (const text of ['50 cu ft', '1.85 cu yd', '2.04 cu yd', '2.75 tons']) expect(answerOf('gravel-calculator')).toContain(text);
    const concrete = rowsOf(calculateConcrete({ length: 10, width: 10, depth: 4, waste: 10, price: 0, dimensionUnit: 0, depthUnit: 1 } as never));
    expect(concrete('Volume').toFixed(1)).toBe('33.3');
    expect(concrete('Volume before waste').toFixed(2)).toBe('1.23');
    expect(concrete('Volume with waste').toFixed(2)).toBe('1.36');
    for (const text of ['33.3 cu ft', '1.23 cu yd', '1.36 cu yd']) expect(answerOf('concrete-calculator')).toContain(text);
    const mulch = rowsOf(calculateMulch({ length: 10, width: 10, depth: 3, waste: 10, price: 0, dimensionUnit: 0, depthUnit: 1 } as never));
    expect(mulch('Volume')).toBe(25);
    expect(mulch('Volume before waste').toFixed(2)).toBe('0.93');
    expect(mulch('Volume with waste').toFixed(2)).toBe('1.02');
    for (const text of ['25 cu ft', '0.93 cu yd', '1.02 cu yd']) expect(answerOf('mulch-calculator')).toContain(text);
  });

  it('matches the tile and square footage answers', () => {
    const tile = rowsOf(calculateTile({ length: 10, width: 12, tileLength: 12, tileWidth: 12, grout: 0.125, waste: 10, boxSize: 10, price: 0, priceUnit: 0, dimensionUnit: 0, tileUnit: 1, groutUnit: 1 } as never));
    expect(tile('Room area')).toBe(120);
    expect(tile('Approx. tile coverage').toFixed(2)).toBe('1.02');
    expect(tile('Estimated tiles')).toBe(130);
    expect(tile('Estimated boxes')).toBe(13);
    for (const text of ['120 sq ft', '1.02 sq ft', '130 tiles', '13 boxes']) expect(answerOf('tile-calculator')).toContain(text);
    const area = rowsOf(calculateArea([{ length: 12, width: 10, unit: 'ft' }, { length: 14, width: 11, unit: 'ft' }]));
    expect(area('Combined area')).toBe(274);
    expect(area('Metric equivalent').toFixed(2)).toBe('25.46');
    expect(rowsOf(calculateArea([{ length: 4, width: 3.5, unit: 'm' }]))('Combined area').toFixed(1)).toBe('150.7');
    for (const text of ['274 sq ft', '25.46 m²', '14 m²', '150.7 sq ft']) expect(answerOf('square-footage-calculator')).toContain(text);
  });

  it('matches the drywall, wallpaper and insulation answers', () => {
    const drywall = rowsOf(calculateDrywall({ length: 12, width: 10, height: 8, openings: 21, includeCeiling: 0, sheetSize: 0, waste: 10, price: 0, dimensionUnit: 0, openingsUnit: 0, supplies: 1, studSpacing: 16, spacingUnit: 1, studLength: 8 } as never));
    expect(drywall('Wall area')).toBe(352);
    expect(drywall('Area with waste')).toBeCloseTo(364.1, 5);
    expect(drywall('Sheets needed')).toBe(12);
    for (const text of ['352 sq ft', '21 sq ft', '364.1 sq ft', '12 sheets']) expect(answerOf('drywall-calculator')).toContain(text);
    const wallpaper = rowsOf(calculateWallpaper({ length: 12, width: 10, height: 8, openings: 21, rollWidth: 20.5, rollLength: 33, patternRepeat: 0, price: 0, dimensionUnit: 0, openingsUnit: 0, rollUnit: 1 } as never));
    expect(wallpaper('Wall perimeter')).toBe(44);
    expect(wallpaper('Strips needed')).toBe(25);
    expect(wallpaper('Strip length').toFixed(2)).toBe('8.33');
    expect(wallpaper('Strips per roll')).toBe(3);
    expect(wallpaper('Rolls needed')).toBe(9);
    for (const text of ['44 ft', '25 strips', '8.33 ft', '3 strips', '9 rolls']) expect(answerOf('wallpaper-calculator')).toContain(text);
    const insulation = rowsOf(calculateInsulation({ surfaceArea: 1000, openings: 150, board: 0, thickness: 2, waste: 5, supplies: 0, price: 0, openingsUnit: 0, depthUnit: 1 } as never));
    expect(insulation('Area to insulate')).toBe(850);
    expect(insulation('Boards')).toBe(28);
    expect(Math.round(insulation('Insulation volume'))).toBe(149);
    for (const text of ['850 sq ft', '28 boards', '149 cu ft']) expect(answerOf('insulation-board-calculator')).toContain(text);
  });
});

describe('reference tables on the mulch, concrete and square footage pages', () => {
  const find = (slug: string) => CALCULATORS.find((item) => item.slug === slug)!;
  const table = (slug: string, title: string) => find(slug).tables!.find((item) => item.title === title)!;
  const rowsOf = (estimate: { rows: { label: string; value: number }[] }) => (label: string) => estimate.rows.find((item) => item.label === label)!.value;
  const fixed = (value: number) => String(Number(value.toFixed(2)));
  const faq = (slug: string, start: string) => find(slug).faqs.find((item) => item.question.startsWith(start))!.answer;

  it('typical mulch beds match calculateMulch at 2, 3 and 4 inches with 10% waste', () => {
    const rows = table('mulch-calculator', 'Typical beds by depth').rows;
    expect(rows.length).toBe(5);
    for (const [bed, area, two, three, four] of rows) {
      const [length, width] = bed.replace(' ft', '').split(' × ').map(Number);
      const at = (depth: number) => rowsOf(calculateMulch({ length, width, depth, waste: 10, price: 0 }));
      expect(area).toBe(`${fixed(length * width)} sq ft`);
      expect(two).toBe(`${fixed(at(2)('Volume with waste'))} cu yd`);
      expect(three).toBe(`${fixed(at(3)('Volume with waste'))} cu yd`);
      expect(four).toBe(`${fixed(at(4)('Volume with waste'))} cu yd`);
    }
  });

  it('the mulch FAQs match the maths', () => {
    expect((25 / 27).toFixed(2)).toBe('0.93');
    expect(27 / (2 / 12)).toBe(162);
    expect(27 / (3 / 12)).toBe(108);
    expect(27 / (4 / 12)).toBe(81);
    for (const text of ['162 sq ft', '108 sq ft', '81 sq ft']) expect(faq('mulch-calculator', 'How much ground')).toContain(text);
    expect(faq('mulch-calculator', 'How do I convert cubic feet')).toContain('0.93 cu yd');
  });

  it('typical slabs match calculateConcrete at 4 and 6 inches with 10% waste', () => {
    const rows = table('concrete-calculator', 'Typical slabs by thickness').rows;
    expect(rows.length).toBe(5);
    for (const [slab, area, volume, four, six] of rows) {
      const [length, width] = slab.replace(' ft', '').split(' × ').map(Number);
      const at = (depth: number) => rowsOf(calculateConcrete({ length, width, depth, waste: 10, price: 0 }));
      expect(area).toBe(`${fixed(length * width)} sq ft`);
      expect(volume).toBe(`${fixed(at(4)('Volume'))} cu ft`);
      expect(four).toBe(`${fixed(at(4)('Volume with waste'))} cu yd`);
      expect(six).toBe(`${fixed(at(6)('Volume with waste'))} cu yd`);
    }
  });

  it('the concrete bag example uses the QUIKRETE yield of 0.60 cu ft per 80 lb bag', () => {
    expect(27 / 0.6).toBe(45);
    const cubicFeet = rowsOf(calculateConcrete({ length: 10, width: 10, depth: 4, waste: 0, price: 0 }))('Volume');
    expect((cubicFeet / 0.6).toFixed(1)).toBe('55.6');
    expect(Math.ceil(cubicFeet / 0.6)).toBe(56);
    for (const text of ['0.60 cu ft', '27 ÷ 0.60 = 45', '33.33 cu ft', '55.6', '56 bags']) expect(faq('concrete-calculator', 'How many 80 lb bags')).toContain(text);
  });

  it('typical rooms in feet and metres match calculateArea', () => {
    const feet = table('square-footage-calculator', 'Typical rooms in feet').rows;
    expect(feet.length).toBe(6);
    for (const [room, area, metres] of feet) {
      const [length, width] = room.replace(' ft', '').split(' × ').map(Number);
      const value = rowsOf(calculateArea([{ length, width, unit: 'ft' }]));
      expect(area).toBe(`${fixed(value('Combined area'))} sq ft`);
      expect(metres).toBe(`${fixed(value('Metric equivalent'))} m²`);
    }
    const metric = table('square-footage-calculator', 'Typical rooms in metres').rows;
    expect(metric.length).toBe(5);
    for (const [room, area, feetArea] of metric) {
      const [length, width] = room.replace(' m', '').split(' × ').map(Number);
      const value = rowsOf(calculateArea([{ length, width, unit: 'm' }]));
      expect(area).toBe(`${fixed(length * width)} m²`);
      expect(feetArea).toBe(`${fixed(value('Combined area'))} sq ft`);
    }
  });

  it('the square footage conversion FAQs match the exact factors', () => {
    expect((274 * 0.09290304).toFixed(2)).toBe('25.46');
    expect((14 * 10.7639).toFixed(1)).toBe('150.7');
    expect(faq('square-footage-calculator', 'How do I convert square feet')).toContain('25.46 m²');
    expect(faq('square-footage-calculator', 'How do I convert square metres')).toContain('150.7 sq ft');
  });
});

describe('reference tables on the laminate and adhesive pages', () => {
  const table = (slug: string, title: string) => CALCULATORS.find((item) => item.slug === slug)!.tables!.find((item) => item.title === title)!;
  const rowsOf = (estimate: { rows: { label: string; value: number }[] }) => (label: string) => estimate.rows.find((item) => item.label === label)!.value;
  const fixed = (value: number) => String(Number(value.toFixed(2)));

  it('every cell has as many columns as the heading', () => {
    for (const calculator of CALCULATORS) {
      for (const item of calculator.tables ?? []) for (const cells of item.rows) expect(cells.length).toBe(item.head.length);
    }
  });

  it('typical rooms in feet match calculateFlooring', () => {
    const rows = table('laminate-flooring-calculator', 'Typical rooms in feet').rows;
    expect(rows.length).toBe(6);
    for (const [room, area, withWaste, boxes] of rows) {
      const [length, width] = room.replace(' ft', '').split(' × ').map(Number);
      const value = rowsOf(calculateFlooring({ length, width, waste: 10, boxArea: 20, baseboards: false }));
      expect(area).toBe(`${fixed(value('Floor area'))} sq ft`);
      expect(withWaste).toBe(`${fixed(value('Area with waste'))} sq ft`);
      expect(boxes).toBe(String(value('Boxes needed')));
    }
  });

  it('typical rooms in metres match calculateFlooring for both pack sizes', () => {
    const rows = table('laminate-flooring-calculator', 'Typical rooms in metres').rows;
    expect(rows.length).toBe(5);
    for (const [room, area, withWaste, packs22, packs199] of rows) {
      const [length, width] = room.replace(' m', '').split(' × ').map(Number);
      const at = (boxArea: number) => rowsOf(calculateFlooring({ length, width, waste: 10, boxArea, dimensionUnit: 2, boxAreaUnit: 2, baseboards: false }));
      expect(area).toBe(`${fixed(length * width)} m²`);
      expect(withWaste).toBe(`${fixed(length * width * 1.1)} m²`);
      expect(packs22).toBe(String(at(2.2)('Boxes needed')));
      expect(packs199).toBe(String(at(1.99)('Boxes needed')));
    }
  });

  it('the plank and pack example in the laminate FAQ matches the maths', () => {
    const faq = CALCULATORS.find((item) => item.slug === 'laminate-flooring-calculator')!.faqs.find((item) => item.question.startsWith('How do I work out planks'))!.answer;
    const plank = 1.292 * 0.193;
    expect(plank.toFixed(4)).toBe('0.2494');
    expect(Math.round(1.99 / plank)).toBe(8);
    const value = rowsOf(calculateFlooring({ length: 4, width: 3, waste: 10, boxArea: 1.99, dimensionUnit: 2, boxAreaUnit: 2, baseboards: false }));
    expect(value('Boxes needed')).toBe(7);
    expect((13.2 / 1.99).toFixed(2)).toBe('6.63');
    expect((7 * 1.99).toFixed(2)).toBe('13.93');
    expect(7 * 8).toBe(56);
    for (const text of ['0.2494 m²', '1.99 m²', 'about 8 planks', '13.2 ÷ 1.99 = 6.63', '7 packs', '56 planks', '13.93 m²']) expect(faq).toContain(text);
    // 168 sq ft of underlay in 100 sq ft rolls.
    expect(Math.ceil(168 / 100)).toBe(2);
  });

  it('grout per m² by tile size matches groutPerSquareMeter and the bag coverage', () => {
    const rows = table('tile-adhesive-grout-calculator', 'Grout per m² by tile size and joint width').rows;
    const sizes: Record<string, [number, number]> = { '5 × 5 cm mosaic': [50, 50], '10 × 10 cm': [100, 100], '20 × 20 cm': [200, 200], '30 × 30 cm': [300, 300], '30 × 60 cm': [300, 600], '60 × 60 cm': [600, 600] };
    expect(rows.length).toBe(Object.keys(sizes).length);
    for (const [tile, thickness, two, three, five, perBag] of rows) {
      const [length, width] = sizes[tile];
      const depth = Number(thickness.replace(' mm', ''));
      const kg = (joint: number) => groutPerSquareMeter(length, width, joint, depth);
      expect(two).toBe(`${kg(2).toFixed(2)} kg`);
      expect(three).toBe(`${kg(3).toFixed(2)} kg`);
      expect(five).toBe(`${kg(5).toFixed(2)} kg`);
      expect(perBag).toBe(`${(5 / kg(3)).toFixed(1)} m²`);
    }
  });

  it('the grout and Kiesel statements in the adhesive FAQs match the maths', () => {
    const calculator = CALCULATORS.find((item) => item.slug === 'tile-adhesive-grout-calculator')!;
    const faq = (start: string) => calculator.faqs.find((item) => item.question.startsWith(start))!.answer;
    // Joint 6 mm on a 30 × 30 cm tile 8 mm thick is close to Servoflex F's 0.5 kg/m² (our arithmetic).
    expect(groutPerSquareMeter(300, 300, 6, 8).toFixed(2)).toBe('0.51');
    expect(groutPerSquareMeter(300, 300, 3, 8).toFixed(2)).toBe('0.26');
    expect(groutPerSquareMeter(300, 300, 5, 8).toFixed(2)).toBe('0.43');
    expect(groutPerSquareMeter(50, 50, 3, 6).toFixed(2)).toBe('1.15');
    expect((5 / groutPerSquareMeter(300, 300, 3, 8)).toFixed(1)).toBe('19.5');
    expect((5 / groutPerSquareMeter(50, 50, 3, 6)).toFixed(1)).toBe('4.3');
    for (const text of ['0.26 kg', '0.43 kg', '1.15 kg', '19.5 m²', '4.3 m²']) expect(faq('How much grout do I need per m²')).toContain(text);
    for (const text of ['0.26 kg/m²', '0.51 kg/m²', '12.5%']) expect(faq('Why is my grout result different')).toContain(text);
    // SikaCeram's formula: g/m² = joint × thickness × (L + W) / (L × W) × 140 with L and W in cm, which is 1.4 kg/L in our units.
    const sika = (jointMm: number, thicknessMm: number, lengthCm: number, widthCm: number) => jointMm * thicknessMm * (lengthCm + widthCm) / (lengthCm * widthCm) * 140 / 1000;
    expect(sika(3, 8, 30, 30)).toBeCloseTo(groutPerSquareMeter(300, 300, 3, 8, 1.4), 9);
    expect(1 - 1.4 / 1.6).toBeCloseTo(0.125, 9);
    // Kiesel K-Plus on 10 m² of 30 × 60 cm tile with 10% waste, against Ceresit CM 11 at a 12 mm notch.
    const withWaste = calculateAdhesive({ surfaceArea: 10, openingsUnit: 2, tileLength: 300, tileWidth: 600, tileThickness: 9, tileUnit: 4, grout: 3, groutUnit: 4, notch: -1, waste: 10, adhesiveBag: 25, groutBag: 5, weightUnit: 1 }).rows;
    const ceresitKg = withWaste.find((item) => item.label === 'Tile adhesive')!.value * 0.45359237;
    expect(ceresitKg).toBeCloseTo(52.8, 5);
    expect(11 * 2.2).toBeCloseTo(24.2, 9);
    expect(Math.ceil(ceresitKg / 25 - 1e-6)).toBe(3);
    expect(withWaste.find((item) => item.label === 'Grout bags')!.value).toBe(1);
    for (const text of ['24 kg', '53 kg']) expect(faq('How much adhesive does Kiesel')).toContain(text);
    expect(faq('How many bags of adhesive')).toContain('3 bags of 25 kg adhesive and 1 bag of 5 kg grout');
  });

  it('the suggested notch limits match what the adhesive FAQ says', () => {
    expect([10, 15, 25, 31, 32].map(suggestedNotch)).toEqual([0, 1, 2, 3, 4]);
    expect(TROWEL_NOTCHES.map((notch) => notch.kgPerM2)).toEqual([2.0, 2.7, 3.4, 4.2, 4.8]);
  });
});
