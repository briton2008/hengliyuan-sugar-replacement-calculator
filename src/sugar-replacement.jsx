import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Calculator, Check, Printer, RotateCcw } from 'lucide-react';
import { translateProjectTree } from './project-tools-view.jsx';
import { projectTranslator } from './project-tools-locale.mjs';
import { toolsContentLanguage, toolsPath } from './sweetener-tools-locale.mjs';
import CompanyToolDocument from './company-tool-document.jsx';
import { priceConfirmedLabel } from './sweetener-blend-cost.mjs';
import {
  APPLICATION_RISK_CHECKLISTS,
  BULKING_CARRIERS,
  REPLACEMENT_PRESETS,
  calculateCoReplacement,
  calculateReplacement,
  replacementBrief,
  replacementIngredients,
  replacementNumber as f,
  replacementPreset,
  replacementTitle,
  sweetnessReferences,
} from './sugar-replacement-model.mjs';
import { replacementFaqs } from './sugar-replacement-content.mjs';
import { consumeToolHandoff, downloadCsv, downloadJson, readJsonFile, setToolHandoff } from './tool-suite-utils.mjs';
import { ToolFileActions, ToolHandoffBanner, ToolMobileStickyBar, ToolPresetBar, ToolSuiteBar } from './tool-suite-bar.jsx';
import './oem-configurator.css';
import './sugar-replacement.css';
import './tool-suite-v2.css';

const start = () => ({ project: '', market: '', application: '', batch: '', sugar: '', reduction: '', ingredientId: '', name: '', factor: '', sugarSolids: '', replacementSolids: '', sugarPrice: '', replacementPrice: '', notes: '' });

