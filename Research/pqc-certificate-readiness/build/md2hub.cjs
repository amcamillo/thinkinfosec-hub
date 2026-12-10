// Rebuild the page from draft.md (run from the repo root):
//   node Research/pqc-certificate-readiness/build/md2hub.cjs Research/pqc-certificate-readiness
//   node Research/pqc-certificate-readiness/build/assemble.cjs Research/pqc-certificate-readiness 15
//   node scripts/research.cjs build
// draft.md -> hub briefing index.html (subset markdown: ##/### headings, paragraphs, -/1. lists, > quotes,
// images + "*Figure n.*" captions, **bold**, *em*, `code`, [links](url)). Usage: node md2hub.cjs <dir>
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
let md = fs.readFileSync(path.join(dir, 'draft.md'), 'utf8').replace(/\r\n/g, '\n');
md = md.replace(/<!--[\s\S]*?-->/g, '');
md = md.replace(/^# .*\n/m, '').replace(/^\*Draft v\d.*\*\n/m, '');
md = md.replace(/\n> Learn more about my Cloud[\s\S]*$/, '\n'); // closing block rendered by the template
md = md.replace(/\n---\s*$/m, '\n');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  const links = [];
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `\u0001${links.push([t, u]) - 1}\u0001`);
  s = esc(s);
  s = s.replace(/"([^"]*)"/g, '&ldquo;$1&rdquo;').replace(/'/g, '&rsquo;');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1<em>$2</em>');
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => { const [t, u] = links[+i];
    return `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}</a>`; });
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
};

const SECTION_IDS = {
  'What actually happened (and what didn\'t)': ['what-happened', 'The timeline'],
  'The NSA guidance, and why it\'s a procurement problem now': ['nsa', 'The guidance'],
  'Vendors follow, and customers ask the obvious question': ['vendors', 'The question'],
  'How CrowdStrike gives you that inventory': ['falcon-for-it', 'Fleet visibility'],
  'Zooming out: where certificates actually live': ['zoom-out', 'Beyond the endpoint'],
  'Which certificates actually break, and how': ['at-risk', 'The certificates'],
  'Explore the Risk yourself': ['explorer', 'Explore it'],
  'What the cloud providers are telling customers': ['cloud', 'Cloud providers'],
  'Architecting for Effective Solutions': ['start', 'Architecting'],
};
const FIG = {
  'diagram/pqc-week-timeline.png': { embed: 'diagram/pqc-week-timeline.animated.html?embed', ratio: '1228/529' },
  'diagram/pqc-effort-race.png': { embed: 'diagram/pqc-effort-race.animated.html?embed', ratio: '769/338' },
  'diagram/cert-topology.png': { embed: 'diagram/cert-topology.animated.html?embed', ratio: '1206/781' },
};

const blocks = md.split(/\n{2,}/).map(b => b.trim()).filter(Boolean);
const out = [], toc = [];
let open = false, pendingImg = null;
const startSection = (id, kicker, h2) => {
  if (open) out.push('</section>\n');
  out.push(`<section id="${id}">\n<p class="kicker">${kicker}</p>\n<h2>${inline(h2)}</h2>\n`);
  open = true;
};
startSection('opening', 'Opening', 'Do not ignore this');
toc.push(['opening', 'Opening']);

for (const b of blocks) {
  let m;
  if ((m = b.match(/^## (.+)$/))) {
    const [id, k] = SECTION_IDS[m[1]] || [m[1].toLowerCase().replace(/[^a-z0-9]+/g, '-'), 'Section'];
    startSection(id, k, m[1]); toc.push([id, k]); continue;
  }
  if (/^<(div|details|table)\b/.test(b)) { out.push(b + '\n'); continue; } // raw HTML block: no inline pass, no blank lines inside
  if (/^\*Table \d/.test(b)) { out.push(`<p class="tcap">${inline(b.replace(/^\*|\*$/g, ''))}</p>\n`); continue; }
  if ((m = b.match(/^### (.+)$/))) { out.push(`<h3>${inline(m[1])}</h3>\n`); continue; }
  if ((m = b.match(/^!\[([^\]]*)\]\(([^)]+)\)$/))) { pendingImg = { alt: m[1], src: m[2] }; continue; }
  if (pendingImg && /^\*Figure \d/.test(b)) {
    const cap = inline(b.replace(/^\*|\*$/g, '')), f = FIG[pendingImg.src], alt = esc(pendingImg.alt).replace(/"/g, '&quot;');
    out.push(f
      ? `<figure class="fig">\n  <iframe class="motion" src="${f.embed}" style="aspect-ratio:${f.ratio}" loading="lazy" title="${alt}"></iframe>\n  <img class="still" src="${pendingImg.src}" alt="${alt}">\n  <figcaption>${cap} <a href="${pendingImg.src}">Static image</a></figcaption>\n</figure>\n`
      : (() => { const b = fs.readFileSync(path.join(dir, pendingImg.src)), W = b.readUInt32BE(16), H = b.readUInt32BE(20);
          return `<figure class="fig"><img src="${pendingImg.src}" width="${W}" height="${H}" loading="lazy" alt="${alt}"><figcaption>${cap}</figcaption></figure>\n`; })());
    pendingImg = null; continue;
  }
  if (/^> /.test(b)) { out.push(`<blockquote><p>${inline(b.replace(/^> ?/gm, '').replace(/\n/g, ' '))}</p></blockquote>\n`); continue; }
  if (/^- /.test(b)) { out.push('<ul>\n' + b.split(/\n(?=- )/).map(li => `  <li>${inline(li.replace(/^- /, '').replace(/\n\s*/g, ' '))}</li>`).join('\n') + '\n</ul>\n'); continue; }
  if (/^\d+\. /.test(b)) { out.push('<ol>\n' + b.split(/\n(?=\d+\. )/).map(li => `  <li>${inline(li.replace(/^\d+\. /, '').replace(/\n\s*/g, ' '))}</li>`).join('\n') + '\n</ol>\n'); continue; }
  if (/^`\[/.test(b)) { console.error('WARN placeholder left in draft: ' + b); continue; }
  out.push(`<p>${inline(b.replace(/\n/g, ' '))}</p>\n`);
}
if (pendingImg) throw new Error('image without a Figure caption: ' + pendingImg.src);
out.push('</section>\n');
const words = md.replace(/[#>*`!\[\]()-]/g, ' ').split(/\s+/).filter(Boolean).length;
fs.writeFileSync(path.join(require('os').tmpdir(), 'pqc-briefing-body.html'), out.join('\n'));
fs.writeFileSync(path.join(require('os').tmpdir(), 'pqc-briefing-toc.html'), toc.map(([id, k]) => `  <a href="#${id}">${k}</a>`).join('\n'));
console.log(`sections ${toc.length}, words ${words}, read ${Math.round(words / 230)} min`);
