const evidenceCount = num(reviews.length);
$('evidenceScope').textContent =
  `Filters and rankings cover ${num(products.length)} selected products and ${evidenceCount} cleaned reviews. The full-catalog charts above stay fixed.`;

function auditBar(label, value, width) {
  return `<div class="chartrow"><div class="chartlabel"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>
    <div class="track" aria-hidden="true"><div class="bar" style="width:${width}%"></div></div></div>`;
}

const groups = audit.groups.slice(0, 6);
const maxCount = Math.max(...groups.map(group => group.clean));
$('catalogAudit').innerHTML = `
  <div class="sectionhead"><div>
    <h2>Full-catalog overview</h2>
    <p>${num(audit.clean)} cleaned reviews from ${num(audit.raw)} source rows, spanning ${num(audit.products)} reviewed products.</p>
  </div></div>
  <div class="audit-grid">
    <article>
      <h3>Review volume by listing category</h3>
      <p>Start with categories that have enough review evidence. The six largest categories are shown.</p>
      ${groups.map(group => auditBar(group.name, num(group.clean), group.clean / maxCount * 100)).join('')}
    </article>
    <article>
      <h3>1–2 star share before and after cleaning</h3>
      <p>Compare low-rating prevalence across the six largest categories and see whether cleaning changes the signal.</p>
      ${groups.map(group => auditBar(group.name,
        `${pct(group.raw_low / group.raw)} → ${pct(group.clean_low / group.clean)}`,
        group.clean_low / group.clean * 100)).join('')}
    </article>
    <article>
      <h3>Missing price and explicit brand</h3>
      <p>Check what information is available before comparing listings. Percentages use reviewed products in each category. Bars show unavailable price.</p>
      ${groups.map(group => auditBar(group.name,
        `${pct(group.missing_price / group.products)} price · ${pct(group.missing_brand / group.products)} brand`,
        group.missing_price / group.products * 100)).join('')}
    </article>
  </div>
  <p class="audit-foot">Removed ${num(audit.removals.blank || 0)} blank-text reviews,
  ${num(audit.removals.duplicate_key || 0)} repeated-key rows, and
  ${num(audit.removals.unmatched || 0)} reviews without matching listing metadata.
  Missing prices and explicit brands remain unavailable.</p>`;