export default function SugarReplacement({ onInquiry, languageCode = "EN" }) {
  const t = projectTranslator(languageCode);
  const isZh = ['CN', 'TC'].includes(languageCode);
  const [data, setData] = useState(start), [result, setResult] = useState(null), [errors, setErrors] = useState([]);
  const [handoff, setHandoff] = useState(null);
  const [coMode, setCoMode] = useState(false);
  const [bulker, setBulker] = useState({ id: 'erythritol', factor: '0.7', solids: '100', price: '11' });
  const [matrixKey, setMatrixKey] = useState('beverage');
  const [fileStatus, setFileStatus] = useState('');
  const resultRef = useRef(null), errorRef = useRef(null);
  const reference = sweetnessReferences[data.ingredientId];

  useEffect(() => {
    const incoming = consumeToolHandoff('sugar-reduction-replacement-calculator');
    if (incoming?.payload) {
      setHandoff(incoming);
      setData(cur => ({
        ...cur,
        batch: incoming.payload.batch ? String(incoming.payload.batch) : cur.batch,
        ingredientId: 'custom',
        name: 'Hengliyuan Custom Blend',
        factor: incoming.payload.sweetnessFactor ? String(Number(incoming.payload.sweetnessFactor.toFixed(4))) : cur.factor,
        replacementPrice: incoming.payload.packedCostPerKg ? String(Number(incoming.payload.packedCostPerKg.toFixed(2))) : cur.replacementPrice,
      }));
    }
  }, []);

  const update = (name, value) => { setData(old => ({ ...old, [name]: value, ...(name === 'ingredientId' ? { ...replacementPreset(value), name: '' } : {}) })); setResult(null); setErrors([]); };
  function focusField(name) { const input = document.getElementById(`replacement-${name}`); if (input?.closest('details')) input.closest('details').open = true; input?.focus(); }
  function calculate(event) {
    event.preventDefault(); const r = calculateReplacement(data); setErrors(r.errors); setResult(r.ready ? r : null);
    requestAnimationFrame(() => (r.ready ? resultRef : errorRef).current?.focus());
  }
  function field(name, label, help, options = {}) {
    const error = errors.find(e => e.field === name);
    return <div className="replacement-field"><label htmlFor={`replacement-${name}`}>{label}{options.required && <span aria-hidden="true"> *</span>}</label><input id={`replacement-${name}`} name={name} type={options.type || 'number'} step="any" min="0" {...options} value={data[name]} aria-invalid={!!error} aria-describedby={`replacement-${name}-help`} onWheel={e => { if (e.currentTarget.type === 'number') e.currentTarget.blur(); }} onChange={e => update(name, e.target.value)} /><p id={`replacement-${name}-help`}>{error ? <span className="replacement-inline-error">{error.text}</span> : help}</p></div>;
  }

  function applyPreset(preset) {
    setData({ ...preset.data });
    const r = calculateReplacement(preset.data);
    setErrors(r.errors);
    setResult(r.ready ? r : null);
    setFileStatus(isZh ? `已载入示例：${preset.labelZh}` : `Loaded example preset: ${preset.label}`);
  }

  function handleExportJson() {
    downloadJson('hengliyuan-sugar-replacement', { tool: 'sugar-reduction-replacement-calculator', data, coMode, bulker, matrixKey });
    setFileStatus(isZh ? '减糖替代工程 (.json) 已保存到本地。' : 'Project file (.json) downloaded locally.');
  }

  async function handleImportJson(file) {
    const res = await readJsonFile(file);
    if (!res.ok || !res.data?.data) {
      setFileStatus(isZh ? 'JSON 格式不匹配减糖替代工程。' : 'Invalid replacement project JSON file.');
      return;
    }
    setData({ ...start(), ...res.data.data });
    if (res.data.bulker) setBulker(res.data.bulker);
    if (res.data.coMode !== undefined) setCoMode(Boolean(res.data.coMode));
    if (res.data.matrixKey) setMatrixKey(res.data.matrixKey);
    const r = calculateReplacement(res.data.data);
    setResult(r.ready ? r : null);
    setFileStatus(isZh ? '已导入本地减糖工程。' : 'Local replacement project imported.');
  }

  function handleExportCsv() {
    if (!result) return;
    downloadCsv(
      'hengliyuan-sugar-replacement.csv',
      ['Metric', 'Value', 'Unit'],
      [
        ['Original batch', result.originalBatch, 'kg'],
        ['Sucrose removed', result.removedSugar, 'kg'],
        ['Sucrose retained', result.retainedSugar, 'kg'],
        ['Replacement weight', result.replacementKg, 'kg'],
        ['Mass gap', result.massGap, 'kg'],
        ['Unbalanced batch', result.unbalancedBatch, 'kg'],
        ['Dry-solids gap', result.solidsGap ?? '', 'kg'],
        ['Cost change', result.costChange ?? '', 'CNY'],
      ]
    );
  }

  function sendToSample() {
    if (!result) return;
    setToolHandoff('sweetener-sample-comparison', 'sugar-reduction-replacement-calculator', {
      project: data.project || 'Sugar Reduction Bench Trial',
      application: data.application || '',
      target: `Replace ${data.reduction}% sucrose in ${data.batch} kg batch`,
    });
    window.location.assign(toolsPath(languageCode, 'sweetener-sample-comparison'));
  }

  const coResult = coMode && result ? calculateCoReplacement(result, { ...bulker, highSolids: data.replacementSolids || 100, highPrice: data.replacementPrice }) : null;
  const brief = result ? replacementBrief(data, languageCode) : null;
  const signed = value => `${value > 0 ? '+' : ''}${f(value)}`;
  const checklist = APPLICATION_RISK_CHECKLISTS[matrixKey];

  return (
    <>
      {translateProjectTree(
        <div className="sweetener-tools-page oem-page replacement-page" lang={toolsContentLanguage(languageCode)}>
          <div className="blend-container">
            <nav className="blend-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="/tools/">Tools</a><span>/</span><span aria-current="page">Sugar replacement</span></nav>
            <ToolSuiteBar activeSlug="sugar-reduction-replacement-calculator" languageCode={languageCode} />
            <header className="blend-hero oem-hero"><div><p className="blend-eyebrow">HENGLIYUAN / FORMULATION TOOLS</p><h1>{t(replacementTitle)}{languageCode === "JA" ? "" : "."}</h1><p>Less sucrose. A different balance.<br />See the weights before the first trial.</p></div><p className="oem-privacy"><Check size={16} aria-hidden="true" /> Free · No login<br /><span>Your entries stay in this page.</span></p></header>
            <div className="oem-intro"><Calculator size={24} aria-hidden="true" /><p>Start with sucrose in your original formula. Set the portion you want to replace, then estimate a theoretically equal-sweetness amount of one ingredient or a named blend. Check the mass gap before treating the result as a formula.</p></div>
            <ToolHandoffBanner handoff={handoff} onDismiss={() => setHandoff(null)} languageCode={languageCode} />
            <ToolPresetBar presets={REPLACEMENT_PRESETS} onSelect={applyPreset} languageCode={languageCode} />
            <noscript><p>Enable JavaScript to calculate. The formulas and explanation below remain available.</p></noscript>

            <div className="oem-workspace">
              <form className="oem-form replacement-form" onSubmit={calculate} noValidate aria-label="Sugar replacement inputs">
                <div className="oem-form-toolbar"><span>YOUR FORMULA WORKSHEET</span><button className="blend-reset" type="button" onClick={() => { setData(start()); setErrors([]); setResult(null); setFileStatus(''); }}><RotateCcw size={15} aria-hidden="true" />Reset</button></div>
                {errors.length > 0 && <div className="replacement-errors" ref={errorRef} tabIndex={-1} role="alert"><h2>Check these inputs</h2><ul>{errors.map((e, i) => <li key={i}><button type="button" onClick={() => focusField(e.field)}>{e.text}</button></li>)}</ul></div>}
                <fieldset><legend>01 / Original formula & target</legend><div className="replacement-pair">{field('batch', 'Original formula batch (kg)', 'Before processing; includes the sucrose entered below.', { required: true })}{field('sugar', 'Sucrose in this batch (kg)', 'Use sucrose weight, not total sugars from a nutrition label.', { required: true })}</div>{field('reduction', 'Target reduction of this sucrose (%)', '0–100%. This is an ingredient target, not a nutrition-label claim.', { required: true, max: 100 })}</fieldset>
                <fieldset><legend>02 / Replacement ingredient or blend</legend><div className="replacement-field"><label htmlFor="replacement-ingredientId">What will replace the sweetness? *</label><select id="replacement-ingredientId" value={data.ingredientId} aria-invalid={errors.some(e => e.field === 'ingredientId')} onChange={e => update('ingredientId', e.target.value)}><option value="">Choose an ingredient or your blend</option>{replacementIngredients.map(item => <option key={item.id} value={item.id}>{t(item.custom ? item.name : `${item.name} · ${item.grade}`)}</option>)}</select></div>{data.ingredientId === 'custom' && field('name', 'Blend or ingredient name', 'Use the complete blend identity or your sample version.', { type: 'text', maxLength: 100, required: true })}{field('factor', 'Relative sweetness by weight (sucrose = 1)', reference ? reference.min === reference.max ? `Editable reference: ${reference.min}. This is not a measured Hengliyuan batch factor.` : `Choose one factor from ${reference.min} to ${reference.max}. No midpoint is selected for you.` : 'Enter a factor for the as-received ingredient or complete blend, not just its active component.', { required: true })}{reference?.url && <p className="replacement-reference"><a href={reference.url} target="_blank" rel="noreferrer">Sweetness reference: {reference.source}</a>. Actual grade, dose, base and concentration require sensory testing.</p>}</fieldset>
                <details className="replacement-options"><summary>03 / Dry matter & cost comparison — optional</summary><div className="replacement-options-body"><p>These inputs do not change the theoretical dose. Leave unknown values blank.</p><div className="replacement-pair">{field('sugarSolids', 'Sucrose material dry matter (%)', 'As-received material. No dry-matter value is assumed.', { max: 100 })}{field('replacementSolids', 'Replacement dry matter (%)', 'From its specification or measurement; purity is not a dry-matter value.', { max: 100 })}</div><div className="replacement-pair">{field('sugarPrice', 'Sucrose price (CNY/kg)', 'Your quotation, on the same as-received basis.')}{field('replacementPrice', 'Replacement price (CNY/kg)', 'Editable ingredient price; no finished-formula cost is implied.')}</div><p>The six preset prices are indicative EXW references confirmed {priceConfirmedLabel}. Confirm current prices and scope. No sucrose or custom-blend price is assumed.</p></div></details>

                <details className="replacement-options" translate="no" open={coMode || undefined}>
                  <summary>{isZh ? '03B / 高倍甜味剂 + 填充载体协同补差（同时拉平甜度与质量缺口）' : '03B / Co-replacement with bulking carrier (balance sweetness & mass)'}</summary>
                  <div className="replacement-options-body">
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
                      <input type="checkbox" checked={coMode} onChange={e => setCoMode(e.target.checked)} />
                      {isZh ? '启用双组分协同配平（自动按 100% 补齐减糖质量）' : 'Enable dual-component mass & sweetness balance'}
                    </label>
                    {coMode && (
                      <div className="hly-v2-grid">
                        <label>
                          {isZh ? '填充载体' : 'Bulking carrier'}
                          <select
                            value={bulker.id}
                            onChange={e => {
                              const found = BULKING_CARRIERS.find(b => b.id === e.target.value);
                              if (found) setBulker({ id: found.id, factor: String(found.factor), solids: String(found.solids), price: String(found.price) });
                            }}
                          >
                            {BULKING_CARRIERS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                          </select>
                        </label>
                        <label>
                          {isZh ? '载体甜度系数' : 'Carrier factor'}
                          <input type="number" step="any" min="0" value={bulker.factor} onChange={e => setBulker(b => ({ ...b, factor: e.target.value }))} />
                        </label>
                        <label>
                          {isZh ? '载体固形物 (%)' : 'Carrier solids (%)'}
                          <input type="number" step="any" min="0" max="100" value={bulker.solids} onChange={e => setBulker(b => ({ ...b, solids: e.target.value }))} />
                        </label>
                        <label>
                          {isZh ? '载体单价 (CNY/kg)' : 'Carrier price (CNY/kg)'}
                          <input type="number" step="any" min="0" value={bulker.price} onChange={e => setBulker(b => ({ ...b, price: e.target.value }))} />
                        </label>
                      </div>
                    )}
                  </div>
                </details>

                <details className="replacement-options"><summary>04 / Details to keep with your trial — optional</summary><div className="replacement-options-body">{field('project', 'Project or sample reference', '', { type: 'text', maxLength: 100 })}{field('market', 'Destination market', 'Ingredient and label suitability need market-specific review.', { type: 'text', maxLength: 150 })}{field('application', 'Food or drink application', 'Keep the real base and process with your result.', { type: 'text', maxLength: 200 })}<div className="replacement-field"><label htmlFor="replacement-notes">Processing, packaging, quantity, documents and sample needs</label><textarea id="replacement-notes" rows={4} maxLength={1200} value={data.notes} onChange={e => update('notes', e.target.value)} /></div></div></details>
                <div style={{ padding: '10px 28px 0' }}>
                  <ToolFileActions onExportJson={handleExportJson} onImportJson={handleImportJson} onExportCsv={result ? handleExportCsv : null} languageCode={languageCode} />
                  {fileStatus && <p style={{ fontSize: 12, color: '#526557', margin: '4px 0 0' }} role="status" translate="no">{fileStatus}</p>}
                </div>
                <button className="replacement-calculate" type="submit">Calculate replacement weights <ArrowRight size={17} aria-hidden="true" /></button>
              </form>

              <aside className="oem-summary replacement-result" id="replacement-result" ref={resultRef} tabIndex={-1} aria-labelledby="replacement-result-title" data-testid="replacement-result">
                <p className="blend-eyebrow">THEORETICAL / FOR A CONTROLLED TRIAL</p>
                <h2 id="replacement-result-title">{result ? 'The weights to review.' : 'Start with the sucrose you use.'}</h2>
                {result ? (
                  <>
                    <p>{<span translate="no">{result.item.custom ? result.item.name : t(result.item.name)}</span>} {t`· factor ${f(result.factor)}× sucrose`}</p>
                    <dl className="oem-metrics">
                      <div><dt>Replacement ingredient / blend</dt><dd data-testid="replacement-kg">{f(result.replacementKg)} kg</dd></div>
                      <div><dt>Sucrose removed / retained</dt><dd>{f(result.removedSugar)} / {f(result.retainedSugar)} kg</dd></div>
                      <div><dt>{result.massGap >= 0 ? 'Mass to restore to original batch' : 'Excess mass to resolve'}</dt><dd data-testid="mass-gap">{f(Math.abs(result.massGap))} kg</dd></div>
                      <div><dt>Batch before any mass correction</dt><dd>{f(result.unbalancedBatch)} kg</dd></div>
                    </dl>
                    {coMode && coResult && (
                      <section className="replacement-secondary" translate="no">
                        <h3>{isZh ? '协同补差配平方案（100% 恢复原批量）' : 'Co-Replacement Balanced Plan (0 Mass Gap)'}</h3>
                        {coResult.valid ? (
                          <>
                            <p><strong>{f(coResult.highKg)} kg</strong> {result.item.name} + <strong>{f(coResult.bulkKg)} kg</strong> {BULKING_CARRIERS.find(b => b.id === bulker.id)?.name}</p>
                            <p>{isZh ? `配平后总批量：${f(coResult.balancedBatch)} kg` : `Balanced total batch: ${f(coResult.balancedBatch)} kg`}</p>
                            {coResult.netSolidsGap !== null && <p>{isZh ? `净固形物差：${f(coResult.netSolidsGap)} kg` : `Net dry-solids gap: ${f(coResult.netSolidsGap)} kg`}</p>}
                            {coResult.netCostChange !== null && <p>{isZh ? `双组分原料成本变化：${signed(coResult.netCostChange)} CNY` : `Combined cost delta: ${signed(coResult.netCostChange)} CNY`}</p>}
                          </>
                        ) : <p>{coResult.reason}</p>}
                      </section>
                    )}
                    <p className="replacement-boundary">The mass gap is not an instruction to add water or a carrier. Resolve it in the complete formula. Sweetness concentration can differ until batch mass is balanced.</p>
                    <section className="replacement-secondary"><h3>Dry-solids difference</h3>{result.solidsReady ? <><p>{f(result.removedSolids)} kg removed · {f(result.replacementDrySolids)} kg added.</p><strong data-testid="solids-gap">{f(Math.abs(result.solidsGap))} kg {result.solidsGap >= 0 ? 'dry-solids gap' : 'dry-solids excess'}</strong><p>Removed and added materials only, not whole-formula solids.</p></> : <p>Not calculated. Enter both dry-matter percentages; unknown is not zero.</p>}</section>
                    <section className="replacement-secondary"><h3>Selected ingredient cost change</h3>{result.costReady ? <><strong data-testid="cost-change">{signed(result.costChange)} CNY per original batch</strong><p>Original sucrose: CNY {f(result.originalSugarCost)}. Retained sucrose + replacement: CNY {f(result.selectedCosts)}.</p></> : <p>Not calculated. Enter both CNY/kg prices on the same quotation basis.</p>}<p>Excludes any mass/solids correction, other ingredients, processing, loss, packaging, filling, freight and taxes. This is not whole-formula savings.</p></section>
                    <div className="oem-actions">
                      <button type="button" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />Print / save company PDF</button>
                      <button type="button" translate="no" onClick={sendToSample}>{isZh ? '带入样品盲测品评 →' : 'Send to Sample Comparison →'}</button>
                    </div>
                    <label className="oem-brief-label">Complete replacement worksheet<textarea readOnly rows={8} value={brief} /></label>
                    <button className="oem-contact" type="button" aria-haspopup="dialog" onClick={() => onInquiry?.(t('Sugar replacement trial'), brief)}>Request Sample / Quote with This Calculation <ArrowRight size={16} aria-hidden="true" /></button>
                    <p className="oem-net-note">Review the attached worksheet before sending. Nothing is sent automatically.</p>
                  </>
                ) : (
                  <p className="oem-summary-note">Enter the batch, sucrose weight, reduction target and replacement factor. Dry-solids and cost comparisons remain unavailable until you provide the optional inputs.</p>
                )}

                <div className="hly-v2-box" translate="no">
                  <label style={{ display: 'grid', gap: 6, fontSize: 12, fontWeight: 600 }}>
                    {isZh ? '分应用场景工艺风险清单：' : 'Application Process Risk Checklist:'}
                    <select value={matrixKey} onChange={e => setMatrixKey(e.target.value)} style={{ minHeight: 38, padding: '6px 8px', borderRadius: 6, border: '1px solid #c4d3c8' }}>
                      {Object.entries(APPLICATION_RISK_CHECKLISTS).map(([k, info]) => (
                        <option key={k} value={k}>{isZh ? info.labelZh : info.label}</option>
                      ))}
                    </select>
                  </label>
                  <ul style={{ margin: '10px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.6, color: '#526557' }}>
                    {checklist.risks.map((item, idx) => <li key={idx}>{item}</li>)}
                  </ul>
                </div>
              </aside>
            </div>

            <section className="oem-method"><h2>The calculation, in plain terms</h2><p>Removed sucrose = original sucrose × target reduction ÷ 100. The replacement weight is scaled from a 1 kg sucrose-equivalent reference: replacement = removed sucrose ÷ relative sweetness factor. Retained sucrose = original sucrose − removed sucrose. The original formula batch includes all its ingredients before processing.</p><p>Mass gap = removed sucrose − replacement. Batch before correction = original batch − removed sucrose + replacement. A positive gap means less mass; a negative gap means excess mass. The tool does not choose an adjustment ingredient or change the rest of your recipe.</p><p>If both dry-matter values are known, dry-solids gap = removed sucrose × its dry-matter fraction − replacement × its dry-matter fraction. This compares only the removed and added materials. It does not estimate other ingredients, evaporation, processing yield or the solids of the complete finished food.</p><p>If both prices are entered, cost change = replacement weight × replacement price − removed sucrose × sucrose price. A positive change is an increase. Compare the complete formula cost only after the replacement, any bulk adjustment and the actual dose have passed your trial.</p></section>
            <section className="oem-review"><div><p className="blend-eyebrow">FROM NUMBERS TO A SAMPLE</p><h2>Keep sweetness and structure separate.</h2><p>Hengliyuan's application workflow starts with the product, current control, target change and ingredient restrictions. A high-intensity sweetener can address sweetness while leaving a substantial mass or texture gap.</p></div><ol><li>Confirm the market, food category, grade, complete composition and sample version.</li><li>Keep the current/sucrose control. Compare the actual dose in the real base and process.</li><li>Check application-specific questions: fermentation and volume in bread, acidity and aroma in drinks, or freezing and melting in desserts.</li><li>Record sensory and physical observations before the next sample or quotation discussion.</li></ol></section>
            <nav className="replacement-links" aria-label="Continue your project"><a href="/tools/sweetener-blend-cost-calculator/">Calculate a full sweetener blend cost <ArrowRight size={16} aria-hidden="true" /></a><a href="/tools/sweetener-sample-comparison/">Record the sample comparison <ArrowRight size={16} aria-hidden="true" /></a><a href="/en/products/custom-sweetener-blends/">Explore custom blend development <ArrowRight size={16} aria-hidden="true" /></a></nav>
            <section className="blend-faq"><div><p className="blend-eyebrow">BEFORE REFORMULATING</p><h2>Useful answers.</h2></div><div>{replacementFaqs.map(([q, a], i) => <details key={q}><summary><span className="blend-faq-number">{String(i + 1).padStart(2, '0')}</span><span>{q}</span></summary><p>{a}</p></details>)}</div></section>
            <p className="blend-attribution">Replacement engine and scaling adapted from <a href="https://github.com/lo-maxwell/ingredient-substitutor" target="_blank" rel="noreferrer">ingredient-substitutor</a> · <a href="/licenses/ingredient-substitutor-MIT.txt">MIT license</a>. Company ingredient data and sample-planning calculations added by Hengliyuan. Upstream recipe ratios and AI explanations are not used.</p>
          </div>
          {brief && <CompanyToolDocument languageCode={languageCode} title="SUGAR REPLACEMENT WORKSHEET" category="FORMULATION & SAMPLE REVIEW" text={brief} />}
        </div>,
        languageCode
      )}
      <ToolMobileStickyBar
        ready={Boolean(result)}
        summaryText={result ? `${f(result.replacementKg)} kg` : ''}
        targetHref="#replacement-result"
        onPrint={() => window.print()}
        onInquiry={() => onInquiry?.(t('Sugar replacement trial'), brief)}
        languageCode={languageCode}
      />
    </>
  );
}
