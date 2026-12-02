// Adapted from lo-maxwell/ingredient-substitutor (MIT), Maxwell Lo, 2026.
// Pinned source: 3782b19c5391cb0a8e579fc7f8ce00030d299528.
// SubstitutionEngine.ts and ResultsCard.tsx: injected company rule data, JS,
// strict weight validation; omitted unverified confidence/effect predictions.
// Full notice: /licenses/ingredient-substitutor-MIT.txt.
export class SubstitutionEngine {
  constructor(data) {
    this.ingredientMap = new Map();
    for (const entry of data) this.ingredientMap.set(entry.ingredient.toLowerCase(), { substitutes: entry.substitutes });
  }
  getIngredient(name) { return this.ingredientMap.get(name.toLowerCase().trim()); }
  getSubstitutes(ingredientName, recipeTypes, tags = []) {
    const ingredient = this.getIngredient(ingredientName);
    if (!ingredient) return [];
    return ingredient.substitutes
      .filter(sub => sub.recipeTypes?.some(rt => recipeTypes.includes(rt)) ?? true)
      .filter(sub => tags.every(t => sub.tags.includes(t)));
  }
}

// Upstream ResultsCard scales each substitution quantity by desired/base amount.
export function scaleSubstitution(substitute, desiredQty) {
  const base = substitute.baseAmount;
  if (!Number.isFinite(desiredQty) || desiredQty < 0 || !Number.isFinite(base.quantity) || base.quantity <= 0 || base.unit !== 'kg') throw new RangeError('Use finite non-negative kg quantities and a positive kg base.');
  const scaleFactor = desiredQty / base.quantity;
  return substitute.substitution.map(item => {
    const quantity = item.quantity * scaleFactor;
    if (item.unit !== 'kg' || !Number.isFinite(item.quantity) || item.quantity < 0 || !Number.isFinite(quantity) || desiredQty > 0 && item.quantity > 0 && quantity === 0) throw new RangeError('Invalid or unrepresentable replacement weight.');
    return { ...item, quantity };
  });
}
