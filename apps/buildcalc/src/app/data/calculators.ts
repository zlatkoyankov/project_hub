export type CalculatorKind = 'gravel' | 'paint' | 'tile' | 'concrete' | 'area' | 'mulch' | 'flooring' | 'drywall' | 'adhesive' | 'wallpaper' | 'screed' | 'insulation' | 'masonry';

/** A small reference table shown under the calculation. Every number in it is checked by a spec against calculations.ts
 *  or against the data sheet it quotes, so a row cannot drift away from the maths. */
export interface ReferenceTable {
  title: string;
  /** One or two sentences: what the table shows and which inputs it assumes. */
  intro: string;
  head: string[];
  rows: string[][];
  /** Where the figures come from, or which values are our own examples. */
  note: string;
}

export interface CalculatorInfo {
  slug: string;
  title: string;
  /** Title for the browser tab and search results: the name plus what it answers, under about 48 characters so it
   *  fits with " | BuildCalc". The page heading stays `title`. */
  seoTitle: string;
  shortTitle: string;
  category: string;
  description: string;
  intro: string;
  kind: CalculatorKind;
  icon: string;
  keywords: string[];
  example: string;
  formula: string;
  faqs: { question: string; answer: string }[];
  /** Path of the Bulgarian version on the hub, for hreflang links. */
  bg?: string;
  /** Where the default figures come from, shown under the calculation. */
  sources?: { label: string; href: string }[];
  /** ISO date this calculator's formula and sources were last checked, when it differs from SOURCES_CHECKED_ISO. */
  checkedIso?: string;
  /** The answer in two or three sentences with one worked example, shown under the intro. Search engines and AI
   *  assistants quote this paragraph, so every number in it must come from utils/calculations.ts (see the spec). */
  answer?: string;
  /** Reference tables (typical rooms, brand data sheet figures) shown above the questions. */
  tables?: ReferenceTable[];
}

/** Date the sources and figures were last checked (ISO). Used in dateModified. */
export const SOURCES_CHECKED_ISO = '2026-11-15';
/** An ISO date as shown on the page, e.g. "7 November 2026". */
export const formatChecked = (iso: string): string => new Date(iso).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
/** The same date as shown on the page, e.g. "7 November 2026". */
export const SOURCES_CHECKED = formatChecked(SOURCES_CHECKED_ISO);
/** When this calculator's sources were last checked (ISO): its own date, or the site-wide one. */
export const checkedIsoFor = (calculator: CalculatorInfo): string => calculator.checkedIso ?? SOURCES_CHECKED_ISO;

const src = (...items: [string, string][]) => items.map(([label, href]) => ({ label, href }));


