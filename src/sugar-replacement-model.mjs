import { projectTranslator } from './project-tools-locale.mjs';
import { ingredients, sweetnessReferences, defaultSweetnessFactors, calculateSweetness, calculateIngredientCost } from './sweetener-blend-cost.mjs';
import { SubstitutionEngine, scaleSubstitution } from './vendor/ingredient-substitutor.mjs';
export const replacementSlug = 'sugar-reduction-replacement-calculator';
export const replacementPath = `/tools/${replacementSlug}/`;
export const replacementTitle = 'Sugar reduction replacement calculator';
export const replacementDescription = 'Estimate theoretical sweetener replacement weight from your sucrose reduction target. Check the mass gap, optional dry-solids difference and ingredient cost change.';
export const replacementIngredients = [...ingredients.filter(x => ['erythritol', 'allulose', 'monk-v25', 'monk-v50', 'stevia-ra98', 'stevia-rm95'].includes(x.id)), { id: 'custom', name: 'Your blend or another sweetener', grade: 'Customer-entered', custom: true }];
export function replacementPreset(id) {
  const item = replacementIngredients.find(x => x.id === id);
  return { factor: defaultSweetnessFactors()[id] ?? '', replacementPrice: item?.price === undefined ? '' : String(item.price), replacementSolids: '' };
}
const specified = v => v !== undefined && v !== null && v !== '';
const numeric = v => ['string', 'number'].includes(typeof v) && String(v).trim() !== '' ? Number(v) : NaN;
const text = v => typeof v === 'string' ? v.trim().slice(0, 1200) : '';
export const replacementNumber = n => new Intl.NumberFormat('en', { maximumSignificantDigits: 8 }).format(n);

