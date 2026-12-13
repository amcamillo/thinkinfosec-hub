// Builds the world map, industry bars and victim table fragments from the-herald-orgs.json.
// Usage (from Research/the-herald): node diagrams/specs/build-charts.mjs <ne_110m_admin_0_countries.geojson> diagrams/specs/the-herald-orgs.json <outdir>; then inline the three .frag files into index.html
import fs from 'node:fs';
import path from 'node:path';
const [geoPath, dataPath, outDir] = process.argv.slice(2);
const geo = JSON.parse(fs.readFileSync(geoPath, 'utf8'));
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- Equal Earth projection ----
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
function ee(lon, lat) {
  const l = lon * Math.PI / 180, p = lat * Math.PI / 180;
  const th = Math.asin(M * Math.sin(p)), t2 = th * th, t6 = t2 * t2 * t2;
  const x = l * Math.cos(th) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
  const y = th * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
  return [x, y];
}
const W = 1000;
const [xMax] = ee(180, 0);
const yTop = ee(0, 78)[1], yBot = ee(0, -50)[1];
const s = (W / 2) / xMax;
const H = Math.round((yTop - yBot) * s);
const P = (lon, lat) => { const [x, y] = ee(lon, lat); return [Math.round(W / 2 + x * s), Math.round((yTop - y) * s)]; };

let land = '';
for (const f of geo.features) {
  if ((f.properties.ISO_A3 || f.properties.ADM0_A3) === 'ATA') continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) for (const ring of poly) {
    let d = '', last = '';
    for (const [lon, lat] of ring) {
      const [x, y] = P(lon, Math.max(-50, lat));
      const k = x + ',' + y; if (k === last) continue; last = k;
      d += (d ? 'L' : 'M') + k;
    }
    if (d.split('L').length > 2) land += d + 'Z';
  }
}

// ---- aggregate per country ----
const byCc = {};
for (const o of data.orgs) { (byCc[o.cc] ||= { data: [], incident: [], reported: [] })[o.status].push(o.org); }
// label side: computed from longitude so Europe/Asia clusters fan apart (left for west of each pair)
const side = { AU: 'left', NZ: 'right', US: 'left', KR: 'left', JP: 'right', GB: 'left', DE: 'right', CH: 'left' };
const dy = { CH: 14, GB: -6, DE: -8, KR: 10 };
let marks = '';
for (const [cc, v] of Object.entries(byCc)) {
  const [name, lon, lat] = data.places[cc];
  const [x, y] = P(lon, lat);
  const n = v.data.length + v.incident.length + v.reported.length;
  const r = 6 + Math.sqrt(n) * 6;
  const part = (k, l) => v[k].length ? `${v[k].length} ${l} (${v[k].join(', ')})` : '';
  const tip = `${name}: ` + [part('data', 'data exposure confirmed'), part('incident', 'incident confirmed, no data loss confirmed'), part('reported', 'reported only')].filter(Boolean).join('; ');
  const cls = v.data.length ? 'dv-conf' : v.incident.length ? 'dv-inc' : 'dv-rep';
  marks += `<g class="dv-pin" tabindex="0"><title>${esc(tip)}</title><circle cx="${x}" cy="${y}" r="${r + 10}" class="dv-hit"/>`;
  marks += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" class="${cls}"/>`;
  if (cls !== 'dv-rep' && v.reported.length) marks += `<circle cx="${x}" cy="${y}" r="${(r + 4).toFixed(1)}" class="dv-rep-ring"/>`;
  const sub = [v.data.length ? v.data.length + ' data' : '', v.incident.length ? v.incident.length + ' incident' : '', v.reported.length ? v.reported.length + ' reported' : ''].filter(Boolean).join(' · ');
  const sd = side[cc];
  const [lx, anchor] = sd === 'left' ? [x - r - 8, 'end'] : [x + r + 8, 'start'];
  const ly = y - 2 + (dy[cc] || 0);
  marks += `<text x="${lx}" y="${ly}" text-anchor="${anchor}" class="dv-lbl">${esc(name)}<tspan x="${lx}" dy="16" class="dv-sub">${esc(sub)}</tspan></text></g>`;
}
const PAD = 130;
const map = `<svg class="dv-map" viewBox="${-PAD} -10 ${W + 2 * PAD} ${H + 20}" role="img" aria-labelledby="dvmap-t"><title id="dvmap-t">World map of organisations hit in the November to December 2026 wave, by country, by confirmation status</title><path class="dv-land" d="${land}"/>${marks}</svg>`;