export const CALCULATORS: CalculatorInfo[] = [
  {
    slug: 'gravel-calculator', bg: '/bg/kalkulator-chakal/', title: 'Gravel Calculator', seoTitle: 'Gravel Calculator: Cubic Yards and Tons', shortTitle: 'Gravel', category: 'Landscaping',
    description: 'Estimate gravel volume in cubic yards, weight in tons and material cost for a driveway, path or garden bed, with compaction and your own density.',
    answer: 'Multiply length × width × depth and divide by 27 to get cubic yards. A 20 × 10 ft area 3 in deep is 50 cu ft, or 1.85 cu yd; with 10% extra for compaction that is 2.04 cu yd. At 2,700 lb per cubic yard that weighs about 2.75 tons.',
    intro: 'Plan a gravel delivery with a practical estimate of volume and weight. Enter your project dimensions and adjust the example density to match your supplier’s material.',
    sources: src(['Aggregate Markets: loose density of gravel, sand and crushed stone, about 1.35 tons per cubic yard', 'https://aggregatemarkets.com/en/calculators'], ['Designing Buildings: indicative loose bulk densities of 1.48 to 1.60 tonnes per cubic metre for crushed stone and pea gravel (1.6 t/m³ is about 2,700 lb per cubic yard; the page says these are not universal values)', 'https://www.designingbuildings.co.uk/wiki/Converting between weight and volume for bulk construction materials']), checkedIso: '2026-11-15', kind: 'gravel', icon: 'gravel', keywords: ['stone', 'driveway', 'aggregate', 'rock', 'tons'],
    example: 'A 20 ft × 10 ft area at 3 in deep holds about 1.85 cubic yards before waste.',
    formula: 'Length × width gives area. Area × depth in feet gives cubic feet; divide by 27 for cubic yards. Weight uses your entered density, and waste is added to volume.',
    faqs: [
      { question: 'How many cubic yards are in a ton of gravel?', answer: 'About 0.7 to 0.75. Loose gravel weighs roughly 1.35 to 1.4 US tons per cubic yard, so one ton is about 0.74 cubic yards (1 ÷ 1.35) and 10 tons about 7.4. The exact figure depends on the stone and how wet it is: ask the supplier, and enter their density in the calculator.' },
      { question: 'How much does a cubic yard of gravel weigh?', answer: 'It varies by aggregate, grading, moisture, and compaction. Use a supplier-provided density for a better weight estimate; the default is only an example.' },
      { question: 'How much extra gravel should I order?', answer: 'A waste allowance can account for uneven ground and handling. The right amount depends on site conditions, so confirm your depth and quantity with the supplier.' },
    ],
  },
  {
    slug: 'paint-calculator', bg: '/bg/kalkulator-boya/', title: 'Paint Calculator', seoTitle: 'Paint Calculator: How Many Gallons Do I Need?', shortTitle: 'Paint', category: 'Painting',
    description: 'Estimate gallons of paint for a room: wall area minus doors and windows, number of coats and the coverage on the label. With a worked example.',
    intro: 'Estimate paint for rectangular walls, subtract doors and windows, and plan for multiple coats. Check the label for the coverage of your exact paint.',
    answer: 'Net wall area × coats ÷ the coverage on the label, rounded up to whole gallons. A 12 × 10 ft room with 8 ft walls has 352 sq ft of wall; minus 32 sq ft for a door and a window, that is 320 sq ft. Two coats at 350 sq ft per gallon need 1.83 gallons, so buy 2.',
    sources: src(['Sherwin-Williams: a gallon covers about 350 to 400 sq ft', 'https://www.sherwin-williams.com/en-us/color/color-tools/paint-calculator'], ['Valspar: many latex paints cover about 400 sq ft per gallon, depending on the surface and product (our default of 350 is the cautious end)', 'https://www.valspar.com/en/tips-resources/how-to/tips-for-success/get-the-best-paint-coverage']), checkedIso: '2026-11-15', kind: 'paint', icon: 'paint', keywords: ['walls', 'gallons', 'coverage', 'painting', 'coats'],
    example: 'A 12 ft × 8 ft wall is 96 square feet before subtracting openings.',
    formula: 'Net wall area × coats ÷ coverage per gallon = estimated gallons. Whole-gallon purchasing rounds that quantity up.',
    faqs: [
      { question: 'How many coats of paint should I plan for?', answer: 'Two coats are common, but coverage depends on color change, surface condition, primer, and the product. Follow the paint manufacturer’s instructions.' },
      { question: 'Does the calculator include ceilings and trim?', answer: 'No. Add each wall area to the dimensions and openings inputs as appropriate; ceilings, trim, and unusual surfaces need separate estimates.' },
    ],
  },
  {
    slug: 'tile-calculator', bg: '/bg/kalkulator-plochki/', title: 'Tile Calculator', seoTitle: 'Tile Calculator: How Many Tiles and Boxes?', shortTitle: 'Tile', category: 'Flooring & Tile',
    description: 'Estimate how many tiles and boxes a rectangular floor or wall needs, with the grout joint and a waste allowance for your layout. Worked example.',
    answer: 'Divide the floor area by the area one tile covers with its grout joint, add waste and round up to whole boxes. A 10 × 12 ft room is 120 sq ft; 12 × 12 in tiles with 1/8 in joints cover about 1.02 sq ft each, so with 10% waste you need 130 tiles, or 13 boxes of 10.',
    intro: 'Estimate tiles for a simple rectangular layout, including a configurable waste allowance. Complex patterns and irregular spaces require additional planning.',
    sources: src(['Tiles UK: 10% waste for a straight layout, 15% diagonal, up to 20% herringbone', 'https://tiles.uk.com/how-many-tiles-do-i-need/'], ['Buildmat: 10% straight or brick layout, 15% diagonal or herringbone', 'https://www.buildmat.com.au/blogs/help-centre/how-to-calculate-how-many-tiles-you-need'], ['CLE Tile: about 10% for a standard installation, about 15% for intricate patterns or diagonal layouts, and buy the extras with the main order so all tiles come from the same production run', 'https://www.cletile.com/blogs/cle-education/how-much-extra-tile-to-buy'], ['Artistic Tile: a more cautious range, 20% for a straight lay and 25 to 30% for diagonal (retailers differ: our 10% default is the common middle figure, so raise it for large-format tile, small rooms or many cuts)', 'https://www.artistictile.com/pages/advice-how-to-measure'], ['Ceramic Tile Foundation, quoting ANSI A108.02: grout joints of at least 1/8 in on average for rectified tile and 3/16 in for calibrated tile (for brick-pattern layouts with a side over 15 in); our 1/8 in default is the rectified minimum', 'https://www.ceramictilefoundation.org/blog/offsets-grout-joints-customer-expectations']), kind: 'tile', icon: 'tile', keywords: ['floor', 'bathroom', 'boxes', 'ceramic', 'backsplash'],
    example: 'A 10 ft × 12 ft room has 120 square feet of floor area before waste.',
    formula: 'Room area ÷ tile face area gives the base tile count. Apply waste, then round tiles and boxes up to whole units.',
    faqs: [
      { question: 'Does tile spacing change the estimate?', answer: 'Grout spacing is included as an approximate addition to each tile’s face dimensions. Real layouts can differ at edges and around cuts.' },
      { question: 'Does this estimate account for tile patterns?', answer: 'No. The estimate is for a basic rectangular layout and does not account for diagonal layouts, intricate patterns, or irregular rooms.' },
    ],
  },
  {
    slug: 'concrete-calculator', bg: '/bg/kalkulator-beton/', title: 'Concrete Calculator', seoTitle: 'Concrete Calculator: Cubic Yards for a Slab', shortTitle: 'Concrete', category: 'Concrete & Masonry',
    description: 'Estimate concrete for a slab in cubic yards from length, width and thickness, add a waste allowance and optionally the cost. With a worked example.',
    answer: 'Length × width × thickness in feet, divided by 27, gives cubic yards. A 10 × 10 ft slab 4 in thick is 33.3 cu ft, or 1.23 cu yd; with 10% extra, order about 1.36 cu yd.',
    intro: 'Estimate the volume of concrete for a rectangular slab. The result is a planning estimate, not a structural design or placement specification.',
    sources: src(['QUIKRETE Concrete Mix 80 lb: about 0.6 cu ft per bag (retailer listing)', 'https://www.pacesupply.com/Product/MORCONCRETE80'], ['QUIKRETE Concrete Mix 1101 data sheet: an 80 lb bag yields approximately 0.60 cu ft, a 60 lb bag 0.45 cu ft, a 40 lb bag 0.30 cu ft', 'https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf']), checkedIso: '2026-11-15', kind: 'concrete', icon: 'concrete', keywords: ['slab', 'cement', 'patio', 'cubic yards', 'foundation'],
    example: 'A 10 ft × 10 ft slab that is 4 in thick is about 1.23 cubic yards before waste.',
    formula: 'Length × width × thickness in feet gives cubic feet; divide by 27 to convert to cubic yards. Apply waste to the volume.',
    faqs: [
      { question: 'How much concrete should I order?', answer: 'Use the adjusted volume as a starting estimate, then confirm the order quantity with your concrete supplier and account for site conditions.' },
      { question: 'Does this calculator size a foundation?', answer: 'No. It estimates volume only and does not replace structural engineering, code requirements, reinforcement design, or local construction guidance.' },
      { question: 'How many 80 lb bags of concrete are in a cubic yard?', answer: 'The QUIKRETE data sheet in the sources above gives about 0.60 cu ft per 80 lb bag. One cubic yard is 27 cu ft, so 27 ÷ 0.60 = 45 bags. A 10 × 10 ft slab 4 in thick is 33.33 cu ft, which is 33.33 ÷ 0.60 = 55.6, so 56 bags before waste. Other brands and mixes yield differently.' },
      { question: 'Why does the slab need extra concrete?', answer: 'Ground is rarely perfectly level, forms can bow, and some mix is spilled or left in the truck or mixer. The calculator adds a waste allowance, 10% by default, which you can change. Confirm the amount with your supplier.' },
    ],
    tables: [
      {
        title: 'Typical slabs by thickness',
        intro: 'Volume and the amount to order with a 10% waste allowance, from this calculator’s formula.',
        head: ['Slab', 'Area', '4 in volume', '4 in with 10%', '6 in with 10%'],
        rows: [
          ['4 × 4 ft', '16 sq ft', '5.33 cu ft', '0.22 cu yd', '0.33 cu yd'],
          ['10 × 10 ft', '100 sq ft', '33.33 cu ft', '1.36 cu yd', '2.04 cu yd'],
          ['12 × 12 ft', '144 sq ft', '48 cu ft', '1.96 cu yd', '2.93 cu yd'],
          ['12 × 20 ft', '240 sq ft', '80 cu ft', '3.26 cu yd', '4.89 cu yd'],
          ['20 × 20 ft', '400 sq ft', '133.33 cu ft', '5.43 cu yd', '8.15 cu yd'],
        ],
        note: 'The slab sizes, the two thicknesses and the 10% allowance are our own examples, not design values. The thickness a slab needs depends on its use and the ground, so confirm it with your supplier or a qualified engineer.',
      },
    ],
  },
  {
    slug: 'square-footage-calculator', title: 'Square Footage Calculator', seoTitle: 'Square Footage Calculator: sq ft and m²', shortTitle: 'Square footage', category: 'General Construction',
    description: 'Add rectangular rooms or spaces one by one to find their combined square footage, in feet or inches, with the total in square metres too.',
    answer: 'Multiply length × width for each rectangle and add them up. Rooms of 12 × 10 ft and 14 × 11 ft are 120 + 154 = 274 sq ft, or about 25.46 m². One square meter is 10.764 sq ft, so a 4 × 3.5 m room is 14 m², about 150.7 sq ft.',
    intro: 'Add rectangular areas one at a time to total a home, room, or project footprint. Choose feet or inches for each measurement.',
    sources: src(
      ['NIST SP 811, Appendix B.9: 1 foot = 0.3048 m and 1 square foot = 0.09290304 m², both exact (boldface factors in the Length and Area tables)', 'https://www.nist.gov/node/777661'],
      ['LibreTexts, Technical Mathematics: area of a rectangle (length × width), a triangle (½ × base × height) and a circle (π × r²)', 'https://math.libretexts.org/Bookshelves/Applied_Mathematics/Technical_Mathematics_(Chase)/01:_Modules/1.19:_Area_of_Polygons_and_Circles'],
    ), checkedIso: '2026-11-15', kind: 'area', icon: 'area', keywords: ['room', 'square feet', 'floor area', 'measurement', 'square meters'],
    example: 'A 12 ft × 10 ft room is 120 square feet.',
    formula: 'For each rectangle, multiply length by width. Convert inch measurements to feet first, then add each area. Metric results use 1 ft = 0.3048 m exactly, so 1 m² = 10.7639 sq ft.',
    faqs: [
      { question: 'Can I combine several rooms?', answer: 'Yes. Add a separate row for each rectangular space; the total is the sum of all room areas.' },
      { question: 'Does this handle L-shaped rooms?', answer: 'Not directly. Divide an irregular room into non-overlapping rectangles and add each section as a separate area.' },
      { question: 'How do I convert square feet to square metres?', answer: 'Multiply by 0.09290304, which is exact (NIST SP 811). For example, 274 sq ft × 0.09290304 = 25.46 m².' },
      { question: 'How do I convert square metres to square feet?', answer: 'Multiply by 10.7639, the inverse of the exact factor above. For example, a 4 × 3.5 m room is 14 m², which is 14 × 10.7639 = 150.7 sq ft.' },
      { question: 'How do I find the area of a triangle or a circle?', answer: 'This calculator adds rectangles only. For a triangle use ½ × base × height and for a circle π × radius × radius (see the LibreTexts page in the sources above), or split the shape into rectangles and add them.' },
    ],
    tables: [
      {
        title: 'Typical rooms in feet',
        intro: 'Area in square feet and in square metres, from this calculator’s formula.',
        head: ['Room', 'Area', 'In square metres'],
        rows: [
          ['10 × 10 ft', '100 sq ft', '9.29 m²'],
          ['10 × 12 ft', '120 sq ft', '11.15 m²'],
          ['12 × 12 ft', '144 sq ft', '13.38 m²'],
          ['12 × 15 ft', '180 sq ft', '16.72 m²'],
          ['14 × 16 ft', '224 sq ft', '20.81 m²'],
          ['20 × 20 ft', '400 sq ft', '37.16 m²'],
        ],
        note: 'The room sizes are our own examples. Square metres use the exact factor 1 sq ft = 0.09290304 m² (NIST SP 811).',
      },
      {
        title: 'Typical rooms in metres',
        intro: 'Area in square metres and in square feet, from this calculator’s formula.',
        head: ['Room', 'Area', 'In square feet'],
        rows: [
          ['3 × 4 m', '12 m²', '129.17 sq ft'],
          ['4 × 5 m', '20 m²', '215.28 sq ft'],
          ['5 × 6 m', '30 m²', '322.92 sq ft'],
          ['3.5 × 4.2 m', '14.7 m²', '158.23 sq ft'],
          ['6 × 8 m', '48 m²', '516.67 sq ft'],
        ],
        note: 'The room sizes are our own examples. Square feet use 1 m = 1 ÷ 0.3048 ft, so 1 m² is about 10.7639 sq ft.',
      },
    ],
  },
  {
    slug: 'mulch-calculator', title: 'Mulch Calculator', seoTitle: 'Mulch Calculator: Cubic Yards for Garden Beds', shortTitle: 'Mulch', category: 'Landscaping',
    description: 'Estimate mulch for garden beds and landscaping in cubic feet and cubic yards, with a waste allowance and an optional cost.',
    answer: 'Area × depth, divided by 27, gives cubic yards. A 10 × 10 ft bed 3 in deep is 25 cu ft, or 0.93 cu yd; with 10% extra that is about 1.02 cu yd.',
    intro: 'Estimate mulch in cubic feet and cubic yards from the bed dimensions and planned depth. Depth recommendations vary by material and use.',
    sources: src(['Mississippi State University Extension: 2 to 3 inches of mulch for landscape beds', 'https://extension.msstate.edu/news/southern-gardening/2022/use-mulch-for-beauty-and-weed-temperature-control'], ['UF/IFAS Extension (Alachua County), Using Mulch Effectively: apply mulch 3 to 4 inches deep at the base of plants; its volume examples use 3 in', 'https://sfyl.ifas.ufl.edu/media/sfylifasufledu/alachua/images/pdf/Using-Mulch-Effectively.pdf']), checkedIso: '2026-11-15', kind: 'mulch', icon: 'mulch', keywords: ['garden', 'landscape', 'cubic yards', 'bark', 'beds'],
    example: 'A 10 ft × 10 ft bed at 3 in deep holds about 0.93 cubic yards before waste.',
    formula: 'Length × width gives area. Multiply by depth in feet for cubic feet, divide by 27 for cubic yards, then apply waste.',
    faqs: [
      { question: 'What mulch depth should I use?', answer: 'The appropriate depth depends on mulch type, plants, and the purpose of the layer. Follow local horticultural guidance and avoid piling mulch against stems or trunks.' },
      { question: 'How many bags are in a cubic yard?', answer: 'Bag volumes vary. Divide the required cubic feet by the volume printed on the bag to estimate the number of bags, rounding up.' },
      { question: 'How do I convert cubic feet to cubic yards?', answer: 'Divide by 27, because a yard is 3 feet and 3 × 3 × 3 = 27. A 10 × 10 ft bed 3 in deep is 25 cu ft, which is 25 ÷ 27 = 0.93 cu yd before waste.' },
      { question: 'How much ground does one cubic yard of mulch cover?', answer: 'One cubic yard is 27 cu ft. Spread 2 in deep (one sixth of a foot) it covers 162 sq ft, 3 in deep it covers 108 sq ft and 4 in deep it covers 81 sq ft. The depth you choose is the main thing that changes how much you buy.' },
    ],
    tables: [
      {
        title: 'Typical beds by depth',
        intro: 'Cubic yards to buy with a 10% waste allowance, from this calculator’s formula.',
        head: ['Bed', 'Area', '2 in deep', '3 in deep', '4 in deep'],
        rows: [
          ['4 × 8 ft', '32 sq ft', '0.22 cu yd', '0.33 cu yd', '0.43 cu yd'],
          ['5 × 10 ft', '50 sq ft', '0.34 cu yd', '0.51 cu yd', '0.68 cu yd'],
          ['10 × 10 ft', '100 sq ft', '0.68 cu yd', '1.02 cu yd', '1.36 cu yd'],
          ['10 × 20 ft', '200 sq ft', '1.36 cu yd', '2.04 cu yd', '2.72 cu yd'],
          ['20 × 20 ft', '400 sq ft', '2.72 cu yd', '4.07 cu yd', '5.43 cu yd'],
        ],
        note: 'The bed sizes and the 10% allowance are our own examples. The depths follow the extension guidance in the sources above (2 to 3 in at Mississippi State, 3 to 4 in at UF/IFAS); the right depth depends on the mulch and the plants.',
      },
    ],
  },
  {
    slug: 'laminate-flooring-calculator', checkedIso: '2026-12-02', bg: '/bg/kalkulator-laminat/', title: 'Laminate Flooring Calculator', seoTitle: 'Laminate Flooring Calculator: Boxes Needed', shortTitle: 'Laminate flooring', category: 'Flooring & Tile',
    description: 'Work out how many boxes of laminate or vinyl plank flooring a room needs: floor area, waste allowance for cuts and the coverage printed on the box.',
    answer: 'Floor area plus about 10% for cuts, divided by the coverage printed on the box, rounded up. A 14 × 12 ft room is 168 sq ft; with 10% waste that is 184.8 sq ft, so with 20 sq ft boxes you need 10 boxes. In metric, a 4 × 3 m room is 12 m², 13.2 m² with 10% waste, so 6 packs of 2.2 m².',
    intro: 'Enter the room size and the coverage printed on the box. The estimate adds a waste allowance for cuts and rounds up to whole boxes.',
    sources: src(
      ['EGGER, how much laminate flooring do I need: multiply the area by 1.1 (10%), or 15% if you are less experienced or the boards are patterned or tile-effect; packs differ, for example 1.39 to 2.54 m² (many are 1.99 m²), so use the coverage printed on yours; round up; the expansion gap needs no allowance in the area; split an irregular room into rectangles and subtract fireplaces or built-in wardrobes; buy an extra pack or two of a limited batch', 'https://www.egger.com/en/blog/how-much-laminate-flooring-do-i-need?country=GB'],
      ['EGGER support: for regular installation in a standard square or rectangular room, an average offcut of 5%', 'https://support.egger.com/hc/en-us/articles/360001076658-How-much-material-waste-should-be-considered-when-buying-Flooring'],
      ['EGGER EPL189 Beige Melba Oak product page: planks 1,292 × 193 mm and 8 mm thick, 1.99 m² per pack (the number of planks per pack is not stated)', 'https://www.egger.com/en/flooring/decor-detail/EPL189/1468580?country=GB'],
      ['Pergo help centre: 5% extra is enough in a standard room, about 10% for a small room with several tricky areas (our default is the 10% end); measure the floor, not the walls; leave 10 mm at walls', 'https://int.pergo.com/en/frequently-asked-questions-helpcenter/laminate/installation/how-much-flooring-is-required-for-my-space'],
      ['Quick-Step UK: 5% extra for a regular room, 10% for a difficult room with many angles or curves; 8 to 10 mm gap at walls', 'https://www.quick-step.co.uk/en-gb/frequently-asked-questions/laminate/preparation-and-installation/how-much-floor-do-i-need-for-my-room'],
      ['RW Supply and Design laminate installation guide (valid as of September 2023): add up to 10% to the order quantity, 18% for diagonal installation; a 1.5 to 3 mm pad under planks without an integrated pad', 'https://cdn.mediavalet.com/usva/rwbrands/KRcvgeYgIUaaJYM5cdG4Ow/ksHhW-pRw0GNpP3uz9080Q/Original/Laminate%20Flooring%20Installation%20Guide.pdf'],
      ['Topps Tiles, how to fit herringbone laminate: plan an extra 15 to 20% for cutting waste', 'https://www.toppstiles.co.uk/knowledge-base/how-to-fit-herringbone-laminate-flooring'],
      ['Pergo laminate installation guide: gap of 1 mm per metre of floor width, minimum 8 mm; acclimatize 48 hours before, during and until 24 hours after installation; mix planks from several packs; first and last row at least 5 cm wide, first and last plank of a row over 20 cm, end joints of neighbouring rows at least 30 cm apart; Pergo underlay, taped, with a vapour barrier on mineral subfloors', 'https://cdn2.pergo.com/-/media/imported%20assets/flooring/2/2/d/pginstallationlmpenpdf293245.ashx'],
      ['Pergo herringbone laminate guide: acclimatize 48 hours in unopened packaging; 5 mm gap at walls as standard; an underlay with an incorporated vapour barrier', 'https://cdn2.pergo.com/-/media/imported%20assets/flooring/5/b/b/pginstallationlmpherringboneenpdf288141.ashx'],
      ['Pergo MAX Premier installation instructions (Lowe’s): 3/8 in expansion space on all sides; over concrete a 6 mil vapor barrier with seams overlapped 8 in or more; at least a 12 in end joint offset; Pergo Gold underlayment for planks without an attached pad. Its 10% for incorrect cuts is in the wall-installation pages, so we do not use it as a floor allowance', 'https://pdf.lowes.com/productdocuments/c6a0f63f-1db2-40fe-86de-58fa9f68f4b6/05317582.pdf'],
      ['Stainmaster laminate installation instructions (Lowe’s): underlayment runs in the same direction as the planks, butted side by side with no overlap', 'https://pdf.lowes.com/productdocuments/51f3c8e1-62bf-4ee8-9a7a-16969a67f4d8/70840503.pdf'],
      ['Lowe’s listing for Pergo GOLD underlayment: 100 sq ft per roll (4 × 25 ft), 3 mm (a retail listing: roll sizes differ by product)', 'https://www.lowes.com/pd/Pergo-GOLD-100-sq-ft-Premium-3-mm-Flooring-Underlayment/1000094785'],
    ), kind: 'flooring', icon: 'flooring', keywords: ['laminate', 'vinyl plank', 'LVP', 'floor', 'boxes', 'hardwood', 'underlayment'],
    example: 'A 14 ft × 12 ft room is 168 square feet of floor before waste.',
    formula: 'Length × width gives the floor area. Add the waste allowance, divide by the coverage per box and round up to whole boxes.',
    tables: [
      {
        title: 'Typical rooms in feet',
        intro: 'Boxes of 20 sq ft with the default 10% waste, from this calculator’s formula.',
        head: ['Room', 'Floor area', 'With 10% waste', 'Boxes of 20 sq ft'],
        rows: [
          ['10 × 10 ft', '100 sq ft', '110 sq ft', '6'],
          ['10 × 12 ft', '120 sq ft', '132 sq ft', '7'],
          ['12 × 12 ft', '144 sq ft', '158.4 sq ft', '8'],
          ['12 × 15 ft', '180 sq ft', '198 sq ft', '10'],
          ['14 × 12 ft', '168 sq ft', '184.8 sq ft', '10'],
          ['15 × 20 ft', '300 sq ft', '330 sq ft', '17'],
        ],
        note: 'The room sizes and the 20 sq ft box are our own examples, not standards. Use the coverage printed on your box: a different box size changes the last column.',
      },
      {
        title: 'Typical rooms in metres',
        intro: 'The same 10% waste, for a 2.2 m² pack (our example) and a 1.99 m² pack, the size of many EGGER packs.',
        head: ['Room', 'Floor area', 'With 10% waste', 'Packs of 2.2 m²', 'Packs of 1.99 m²'],
        rows: [
          ['3 × 3 m', '9 m²', '9.9 m²', '5', '5'],
          ['3 × 4 m', '12 m²', '13.2 m²', '6', '7'],
          ['4 × 4 m', '16 m²', '17.6 m²', '8', '9'],
          ['4 × 5 m', '20 m²', '22 m²', '10', '12'],
          ['5 × 6 m', '30 m²', '33 m²', '15', '17'],
        ],
        note: 'Room sizes and the 2.2 m² pack are our own examples. 1.99 m² is the pack size on EGGER’s EPL189 product page. The two pack sizes differ by one or two packs, so check yours before you order.',
      },
    ],
    faqs: [
      { question: 'How do I calculate how much laminate flooring I need?', answer: 'Multiply the room length by the width to get the floor area, add about 10% for cuts, divide by the coverage printed on one box and round up to whole boxes. In feet, a 14 × 12 ft room is 168 sq ft, 184.8 sq ft with 10% waste, so 10 boxes of 20 sq ft. In metres, a 4 × 3 m room is 12 m², 13.2 m² with 10% waste, so 6 packs of 2.2 m². The 20 sq ft and 2.2 m² boxes are example values: use the coverage on your own box. For an L-shaped room, split it into rectangles, add their areas with the square footage calculator, then multiply by 1.1 and divide by the coverage per box yourself: this calculator takes one rectangle.' },
      { question: 'How much extra laminate should I buy?', answer: 'About 10% is the usual allowance, and it is what the calculator starts with. EGGER says to multiply the area by 1.1, and 15% if you are less experienced or the boards are patterned or tile-effect; RW Supply says up to 10%. In a regular rectangular room 5% can be enough: EGGER’s support page assumes an average offcut of 5%, and Pergo and Quick-Step give 5% for a regular room and 10% for a small or awkward one. Diagonal layouts need more (RW Supply says 18%), and herringbone more again (Topps Tiles says 15 to 20%). EGGER also suggests an extra pack or two of a limited batch, and a spare box helps with repairs later. These figures come from laminate makers and retailers; for vinyl plank, check your product’s instructions.' },
      { question: 'How many square feet or square metres are in a box of laminate?', answer: 'It depends on the brand and the product. EGGER packs, for example, run from 1.39 to 2.54 m² (about 15 to 27 sq ft), and many are 1.99 m². Use the coverage printed on the box you plan to buy, not a general figure.' },
      { question: 'How do I work out planks instead of boxes?', answer: 'Divide the area with waste by the area of one plank (length × width) and round up; the box count then rounds up once more. EGGER’s EPL189 plank is 1,292 × 193 mm, which is 0.2494 m², and its pack covers 1.99 m², so a pack holds about 8 planks (EGGER lists the size and the pack area, not the count; the 8 is our arithmetic). A 4 × 3 m room with 10% waste needs 13.2 m², which is 13.2 ÷ 1.99 = 6.63, so 7 packs and about 56 planks, 13.93 m² in total.' },
      { question: 'Does the layout change how much I need?', answer: 'Yes, through the waste allowance: more cuts and fewer reusable offcuts mean more waste (see the question on extra laminate above). The calculator applies one percentage to the whole floor and does not plan rows. Manufacturers also set limits on the cuts themselves: Pergo asks for the first and last row to be at least 5 cm wide, the first and last plank of a row over 20 cm, and end joints of neighbouring rows at least 30 cm apart (Pergo MAX instructions at Lowe’s say at least 12 in).' },
      { question: 'Should I add the expansion gap to the floor area?', answer: 'No. EGGER says the gap needs no allowance in the area calculation; you only leave it when installing. The width depends on the floor: Pergo’s laminate guide asks for 1 mm per metre of floor width with a minimum of 8 mm, its help centre says 10 mm, Quick-Step says 8 to 10 mm, and the Pergo MAX instructions at Lowe’s say 3/8 in. Follow the instructions for your floor.' },
      { question: 'How long should laminate sit in the room before installation?', answer: 'Pergo’s laminate guide says 48 hours before, during and until 24 hours after installation (at 15 to 25 °C and 30 to 85% relative humidity), and to mix planks from several packs when laying. Its herringbone guide asks for 48 hours in unopened packaging. Follow the instructions of your floor’s manufacturer.' },
      { question: 'Do I need underlay, and how much?', answer: 'Most floating floors need an underlay unless one is attached to the planks, and the instructions are specific: Pergo asks for its own underlay with a vapour barrier on mineral subfloors, taped at the seams; the Stainmaster instructions butt the sheets side by side with no overlap; the Pergo MAX instructions overlap a vapor barrier over concrete by 8 in or more. So plan for roughly the floor area, plus overlap if your product needs it, and check the roll size: a Pergo GOLD roll covers 100 sq ft, so the 168 sq ft example needs 2 rolls. The calculator does not count underlay.' },
      { question: 'Do I subtract closets, cabinets or a fireplace?', answer: 'Subtract what the floor will not cover. EGGER says to subtract obstacles such as fireplaces or built-in wardrobes and add up the rectangles, and Pergo says to measure the floor rather than the walls. Add the floor of a closet or alcove if the planks continue into it.' },
    ],
  },
  {
    slug: 'drywall-calculator', bg: '/bg/kalkulator-gipsokarton/', title: 'Drywall Calculator', seoTitle: 'Drywall Calculator: Sheets for Walls and Ceiling', shortTitle: 'Drywall', category: 'General Construction',
    description: 'Estimate drywall sheets for the walls and ceiling of a room, minus doors and windows, with a waste allowance and an optional cost. Worked example.',
    answer: 'Room perimeter × wall height, minus doors and windows, plus waste, divided by the sheet area. A 12 × 10 ft room with 8 ft walls has 352 sq ft of wall; minus 21 sq ft of openings and with 10% waste that is 364.1 sq ft, or 12 sheets of 4 × 8 ft.',
    intro: 'Enter the room size and wall height, subtract doors and windows, and choose a sheet size. The estimate adds waste and rounds up to whole sheets.',
    sources: src(['Screw spacing per IRC R702.3.5 (8 in edges, 16 in field): about 1 screw per sq ft on walls', 'https://drywallcalcs.pages.dev/how-many-screws-per-sheet-of-drywall/'], ['USG Sheetrock joint tape: about 370 ft per 1,000 sq ft of panels', 'https://images.homedepot-static.com/catalog/pdfImages/7a/7a2ad9f3-62c7-45ef-b58e-869ccdbca0c6.pdf'], ['USG: about two 4.5-gallon pails of lightweight compound per 1,000 sq ft (about 10 gallons of all-purpose)', 'https://assemblies-tools.usg.com/content/usgcom/en/resource-center/faqs/1977.html'], ['Knauf Type A 12.5 mm: sheet sizes 1.2 × 2.0 to 3.0 m', 'https://knauf.com/bg-BG/p/produkt/gipskartoneni-ploskosti-tip-a-12-5-mm-10003_0102']), kind: 'drywall', icon: 'drywall', keywords: ['plasterboard', 'gypsum board', 'sheetrock', 'walls', 'ceiling', 'sheets'],
    example: 'A 12 ft × 10 ft room with 8 ft walls has 352 square feet of wall before openings.',
    formula: 'Room perimeter × wall height gives the wall area; add the ceiling if needed and subtract openings. Add waste, divide by the sheet area and round up.',
    faqs: [
      { question: 'Should I subtract doors and windows?', answer: 'Subtracting them gives the net area. Many installers subtract only large openings, because offcuts from small ones are rarely usable; the waste allowance covers the rest.' },
      { question: 'Which sheet size should I use?', answer: 'Larger sheets mean fewer joints to tape but are heavier to handle. Choose a length that matches your wall height where possible and check what your supplier stocks.' },
    ],
  },
  {
    slug: 'tile-adhesive-grout-calculator', checkedIso: '2026-12-02', bg: '/bg/lepilo-i-fuga/', title: 'Tile Adhesive & Grout Calculator', seoTitle: 'Tile Adhesive and Grout Calculator', shortTitle: 'Tile adhesive & grout', category: 'Flooring & Tile',
    description: 'Estimate bags of tile adhesive (thinset) and grout from the area, tile size, joint width and trowel notch, with kg per m² rates from datasheets.',
    answer: 'With a 10 mm (3/8 in) notched trowel, tile adhesive takes about 4.2 kg per m² (0.86 lb per sq ft); a 6 mm notch about 2.7 kg per m². Grout depends on the tile and the joint: 30 × 30 cm tiles 8 mm thick with 3 mm joints take about 0.26 kg per m². So 10 m² of 30 × 30 cm tile needs about 42 kg of adhesive (2 bags of 25 kg) and 2.6 kg of grout, before waste.',
    intro: 'Enter the area to tile, the tile size and thickness and the joint width. The estimate picks a trowel notch for the tile size, adds waste and rounds up to whole bags.',
    sources: src(
      ['Ceresit CM 11 PLUS data sheet (SK, TL 6/2026): approximate adhesive per trowel notch, 2.0, 2.7, 3.4, 4.2 and 4.8 kg/m² for 4, 6, 8, 10 and 12 mm notches (tiles up to 10, 15, 25, 30 and over 30 cm)', 'https://datasheets.tdx.henkel.com/CERESIT-CM-11-PLUS-sk_SK.pdf'],
      ['SikaCeram Tile Grout data sheet (April 2019, version 01.01): grout density about 1.6 kg/L and a coverage formula, grams per m² = joint width × tile thickness × (length + width) ÷ (length × width) × 140, sizes in mm and cm. Our factor 1.6 is 12.5% higher than Sika’s 1.4 equivalent, so the grout figures here are on the cautious side', 'https://twn.sika.com/dam/dms/tw01/d/sikaceram_tile_groutf1t.pdf'],
      ['Kiesel Servoflex K-Plus SuperTec data sheet (revised 16.04.2019, a copy on mosafil.com): approx. 0.8 kg/m² with a 3 mm notch for tiles up to 50 mm, 1.0 with 4 mm (51 to 108 mm), 1.6 with 6 mm (109 to 200 mm) and 2.2 with at least 8 mm (over 200 mm); quantities are for estimating only; 25 kg bags', 'https://mosafil.com/media/8d/e6/29/1721730157/datenblatt_servoflex-k-plus-supertec_en.pdf'],
      ['Kiesel Servoflex F data sheet (DE, Stand 28.07.2021, a copy on fliesengigant.de): joints 3 to 25 mm; grout about 0.5 kg/m² for 30 × 30 cm tiles and about 2.5 kg/m² for 11.5 × 24 cm clinker tiles; the joint width and depth behind these figures are not stated; 5 kg bags', 'https://www.fliesengigant.de/out/media/datenblatt_servoflex-f_de(1).pdf'],
      ['Kiesel Servoperl royal schnell data sheet (EN, revised 04.04.2019, a copy on mosafil.com): joints 1 to 10 mm; grout about 0.35 kg/m² for 15 × 15 cm tiles, 0.50 for 10 × 10 cm mosaic and 1.00 for 5 × 5 cm mosaic, without the joint width or depth; 5 kg bags', 'https://mosafil.com/media/36/bc/9c/1720463352/datenblatt_servoperl-royal-schnell_en.pdf'],
    ), kind: 'adhesive', icon: 'tile', keywords: ['thinset', 'mortar', 'grout', 'tile adhesive', 'trowel', 'bags'],
    example: 'Grout for 12 × 12 in tiles with 1/8 in joints, 3/8 in thick, is about 0.32 kg per m² (0.065 lb per sq ft).',
    formula: 'Adhesive = area × the usual consumption for the trowel notch. Grout per m² = (tile length + width) ÷ (length × width) × joint width × tile thickness × 1.6, with sizes in mm. Waste is added and bags are rounded up.',
    tables: [
      {
        title: 'Grout per m² by tile size and joint width',
        intro: 'Kilograms of grout per m² from the grout formula above, with the tile thickness shown. The last column is how much floor a 5 kg bag covers with 3 mm joints, before waste.',
        head: ['Tile', 'Thickness', '2 mm joint', '3 mm joint', '5 mm joint', 'm² per 5 kg bag (3 mm)'],
        rows: [
          ['5 × 5 cm mosaic', '6 mm', '0.77 kg', '1.15 kg', '1.92 kg', '4.3 m²'],
          ['10 × 10 cm', '8 mm', '0.51 kg', '0.77 kg', '1.28 kg', '6.5 m²'],
          ['20 × 20 cm', '8 mm', '0.26 kg', '0.38 kg', '0.64 kg', '13.0 m²'],
          ['30 × 30 cm', '8 mm', '0.17 kg', '0.26 kg', '0.43 kg', '19.5 m²'],
          ['30 × 60 cm', '9 mm', '0.14 kg', '0.22 kg', '0.36 kg', '23.1 m²'],
          ['60 × 60 cm', '10 mm', '0.11 kg', '0.16 kg', '0.27 kg', '31.2 m²'],
        ],
        note: 'The tile thicknesses are our own typical examples, not standards: enter your real thickness. Joints filled to the full tile thickness, density 1.6 kg/L.',
      },
      {
        title: 'What Kiesel’s data sheets give',
        intro: 'Figures printed in the Kiesel data sheets listed under Sources, for comparison with the estimate. They are not inputs to this calculator.',
        head: ['Product', 'Figure from the data sheet', 'Tile or notch it applies to'],
        rows: [
          ['Servoflex K-Plus SuperTec (adhesive)', 'about 0.8 kg/m²', '3 mm notch, tiles up to 50 mm'],
          ['Servoflex K-Plus SuperTec (adhesive)', 'about 1.0 kg/m²', '4 mm notch, tiles 51 to 108 mm'],
          ['Servoflex K-Plus SuperTec (adhesive)', 'about 1.6 kg/m²', '6 mm notch, tiles 109 to 200 mm'],
          ['Servoflex K-Plus SuperTec (adhesive)', 'about 2.2 kg/m²', 'at least 8 mm notch, tiles over 200 mm'],
          ['Servoflex F (grout, joints 3 to 25 mm)', 'about 0.5 kg/m²', '30 × 30 cm tiles'],
          ['Servoflex F (grout, joints 3 to 25 mm)', 'about 2.5 kg/m²', '11.5 × 24 cm clinker tiles'],
          ['Servoperl royal schnell (grout, joints 1 to 10 mm)', 'about 0.35 kg/m²', '15 × 15 cm tiles'],
          ['Servoperl royal schnell (grout, joints 1 to 10 mm)', 'about 0.50 kg/m²', '10 × 10 cm mosaic'],
          ['Servoperl royal schnell (grout, joints 1 to 10 mm)', 'about 1.00 kg/m²', '5 × 5 cm mosaic'],
        ],
        note: 'Quoted from the data sheets; the grout figures do not state the joint width or depth they assume. Kiesel may have issued newer versions, so use the one for your bag.',
      },
    ],
    faqs: [
      { question: 'How much grout do I need per m²?', answer: 'It depends on the tile size, the joint width and the tile thickness: 30 × 30 cm tiles 8 mm thick take about 0.26 kg per m² with 3 mm joints and 0.43 kg with 5 mm joints, while a 5 × 5 cm mosaic takes about 1.15 kg with 3 mm joints. A 5 kg bag then covers roughly 19.5 m² of the 30 × 30 cm floor, or 4.3 m² of the mosaic, before waste. The table above has more sizes.' },
      { question: 'Is there a Kiesel grout calculator, and does this one work for Kiesel products?', answer: 'This calculator is independent of any manufacturer and uses a generic grout formula, not a Kiesel tool. Kiesel’s data sheets give a consumption per m² for a tile size: Servoflex F about 0.5 kg/m² for 30 × 30 cm tiles and about 2.5 kg/m² for 11.5 × 24 cm clinker tiles, Servoperl royal schnell about 0.35 kg/m² for 15 × 15 cm tiles, 0.50 for 10 × 10 cm mosaic and 1.00 for 5 × 5 cm mosaic. The calculator takes no custom kg/m², so multiply your area plus waste by the data sheet figure and divide by the bag size: Servoflex F and Servoperl royal schnell come in 5 kg bags, the calculator’s default for metric grout bags.' },
      { question: 'Why is my grout result different from the Kiesel data sheet?', answer: 'The data sheets do not say which joint width and depth their figures assume. For 30 × 30 cm tiles 8 mm thick the formula gives 0.26 kg/m² with a 3 mm joint and 0.51 kg/m² with a 6 mm joint, close to Servoflex F’s 0.5 kg/m² (our arithmetic, not a statement by Kiesel; the product is made for joints of 3 to 25 mm). Enter your real joint width and tile thickness. Grout density also differs between products: SikaCeram’s own formula works out 12.5% lower than ours.' },
      { question: 'How much adhesive does Kiesel adhesive need compared with this estimate?', answer: 'Use the data sheet of your product. The Ceresit CM 11 figures used here are 2.0, 2.7, 3.4, 4.2 and 4.8 kg/m² for 4 to 12 mm notches. Kiesel Servoflex K-Plus SuperTec lists about 0.8, 1.0, 1.6 and 2.2 kg/m² by tile size and notch, so for large tiles its figure is about half of the 4.8 kg/m² used here for a 12 mm notch, and 10 m² of 30 × 60 cm tile with 10% waste needs about 24 kg of K-Plus against 53 kg of cement adhesive. The calculator cannot take a different rate, so multiply your area plus waste by your product’s figure.' },
      { question: 'Which trowel notch should I use?', answer: 'Bigger tiles need a deeper notch so the adhesive covers the whole back of the tile. Leave “Suggest from tile size” on, which follows the Ceresit sheet (4 mm up to 10 cm, 6 mm up to 15 cm, 8 mm up to 25 cm, 10 mm up to 31 cm, 12 mm above; the sheet says 30 cm for the 10 mm notch, and the calculator’s 31 cm includes 12 in tiles), or pick the notch your adhesive’s data sheet recommends.' },
      { question: 'Why does grout depend on tile size?', answer: 'Small tiles have many more joints per square foot, so mosaics use far more grout than large-format tiles with the same joint width.' },
      { question: 'How many bags of adhesive and grout do I need?', answer: 'The area with waste times the kg per m² for the notch gives the adhesive, and the same area times the grout figure gives the grout; each is divided by the bag weight and rounded up, with at least one bag of grout when there is a joint. For 10 m² of 30 × 60 cm tile, 9 mm thick, 3 mm joints and 10% waste that is 3 bags of 25 kg adhesive and 1 bag of 5 kg grout; the guide shows the steps.' },
    ],
  },
  {
    slug: 'wallpaper-calculator', bg: '/bg/kalkulator-tapeti/', title: 'Wallpaper Calculator', seoTitle: 'Wallpaper Calculator: How Many Rolls?', shortTitle: 'Wallpaper', category: 'Paint & Finishes',
    description: 'Estimate rolls of wallpaper for a room from the wall size, roll width and length and the pattern repeat, counted strip by strip, not by area.',
    answer: 'Count strips, not area. A 12 × 10 ft room has a 44 ft perimeter; with 20.5 in wide rolls that is 25 strips once the door and window are taken out. With 8 ft walls each strip is 8.33 ft including trim, so a 33 ft roll gives 3 strips: 9 rolls, plus a spare from the same batch.',
    intro: 'Enter the room size and wall height, doors and windows, and the size of one roll. The estimate counts the strips you can cut from each roll, allowing for the pattern repeat.',
    sources: src(['Morris & Co: 10 cm (4 in) trim allowance per drop', 'https://wmorrisandco.com/uk/wallpaper-quantity-calculator'], ['Etoffe: count wallpaper in drops, height + trim + pattern repeat', 'https://www.etoffe.com/en/content/16-calculate-the-number-of-rolls-of-wallpaper'], ['Screwfix: add 10 cm per strip for trimming top and bottom, round the working height up to the next full multiple of the pattern repeat, and add one extra roll', 'https://www.screwfix.com/guides/painting-decorating/wallpaper/how-much-wallpaper-do-i-need'], ['Bricoflor: a standard Euro roll is 0.53 m wide and 10.05 m long; leave 5 cm at the top and bottom when cutting', 'https://www.bricoflor.co.uk/blog/2020/04/08/wallpaper-how-to-calculate-how-many-rolls-are-needed'], ['Wallpaper Boulevard: US rolls are 20.5 or 27 in wide; a double roll is 27 or 33 ft long (56 sq ft for a 20.5 in × 33 ft roll)', 'https://www.wallpaperboulevard.com/page/single-vs-double-roll-23.aspx'], ['Sherwin-Williams: wallpaper is sold in double or triple rolls, buy an extra roll for patching, and check that the run or lot numbers match on every roll', 'https://www.sherwin-williams.com/homeowners/how-to/wallpapering-how-tos/sw-article-dir-howtoestimate'], ['Farrow & Ball: rolls are 53 cm wide and 10 m long; add one more roll to whatever you estimate, from the same batch', 'https://www.farrow-ball.com/eu/how-to-guide/wallpaper/calculating-wallpaper-quantities']), kind: 'wallpaper', icon: 'paint', keywords: ['wall covering', 'rolls', 'pattern repeat', 'drop', 'strips', 'feature wall'],
    example: 'A 12 ft × 10 ft room with 8 ft walls needs about 25 strips of 20.5 in wallpaper, or 9 rolls of 33 ft.',
    formula: 'Strips = (room perimeter − opening width) ÷ roll width. Strips per roll = roll length ÷ (wall height in whole pattern repeats + trim). Rolls = strips ÷ strips per roll, rounded up.',
    faqs: [
      { question: 'Why not just divide the wall area by the roll area?', answer: 'Wallpaper is hung in full-height strips, and the offcut at the end of each roll is often too short for another strip. Counting strips per roll is what decides how many rolls you need.' },
      { question: 'What is a pattern repeat?', answer: 'The distance after which the pattern repeats down the roll. Each strip has to start at the same point in the pattern, so strips are cut in whole repeats and a large repeat wastes more paper. A half-drop (drop match) pattern needs about one extra repeat on every other strip, which this calculator does not add, so buy the spare roll (Materio, Screwfix).' },
    ],
  },
  {
    slug: 'screed-plaster-calculator', bg: '/bg/zamazka-i-mazilka/', title: 'Screed & Plaster Calculator', seoTitle: 'Self-Leveling Concrete & Screed Calculator', shortTitle: 'Screed & plaster', category: 'Concrete & Masonry',
    description: 'Estimate bags of floor screed, self-leveling compound or gypsum plaster from the area, thickness and the mix’s consumption.',
    answer: 'Self-leveling compound (concrete leveler) takes about 1.5 to 1.6 kg per m² for every millimeter of thickness. 10 m² at 5 mm with 1.6 kg/m² per mm is 80 kg of dry mix, or 4 bags of 25 kg. In US units, 100 sq ft at 1/4 in is about 208 lb, or 5 bags of 50 lb.',
    intro: 'Enter the area and the average thickness, and choose the material. The estimate multiplies by the consumption per millimeter from manufacturers’ data sheets, adds waste and rounds up to whole bags.',
    sources: src(['Baumit Solido E225: cement screed, about 20 kg/m² per cm', 'https://baumit.pl/files/pl/pdf_files/pds_solido___5___estrich_e___5_bpl_pl_13262.pdf'], ['Ceresit CN 68: self-leveling, about 1.5 kg/m² per mm', 'https://datasheets.tdx.henkel.com/CERESIT-CN-68-bg_BG.pdf'], ['Baumit Nivello Quattro: self-leveling, about 1.5 kg/m² per mm', 'https://media.hornbach.at/hb/technicaldatasheet/as.187261153.pdf'], ['Knauf MP 75: gypsum plaster, 10 kg/m² at 10 mm', 'https://bauhaus.bg/upload/files/120030/2605_MP%2075_2020.pdf']), kind: 'screed', icon: 'concrete', keywords: ['floor leveler', 'self-leveling', 'underlayment', 'screed', 'plaster', 'bags', 'thickness'],
    example: 'A 15 m² floor with 40 mm of cement screed takes about 1,200 kg of dry mix before waste.',
    formula: 'Dry mix = area (m²) × thickness (mm) × consumption (kg per m² per mm). Add waste, divide by the bag weight and round up.',
    faqs: [
      { question: 'How do I measure the thickness of an uneven floor?', answer: 'Use the average. Check the level at several points, for example with a long straightedge or a laser, and average the gaps. The calculator works with one average thickness.' },
      { question: 'Where do I find the consumption?', answer: 'On the bag or the product data sheet, usually as kg per m² per mm (or per cm). Enter it as a custom consumption to match your product exactly.' },
    ],
  },
  {
    slug: 'insulation-board-calculator', bg: '/bg/kalkulator-izolatsiya/', title: 'Insulation Board Calculator', seoTitle: 'Insulation Board Calculator: Boards and EIFS', shortTitle: 'Insulation boards', category: 'General Construction',
    description: 'Estimate rigid foam or mineral wool boards for a wall, and the adhesive, base coat, mesh and anchors for exterior insulation (EIFS).',
    answer: 'Wall area minus doors and windows, plus waste, divided by the board area. 1,000 sq ft of wall minus 150 sq ft of openings is 850 sq ft; with 5% waste and 4 × 8 ft boards that is 28 boards, about 149 cu ft of insulation at 2 in thick.',
    intro: 'Enter the wall area, subtract doors and windows, and choose a board size and thickness. Optionally add the supplies for an exterior insulation system.',
    sources: src(['Ceresit CT 85 data sheet: adhesive 5.0 kg/m², base coat 4.0 kg/m²', 'https://datasheets.tdx.henkel.com/CERESIT-CT-85-en_GB.pdf'], ['Ceresit CT 325: mesh, about 1.1 m per m²', 'https://datasheets.tdx.henkel.com/CERESIT-CT-325-mk_MK.pdf'], ['ETA 22/0366: at least 6 anchors per m², 8 on buildings over 24 m', 'https://dit.ietcc.csic.es/2022/12/03/ete-22-0366-sistema-de-aislamiento-termico-por-el-exterior-sistema-ferro-term-sistema-chem-term/?lang=en']), kind: 'insulation', icon: 'drywall', keywords: ['rigid foam', 'EPS', 'XPS', 'mineral wool', 'EIFS', 'ETICS', 'facade', 'boards'],
    example: '85 m² of wall with 1 × 0.5 m boards needs about 179 boards with 5% waste.',
    formula: 'Boards = (wall area − openings) × (1 + waste) ÷ board area, rounded up. Supplies use typical rates per m² of board.',
    faqs: [
      { question: 'How thick should the insulation be?', answer: 'That depends on your climate, the wall and local energy rules. This calculator counts boards for a thickness you choose; it does not size the insulation.' },
      { question: 'Are the adhesive and anchor figures exact?', answer: 'No. They are typical values from a common system (Ceresit CT 85) and a usual six anchors per m². Wind load, building height and the wall material change the anchor pattern, so follow the system manufacturer or your designer.' },
    ],
  },
  {
    slug: 'brick-block-calculator', checkedIso: '2026-11-23', bg: '/bg/kalkulator-tuhli/', title: 'Brick & Block Calculator', seoTitle: 'Brick Calculator: How Many Bricks and Blocks?', shortTitle: 'Bricks & blocks', category: 'Concrete & Masonry',
    description: 'Estimate how many bricks or blocks a wall needs, plus the mortar and the mortar bags, from the wall size and the unit you build with. With sources.',
    answer: 'Divide the wall area by the face of one brick plus its mortar joint. Modular brick with 3/8 in joints is about 6.9 bricks per sq ft, so a 20 × 6 ft wall takes 823 bricks before waste. A 25 × 12 × 6.5 cm brick in a 12 cm wall is about 51 bricks per m².',
    intro: 'Enter the wall length and height, subtract doors and windows, and choose the brick or block. The estimate counts units per square foot with their joints and works out the mortar in the joints.',
    sources: src(['Travis Perkins brick guide: about 60 UK bricks per m² for a half-brick wall, 120 for one brick', 'https://www.travisperkins.co.uk/content/brick-calculator'], ['Designing Buildings: UK brick 215 × 102.5 × 65 mm, co-ordinating size 225 × 112.5 × 75 mm', 'https://www.designingbuildings.co.uk/wiki/Brick_sizes'], ['Travis Perkins: Ibstock 65 mm brick, pack of 500', 'https://www.travisperkins.co.uk/ibstock-chesterton-tradesman-heather-mixture-65mm-brick-pack-of-500/p/790777'], ['MKM: Ibstock 65 mm common brick, pack of 370', 'https://mkm.com/product/65mm-chailey-stock-common-brick-370-pack-b116140'], ['BIA Technical Note 10: modular brick about 6.75 per sq ft, mortar per 1,000 brick', 'https://gobrick.com/media/file/10-dimensioning-and-estimating-brick-masonry.pdf'], ['Titan America block guide: 1.125 block per sq ft for 8 × 16 in CMU', 'https://titanamerica.com/wp-content/uploads/2025/01/Titan-America-Block-Estimating-Guide.pdf'], ['QUIKRETE Mason Mix: an 80 lb bag lays up to 37 bricks or 13 blocks', 'https://www.Quikrete.com/PDFs/DATA_SHEET-Mason%20Mix%201136.pdf'], ['Wienerberger Porotherm 25 Light Plus: 375 × 250 × 238 mm, 11 per m² (Wienerberger data sheet, June 2025)', 'https://www.wienerberger.bg/content/dam/wienerberger/bulgaria/marketing/documents-magazines/technical/technical-product-info-sheet/wall/BG_MKT_DOC_Porotherm-25-N-F-Light-technicheska%20karta.pdf'], ['Ytong 625 × 250 mm: 6.4 per m², thin-bed joint (data sheet)', 'https://www.baubook.info/m/Daten/Infos/SI2142723510/AT87/ID147470/2023_Ytong_Planstein_gelb_PP2_050_250.pdf']), kind: 'masonry', icon: 'concrete', keywords: ['bricks', 'blocks', 'CMU', 'mortar', 'wall', 'masonry', 'Porotherm', 'aerated concrete'],
    example: 'A wall of modular brick with 3/8 in joints takes about 6.9 bricks per sq ft; 8 × 16 in concrete blocks about 1.125 per sq ft.',
    formula: 'Units per area = 1 ÷ ((unit length + joint) × (unit height + joint)). Mortar fills the bed joints, and the head joints when the units have them, through the wall depth.',
    faqs: [
      { question: 'Why are no head joints counted for some blocks?', answer: 'Clay blocks such as Porotherm and many aerated concrete blocks have interlocking tongue-and-groove ends, so only the horizontal bed joints take mortar.' },
      { question: 'How many bricks are in a pack?', answer: 'It depends on the maker and the range, so check the listing. UK 65 mm bricks are usually sold in packs of 370 to 500 (Ibstock packs at UK merchants are often 500, some 475, 404 or 370, and mini packs 250). Enter the pack size and the calculator rounds up to whole packs.' },
      { question: 'How many UK bricks per square metre?', answer: 'About 60 for a half-brick wall of standard 215 × 102.5 × 65 mm bricks with 10 mm joints, because each brick with its joints covers 225 × 75 mm. A one-brick wall takes about 120. Choose the UK brick in the list to get the exact figure (59.3 per m²).' },
      { question: 'How much mortar does one bag make?', answer: 'It is printed on the bag. An 80 lb bag of premixed mortar makes about 0.6 to 0.7 cu ft; a 25 kg bag of dry mortar about 16 L. Thin-bed adhesive for aerated concrete yields differently, so check the bag.' },
    ],
  },
];