export function calculateReplacement(data = {}) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ready: false, errors: [{ field: 'batch', text: 'Check the formula inputs.' }] };
  const errors = [], n = Object.fromEntries(['batch', 'sugar', 'reduction', 'factor', 'sugarSolids', 'replacementSolids', 'sugarPrice', 'replacementPrice'].map(k => [k, numeric(data[k])]));
  for (const key of ['batch', 'sugar', 'reduction', 'factor']) {
    if (!Number.isFinite(n[key]) || n[key] < 0 || ['batch', 'factor'].includes(key) && n[key] === 0) errors.push({ field: key, text: `Enter ${key === 'factor' ? 'a sweetness factor' : key} ${['batch', 'factor'].includes(key) ? 'greater than zero' : 'of zero or more'}.` });
  }
  if (n.sugar > n.batch) errors.push({ field: 'sugar', text: 'Sucrose weight cannot exceed the original formula batch weight.' });
  if (n.reduction > 100) errors.push({ field: 'reduction', text: 'Enter a sucrose reduction from 0% to 100%.' });
  const item = replacementIngredients.find(x => x.id === data.ingredientId);
  if (!item) errors.push({ field: 'ingredientId', text: 'Choose a replacement ingredient or your own blend.' });
  if (item?.custom && !text(data.name)) errors.push({ field: 'name', text: 'Name the replacement blend or ingredient.' });
  for (const key of ['sugarSolids', 'replacementSolids', 'sugarPrice', 'replacementPrice']) if (specified(data[key]) && (!Number.isFinite(n[key]) || n[key] < 0 || key.endsWith('Solids') && n[key] > 100)) errors.push({ field: key, text: key.endsWith('Solids') ? 'Enter dry matter from 0% to 100%, or leave it blank.' : 'Enter a non-negative CNY/kg price, or leave it blank.' });
  // Reuse the existing reference-range validation; no new grade factors are introduced here.
  if (item && Number.isFinite(n.factor) && n.factor > 0) {
    const sweetness = calculateSweetness([{ ingredientId: item.id, name: text(data.name), percent: 100, factor: data.factor }], { [item.id]: data.factor }, 1);
    if (!sweetness.ready) errors.push({ field: 'factor', text: sweetness.reason });
  }
  if (errors.length) return { ready: false, errors };
  const removedSugar = n.sugar * (n.reduction / 100), retainedSugar = n.sugar - removedSugar;
  // Company rule: a theoretical 1 kg sucrose-equivalent base, not upstream food ratios.
  const engine = new SubstitutionEngine([{ ingredient: 'sucrose', substitutes: [{ name: item.id, recipeTypes: ['formula'], tags: [], baseAmount: { ingredient: 'sucrose', quantity: 1, unit: 'kg' }, substitution: [{ ingredient: item.id, quantity: 1 / n.factor, unit: 'kg' }] }] }]);
  let replacementKg;
  try { replacementKg = scaleSubstitution(engine.getSubstitutes('sucrose', ['formula'])[0], removedSugar)[0].quantity; }
  catch { return { ready: false, errors: [{ field: 'factor', text: 'The replacement weight cannot be represented reliably. Adjust the factor or quantities.' }] }; }
  const massGap = removedSugar - replacementKg;
  const unbalancedBatch = n.batch - removedSugar + replacementKg;
  const solidsReady = specified(data.sugarSolids) && specified(data.replacementSolids);
  const removedSolids = solidsReady ? removedSugar * n.sugarSolids / 100 : null;
  const replacementDrySolids = solidsReady ? replacementKg * n.replacementSolids / 100 : null;
  const solidsGap = solidsReady ? removedSolids - replacementDrySolids : null;
  const costReady = specified(data.sugarPrice) && specified(data.replacementPrice);
  const originalSugarCost = costReady ? calculateIngredientCost(n.sugar, n.sugarPrice) : null;
  const removedSugarCost = costReady ? calculateIngredientCost(removedSugar, n.sugarPrice) : null;
  const replacementCost = costReady ? calculateIngredientCost(replacementKg, n.replacementPrice) : null;
  const costChange = costReady ? replacementCost - removedSugarCost : null;
  const selectedCosts = costReady ? originalSugarCost + costChange : null;
  const values = [removedSugar, retainedSugar, replacementKg, massGap, unbalancedBatch, ...(solidsReady ? [removedSolids, replacementDrySolids, solidsGap] : []), ...(costReady ? [originalSugarCost, removedSugarCost, replacementCost, costChange, selectedCosts] : [])];
  if (!values.every(Number.isFinite) || unbalancedBatch <= 0 || removedSugar > 0 && replacementKg === 0) return { ready: false, errors: [{ field: 'batch', text: 'These values are too large or too small to calculate reliably. Adjust the quantities or factor.' }] };
  return { ready: true, errors: [], item: { ...item, name: item.custom ? text(data.name) : `${item.name} · ${item.grade}` }, removedSugar, retainedSugar, replacementKg, massGap, unbalancedBatch, solidsReady, removedSolids, replacementDrySolids, solidsGap, costReady, originalSugarCost, removedSugarCost, replacementCost, costChange, selectedCosts, originalBatch: n.batch, factor: n.factor };
}

