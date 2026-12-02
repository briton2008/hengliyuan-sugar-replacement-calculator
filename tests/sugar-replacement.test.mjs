import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateReplacement, replacementBrief, replacementPreset } from '../src/sugar-replacement-model.mjs';
import { SubstitutionEngine, scaleSubstitution } from '../src/vendor/ingredient-substitutor.mjs';
const base = { batch: 100, sugar: 10, reduction: 50, ingredientId: 'custom', name: 'Trial blend', factor: 2 };
test('adapted upstream engine filters rule data and scales every replacement component', () => {
  const rule = { name: 'trial', recipeTypes: ['formula'], tags: ['customer'], baseAmount: { quantity: 2, unit: 'kg' }, substitution: [{ ingredient: 'a', quantity: 1, unit: 'kg' }, { ingredient: 'b', quantity: 0.5, unit: 'kg' }] };
  const engine = new SubstitutionEngine([{ ingredient: 'Sucrose', substitutes: [rule] }]);
  assert.equal(engine.getSubstitutes(' sucrose ', ['formula'], ['customer']).length, 1);
  assert.equal(engine.getSubstitutes('sucrose', ['formula'], ['other']).length, 0);
  assert.equal(engine.getSubstitutes('unknown', ['formula']).length, 0);
  assert.deepEqual(scaleSubstitution(rule, 10).map(x => x.quantity), [5, 2.5]);
  assert.throws(() => scaleSubstitution({ ...rule, baseAmount: { quantity: 0, unit: 'kg' } }, 2));
  assert.throws(() => scaleSubstitution(rule, -1));
});
test('known arithmetic balances removed sucrose, replacement, dry matter and selected costs', () => {
  const r = calculateReplacement({ ...base, sugarSolids: 100, replacementSolids: 80, sugarPrice: 8, replacementPrice: 20 });
  assert.equal(r.ready, true); assert.equal(r.removedSugar, 5); assert.equal(r.retainedSugar, 5); assert.equal(r.replacementKg, 2.5);
  assert.equal(r.massGap, 2.5); assert.equal(r.unbalancedBatch, 97.5); assert.equal(r.solidsGap, 3);
  assert.equal(r.originalSugarCost, 80); assert.equal(r.replacementCost, 50); assert.equal(r.costChange, 10); assert.equal(r.selectedCosts, 90);
});
test('a sub-sucrose factor creates excess weight, never a fictitious positive filler need', () => {
  const r = calculateReplacement({ ...base, factor: 0.5, sugarSolids: 100, replacementSolids: 100 });
  assert.equal(r.replacementKg, 10); assert.equal(r.massGap, -5); assert.equal(r.unbalancedBatch, 105); assert.equal(r.solidsGap, -5);
});
test('unknown optional values remain unavailable; explicit zero prices and solids are valid', () => {
  const r = calculateReplacement(base); assert.equal(r.ready, true); assert.equal(r.solidsGap, null); assert.equal(r.costChange, null);
  assert.equal(calculateReplacement({ ...base, sugarSolids: 100 }).solidsReady, false);
  assert.equal(calculateReplacement({ ...base, replacementPrice: 20 }).costReady, false);
  const z = calculateReplacement({ ...base, sugarSolids: 0, replacementSolids: 0, sugarPrice: 0, replacementPrice: 0 });
  assert.equal(z.solidsGap, 0); assert.equal(z.costChange, 0);
});
test('zero reduction and complete replacement preserve mass accounting', () => {
  for (const reduction of [0, 20, 100]) for (const factor of [0.7, 1, 200]) {
    const r = calculateReplacement({ ...base, reduction, factor });
    assert.equal(r.ready, true); assert.ok(Math.abs(r.retainedSugar + r.removedSugar - base.sugar) < 1e-12);
    assert.ok(Math.abs(r.unbalancedBatch + r.massGap - base.batch) < 1e-12);
    assert.ok(Math.abs(r.replacementKg * factor - r.removedSugar) < 1e-12);
  }
});
test('invalid or unsafe inputs do not produce an export', () => {
  for (const data of [null, [], {}, { ...base, batch: 0 }, { ...base, sugar: 101 }, { ...base, factor: 0 }, { ...base, factor: -2 }, { ...base, factor: Infinity }, { ...base, sugar: true }, { ...base, reduction: 101 }, { ...base, name: ' ' }, { ...base, sugarPrice: -1 }, { ...base, sugarSolids: 101 }, { ...base, replacementSolids: ' ' }, { ...base, ingredientId: 'unknown' }, { ...base, factor: 1e-320 }]) {
    assert.equal(calculateReplacement(data).ready, false); assert.equal(replacementBrief(data), null);
  }
});
test('company preset references are reused with no midpoint or dry-matter assumptions', () => {
  assert.equal(replacementPreset('erythritol').factor, '0.7'); assert.equal(replacementPreset('allulose').replacementSolids, '');
  assert.equal(replacementPreset('stevia-ra98').factor, ''); assert.equal(replacementPreset('custom').replacementPrice, '');
  assert.equal(calculateReplacement({ ...base, ingredientId: 'stevia-ra98', factor: 1 }).ready, false);
});
test('worksheet preserves project basis and limits', () => {
  const brief = replacementBrief({ ...base, market: 'USA', application: 'Coffee base', notes: 'Spec requested; packaging undecided' });
  assert.match(brief, /USA/); assert.match(brief, /Coffee base/); assert.match(brief, /packaging undecided/);
  assert.match(brief, /not whole-formula savings/); assert.match(brief, /Nothing is sent automatically/);
});