/** Calculators that go together, for the "Related calculators" block (slugs). */
export const RELATED_SLUGS: Record<string, string[]> = {
  'gravel-calculator': ['concrete-calculator', 'mulch-calculator', 'square-footage-calculator'],
  'paint-calculator': ['wallpaper-calculator', 'drywall-calculator', 'square-footage-calculator'],
  'tile-calculator': ['tile-adhesive-grout-calculator', 'laminate-flooring-calculator', 'square-footage-calculator'],
  'concrete-calculator': ['gravel-calculator', 'brick-block-calculator', 'screed-plaster-calculator'],
  'square-footage-calculator': ['laminate-flooring-calculator', 'paint-calculator', 'tile-calculator'],
  'mulch-calculator': ['gravel-calculator', 'square-footage-calculator', 'concrete-calculator'],
  'laminate-flooring-calculator': ['screed-plaster-calculator', 'tile-calculator', 'square-footage-calculator'],
  'drywall-calculator': ['paint-calculator', 'insulation-board-calculator', 'brick-block-calculator'],
  'tile-adhesive-grout-calculator': ['tile-calculator', 'screed-plaster-calculator', 'laminate-flooring-calculator'],
  'wallpaper-calculator': ['paint-calculator', 'drywall-calculator', 'square-footage-calculator'],
  'screed-plaster-calculator': ['laminate-flooring-calculator', 'tile-calculator', 'concrete-calculator'],
  'insulation-board-calculator': ['brick-block-calculator', 'drywall-calculator', 'paint-calculator'],
  'brick-block-calculator': ['insulation-board-calculator', 'concrete-calculator', 'drywall-calculator'],
};