export const replacementFields = [
  ['project', 'Project name'], ['market', 'Destination market'], ['application', 'Food or drink application'], ['batch', 'Original formula batch (kg, before processing)'], ['sugar', 'Sucrose in that batch (kg)'], ['reduction', 'Target reduction of that sucrose (%)'], ['factor', 'Relative sweetness (sucrose = 1)'], ['sugarSolids', 'Original sucrose material dry matter (%)'], ['replacementSolids', 'Replacement dry matter (%)'], ['sugarPrice', 'Original sucrose price (CNY/kg)'], ['replacementPrice', 'Replacement price (CNY/kg)'], ['notes', 'Processing, packaging, quantity, documents and sample needs'],
];
export function replacementBrief(data = {}, languageCode = "EN") {
  const r = calculateReplacement(data); if (!r.ready) return null;
  const f = replacementNumber;
  const t = projectTranslator(languageCode);
  return [
    t('HENGLIYUAN — SUGAR REPLACEMENT WORKSHEET'),
    t('Theoretical arithmetic for sample planning. Not a finished formula, quotation or label approval.'),
    '',
    ...replacementFields.map(([key, label]) => `${t(label)}: ${specified(data[key]) ? text(String(data[key])) : t('Not provided')}`),
    t`Replacement ingredient: ${r.item.custom ? r.item.name : t(r.item.name)}`,
    '',
    t('THEORETICAL REPLACEMENT'),
    t`Sucrose removed: ${f(r.removedSugar)} kg`,
    t`Sucrose retained: ${f(r.retainedSugar)} kg`,
    t`Replacement weight: ${f(r.replacementKg)} kg`,
    t`Mass gap (positive = mass to restore; negative = excess to resolve): ${f(r.massGap)} kg`,
    t`Batch before any mass correction: ${f(r.unbalancedBatch)} kg`,
    '',
    t('DRY-SOLIDS COMPARISON — REMOVED AND ADDED MATERIALS ONLY'),
    r.solidsReady
      ? t`Removed dry solids: ${f(r.removedSolids)} kg; replacement dry solids: ${f(r.replacementDrySolids)} kg; gap: ${f(r.solidsGap)} kg (negative = excess).`
      : t('Unavailable: both dry-matter values are required. No dry-matter or purity assumptions have been made.'),
    '',
    t('SELECTED INGREDIENT COST ONLY'),
    r.costReady
      ? t`Original sucrose cost: CNY ${f(r.originalSugarCost)}; replacement cost: CNY ${f(r.replacementCost)}; retained sucrose plus replacement: CNY ${f(r.selectedCosts)}; change: CNY ${f(r.costChange)} (positive = increase).`
      : t('Unavailable: enter both prices on the same CNY/kg, as-received quotation basis.'),
    t('The cost of any mass/solids correction, other ingredients, processing, yield loss, packaging, filling, freight and taxes is excluded. Cost change is not whole-formula savings.'),
    '',
    t('NEXT SAMPLE REVIEW'),
    t('Confirm the market, food category, grade, composition, actual dose and sample version. Keep the current/sucrose control; assess sweetness, bulk/texture and process performance separately in the real base.'),
    t('A mass gap is not a recommendation to add water, carrier or a specific ingredient. Equal theoretical sucrose-equivalent sweetness does not establish equal sweetness concentration while batch mass remains unbalanced.'),
    t('Sucrose reduction is not a reduction in total/added sugars, calories or net carbs on a nutrition label. Confirm the complete formula and destination-market requirements separately.'),
    t('Review the worksheet before sharing. Nothing is sent automatically.'),
  ].join('\n');
}
export { sweetnessReferences };

export const BULKING_CARRIERS = [
  { id: 'erythritol', name: 'Erythritol', factor: 0.7, solids: 100, price: 11 },
  { id: 'allulose', name: 'Allulose', factor: 0.7, solids: 100, price: 18 },
  { id: 'inulin', name: 'Inulin (Chicory fiber)', factor: 0.1, solids: 96, price: '' },
  { id: 'resistant-dextrin', name: 'Resistant dextrin', factor: 0, solids: 96, price: '' },
  { id: 'water', name: 'Water (moisture balance)', factor: 0, solids: 0, price: 0 },
];

export const REPLACEMENT_PRESETS = [
  {
    id: 'rtd-beverage-50',
    label: '50% Sugar Reduction in RTD Beverage',
    labelZh: '即饮饮料减糖 50% 示例',
    labelJa: 'RTD飲料 糖類50%削減サンプル',
    data: {
      project: 'RTD Tea 50% Sugar Reduction',
      market: 'USA',
      application: 'RTD iced tea',
      batch: '1000',
      sugar: '80',
      reduction: '50',
      ingredientId: 'monk-v50',
      name: '',
      factor: '200',
      sugarSolids: '100',
      replacementSolids: '95',
      sugarPrice: '7',
      replacementPrice: '2000',
      notes: 'Assess mouthfeel and aftertaste at pH 3.8.',
    },
  },
  {
    id: 'bakery-100-allulose',
    label: '100% Sucrose Replacement in Bakery Mix',
    labelZh: '烘焙预拌粉 100% 替糖示例',
    labelJa: 'ベーカリーミックス 100%置換サンプル',
    data: {
      project: 'Zero-Sugar Muffin Base',
      market: 'North America',
      application: 'Baked muffin dry mix',
      batch: '500',
      sugar: '120',
      reduction: '100',
      ingredientId: 'allulose',
      name: '',
      factor: '0.7',
      sugarSolids: '100',
      replacementSolids: '100',
      sugarPrice: '7',
      replacementPrice: '18',
      notes: 'Monitor Maillard browning temperature.',
    },
  },
];