// ---- industry bars ----
const sectors = {};
for (const o of data.orgs) { (sectors[o.sector] ||= { data: 0, incident: 0, reported: 0, names: [] }); sectors[o.sector][o.status]++; sectors[o.sector].names.push(o.org); }
const tot = (v) => v.data + v.incident + v.reported;
const rows = Object.entries(sectors).sort((a, b) => tot(b[1]) - tot(a[1]) || b[1].data - a[1].data || b[1].incident - a[1].incident);
const BW = 640, LBL = 190, ROW = 34, BAR = 18, max = Math.max(...rows.map(([, v]) => tot(v)));
const unit = (BW - LBL - 120) / max;
let bars = '';
rows.forEach(([name, v], i) => {
  const y = 10 + i * ROW;
  bars += `<g class="dv-bar" tabindex="0"><title>${esc(`${name}: ${v.data} data exposure confirmed, ${v.incident} incident confirmed, ${v.reported} reported only (${v.names.join(', ')})`)}</title>`;
  bars += `<rect x="0" y="${y - 6}" width="${BW}" height="${ROW}" class="dv-hit"/>`;
  bars += `<text x="${LBL - 12}" y="${y + BAR / 2 + 5}" text-anchor="end" class="dv-lbl">${esc(name)}</text>`;
  let x = LBL;
  for (const [k, c] of [['data', 'dv-conf'], ['incident', 'dv-inc-bar'], ['reported', 'dv-rep-bar']]) {
    if (!v[k]) continue; const w = v[k] * unit - 2;
    bars += `<rect x="${x}" y="${y}" width="${w}" height="${BAR}" rx="4" class="${c}"/>`; x += w + 2;
  }
  bars += `<text x="${x + 6}" y="${y + BAR / 2 + 5}" class="dv-val">${[v.data, v.incident, v.reported].join(' · ')}</text></g>`;
});
const BH = 10 + rows.length * ROW;
const industry = `<svg class="dv-ind" viewBox="0 0 ${BW} ${BH}" role="img" aria-labelledby="dvind-t"><title id="dvind-t">Organisations in this tracker by industry, by confirmation status</title>${bars}</svg>`;

// ---- table ----
const trs = data.orgs.map((o) => `<tr><td class="t">${esc(o.org)}</td><td>${esc(data.places[o.cc][0])}</td><td>${esc(o.sector)}</td><td>${esc(o.exposed)}</td><td>${esc(o.records)}</td><td>${esc(o.by)}</td><td>${esc(o.ai)}</td><td><span class="dv-tag ${o.status}">${{ data: 'data confirmed', incident: 'incident confirmed', reported: 'reported' }[o.status]}</span></td></tr>`).join('\n        ');
const table = `<table class="clock-table dv-table">
      <thead><tr><th>Organisation</th><th>Country</th><th>Industry</th><th>What was exposed</th><th>Records</th><th>Confirmed by</th><th>AI involvement</th><th>Status</th></tr></thead>
      <tbody>
        ${trs}
      </tbody>
    </table>`;

fs.writeFileSync(path.join(outDir, 'the-herald-map.svg.frag'), map);
fs.writeFileSync(path.join(outDir, 'the-herald-industry.svg.frag'), industry);
fs.writeFileSync(path.join(outDir, 'the-herald-table.html.frag'), table);
console.log('map', map.length, 'bytes, H', H, '| industry rows', rows.length, '| table rows', data.orgs.length);
