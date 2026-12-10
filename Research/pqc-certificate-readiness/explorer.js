/* PQC certificate explorer · "Break one yourself", embedded in the briefing.
   Real arithmetic on toy keys: the browser finds the period classically (the one step a quantum computer
   would do), then runs Shor's classical post-processing for real: gcd -> primes -> private key -> forged
   signature that verifies. ECC path: real curve maths, discrete log by walking, real toy ECDSA forgery.
   Pasted PEMs are parsed locally (minimal DER reader); nothing leaves the page. */
(function () {
  'use strict';
  var root = document.getElementById('dax');
  if (!root) return;

  // ---------- observed certificates (live chains, 11 Dec 2026; root validity from the public certs) ----------
  var CERTS = [
    { id: 'google', cn: '*.google.com', role: 'leaf', alg: 'EC', curve: 'P-256', bits: 256, from: '2026-11-03', to: '2027-01-26', issuer: 'WE2 (Google Trust Services)', sig: 'ecdsa-with-SHA256', where: 'google.com leaf' },
    { id: 'amazon', cn: '*.peg.a2z.com', role: 'leaf', alg: 'RSA', bits: 2048, from: '2026-09-20', to: '2027-04-05', issuer: 'GeoTrust TLS RSA CA G1', sig: 'sha256WithRSAEncryption', where: 'amazon.com leaf' },
    { id: 'microsoft', cn: 'microsoft.com', role: 'leaf', alg: 'RSA', bits: 2048, from: '2026-12-07', to: '2027-03-17', issuer: 'Microsoft TLS G2 RSA CA OCSP 10', sig: 'sha384WithRSAEncryption', where: 'microsoft.com leaf' },
    { id: 'globalsign', cn: 'GlobalSign Root CA', role: 'root', alg: 'RSA', bits: 2048, from: '1998-09-01', to: '2028-01-28', issuer: 'self', sig: 'sha1WithRSAEncryption (self-signature)', where: 'cross-signs GTS Root R4 in the google.com and cloudflare.com chains' },
    { id: 'digicert', cn: 'DigiCert Global Root G2', role: 'root', alg: 'RSA', bits: 2048, from: '2013-08-01', to: '2038-01-15', issuer: 'self', sig: 'sha256WithRSAEncryption', where: 'anchors the amazon.com chain' },
    { id: 'isrg', cn: 'ISRG Root X1', role: 'root', alg: 'RSA', bits: 4096, from: '2015-06-04', to: '2035-06-04', issuer: 'self', sig: 'sha256WithRSAEncryption', where: "Let's Encrypt's long-standing RSA root" },
    { id: 'sectigo', cn: 'Sectigo Root E46', role: 'root', alg: 'EC', curve: 'P-384', bits: 384, from: '2021-03-22', to: '2038-01-18', issuer: 'self', sig: 'ecdsa-with-SHA384', where: 'anchors the github.com chain' },
    { id: 'mscs', cn: 'Microsoft Root Certificate Authority 2011', role: 'signing', alg: 'RSA', bits: 4096, from: '2011-03-22', to: '2036-03-22', issuer: 'self', sig: 'sha256WithRSAEncryption', where: 'a Windows code-signing root' },
    { id: 'mldsa', cn: 'A future ML-DSA-65 certificate', role: 'leaf', alg: 'ML-DSA', param: 'ML-DSA-65', bits: 0, from: '2027-06-01', to: '2027-08-31', issuer: 'illustrative', sig: 'ML-DSA-65', where: 'illustrative: public CAs do not issue these yet' }
  ];
  var ROLE = { leaf: 'Leaf', root: 'Root', signing: 'Code-signing root', inter: 'Intermediate' };

  // ---------- small maths (Numbers stay under 2^53: toy N < 2^24, toy p < 2^16) ----------
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function mulmod(a, b, m) { return (a * b) % m; }
  function powmod(b, e, m) { var r = 1; b %= m; while (e > 0) { if (e & 1) r = mulmod(r, b, m); b = mulmod(b, b, m); e = Math.floor(e / 2); } return r; }
  function inv(a, m) { var t = 0, nt = 1, r = m, nr = ((a % m) + m) % m; while (nr) { var q = Math.floor(r / nr), x; x = t - q * nt; t = nt; nt = x; x = r - q * nr; r = nr; nr = x; } return r > 1 ? NaN : (t + m) % m; }
  function isPrime(n) { if (n < 2) return false; if (n % 2 === 0) return n === 2; for (var i = 3; i * i <= n; i += 2) if (n % i === 0) return false; return true; }
  function rnd(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function randPrime(lo, hi, test) { for (var k = 0; k < 5000; k++) { var n = rnd(lo, hi); if (isPrime(n) && (!test || test(n))) return n; } return NaN; }
  function largestPrimeFactor(n) { var f = 1, d = 2; while (d * d <= n) { while (n % d === 0) { f = d; n /= d; } d++; } return n > 1 ? n : f; }
  function hash(str, m) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } var v = h % m; return v < 2 ? 2 : v; }

  // ---------- toy RSA + Shor ----------
  function toyRSA(bits) {
    var half = Math.max(4, Math.floor(bits / 2)), lo = Math.pow(2, half - 1) + 1, hi = Math.pow(2, half) - 1, p, q, guard = 0;
    do { p = randPrime(lo, hi); q = randPrime(lo, hi); } while ((p === q || isNaN(p) || isNaN(q)) && ++guard < 50);
    var N = p * q, phi = (p - 1) * (q - 1), e = [65537, 257, 17, 5, 3].filter(function (x) { return x < phi && gcd(x, phi) === 1; })[0];
    return { p: p, q: q, N: N, e: e };
  }
  function shorRSA(key, msg) {
    var N = key.N, tries = [], a, r, y, steps = 0;
    for (var t = 0; t < 40; t++) {
      a = rnd(2, N - 2);
      var g = gcd(a, N);
      if (g > 1) { tries.push({ a: a, lucky: g }); return finish(a, null, g, N / g); }
      var v = a, k = 1; while (v !== 1) { v = mulmod(v, a, N); k++; } r = k; steps += r;
      if (r % 2 === 1) { tries.push({ a: a, r: r, why: 'r is odd' }); continue; }
      y = powmod(a, r / 2, N);
      if (y === N - 1) { tries.push({ a: a, r: r, why: 'a^(r/2) ≡ −1 (mod N)' }); continue; }
      var f1 = gcd(y - 1, N), f2 = gcd(y + 1, N);
      if (f1 === 1 || f1 === N) { tries.push({ a: a, r: r, why: 'trivial factor' }); continue; }
      tries.push({ a: a, r: r, ok: true });
      return finish(a, r, f1, f2);
    }
    return { fail: true, tries: tries };
    function finish(a, r, f1, f2) {
      var p = Math.min(f1, f2), q = Math.max(f1, f2), phi = (p - 1) * (q - 1), d = inv(key.e, phi), h = hash(msg, N), s = powmod(h, d, N);
      var seq = []; var v = 1; for (var i = 0; i < 72; i++) { seq.push(v); v = mulmod(v, a, N); }
      return { a: a, r: r, y: y, p: p, q: q, phi: phi, d: d, h: h, sig: s, ver: powmod(s, key.e, N), seq: seq, tries: tries, steps: steps };
    }
  }

  // ---------- toy elliptic curve + discrete log ----------
  function ecAdd(P, Q, c) {
    if (!P) return Q; if (!Q) return P; var p = c.p, l;
    if (P[0] === Q[0]) { if ((P[1] + Q[1]) % p === 0) return null; l = mulmod(mulmod(3, mulmod(P[0], P[0], p), p) + c.a, inv(2 * P[1] % p, p), p); }
    else l = mulmod(((Q[1] - P[1]) % p + p) % p, inv(((Q[0] - P[0]) % p + p) % p, p), p);
    var x = ((mulmod(l, l, p) - P[0] - Q[0]) % p + 2 * p) % p, y = ((mulmod(l, ((P[0] - x) % p + p) % p, p) - P[1]) % p + p) % p;
    return [x, y];
  }
  function ecMul(k, P, c) { var R = null; while (k > 0) { if (k & 1) R = ecAdd(R, P, c); P = ecAdd(P, P, c); k = Math.floor(k / 2); } return R; }
  function toyEC(bits) {
    for (var attempt = 0; attempt < 60; attempt++) {
      var p = randPrime(Math.pow(2, bits - 1) + 1, Math.pow(2, bits) - 1, function (n) { return n % 4 === 3; }), a = 2, b = rnd(1, 9);
      if ((4 * a * a * a + 27 * b * b) % p === 0) continue;
      var c = { p: p, a: a, b: b }, G = null;
      for (var x = rnd(1, 40); x < p && !G; x++) { var rhs = (mulmod(mulmod(x, x, p), x, p) + a * x + b) % p, y = powmod(rhs, (p + 1) / 4, p); if (mulmod(y, y, p) === rhs && y) G = [x, y]; }
      if (!G) continue;
      var n = 1, P = G; while (P) { P = ecAdd(P, G, c); n++; if (n > 4 * p) break; }
      var l = largestPrimeFactor(n); if (l < 23) continue;
      G = ecMul(n / l, G, c); if (!G) continue;
      return { c: c, G: G, n: l, k: rnd(2, l - 1) };
    }
    return null;
  }
  function attackEC(key, msg) {
    var c = key.c, n = key.n, Q = ecMul(key.k, key.G, c), walk = [], P = null, steps = 0, k = 0;
    for (var i = 1; i <= n; i++) { P = ecAdd(P, key.G, c); if (i <= 72) walk.push(P); if (!k && P && P[0] === Q[0] && P[1] === Q[1]) { k = i; steps = i; if (i > 72) break; } }
    var h = hash(msg, n), t, R, r, s, guard = 0;
    do { t = rnd(1, n - 1); R = ecMul(t, key.G, c); r = R ? R[0] % n : 0; s = r ? mulmod(inv(t, n), (h + mulmod(r, k, n)) % n, n) : 0; } while ((!r || !s) && ++guard < 100);
    var w = inv(s, n), X = ecAdd(ecMul(mulmod(h, w, n), key.G, c), ecMul(mulmod(r, w, n), Q, c), c);
    return { Q: Q, k: k, steps: steps, walk: walk, h: h, r: r, s: s, ok: !!X && X[0] % n === r };
  }

  // ---------- minimal DER / X.509 reader ----------
  var OIDS = {
    '1.2.840.113549.1.1.1': 'RSA', '1.2.840.10045.2.1': 'EC', '1.3.101.112': 'Ed25519', '1.3.101.113': 'Ed448',
    '2.16.840.1.101.3.4.3.17': 'ML-DSA-44', '2.16.840.1.101.3.4.3.18': 'ML-DSA-65', '2.16.840.1.101.3.4.3.19': 'ML-DSA-87',
    '1.2.840.10045.3.1.7': 'P-256', '1.3.132.0.34': 'P-384', '1.3.132.0.35': 'P-521', '1.3.132.0.10': 'secp256k1',
    '1.2.840.113549.1.1.4': 'md5WithRSAEncryption', '1.2.840.113549.1.1.5': 'sha1WithRSAEncryption', '1.2.840.113549.1.1.11': 'sha256WithRSAEncryption',
    '1.2.840.113549.1.1.12': 'sha384WithRSAEncryption', '1.2.840.113549.1.1.13': 'sha512WithRSAEncryption', '1.2.840.113549.1.1.10': 'RSASSA-PSS',
    '1.2.840.10045.4.3.2': 'ecdsa-with-SHA256', '1.2.840.10045.4.3.3': 'ecdsa-with-SHA384', '1.2.840.10045.4.3.4': 'ecdsa-with-SHA512'
  };
  function tlv(b, i) {
    if (i + 2 > b.length) throw new Error('truncated');
    var tag = b[i], len = b[i + 1], o = i + 2;
    if (len & 0x80) { var n = len & 0x7f; if (n > 4) throw new Error('bad length'); len = 0; for (var k = 0; k < n; k++) len = len * 256 + b[o + k]; o += n; }
    if (o + len > b.length) throw new Error('truncated');
    return { tag: tag, s: o, e: o + len };
  }
  function kids(b, t) { var out = [], i = t.s; while (i < t.e) { var c = tlv(b, i); out.push(c); i = c.e; } return out; }
  function oid(b, t) { var v = [], n = 0; for (var i = t.s; i < t.e; i++) { n = n * 128 + (b[i] & 0x7f); if (!(b[i] & 0x80)) { v.push(n); n = 0; } } var f = v.shift(); return [Math.min(2, Math.floor(f / 40)), f - 40 * Math.min(2, Math.floor(f / 40))].concat(v).join('.'); }
  function str(b, t) { var s = ''; for (var i = t.s; i < t.e; i++) s += String.fromCharCode(b[i]); try { return decodeURIComponent(escape(s)); } catch (e) { return s; } }
  function cn(b, t) { var name = ''; kids(b, t).forEach(function (set) { kids(b, set).forEach(function (atv) { var p = kids(b, atv); if (oid(b, p[0]) === '2.5.4.3' || (!name && oid(b, p[0]) === '2.5.4.10')) name = str(b, p[1]); }); }); return name || '(no common name)'; }
  function time(b, t) { var s = str(b, t); if (t.tag === 0x17) s = (+s.slice(0, 2) < 50 ? '20' : '19') + s; return s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8); }
  function parsePEM(text) {
    var m = String(text).match(/-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/);
    if (!m) throw new Error('No "BEGIN CERTIFICATE" block found.');
    var bin = atob(m[1].replace(/[^A-Za-z0-9+/=]/g, '')), b = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    var cert = tlv(b, 0), top = kids(b, cert), tbs = kids(b, top[0]), j = tbs[0].tag === 0xa0 ? 1 : 0;
    var sigAlg = OIDS[oid(b, kids(b, top[1])[0])] || 'unknown', issuer = cn(b, tbs[j + 2]), val = kids(b, tbs[j + 3]), subject = cn(b, tbs[j + 4]);
    var spki = kids(b, tbs[j + 5]), algT = kids(b, spki[0]), alg = OIDS[oid(b, algT[0])] || 'unknown', out = { cn: subject, issuer: subject === issuer ? 'self' : issuer, sig: sigAlg, from: time(b, val[0]), to: time(b, val[1]), pasted: true };
    if (alg === 'RSA') { var ks = tlv(b, spki[1].s + 1), n = kids(b, ks)[0], s = n.s; while (b[s] === 0) s++; out.alg = 'RSA'; out.bits = (n.e - s - 1) * 8 + Math.floor(Math.log2(b[s])) + 1; }
    else if (alg === 'EC') { out.alg = 'EC'; out.curve = algT[1] && algT[1].tag === 6 ? (OIDS[oid(b, algT[1])] || 'unknown curve') : 'explicit curve'; out.bits = parseInt((out.curve.match(/\d+/) || [256])[0], 10); }
    else if (/^Ed/.test(alg)) { out.alg = 'EC'; out.curve = alg; out.bits = alg === 'Ed448' ? 448 : 256; }
    else if (/^ML-DSA/.test(alg)) { out.alg = 'ML-DSA'; out.param = alg; out.bits = 0; }
    else throw new Error('Key algorithm not recognised (' + oid(b, algT[0]) + ').');
    var days = (Date.parse(out.to) - Date.parse(out.from)) / 864e5;
    out.role = out.issuer === 'self' ? 'root' : days > 400 ? 'inter' : 'leaf';
    out.where = 'pasted by you; role guessed from ' + (out.issuer === 'self' ? 'the self-signature' : 'the ' + Math.round(days) + '-day lifetime');
    return out;
  }

  // ---------- copy ----------
  var STAGES = [
    { k: 'cert', name: 'Certificate', what: 'A signed statement: this public key belongs to this name, until this date. Clients trust it because a key they already trust signed it.', analogy: 'A passport. The photo page is public; what makes it trustworthy is the issuing country’s seal.', myth: 'Wrong belief: the certificate encrypts your traffic. It doesn’t. It proves identity; an ephemeral key exchange does the encrypting in TLS 1.3.' },
    { k: 'key', name: 'Public key', what: 'RSA publishes N = p·q and an exponent e. ECDSA publishes a point Q = k·G on a named curve. Both are public by design.', analogy: 'A padlock you hand out freely. Anyone can snap it shut; only the key-holder opens it.', myth: 'Wrong belief: a longer key means quantum-safe. Against Shor, size only changes how big the machine must be.' },
    { k: 'hard', name: 'Hard problem', what: 'Recover the private key from the public one. RSA: factor N. ECDSA: find k from Q = k·G (the discrete logarithm). Classical computers can’t do either at real sizes.', analogy: 'Multiplying two primes is a second’s work. Un-multiplying a 617-digit number is the age of the universe.', myth: 'Wrong belief: SHA-256 is the weak part. Hashes only face Grover’s square-root speed-up, which longer outputs absorb.' },
    { k: 'period', name: 'Period finding', what: 'Shor’s trick: both problems become “find the period of a repeating sequence”. A quantum computer finds it with interference in polynomial time. Your browser here just steps through, counting.', analogy: 'Hearing a note’s pitch instead of counting each vibration. The quantum Fourier transform listens to the whole sequence at once.', myth: 'Wrong belief: a quantum computer tries every key in parallel. It doesn’t; it only finds this one hidden period.' },
    { k: 'priv', name: 'Private key', what: 'With the period, ordinary arithmetic finishes the job: a gcd splits N into p and q, then a modular inverse gives d. For ECDSA the period hands over k directly.', analogy: 'Once you know the combination’s rhythm, the lock is just a lock.', myth: 'Wrong belief: the quantum computer does the whole attack. Everything after the period runs on a laptop.' },
    { k: 'forge', name: 'Forgery', what: 'Sign anything as the certificate’s owner and it verifies with the real public key. For a root, that means minting new certificates for any name.', analogy: 'Not picking the lock: owning a copy of the seal.', myth: 'Wrong belief: a broken cert key decrypts recorded TLS 1.3. Only TLS 1.2 RSA key transport is opened by the cert key itself.' }
  ];
  var REAL = {
    'RSA-2048': ['about 2^112 operations (NIST security strength 112)', 'under 1 million noisy qubits, under a week (Gidney, May 2025)'],
    'RSA-3072': ['about 2^128 operations', 'no matching optimised estimate published yet; Shor still scales polynomially'],
    'RSA-4096': ['well beyond 2^128 operations', 'no matching optimised estimate published; bigger machine or longer run, same polynomial attack'],
    'P-256': ['about 2^128 operations', 'roughly 1,200 logical qubits (Chevignard, Fouque, Schrottenloher, EUROCRYPT 2026, as reported); 256-bit curves under half a million physical qubits, in minutes (Google Quantum AI, Mar 2026, on secp256k1)'],
    'P-384': ['about 2^192 operations', 'larger than 256-bit curves, same polynomial attack; no safety margin against Shor'],
    'P-521': ['about 2^256 operations', 'same polynomial attack at a larger size'],
    'Ed25519': ['about 2^128 operations', 'same 256-bit discrete-log attack as P-256'],
    'ML-DSA': ['no practical classical attack', 'no known quantum shortcut: module-lattice problems have no period for Shor to find (NIST FIPS 204)']
  };
  var KEX = [
    { id: 'ecdhe', name: 'TLS 1.3, ECDHE' },
    { id: 'hybrid', name: 'TLS 1.3, hybrid ML-KEM' },
    { id: 'rsakt', name: 'TLS 1.2, RSA key transport' }
  ];

  // ---------- state ----------
  var state = { cert: CERTS[0], toy: 16, qday: 2035, secret: 10, kex: 'ecdhe', open: 'period', hover: null };
  var toy = null, run = null, pasteErr = '';
  var NOW = 1970 + Date.now() / 3.156e10; // live 'today'; the observed certificate dates stay as captured

  function esc(t) { return String(t).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); }
  function sup(t) { return esc(t).replace(/(\d+)\^(\d+)/g, '$1<sup>$2</sup>'); }
  function yr(d) { var t = Date.parse(d); return 1970 + t / 3.156e10; }
  function keyName(c) { return c.alg === 'RSA' ? 'RSA-' + c.bits : c.alg === 'EC' ? c.curve : c.param; }
  function realKey(c) { if (c.alg === 'ML-DSA') return 'ML-DSA'; if (c.alg === 'RSA') return c.bits <= 2048 ? 'RSA-2048' : c.bits <= 3072 ? 'RSA-3072' : 'RSA-4096'; return REAL[c.curve] ? c.curve : 'P-256'; }
  function heat(v) { // teal -> magenta, solid fills, no text on them
    var a = [0, 163, 177], b = [176, 18, 91], t = Math.max(0, Math.min(1, v));
    return 'rgb(' + a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); }).join(',') + ')';
  }

  // ---------- skeleton ----------
  root.innerHTML =
    '<div class="d-wrap">' +
    '<div class="d-panel d-deck">' +
      '<div class="d-grp"><p class="d-step"><span>1</span>Pick a certificate</p><div class="d-certs" role="group" aria-label="Certificates observed 11 December 2026">' +
        CERTS.map(function (c) { return '<button type="button" class="d-cbtn" data-c="' + c.id + '" aria-pressed="false"><b>' + esc(c.cn) + '</b><small>' + esc(ROLE[c.role] + ' · ' + keyName(c)) + '</small></button>'; }).join('') +
      '</div><details class="d-paste"><summary>Or paste your own PEM</summary><textarea rows="4" spellcheck="false" aria-label="Paste a PEM certificate" placeholder="-----BEGIN CERTIFICATE-----"></textarea><button type="button" class="d-btn d-parse">Read certificate</button><p class="d-err" role="status"></p><p class="d-note">Parsed in your browser. Nothing is sent anywhere.</p></details></div>' +
      '<div class="d-grp"><p class="d-step"><span>2</span>Run Shor on a toy-sized key</p><label class="d-range"><span>Toy key size <b class="d-toyv"></b></span><input type="range" class="d-toy" min="10" max="24" step="1"></label><div class="d-row2"><button type="button" class="d-btn d-run">Run the attack</button><button type="button" class="d-btn d-ghost d-newkey">New toy key</button></div></div>' +
      '<div class="d-grp"><p class="d-step"><span>3</span>Set your own Q-day</p>' +
        '<label class="d-range"><span>A quantum computer can run Shor at real size in <b class="d-qv"></b></span><input type="range" class="d-q" min="2028" max="2045" step="1"></label>' +
        '<label class="d-range"><span>Traffic recorded today must stay secret for <b class="d-sv"></b></span><input type="range" class="d-s" min="0" max="30" step="1"></label>' +
        '<fieldset class="d-seg"><legend>How the session key is agreed</legend>' + KEX.map(function (x) { return '<label><input type="radio" name="d-kex" value="' + x.id + '"><span>' + esc(x.name) + '</span></label>'; }).join('') + '</fieldset>' +
      '</div>' +
    '</div>' +
    '<div class="d-panel d-flow"><p class="d-h">The attack, stage by stage</p><ol class="d-stages"></ol></div>' +
    '<div class="d-panel d-work"><p class="d-h">Live on your toy key</p><div class="d-engine"></div></div>' +
    '<div class="d-panel d-detail" aria-live="polite"></div>' +
    '<div class="d-panel d-window"><p class="d-h">Would it matter in time?</p><div class="d-tl"></div><ul class="d-verdicts"></ul><p class="d-real"></p></div>' +
    '</div>' +
    '<div class="d-tip" role="tooltip" hidden></div>';

  var $ = function (s) { return root.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var tip = $('.d-tip');

  // ---------- engine ----------
  function newToy() { toy = state.cert.alg === 'RSA' ? { kind: 'rsa', key: toyRSA(state.toy) } : state.cert.alg === 'EC' ? { kind: 'ec', key: toyEC(Math.max(8, Math.min(16, Math.round(state.toy * 0.66)))) } : { kind: 'pq' }; run = null; }
  function doRun() {
    var msg = 'I am ' + state.cert.cn;
    if (toy.kind === 'rsa') run = shorRSA(toy.key, msg);
    else if (toy.kind === 'ec' && toy.key) run = attackEC(toy.key, msg);
  }

  function stageVals() {
    var c = state.cert, k = toy && toy.key, r = run, pq = toy.kind === 'pq';
    var v = [esc(c.cn) + '<br><small>' + esc(keyName(c)) + ' · to ' + esc(c.to.slice(0, 4)) + '</small>'];
    if (pq) return v.concat(['Lattice public key<br><small>' + esc(c.param) + '</small>', 'Module-LWE / SIS<br><small>no hidden period</small>', 'Nothing to find', '—', '—']);
    if (toy.kind === 'rsa') {
      v.push('N = ' + k.N + ', e = ' + k.e + '<br><small>toy stand-in for ' + esc(keyName(c)) + '</small>', 'Factor N<br><small>' + k.N.toString(2).length + '-bit N</small>');
      v.push(r ? (r.r ? 'a = ' + r.a + ', r = ' + r.r + '<br><small>' + r.steps.toLocaleString() + ' classical steps</small>' : 'lucky gcd<br><small>a shares a factor with N</small>') : 'press Run');
      v.push(r ? 'p = ' + r.p + ', q = ' + r.q + '<br><small>d = ' + r.d + '</small>' : '?');
      v.push(r ? (r.ver === r.h ? 'Signature verifies ✓' : 'Verify failed') + '<br><small>on “I am ' + esc(c.cn) + '”</small>' : '?');
    } else {
      var cv = k.c;
      v.push('Q on y² = x³ + ' + cv.a + 'x + ' + cv.b + ' (mod ' + cv.p + ')<br><small>toy stand-in for ' + esc(keyName(c)) + '</small>', 'Find k: Q = k·G<br><small>group of ' + k.n.toLocaleString() + ' points</small>');
      v.push(r ? 'k found at step ' + r.steps.toLocaleString() + '<br><small>classical walk; Shor finds a 2-D period</small>' : 'press Run');
      v.push(r ? 'k = ' + r.k.toLocaleString() : '?');
      v.push(r ? (r.ok ? 'ECDSA signature verifies ✓' : 'Verify failed') + '<br><small>on “I am ' + esc(c.cn) + '”</small>' : '?');
    }
    return v;
  }

  function renderStages() {
    var v = stageVals(), pq = toy.kind === 'pq';
    $('.d-stages').innerHTML = STAGES.map(function (S, i) {
      var dead = pq && i >= 3, done = !pq && (i < 3 || run);
      return '<li><button type="button" class="d-node' + (dead ? ' d-dead' : '') + (done ? ' d-done' : '') + (state.open === S.k ? ' d-sel' : '') + (i === 5 && run && !pq ? ' d-hit' : '') + '" data-k="' + S.k + '" aria-expanded="' + (state.open === S.k) + '"><span class="d-num">' + (i + 1) + '</span><span class="d-nm">' + S.name + (i === 3 ? ' <em>quantum’s one job</em>' : '') + '</span><span class="d-val">' + v[i] + '</span></button></li>';
    }).join('');
  }

  function renderEngine() {
    var el = $('.d-engine'), c = state.cert;
    if (toy.kind === 'pq') { el.innerHTML = '<p class="d-big d-okc">No period to find.</p><p>ML-DSA signatures rest on lattice problems. There is no repeating sequence hiding the private key, so Shor’s algorithm has nothing to work on, and no other known quantum algorithm breaks it. That’s why it’s the replacement. Pick an RSA or ECDSA certificate to watch one break.</p>'; return; }
    if (toy.kind === 'ec' && !toy.key) { el.innerHTML = '<p>Couldn’t build a toy curve this time. Press “New toy key”.</p>'; return; }
    var k = toy.key, r = run, h = '';
    if (!r) {
      h = toy.kind === 'rsa'
        ? '<p>Your toy key: <code data-s="key">N = ' + k.N + '</code>, <code data-s="key">e = ' + k.e + '</code>. The real ' + esc(keyName(c)) + ' modulus is ' + (c.bits >= 4096 ? '1,233' : c.bits >= 3072 ? '925' : '617') + ' digits long; this one is ' + String(k.N).length + '. Same maths, same steps.</p>'
        : '<p>Your toy curve: <code data-s="key">y² = x³ + ' + k.c.a + 'x + ' + k.c.b + ' (mod ' + k.c.p + ')</code>, base point <code data-s="key">G = (' + k.G[0] + ', ' + k.G[1] + ')</code>, ' + k.n.toLocaleString() + ' points in its group. The real ' + esc(c.curve) + ' group has about 10<sup>' + Math.round(c.bits * 0.301) + '</sup> points.</p>';
      el.innerHTML = h + '<p class="d-hintp">Press <b>Run the attack</b>.</p>'; return;
    }
    if (toy.kind === 'rsa') {
      if (r.fail) { el.innerHTML = '<p>No usable base in 40 tries, which is rare. Press Run again.</p>'; return; }
      var fails = r.tries.filter(function (t) { return !t.ok && !t.lucky; });
      h += '<div class="d-blk" data-s="period"><p class="d-lbl">Step 4 · the sequence a<sup>x</sup> mod N for a = ' + r.a + (r.r ? ', repeating every <b>r = ' + r.r + '</b>' : '') + '</p><div class="d-strip" role="img" aria-label="' + (r.r ? 'Sequence repeats every ' + r.r + ' steps' : 'Sequence') + '">' +
        r.seq.map(function (v, i) { return '<i style="background:' + heat(v / k.N) + '" class="' + (r.r && i % r.r === 0 ? 'd-cyc' : '') + '" data-tip="x = ' + i + ': ' + r.a + '^' + i + ' mod ' + k.N + ' = ' + v + '"></i>'; }).join('') + '</div>' +
        (r.r && r.r > 72 ? '<p class="d-small">The period is longer than the strip: it first returns to 1 after ' + r.r.toLocaleString() + ' steps.</p>' : '') +
        (fails.length ? '<p class="d-small">Bases that didn’t work first (Shor just retries): ' + fails.map(function (t) { return 'a = ' + t.a + ' (' + t.why + ')'; }).join('; ') + '.</p>' : '') + '</div>';
      h += '<div class="d-blk" data-s="priv"><p class="d-lbl">Step 5 · classical clean-up</p><p class="d-math">' +
        (r.r ? 'y = a<sup>r/2</sup> mod N = ' + r.y + '<br>gcd(y − 1, N) = <b>' + r.p + '</b>, gcd(y + 1, N) = <b>' + r.q + '</b>' : 'gcd(a, N) = ' + r.p + ', a lucky guess') +
        '<br>φ = (p − 1)(q − 1) = ' + r.phi + ', d = e<sup>−1</sup> mod φ = <b>' + r.d + '</b></p></div>';
      h += '<div class="d-blk" data-s="forge"><p class="d-lbl">Step 6 · forge</p><p class="d-math">h = hash(“I am ' + esc(c.cn) + '”) mod N = ' + r.h + '<br>signature s = h<sup>d</sup> mod N = ' + r.sig + '<br>check: s<sup>e</sup> mod N = ' + r.ver + ' ' + (r.ver === r.h ? '<b class="d-badc">matches h, it verifies</b>' : 'mismatch') + '</p></div>';
    } else {
      h += '<div class="d-blk" data-s="period"><p class="d-lbl">Step 4 · walking G, 2G, 3G… until Q appears (shade = x-coordinate)</p><div class="d-strip" role="img" aria-label="Multiples of G; Q appears at step ' + r.k + '">' +
        r.walk.map(function (P, i) { var hitQ = i + 1 === r.k; return '<i style="background:' + (P ? heat(P[0] / k.c.p) : 'transparent') + '" class="' + (hitQ ? 'd-q' : '') + '" data-tip="' + (i + 1) + '·G = ' + (P ? '(' + P[0] + ', ' + P[1] + ')' : 'point at infinity') + (hitQ ? ' = Q' : '') + '"></i>'; }).join('') + '</div>' +
        (r.k > 72 ? '<p class="d-small">Q is past the strip: it turns up at step ' + r.k.toLocaleString() + ' of ' + k.n.toLocaleString() + '.</p>' : '') +
        '<p class="d-small">A quantum computer doesn’t walk. It finds the period of f(u, v) = u·G + v·Q, and that period gives k directly.</p></div>';
      h += '<div class="d-blk" data-s="priv"><p class="d-lbl">Step 5 · the private key</p><p class="d-math">Q = (' + r.Q[0] + ', ' + r.Q[1] + ') = <b>' + r.k + '</b> · G</p></div>';
      h += '<div class="d-blk" data-s="forge"><p class="d-lbl">Step 6 · forge an ECDSA signature</p><p class="d-math">h = hash(“I am ' + esc(c.cn) + '”) mod n = ' + r.h + '<br>(r, s) = (' + r.r + ', ' + r.s + ')<br>verify with the public Q: ' + (r.ok ? '<b class="d-badc">valid signature</b>' : 'invalid') + '</p></div>';
    }
    var steps = toy.kind === 'rsa' ? (r.steps || 1) : r.steps, digits = toy.kind === 'rsa' ? Math.round((c.bits - 1) * 0.301) : Math.round(c.bits * 0.301);
    h += '<p class="d-scale">Your browser: <b>' + steps.toLocaleString() + '</b> steps. The same walk on the real ' + esc(keyName(c)) + ' key: about <b>10<sup>' + digits + '</sup></b> steps. The best classical method: ' + sup(REAL[realKey(c)][0]) + '. A quantum computer: ' + sup(REAL[realKey(c)][1].split(';')[0]) + '.</p>';
    el.innerHTML = h;
  }

  function renderDetail() {
    var S = STAGES.filter(function (x) { return x.k === state.open; })[0], i = STAGES.indexOf(S);
    $('.d-detail').innerHTML = '<p class="d-h">Stage ' + (i + 1) + ' · ' + S.name + '</p><p>' + S.what + '</p><p class="d-ana"><b>Think of it as:</b> ' + S.analogy + '</p><p class="d-myth">' + S.myth + '</p>';
  }

  function renderWindow() {
    var c = state.cert, pq = c.alg === 'ML-DSA', Q = state.qday, from = yr(c.from), to = yr(c.to), secEnd = NOW + state.secret;
    var A = Math.floor((Math.min(from, NOW) - 1) / 5) * 5, B = Math.ceil((Math.max(to, Q, secEnd) + 1) / 5) * 5;
    var pos = function (y) { return (Math.max(A, Math.min(B, y)) - A) / (B - A) * 100; }, pct = function (y) { return pos(y).toFixed(2) + '%'; };
    var seg = function (a, b, cls, tipTxt) { if (b <= a) return ''; return '<i class="d-seg2 ' + cls + '" style="left:' + pct(a) + ';width:max(4px,' + (pos(b) - pos(a)).toFixed(2) + '%)" data-tip="' + esc(tipTxt) + '"></i>'; };
    var mon = function (d) { var t = new Date(Date.parse(d)); return t.toLocaleString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }); };
    var fy = Math.floor(yr(c.to) - Q), forgeable = !pq && to > Q, leafTraffic = c.role === 'leaf' && state.kex !== 'hybrid', readable = leafTraffic && secEnd > Q;
    var certNote = pq ? 'no quantum shortcut' : forgeable ? 'forgeable for ' + (fy >= 1 ? fy + (fy > 1 ? ' years' : ' year') : 'months') + ' after Q-day' : 'expires before Q-day';
    var secNote = c.role !== 'leaf' ? 'not used for key exchange' : state.kex === 'hybrid' ? 'sealed by hybrid ML-KEM' : readable ? 'readable for ' + Math.max(1, Math.round(secEnd - Q)) + ' yr after Q-day' : 'safe: window closes first';
    var cert = pq ? seg(from, to, 'd-s-pq', c.cn + ': ' + c.from + ' to ' + c.to)
      : seg(from, Math.min(to, Q), 'd-s-safe', 'Trusted before Q-day: ' + c.from + ' to ' + (forgeable ? Q : c.to)) + seg(Math.max(from, Q), to, 'd-s-bad', 'Trusted after Q-day: forgeable until ' + c.to);
    var sec = !leafTraffic ? seg(NOW, secEnd, 'd-s-neu', 'Traffic secret until ' + Math.floor(secEnd))
      : seg(NOW, Math.min(secEnd, Q), 'd-s-safe', 'Secret, and safe, until Q-day') + seg(Math.max(NOW, Q), secEnd, 'd-s-bad', 'Recorded now, readable after Q-day until ' + Math.floor(secEnd));
    var ticks = ''; for (var y = A; y <= B; y++) { var major = y % 5 === 0; ticks += '<span class="d-tk' + (major ? ' d-tk-maj' : '') + '" style="left:' + pct(y) + '">' + (major ? '<b>' + y + '</b>' : '') + '</span>'; }
    var qLeft = pos(Q) > 80;
    $('.d-tl').innerHTML = '<div class="d-plot">' +
      '<div class="d-zone" style="left:' + pct(Q) + '" aria-hidden="true"></div>' +
      '<div class="d-qline" style="left:' + pct(Q) + '"></div><span class="d-tag d-tag-q' + (qLeft ? ' d-flip' : '') + '" style="left:' + pct(Q) + '">Q-day ' + Q + '</span>' +
      '<div class="d-now" style="left:' + pct(NOW) + '"></div><span class="d-tag d-tag-now' + (pos(NOW) > 85 ? ' d-flip' : pos(NOW) < 6 ? ' d-start' : '') + '" style="left:' + pct(NOW) + '">today</span>' +
      '<div class="d-lane"><p class="d-ll"><b>Certificate trusted</b> ' + esc(mon(c.from)) + ' \u2192 ' + esc(mon(c.to)) + ' \u00b7 <span class="' + (forgeable ? 'd-t-bad' : 'd-t-ok') + '">' + certNote + '</span></p><div class="d-track">' + cert + '</div></div>' +
      '<div class="d-lane"><p class="d-ll"><b>Recorded traffic must stay secret</b> to ' + Math.floor(secEnd) + ' \u00b7 <span class="' + (readable ? 'd-t-bad' : 'd-t-ok') + '">' + secNote + '</span></p><div class="d-track">' + sec + '</div></div>' +
      '<div class="d-ticks">' + ticks + '</div></div>' +
      '<ul class="d-key" aria-label="Key"><li><i class="d-s-safe"></i>before Q-day</li><li><i class="d-s-bad"></i>after Q-day: exposed</li><li><i class="d-s-neu"></i>not exposed by this certificate</li></ul>';
    var V = [], toY = c.to.slice(0, 4), gap = Math.floor(yr(c.to) - state.qday);
    var gain = c.role === 'root' || c.role === 'inter' ? 'mint trusted certificates for any name' : c.role === 'signing' ? 'sign software and firmware that Windows trusts' : 'impersonate ' + c.cn;
    if (pq) V.push(['ok', 'Forgery', 'No known quantum shortcut for ' + c.param + '.']);
    else if (yr(c.to) > state.qday) V.push(['bad', 'Forgery', 'Still trusted at Q-day (valid to ' + toY + ', ' + (gap > 0 ? gap + ' year' + (gap > 1 ? 's' : '') + ' past it' : 'months past it') + '). Recover this key and you can ' + gain + '.']);
    else V.push(['ok', 'Forgery', 'Expires in ' + toY + ', before your Q-day, so a quantum computer can’t forge with it. Make sure its replacement can change algorithm, not just key.']);
    var exposed = NOW + state.secret > state.qday;
    if (c.role !== 'leaf') V.push(['neu', 'Recorded traffic', 'A ' + ROLE[c.role].toLowerCase() + ' doesn’t take part in key exchange; the server certificates under it do.']);
    else if (state.kex === 'hybrid') V.push(['ok', 'Recorded traffic', 'Hybrid ML-KEM: traffic recorded today stays sealed even after Q-day, whatever this certificate is.']);
    else if (state.kex === 'rsakt' && c.alg === 'RSA') V.push([exposed ? 'bad' : 'ok', 'Recorded traffic', exposed ? 'Session keys were encrypted to this certificate’s RSA key. Break it and every recorded session opens. No forward secrecy.' : 'No forward secrecy, but your secrecy window closes before Q-day.']);
    else V.push([exposed ? 'bad' : 'ok', 'Recorded traffic', (state.kex === 'rsakt' ? 'RSA key transport needs an RSA certificate, so this session uses ECDHE. ' : '') + (exposed ? 'Still meant to be secret at Q-day. The ephemeral ECDHE exchange breaks, not this certificate: harvest now, decrypt later.' : 'Your secrecy window closes before Q-day.')]);
    var fix = pq ? 'Nothing to migrate: this is the target state.' : c.role === 'leaf' ? 'Renewal is your migration path: automate it, then switch key exchange to hybrid ML-KEM now.' : c.role === 'signing' ? 'Plan post-quantum signing for anything that must still verify after Q-day: firmware and secure boot first.' : 'This anchor outlives most Q-day estimates. Track your CA’s post-quantum root plans and test hybrid chains.';
    V.push(['neu', 'Do next', fix]);
    $('.d-verdicts').innerHTML = V.map(function (x) { return '<li class="d-v d-v-' + x[0] + '"><b>' + x[1] + '</b><span>' + esc(x[2]) + '</span></li>'; }).join('');
    $('.d-real').innerHTML = '<b>At real size, ' + esc(keyName(c)) + ':</b> classical, ' + sup(REAL[realKey(c)][0]) + '. Quantum, ' + sup(REAL[realKey(c)][1]) + '. <span class="d-src">' + esc(c.cn) + ': ' + esc(c.where) + '. Signed with ' + esc(c.sig) + '.</span>';
  }

  function sync() {
    $$('.d-cbtn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-c') === state.cert.id)); });
    $('.d-toyv').textContent = state.cert.alg === 'EC' ? Math.max(8, Math.min(16, Math.round(state.toy * 0.66))) + '-bit field' : state.cert.alg === 'RSA' ? state.toy + '-bit N' : 'n/a';
    $('.d-toy').value = state.toy; $('.d-toy').disabled = state.cert.alg === 'ML-DSA';
    $('.d-run').disabled = $('.d-newkey').disabled = state.cert.alg === 'ML-DSA';
    $('.d-q').value = state.qday; $('.d-qv').textContent = state.qday;
    $('.d-s').value = state.secret; $('.d-sv').textContent = state.secret + (state.secret === 1 ? ' year' : ' years');
    $$('input[name="d-kex"]').forEach(function (i) { i.checked = i.value === state.kex; });
    $('.d-err').textContent = pasteErr;
  }
  function render() { sync(); renderStages(); renderEngine(); renderDetail(); renderWindow(); applyHover(); }
  function applyHover() {
    var k = state.hover;
    $$('.d-node').forEach(function (n) { n.classList.toggle('d-lit', !!k && n.getAttribute('data-k') === k); });
    $$('[data-s]').forEach(function (n) { n.classList.toggle('d-lit', !!k && n.getAttribute('data-s') === k); });
  }

  // ---------- events ----------
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t || !root.contains(t)) return;
    if (t.classList.contains('d-cbtn')) { state.cert = CERTS.filter(function (c) { return c.id === t.getAttribute('data-c'); })[0]; newToy(); render(); }
    else if (t.classList.contains('d-node')) { state.open = t.getAttribute('data-k'); render(); }
    else if (t.classList.contains('d-run')) { if (!run) doRun(); else { newToy(); doRun(); } state.open = 'period'; render(); }
    else if (t.classList.contains('d-newkey')) { newToy(); render(); }
    else if (t.classList.contains('d-parse')) {
      try { var c = parsePEM($('.d-paste textarea').value); c.id = 'pasted'; state.cert = c; pasteErr = ''; newToy(); }
      catch (err) { var msg = err && /^(No |Key algorithm|truncated|bad length)/.test(err.message) ? err.message : 'the certificate structure is incomplete or damaged.'; pasteErr = 'Couldn’t read that: ' + msg + ' Paste one whole PEM certificate.'; }
      render();
    }
  });
  root.addEventListener('input', function (e) {
    var t = e.target;
    if (t.classList.contains('d-toy')) { state.toy = +t.value; newToy(); render(); }
    else if (t.classList.contains('d-q')) { state.qday = +t.value; sync(); renderWindow(); }
    else if (t.classList.contains('d-s')) { state.secret = +t.value; sync(); renderWindow(); }
  });
  root.addEventListener('change', function (e) { if (e.target.name === 'd-kex') { state.kex = e.target.value; renderWindow(); } });
  function hoverKey(t) { var n = t && t.closest && t.closest('[data-k],[data-s]'); return n && root.contains(n) ? (n.getAttribute('data-k') || n.getAttribute('data-s')) : null; }
  root.addEventListener('mouseover', function (e) {
    var k = hoverKey(e.target); if (k !== state.hover) { state.hover = k; applyHover(); }
    var tt = e.target.closest && e.target.closest('[data-tip]');
    if (tt && root.contains(tt)) { tip.textContent = tt.getAttribute('data-tip'); tip.hidden = false; var r = tt.getBoundingClientRect(), R = root.getBoundingClientRect(); tip.style.left = Math.max(4, Math.min(R.width - 240, r.left - R.left + r.width / 2 - 120)) + 'px'; tip.style.top = (r.top - R.top - 8) + 'px'; }
    else tip.hidden = true;
  });
  root.addEventListener('mouseleave', function () { state.hover = null; applyHover(); tip.hidden = true; });
  root.addEventListener('focusin', function (e) { var k = hoverKey(e.target); state.hover = k; applyHover(); });

  newToy(); render();
})();
