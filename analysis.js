/* Shared review filtering and product metrics. */
const {rules: RULES, products, reviews, audit} = window.dashboardData;
function filterReviews(state,{comparison=false}={}){const ids=new Set(products.filter(p=>(!state.category||p.category===state.category)&&(comparison||!state.brand||p.brand===state.brand)&&p.total>=state.minimum).map(p=>p.id));return reviews.filter(r=>ids.has(r.parent_asin)&&(state.rating==='high'?r.rating>=4:r.rating<=Number(state.rating))&&(state.verified==='all'||r.verified===(state.verified==='yes'))&&(!state.from||r.date>=state.from)&&(!state.to||r.date<=state.to))}
function summarize(rows,concern){const matches=rows.filter(r=>r.terms[concern].length);return{eligible:rows.length,products:new Set(rows.map(r=>r.parent_asin)).size,average:rows.length?rows.reduce((a,r)=>a+r.rating,0)/rows.length:null,matches:matches.length,rate:rows.length?matches.length/rows.length:null}}
function groupRows(rows, keyFor) {
  const groups = new Map();
  for (const row of rows) {
    const key = keyFor(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return groups;
}

function summarizeProducts(rows, concern) {
  const grouped = groupRows(rows, row => row.parent_asin);
  return products.filter(product => grouped.has(product.id)).map(product => {
    const eligible = grouped.get(product.id);
    return {...product, ...summarize(eligible, concern),
      low: eligible.filter(row => row.rating <= 2).length};
  });
}

const brandByProduct = new Map(products.map(product => [product.id, product.brand]));
function summarizeBrands(rows) {
  return [...groupRows(rows, row => brandByProduct.get(row.parent_asin))].map(([brand, group]) => ({
    brand, ...summarize(group, 'noise'),
    concerns: Object.keys(RULES).map(concern => ({
      concern, count: group.filter(row => row.terms[concern].length).length,
    })).filter(item => item.count).sort((a,b) => b.count-a.count ||
      a.concern.localeCompare(b.concern)).slice(0,3),
  })).sort((a,b) => b.eligible-a.eligible || a.brand.localeCompare(b.brand));
}