/** The hub article (in English) that explains each calculator in depth. */
export const ARTICLES: Record<string, { href: string; title: string }> = {
  'gravel-calculator': { href: '/blog/how-much-gravel-for-a-driveway/', title: 'How much gravel do I need for a driveway?' },
  'paint-calculator': { href: '/blog/how-much-paint-for-a-room/', title: 'How much paint do I need for a room?' },
  'tile-calculator': { href: '/blog/tile-waste-percentage/', title: 'How much extra tile should I buy?' },
  'concrete-calculator': { href: '/blog/how-much-concrete-for-a-slab/', title: 'How much concrete do I need for a slab?' },
  'square-footage-calculator': { href: '/blog/how-to-measure-square-footage/', title: 'How to measure square footage' },
  'mulch-calculator': { href: '/blog/how-much-mulch-do-i-need/', title: 'How much mulch do I need?' },
  'laminate-flooring-calculator': { href: '/blog/how-much-laminate-flooring-do-i-need/', title: 'How much laminate flooring do I need?' },
  'drywall-calculator': { href: '/blog/how-many-drywall-sheets-do-i-need/', title: 'How many drywall sheets do I need?' },
  'tile-adhesive-grout-calculator': { href: '/blog/how-much-tile-adhesive-and-grout-do-i-need/', title: 'How much tile adhesive and grout do I need?' },
  'wallpaper-calculator': { href: '/blog/how-much-wallpaper-do-i-need/', title: 'How much wallpaper do I need?' },
  'screed-plaster-calculator': { href: '/blog/how-much-self-leveling-compound-do-i-need/', title: 'How much self-leveling compound or screed?' },
  'insulation-board-calculator': { href: '/blog/how-many-insulation-boards-do-i-need/', title: 'How many insulation boards do I need for a wall?' },
  'brick-block-calculator': { href: '/blog/how-many-bricks-do-i-need/', title: 'How many bricks or blocks do I need for a wall?' },
};

export const FEATURED_SLUGS = [
  'gravel-calculator', 'paint-calculator', 'tile-calculator',
  'concrete-calculator', 'square-footage-calculator', 'mulch-calculator',
  'laminate-flooring-calculator', 'drywall-calculator', 'tile-adhesive-grout-calculator', 'wallpaper-calculator', 'screed-plaster-calculator', 'insulation-board-calculator', 'brick-block-calculator',
];

export const CATEGORIES = [...new Set(CALCULATORS.map((calculator) => calculator.category))];
