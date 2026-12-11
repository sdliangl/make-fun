// Local replica of the seven gate rows (competition.yaml "The gate"), plus the
// dossier rebuild check. Run: node notes/validate.mjs [out-dir]
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from '../vendor/makefun-board.ts';

const out = process.argv[2] ?? new URL('../out', import.meta.url).pathname;
const snap = JSON.parse(readFileSync('/home/hatch/workspace/makefun/token-radar-01-kit/input/snapshot.json', 'utf8'));
const fails = [];
const ok = (name, cond, detail = '') => console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`) || (cond || fails.push(name));

// 1. dashboard_files: index.html + >=1 css + >=1 js, <=400 files, <=4MiB, names ok, no http(s) in attrs/css/js imports
{
  const dash = join(out, 'dashboard');
  const files = readdirSync(dash).filter((f) => statSync(join(dash, f)).isFile());
  const total = files.reduce((a, f) => a + statSync(join(dash, f)).size, 0);
  const nameOk = files.every((f) => /^[A-Za-z0-9._-]{1,128}$/.test(f) && !f.startsWith('.') && !f.startsWith('-'));
  const net = [];
  for (const f of files) {
    const t = readFileSync(join(dash, f), 'utf8');
    if (/\b(?:src|href)\s*=\s*["']https?:\/\//i.test(t) || /@import\s+["']https?:\/\//i.test(t) || /from\s+["']https?:\/\//i.test(t) || /require\(\s*["']https?:\/\//.test(t) || /import\(\s*["']https?:\/\//.test(t)) net.push(f);
    if (f.endsWith('.css') && /url\(\s*["']?https?:\/\//i.test(t)) net.push(f);
  }
  ok('dashboard_files', existsSync(join(dash, 'index.html')) && files.some((f) => f.endsWith('.css')) && files.some((f) => f.endsWith('.js')) && files.length <= 400 && total <= 4_194_304 && nameOk && net.length === 0,
    `${files.length} files, ${total} bytes, network refs: ${net.join(',') || 'none'}`);
}

// 2-5. board_file / sorted_by_value / coverage / farm_steps
{
  const board = JSON.parse(readFileSync(join(out, 'board.json'), 'utf8'));
  const rows = board.rows;
  const slugs = new Set(snap.protocols.map((p) => p.slug));
  const seen = new Set();
  let bad = null;
  for (const r of rows) {
    if (!slugs.has(r.slug)) { bad = `unknown slug ${r.slug}`; break; }
    if (seen.has(r.slug)) { bad = `dup slug ${r.slug}`; break; }
    seen.add(r.slug);
    if (typeof r.name !== 'string' || !r.name) { bad = `${r.slug}: empty name`; break; }
    if (!Number.isSafeInteger(r.implied_value_usd) || r.implied_value_usd <= 0 || r.implied_value_usd > 1e14) { bad = `${r.slug}: bad implied value`; break; }
    if (!Array.isArray(r.farm_steps) || r.farm_steps.length < 3 || r.farm_steps.length > 12) { bad = `${r.slug}: ${r.farm_steps?.length} farm steps`; break; }
    for (const s of r.farm_steps) if (typeof s !== 'string' || s.trim().length < 20 || s.trim().length > 600) { bad = `${r.slug}: farm step ${s.trim().length} chars`; break; }
  }
  ok('board_file', rows.length >= 100 && rows.length <= 4000 && bad === null, `${rows.length} rows${bad ? ', ' + bad : ''}`);
  const ranks = rows.map((r) => r.rank).sort((a, b) => a - b);
  const ranksOk = ranks.every((v, i) => v === i + 1);
  const byRank = [...rows].sort((a, b) => a.rank - b.rank);
  const orderOk = byRank.every((r, i) => i === 0 || r.implied_value_usd <= byRank[i - 1].implied_value_usd);
  const varied = byRank[0].implied_value_usd !== byRank[byRank.length - 1].implied_value_usd;
  ok('sorted_by_value', ranksOk && orderOk && varied, `ranks 1..${rows.length}, non-increasing, top $${byRank[0].implied_value_usd.toLocaleString()} bottom $${byRank[byRank.length - 1].implied_value_usd.toLocaleString()}`);
  const missing = snap.watchlist.filter((s) => !seen.has(s));
  ok('coverage', missing.length === 0, `${snap.watchlist.length - missing.length}/${snap.watchlist.length} watchlist covered`);
  ok('farm_steps', bad === null, 'all rows 3-12 steps, 20-600 chars each');
}

// 6. screenshots: 3-4 images, <=512KiB, whole PNG/JPEG, long side <=1440, short >=800
{
  const dir = join(out, 'screenshots');
  const files = readdirSync(dir).filter((f) => !f.startsWith('.'));
  let detail = [];
  let good = files.length >= 3 && files.length <= 4;
  for (const f of files) {
    const buf = readFileSync(join(dir, f));
    const sizeOk = buf.length <= 524_288;
    let w = 0, h = 0, kind = '?';
    if (buf[0] === 0x89 && buf[1] === 0x50) { kind = 'png'; w = buf.readUInt32BE(16); h = buf.readUInt32BE(20); }
    else if (buf[0] === 0xff && buf[1] === 0xd8) {
      kind = 'jpeg';
      let i = 2;
      while (i < buf.length - 1) {
        if (buf[i] !== 0xff) { i++; continue; }
        const m = buf[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { h = buf.readUInt16BE(i + 5); w = buf.readUInt16BE(i + 7); break; }
        i += 2 + buf.readUInt16BE(i + 2);
      }
    } else good = false;
    const dimsOk = Math.max(w, h) <= 1440 && Math.min(w, h) >= 800;
    if (!sizeOk || !dimsOk) good = false;
    detail.push(`${f} ${kind} ${w}x${h} ${buf.length}B`);
  }
  ok('screenshots', good, detail.join(' | '));
}

// 7. dossier_matches: byte-for-byte rebuild, <=1.5MiB
{
  const built = Buffer.from(buildDossier(out, { text_max_bytes: 65536, screenshots: { max: 4, max_bytes: 524_288 }, dashboard: { max_files: 400, max_bytes: 4_194_304 } }));
  const onDisk = readFileSync(join(out, 'dossier.json'));
  ok('dossier_matches', built.equals(onDisk) && onDisk.length <= 1_572_864, `${onDisk.length} bytes, rebuild identical: ${built.equals(onDisk)}`);
}

console.log(fails.length === 0 ? '\nALL 7 GATE ROWS PASS' : `\nFAILED: ${fails.join(', ')}`);
process.exit(fails.length === 0 ? 0 : 1);