export const APPLICATION_RISK_CHECKLISTS = {
  beverage: {
    label: 'Beverage (RTD / Powdered Drink)',
    labelZh: '饮料（即饮茶饮 / 固体饮料）',
    risks: [
      'Check viscosity and °Brix drop when replacing >30% sucrose with high-intensity sweeteners alone.',
      'Acidic pH (<4.0) can shift perceived onset and lingering sweetness — test with actual citric/malic acid levels.',
      'In carbonated systems, verify foaming and solubility at cold bottling temperatures.',
    ],
  },
  bakery: {
    label: 'Bakery & Pastries',
    labelZh: '烘焙糕点（面包 / 蛋糕 / 饼干）',
    risks: [
      'Sucrose drives Maillard browning, moisture retention, and crumb structure — high-intensity sweeteners leave a large mass gap.',
      'Allulose browns faster than sucrose; consider lowering oven temperature by 10–15 °C or shortening bake time.',
      'Erythritol can recrystallize during cooling, creating crunch or cooling mouthfeel above ~15% formula share.',
    ],
  },
  confectionery: {
    label: 'Confectionery & Gummies',
    labelZh: '糖果与软糖',
    risks: [
      'Check crystallization, glass-transition temperature, and water activity (aw) shelf-life shifts.',
      'Polyol-heavy formulas require laxative threshold / digestive tolerance review per market.',
    ],
  },
  dairy: {
    label: 'Dairy, Yogurt & Frozen Desserts',
    labelZh: '乳制品与冰淇淋冷冻甜品',
    risks: [
      'Freezing point depression (FPD): erythritol lowers freezing point strongly (~2.8× sucrose), while allulose (~1.9×) helps preserve scoopability.',
      'In cultured dairy, check fermentation curve and post-acidification stability.',
    ],
  },
  sauce: {
    label: 'Sauces, Condiments & Marinades',
    labelZh: '调味酱汁与腌料',
    risks: [
      'Sucrose contributes glossy body and water-binding; pair high-intensity sweeteners with soluble fiber or hydrocolloids.',
      'Check thermal pasteurization stability and salt-sweetness balance.',
    ],
  },
};

export function calculateCoReplacement(baseResult, bulker = {}) {
  if (!baseResult?.ready || !baseResult.removedSugar) return null;
  const removed = baseResult.removedSugar;
  const highFactor = baseResult.factor;
  const bulkFactor = Number(bulker.factor);
  if (!Number.isFinite(bulkFactor) || bulkFactor < 0) return null;
  if (highFactor <= bulkFactor + 1e-9) {
    return { valid: false, reason: 'High-intensity factor must exceed the bulking carrier sweetness factor to balance mass & sweetness simultaneously.' };
  }
  const bulkKg = ((highFactor - 1) * removed) / (highFactor - bulkFactor);
  const highKg = removed - bulkKg;
  if (bulkKg < -1e-9 || highKg < -1e-9) {
    return { valid: false, reason: 'Cannot balance mass and sweetness with these factors (carrier may be sweeter than target).' };
  }
  const clampedBulk = Math.max(0, bulkKg);
  const clampedHigh = Math.max(0, highKg);
  const solidsReady = baseResult.solidsReady && bulker.solids !== '' && Number.isFinite(Number(bulker.solids));
  const combinedSolids = solidsReady
    ? clampedHigh * (Number(bulker.highSolids ?? 100) / 100) + clampedBulk * (Number(bulker.solids) / 100)
    : null;
  const netSolidsGap = solidsReady ? baseResult.removedSolids - combinedSolids : null;
  const costReady = baseResult.costReady && bulker.price !== '' && Number.isFinite(Number(bulker.price));
  const combinedCost = costReady
    ? clampedHigh * Number(bulker.highPrice ?? 0) + clampedBulk * Number(bulker.price)
    : null;
  const netCostChange = costReady ? combinedCost - baseResult.removedSugarCost : null;
  return {
    valid: true,
    highKg: clampedHigh,
    bulkKg: clampedBulk,
    balancedBatch: baseResult.originalBatch,
    netSolidsGap,
    netCostChange,
  };
}
