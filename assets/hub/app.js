(async function () {
  const L = window.HubLib, R = window.HubRender;
  // A missing element (say, a cached app.js meeting a newer index.html) must not blank the page:
  // hand back a detached stand-in and say so in the console.
  const $ = id => document.getElementById(id) || (console.warn('hub: #' + id + ' is missing'), document.createElement('div'));
  // Each section renders on its own, so one failure leaves the rest of the page up.
  const safe = (name, fn) => { try { fn(); } catch (err) { console.error('hub: ' + name + ' failed', err); } };
  const now = Date.now();
  const cat = window.THINKINFOSEC_CATALOG;
  const corpus = cat && cat.corpus && Array.isArray(cat.corpus.items) ? cat.corpus.items : [];

  const tools = L.toolItems(corpus);
  const guides = L.guideItems(corpus);
  let research = L.researchItems(corpus, []);
  let videos = L.videoItems(corpus, []);
  let news = [];

  const all = (extra) => [{ value: 'all', label: 'All' }].concat(extra);
  const pairs = obj => Object.keys(obj).map(value => ({ value, label: obj[value] }));

  function renderTools(origin) {
    R.list($('toolGrid'), L.filterBy(tools.filter(t => !t.featured), 'origin', origin),
      t => R.card(t, L.ORIGINS[t.origin] || 'Tool'), 'No tools in this group yet.');
  }
  function renderGuides(group) {
    R.list($('guideGrid'), L.filterBy(guides, 'group', group),
      g => R.card(g, L.GUIDE_GROUPS[g.group], null, { trace: true }), 'Nothing in this group yet. New items land here as they are published.');
  }
  function renderResearch(source) {
    R.list($('researchList'), L.filterBy(research, 'source', source),
      r => R.card(r, r.source === 'medium' ? 'Medium' : 'Hub research', r.source === 'medium' ? 'mag' : null, { trace: true }), 'No research yet.');
  }
  function renderVideos() {
    R.list($('videoGrid'), videos, v => R.card(v, 'YouTube'), n => R.listening(n, 'videos appear when the feed is reachable'));
  }
  function renderNews(lane) {
    R.list($('newsList'), L.filterBy(news, 'cat', lane), (n, i) => R.headlineRow(n, i, now, { thumb: true, insight: true }), n => R.listening(n, 'no headlines in this lane yet'));
  }
  function renderFront() {
    const front = L.frontPage(news, 4);
    R.lead($('leadStory'), front.lead, now);
    R.list($('liveWire'), front.wire, (n, i) => R.headlineRow(n, i + 1, now), n => R.listening(n, 'waiting for the wire'));
    const latest = [
      ['Research', research.find(r => r.source === 'hub'), null],
      ['Medium', research.find(r => r.source === 'medium'), 'mag'],
      ['YouTube', videos[0], null],
      ['Guide', guides[0], 'mag']
    ].filter(x => x[1]);
    R.list($('latestRail'), latest, x => R.card(Object.assign({}, x[1], { summary: '' }), x[0], x[2], { trace: true }), 'Nothing new yet.');
  }

  try {
    safe('outcomes', () => R.outcomes($('toolsOutcomes'), tools));
    safe('tools', () => { R.chips($('toolChips'), all(pairs(L.ORIGINS)), renderTools); renderTools('all'); });
    safe('guides', () => {
      R.chips($('guideChips'), [{ value: 'all', label: 'All', count: guides.length }].concat(
        pairs(L.GUIDE_GROUPS).map(o => Object.assign(o, { count: guides.filter(g => g.group === o.value).length }))), renderGuides);
      renderGuides('all');
    });
    safe('research', () => { R.chips($('researchChips'), all([{ value: 'hub', label: 'Hub' }, { value: 'medium', label: 'Medium' }]), renderResearch); renderResearch('all'); });
    safe('news', () => { R.chips($('newsChips'), all(pairs(L.LANES)), renderNews); renderNews('all'); });
    safe('videos', renderVideos);
    safe('front', renderFront);
    safe('dateline', () => { $('dateline').textContent = L.formatDay(now).toUpperCase(); });

    let search = null;
    safe('search', () => {
      search = window.HubSearch.init({
        form: $('searchForm'), input: $('q'), status: $('searchStatus'), results: $('searchResults'),
        entries: () => L.searchEntries({ news, research, videos, tools, guides })
      });
    });

    const [newsRes, mediaRes] = await Promise.all([window.HubFeeds.load('news.json'), window.HubFeeds.load('media.json')]);
    try {
      news = L.newsItems(newsRes.data);
      const media = L.mediaItems(mediaRes.data);
      research = L.researchItems(corpus, media);
      videos = L.videoItems(corpus, media);
    } catch (err) {
      console.error('hub: feeds could not be read', err);
    }
    safe('news', () => renderNews(R.activeChip($('newsChips'))));
    safe('research', () => renderResearch(R.activeChip($('researchChips'))));
    safe('videos', renderVideos);
    safe('front', renderFront);
    safe('signal pill', () => R.pill($('signalPill'), L.signalPill(newsRes && newsRes.data ? newsRes : null, now, news.length)));
    safe('news stamp', () => {
      const stamp = $('newsStamp');
      if (newsRes.data && L.isStale(newsRes.data.generated, now, 6)) {
        stamp.className = 'notice';
        stamp.textContent = 'These headlines are more than 6 hours old. Signal may be paused.';
      } else if (newsRes.data) {
        stamp.className = 'stamp';
        stamp.textContent = 'Snapshot built ' + L.formatTime(Date.parse(newsRes.data.generated));
      }
    });
    safe('search', () => { if (search && $('q').value.trim()) search.run(); });
  } finally {
    if (window.HubBoot) window.HubBoot.done(); // always lift the load screen, even after a failure
  }
})();
