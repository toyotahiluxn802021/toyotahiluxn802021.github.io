(function () {
  const STORAGE_KEY = 'selah_companion_v1';

  // Register Service Worker for offline PWA support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Service worker registration skipped in non-HTTPS/local file context
      });
    });
  }

  // Handle PWA Install Prompt (Chrome, Edge, Android)
  let deferredInstallPrompt = null;
  const installBtn = document.getElementById('installAppBtn');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.classList.remove('hidden');
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      installBtn.classList.add('hidden');
      showToast('Selah installed!');
    }
    deferredInstallPrompt = null;
  });

  window.addEventListener('appinstalled', () => {
    installBtn.classList.add('hidden');
    deferredInstallPrompt = null;
  });

  // Show gentle iOS Safari Add-to-Home-Screen tip when not in standalone mode
  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isIos && !isStandalone) {
    try {
      if (!localStorage.getItem('selah_ios_banner_dismissed')) {
        document.getElementById('iosInstallBanner').classList.remove('hidden');
      }
    } catch (e) {}
  }

  document.getElementById('dismissIosBannerBtn').addEventListener('click', () => {
    document.getElementById('iosInstallBanner').classList.add('hidden');
    try {
      localStorage.setItem('selah_ios_banner_dismissed', '1');
    } catch (e) {}
  });

  function loadState() {
    const defaults = {
      theme: 'sanctuary',
      soundEnabled: true,
      activeTab: 'pray',
      rhythm: getSuggestedRhythm(),
      lordsPrayerMode: 'full',
      selectedDay: 1,
      readingDone: {},
      anchor: 'psalm23',
      creed: 'apostles',
      prayerFilter: 'active',
      journal: [],
      prayers: [
        {
          id: 'seed-1',
          title: 'Strength and peace for those who are anxious or grieving',
          category: 'Healing & Comfort',
          notes: '“The LORD is near to those who have a broken heart.” (Psalm 34:18)',
          prayedCount: 1,
          lastPrayed: null,
          answered: false,
          answeredDate: null,
          createdAt: new Date().toISOString()
        },
        {
          id: 'seed-2',
          title: 'Wisdom and humility in my daily work and relationships',
          category: 'Guidance & Wisdom',
          notes: 'Asking for patience, kindness, and integrity in small moments.',
          prayedCount: 0,
          lastPrayed: null,
          answered: false,
          answeredDate: null,
          createdAt: new Date().toISOString()
        },
        {
          id: 'seed-3',
          title: 'Unity, renewal, and compassion in the global Church',
          category: 'Church & World',
          notes: 'That believers everywhere would love God and neighbor faithfully.',
          prayedCount: 0,
          lastPrayed: null,
          answered: false,
          answeredDate: null,
          createdAt: new Date().toISOString()
        }
      ]
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return Object.assign({}, defaults, parsed);
    } catch (e) {
      return defaults;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getSuggestedRhythm() {
    const h = new Date().getHours();
    if (h < 11) return 'morning';
    if (h < 17) return 'midday';
    return 'evening';
  }

  const state = loadState();

  const RHYTHMS = {
    morning: {
      title: 'Morning Offering',
      subtitle: 'Begin the day receiving God’s mercy before checking your tasks.',
      verse: '“Through the LORD’s loving kindnesses we are not consumed, because his compassions don’t fail. They are new every morning. Great is your faithfulness.”',
      ref: 'Lamentations 3:22–23 (WEB)',
      prayer: 'Heavenly Father, thank You for the gift of this new day. I offer my mind, my hands, my words, and my plans to You. Guide my steps in truth, guard my heart from hurry and pride, and help me love the people I meet today with the patience of Jesus Christ. Amen.'
    },
    midday: {
      title: 'Midday Pause',
      subtitle: 'Step out of the rush at noon to re-center on Christ.',
      verse: '“Come to me, all you who labor and are heavily burdened, and I will give you rest.”',
      ref: 'Matthew 11:28 (WEB)',
      prayer: 'Lord Jesus Christ, in the middle of this day’s noise and demands, I pause to breathe and remember Your presence. Renew my strength where I am weary, soften my spirit where I am impatient, and anchor my focus on what truly matters. Amen.'
    },
    evening: {
      title: 'Evening Compline',
      subtitle: 'Release the day into God’s hands and rest in His peace.',
      verse: '“In peace I will both lay myself down and sleep, for you, LORD alone, make me live in safety.”',
      ref: 'Psalm 4:8 (WEB)',
      prayer: 'Faithful God, thank You for walking with me through today. Forgive where I fell short in thought, word, or deed, and heal what I could not fix. I entrust my loved ones, my unfinished work, and the night ahead into Your keeping. Grant me peaceful rest. Amen.'
    }
  };

  const LORDS_PRAYER_FULL =
    'Our Father in heaven, may your name be kept holy.\n' +
    'Let your Kingdom come.\n' +
    'Let your will be done on earth as it is in heaven.\n' +
    'Give us today our daily bread.\n' +
    'Forgive us our debts, as we also forgive our debtors.\n' +
    'Bring us not into temptation, but deliver us from the evil one.\n' +
    'For yours is the Kingdom, the power, and the glory forever. Amen.';

  const LORDS_PRAYER_PHRASES = [
    { line: 'Our Father in heaven, may your name be kept holy.', prompt: 'Remember you are a beloved child of God, and honor His holiness.' },
    { line: 'Let your Kingdom come. Let your will be done on earth as it is in heaven.', prompt: 'Surrender your ambitions, worries, and today’s schedule to God’s good reign.' },
    { line: 'Give us today our daily bread.', prompt: 'Ask with trust for today’s physical, spiritual, and emotional needs—not tomorrow’s.' },
    { line: 'Forgive us our debts, as we also forgive our debtors.', prompt: 'Receive God’s mercy for your sins, and release anyone you are holding resentment toward.' },
    { line: 'Bring us not into temptation, but deliver us from the evil one.', prompt: 'Ask for discernment, protection, and strength against sin and discouragement.' },
    { line: 'For yours is the Kingdom, the power, and the glory forever. Amen.', prompt: 'End in worship—everything begins and ends in God’s faithfulness.' }
  ];

  const ANCHOR_PASSAGES = {
    psalm23: {
      title: 'Psalm 23 — The Good Shepherd',
      ref: 'Psalm 23:1–6 (King James Version)',
      text:
        '1 The LORD is my shepherd; I shall not want.\n' +
        '2 He maketh me to lie down in green pastures: he leadeth me beside the still waters.\n' +
        '3 He restoreth my soul: he leadeth me in the paths of righteousness for his name’s sake.\n' +
        '4 Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.\n' +
        '5 Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over.\n' +
        '6 Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the LORD for ever.'
    },
    beatitudes: {
      title: 'The Beatitudes — The Way of the Kingdom',
      ref: 'Matthew 5:3–12 (King James Version)',
      text:
        '3 Blessed are the poor in spirit: for theirs is the kingdom of heaven.\n' +
        '4 Blessed are they that mourn: for they shall be comforted.\n' +
        '5 Blessed are the meek: for they shall inherit the earth.\n' +
        '6 Blessed are they which do hunger and thirst after righteousness: for they shall be filled.\n' +
        '7 Blessed are the merciful: for they shall obtain mercy.\n' +
        '8 Blessed are the pure in heart: for they shall see God.\n' +
        '9 Blessed are the peacemakers: for they shall be called the children of God.\n' +
        '10 Blessed are they which are persecuted for righteousness’ sake: for theirs is the kingdom of heaven.\n' +
        '11 Blessed are ye, when men shall revile you, and persecute you, and shall say all manner of evil against you falsely, for my sake.\n' +
        '12 Rejoice, and be exceeding glad: for great is your reward in heaven: for so persecuted they the prophets which were before you.'
    },
    cor13: {
      title: 'The Way of Love',
      ref: '1 Corinthians 13:4–7, 13 (World English Bible)',
      text:
        '4 Love is patient and is kind. Love doesn’t envy. Love doesn’t brag, is not proud,\n' +
        '5 doesn’t behave itself inappropriately, doesn’t seek its own way, is not provoked, takes no account of evil;\n' +
        '6 doesn’t rejoice in unrighteousness, but rejoices with the truth;\n' +
        '7 bears all things, believes all things, hopes all things, and endures all things.\n\n' +
        '13 But now faith, hope, and love remain—these three. The greatest of these is love.'
    }
  };

  const CREEDS = {
    apostles: {
      title: 'The Apostles’ Creed',
      subtitle: 'Ecumenical English text — early baptismal confession of the Christian Church',
      note: 'Used across Catholic, Anglican, Lutheran, Reformed, Methodist, and many Protestant congregations to confess the core story of the Gospel.',
      text:
        'I believe in God, the Father almighty,\n' +
        'creator of heaven and earth.\n\n' +
        'I believe in Jesus Christ, his only Son, our Lord,\n' +
        'who was conceived by the Holy Spirit,\n' +
        'born of the Virgin Mary,\n' +
        'suffered under Pontius Pilate,\n' +
        'was crucified, died, and was buried;\n' +
        'he descended to the dead.\n' +
        'On the third day he rose again;\n' +
        'he ascended into heaven,\n' +
        'he is seated at the right hand of the Father,\n' +
        'and he will come to judge the living and the dead.\n\n' +
        'I believe in the Holy Spirit,\n' +
        'the holy catholic Church,\n' +
        'the communion of saints,\n' +
        'the forgiveness of sins,\n' +
        'the resurrection of the body,\n' +
        'and the life everlasting. Amen.'
    },
    nicene: {
      title: 'The Nicene Creed (381)',
      subtitle: 'Ecumenical English Language Liturgical Consultation text',
      note: 'Formulated at Nicaea (AD 325) and Constantinople (AD 381), confessed by Eastern Orthodox, Catholic, and historic Protestant churches worldwide. Note: Western traditions include “and the Son” (Filioque), while Eastern Orthodox traditions recite “who proceeds from the Father.”',
      text:
        'We believe in one God,\n' +
        'the Father, the Almighty,\n' +
        'maker of heaven and earth,\n' +
        'of all that is, seen and unseen.\n\n' +
        'We believe in one Lord, Jesus Christ,\n' +
        'the only Son of God,\n' +
        'eternally begotten of the Father,\n' +
        'God from God, Light from Light,\n' +
        'true God from true God,\n' +
        'begotten, not made,\n' +
        'of one Being with the Father;\n' +
        'through him all things were made.\n' +
        'For us and for our salvation\n' +
        'he came down from heaven,\n' +
        'was incarnate of the Holy Spirit and the Virgin Mary\n' +
        'and became truly human.\n' +
        'For our sake he was crucified under Pontius Pilate;\n' +
        'he suffered death and was buried.\n' +
        'On the third day he rose again\n' +
        'in accordance with the Scriptures;\n' +
        'he ascended into heaven\n' +
        'and is seated at the right hand of the Father.\n' +
        'He will come again in glory to judge the living and the dead,\n' +
        'and his kingdom will have no end.\n\n' +
        'We believe in the Holy Spirit, the Lord, the giver of life,\n' +
        'who proceeds from the Father [and the Son],\n' +
        'who with the Father and the Son is worshiped and glorified,\n' +
        'who has spoken through the prophets.\n' +
        'We believe in one holy catholic and apostolic Church.\n' +
        'We acknowledge one baptism for the forgiveness of sins.\n' +
        'We look for the resurrection of the dead,\n' +
        'and the life of the world to come. Amen.'
    }
  };

  const READING_PLAN = Array.from({ length: 30 }, (_, i) => {
    const d = i + 1;
    const gospels = [
      'Matthew 1', 'Matthew 5', 'Matthew 6', 'Matthew 7', 'Matthew 11',
      'Matthew 22', 'Matthew 26', 'Matthew 28', 'Mark 1', 'Mark 4',
      'Mark 10', 'Luke 1', 'Luke 2', 'Luke 10', 'Luke 15',
      'Luke 23', 'Luke 24', 'John 1', 'John 3', 'John 4',
      'John 6', 'John 10', 'John 13', 'John 14', 'John 15',
      'John 17', 'John 19', 'John 20', 'John 21', 'Acts 1'
    ];
    const psalms = [
      'Psalm 1', 'Psalm 8', 'Psalm 16', 'Psalm 19', 'Psalm 23',
      'Psalm 27', 'Psalm 32', 'Psalm 34', 'Psalm 37', 'Psalm 40',
      'Psalm 42', 'Psalm 46', 'Psalm 51', 'Psalm 62', 'Psalm 63',
      'Psalm 73', 'Psalm 84', 'Psalm 90', 'Psalm 91', 'Psalm 95',
      'Psalm 100', 'Psalm 103', 'Psalm 116', 'Psalm 121', 'Psalm 127',
      'Psalm 130', 'Psalm 139', 'Psalm 145', 'Psalm 146', 'Psalm 150'
    ];
    const epistles = [
      'Romans 5', 'Romans 8', 'Romans 12', '1 Corinthians 13', '1 Corinthians 15',
      '2 Corinthians 4', '2 Corinthians 5', 'Galatians 5', 'Ephesians 1', 'Ephesians 2',
      'Ephesians 4', 'Ephesians 6', 'Philippians 2', 'Philippians 4', 'Colossians 1',
      'Colossians 3', '1 Thessalonians 5', '2 Timothy 3', 'Hebrews 4', 'Hebrews 11',
      'Hebrews 12', 'James 1', 'James 3', '1 Peter 1', '1 Peter 5',
      '1 John 1', '1 John 3', '1 John 4', 'Revelation 21', 'Revelation 22'
    ];
    return {
      day: d,
      tracks: [
        { key: 'gospel', name: 'Gospels', passage: gospels[i] },
        { key: 'psalm', name: 'Psalms', passage: psalms[i] },
        { key: 'proverb', name: 'Wisdom', passage: 'Proverbs ' + d },
        { key: 'epistle', name: 'Epistles', passage: epistles[i] }
      ]
    };
  });

  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast((label || 'Text') + ' copied'),
        () => fallbackCopy(text, label)
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast((label || 'Text') + ' copied');
    } catch (e) {
      showToast('Unable to copy automatically');
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function playChime() {
    if (!state.soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [528, 792].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.15);
        gain.gain.setValueAtTime(0.001, now + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.15 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.15 + 2.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.15);
        osc.stop(now + idx * 0.15 + 2.3);
      });
    } catch (e) {}
  }

  function renderHeaderControls() {
    document.documentElement.setAttribute('data-theme', state.theme === 'vespers' ? 'vespers' : 'sanctuary');
    const themeLabel = document.getElementById('themeLabel');
    const themeIcon = document.getElementById('themeIcon');
    if (state.theme === 'vespers') {
      themeLabel.textContent = 'Sanctuary';
      themeIcon.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
    } else {
      themeLabel.textContent = 'Vespers';
      themeIcon.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }

    const soundLabel = document.getElementById('soundLabel');
    const soundIcon = document.getElementById('soundIcon');
    soundLabel.textContent = state.soundEnabled ? 'Chime: On' : 'Chime: Off';
    soundIcon.innerHTML = state.soundEnabled
      ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
      : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  }

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    state.theme = state.theme === 'vespers' ? 'sanctuary' : 'vespers';
    saveState();
    renderHeaderControls();
  });

  document.getElementById('soundToggleBtn').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    renderHeaderControls();
    if (state.soundEnabled) playChime();
  });

  document.getElementById('exportBtn').addEventListener('click', () => {
    const lines = ['# Selah — Prayer & Reflection Backup', 'Exported: ' + new Date().toLocaleString(), ''];
    lines.push('## Active Prayer Requests');
    const active = state.prayers.filter(p => !p.answered);
    if (!active.length) lines.push('- None');
    active.forEach(p => lines.push(`- [${p.category}] ${p.title}${p.notes ? ' — ' + p.notes : ''} (Prayed ${p.prayedCount}x)`));
    lines.push('', '## Answered Prayers');
    const answered = state.prayers.filter(p => p.answered);
    if (!answered.length) lines.push('- None yet');
    answered.forEach(p => lines.push(`- [${p.category}] ${p.title} (Answered ${p.answeredDate || ''})`));
    lines.push('', '## Examen Journal');
    if (!state.journal.length) lines.push('- No entries yet');
    state.journal.forEach(j => lines.push(`- **${j.date}**: ${j.text}`));
    const content = lines.join('\n');
    try {
      const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'selah-prayer-journal.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Exported prayer journal');
    } catch (e) {
      copyText(content, 'Prayer journal');
    }
  });

  function renderTabs() {
    document.querySelectorAll('.nav-tab').forEach(btn => {
      const active = btn.dataset.tab === state.activeTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('hidden', panel.id !== 'tab-' + state.activeTab);
    });
  }

  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      saveState();
      renderTabs();
    });
  });

  function renderRhythm() {
    const r = RHYTHMS[state.rhythm] || RHYTHMS.morning;
    document.getElementById('rhythmSubtitle').textContent = r.subtitle;
    document.querySelectorAll('#rhythmPills .pill').forEach(p => {
      p.classList.toggle('active', p.dataset.rhythm === state.rhythm);
    });
    document.getElementById('rhythmContent').innerHTML =
      `<div class="scripture-block">${escapeHtml(r.verse)}<span class="verse-ref">${escapeHtml(r.ref)}</span></div>` +
      `<p style="margin:12px 0 0; font-size:0.95rem;"><strong>${escapeHtml(r.title)}:</strong> ${escapeHtml(r.prayer)}</p>`;
  }

  document.getElementById('rhythmPills').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    state.rhythm = btn.dataset.rhythm;
    saveState();
    renderRhythm();
  });

  let timerDuration = 180;
  let timerRemaining = 180;
  let timerInterval = null;

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function renderTimer() {
    document.getElementById('timerDisplay').textContent = formatTime(timerRemaining);
    const ring = document.getElementById('timerRing');
    const startBtn = document.getElementById('timerStartBtn');
    const status = document.getElementById('timerStatus');
    if (timerInterval) {
      ring.classList.add('running');
      startBtn.textContent = 'Pause';
      status.textContent = 'Breathe & Be Still';
    } else {
      ring.classList.remove('running');
      startBtn.textContent = timerRemaining < timerDuration && timerRemaining > 0 ? 'Resume' : 'Start Stillness';
      status.textContent = timerRemaining === 0 ? 'Amen — Complete' : 'Ready';
    }
  }

  document.getElementById('timerPresets').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    clearInterval(timerInterval);
    timerInterval = null;
    document.querySelectorAll('#timerPresets .pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    timerDuration = Number(btn.dataset.mins) * 60;
    timerRemaining = timerDuration;
    renderTimer();
  });

  document.getElementById('timerStartBtn').addEventListener('click', () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      renderTimer();
      return;
    }
    if (timerRemaining <= 0) timerRemaining = timerDuration;
    timerInterval = setInterval(() => {
      timerRemaining -= 1;
      if (timerRemaining <= 0) {
        timerRemaining = 0;
        clearInterval(timerInterval);
        timerInterval = null;
        playChime();
        showToast('Stillness complete — Amen');
      }
      renderTimer();
    }, 1000);
    renderTimer();
  });

  document.getElementById('timerResetBtn').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    timerRemaining = timerDuration;
    renderTimer();
  });

  function renderLordsPrayer() {
    const modeBtn = document.getElementById('lordsPrayerModeBtn');
    const body = document.getElementById('lordsPrayerBody');
    if (state.lordsPrayerMode === 'phrases') {
      modeBtn.textContent = 'Full Text';
      body.innerHTML = LORDS_PRAYER_PHRASES.map(item =>
        `<div class="examen-step"><strong>${escapeHtml(item.line)}</strong><span>${escapeHtml(item.prompt)}</span></div>`
      ).join('');
    } else {
      modeBtn.textContent = 'Phrase-by-Phrase';
      body.innerHTML = `<div class="scripture-block">${escapeHtml(LORDS_PRAYER_FULL)}</div>`;
    }
  }

  document.getElementById('lordsPrayerModeBtn').addEventListener('click', () => {
    state.lordsPrayerMode = state.lordsPrayerMode === 'full' ? 'phrases' : 'full';
    saveState();
    renderLordsPrayer();
  });

  document.getElementById('copyLordsPrayerBtn').addEventListener('click', () => {
    copyText(LORDS_PRAYER_FULL + '\n— Matthew 6:9–13 (WEB)', 'The Lord’s Prayer');
  });

  function renderJournal() {
    const list = document.getElementById('journalList');
    if (!state.journal.length) {
      list.innerHTML = '<p class="muted" style="margin:4px 0;">No reflections saved yet. Write your first Examen note above.</p>';
      return;
    }
    list.innerHTML = state.journal.slice(0, 6).map(entry =>
      `<div class="journal-entry"><div class="journal-date">${escapeHtml(entry.date)}</div><div style="font-size:0.9rem;">${escapeHtml(entry.text)}</div></div>`
    ).join('');
  }

  document.getElementById('saveJournalBtn').addEventListener('click', () => {
    const input = document.getElementById('journalInput');
    const text = input.value.trim();
    if (!text) {
      showToast('Write a short reflection first');
      return;
    }
    state.journal.unshift({
      id: Date.now(),
      date: new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
      text
    });
    input.value = '';
    saveState();
    renderJournal();
    showToast('Reflection saved');
  });

  function renderReadingPlan() {
    const totalReadings = 120;
    let doneCount = 0;
    let daysDone = 0;
    READING_PLAN.forEach(dayObj => {
      let dayHits = 0;
      dayObj.tracks.forEach(t => {
        if (state.readingDone[`d${dayObj.day}_${t.key}`]) {
          doneCount++;
          dayHits++;
        }
      });
      if (dayHits === 4) daysDone++;
    });
    const pct = Math.round((doneCount / totalReadings) * 100);
    document.getElementById('readingPct').textContent = pct + '%';
    document.getElementById('readingCompletedCount').textContent = `${doneCount} / ${totalReadings}`;
    document.getElementById('readingDaysDone').textContent = `${daysDone} / 30`;
    document.getElementById('readingProgressBar').style.width = pct + '%';

    const dayData = READING_PLAN[state.selectedDay - 1];
    document.getElementById('currentDayLabel').textContent = `Day ${dayData.day} of 30`;
    document.getElementById('prevDayBtn').disabled = state.selectedDay <= 1;
    document.getElementById('nextDayBtn').disabled = state.selectedDay >= 30;

    const container = document.getElementById('dayTracksContainer');
    container.innerHTML = dayData.tracks.map(t => {
      const id = `d${dayData.day}_${t.key}`;
      const isDone = !!state.readingDone[id];
      return `
        <div class="track-item ${isDone ? 'done' : ''}" data-track-id="${id}" role="checkbox" aria-checked="${isDone}" tabindex="0">
          <div class="track-left">
            <div class="track-check">${isDone ? '&#10003;' : ''}</div>
            <div>
              <div class="track-name">${escapeHtml(t.name)}</div>
              <div class="track-passage">${escapeHtml(t.passage)}</div>
            </div>
          </div>
          <span class="muted" style="font-size:0.8rem;">${isDone ? 'Read' : 'Tap to check'}</span>
        </div>
      `;
    }).join('');
  }

  document.getElementById('dayTracksContainer').addEventListener('click', (e) => {
    const item = e.target.closest('.track-item');
    if (!item) return;
    const id = item.dataset.trackId;
    state.readingDone[id] = !state.readingDone[id];
    saveState();
    renderReadingPlan();
  });

  document.getElementById('prevDayBtn').addEventListener('click', () => {
    if (state.selectedDay > 1) {
      state.selectedDay--;
      saveState();
      renderReadingPlan();
    }
  });

  document.getElementById('nextDayBtn').addEventListener('click', () => {
    if (state.selectedDay < 30) {
      state.selectedDay++;
      saveState();
      renderReadingPlan();
    }
  });

  document.getElementById('markAllDayBtn').addEventListener('click', () => {
    const dayData = READING_PLAN[state.selectedDay - 1];
    dayData.tracks.forEach(t => {
      state.readingDone[`d${dayData.day}_${t.key}`] = true;
    });
    saveState();
    renderReadingPlan();
    showToast(`Day ${dayData.day} marked complete`);
  });

  document.getElementById('nextUnreadDayBtn').addEventListener('click', () => {
    const found = READING_PLAN.find(dayObj =>
      dayObj.tracks.some(t => !state.readingDone[`d${dayObj.day}_${t.key}`])
    );
    state.selectedDay = found ? found.day : 30;
    saveState();
    renderReadingPlan();
  });

  function renderAnchorPassage() {
    const a = ANCHOR_PASSAGES[state.anchor] || ANCHOR_PASSAGES.psalm23;
    document.querySelectorAll('#anchorPills .pill').forEach(p => {
      p.classList.toggle('active', p.dataset.anchor === state.anchor);
    });
    document.getElementById('anchorContent').innerHTML =
      `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">` +
      `<strong>${escapeHtml(a.title)}</strong>` +
      `<button type="button" class="btn-sm" id="copyAnchorBtn">Copy Passage</button>` +
      `</div>` +
      `<div class="scripture-block">${escapeHtml(a.text)}<span class="verse-ref">${escapeHtml(a.ref)}</span></div>`;
    document.getElementById('copyAnchorBtn').addEventListener('click', () => {
      copyText(`${a.title}\n${a.text}\n— ${a.ref}`, a.title);
    });
  }

  document.getElementById('anchorPills').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    state.anchor = btn.dataset.anchor;
    saveState();
    renderAnchorPassage();
  });

  let pendingDeleteId = null;

  function renderPrayers() {
    const activeCount = state.prayers.filter(p => !p.answered).length;
    const answeredCount = state.prayers.filter(p => p.answered).length;
    const totalPrayed = state.prayers.reduce((sum, p) => sum + (p.prayedCount || 0), 0);
    document.getElementById('statActivePrayers').textContent = activeCount;
    document.getElementById('statAnsweredPrayers').textContent = answeredCount;
    document.getElementById('statTotalTimesPrayed').textContent = totalPrayed;

    document.querySelectorAll('#prayerFilterPills .pill').forEach(p => {
      p.classList.toggle('active', p.dataset.filter === state.prayerFilter);
    });

    const filtered = state.prayers.filter(p => {
      if (state.prayerFilter === 'active') return !p.answered;
      if (state.prayerFilter === 'answered') return p.answered;
      return true;
    });

    const container = document.getElementById('prayerListContainer');
    if (!filtered.length) {
      container.innerHTML = `<p class="muted">No ${escapeHtml(state.prayerFilter)} prayer requests right now.</p>`;
      return;
    }

    container.innerHTML = filtered.map(p => `
      <div class="prayer-item ${p.answered ? 'answered' : ''}" data-id="${escapeHtml(p.id)}">
        <div class="prayer-meta">
          <span class="badge ${p.answered ? 'badge-sage' : ''}">${escapeHtml(p.category)}${p.answered ? ' · Answered' : ''}</span>
          <span class="muted" style="font-size:0.78rem;">Prayed ${p.prayedCount || 0}x${p.lastPrayed ? ' · Last: ' + escapeHtml(p.lastPrayed) : ''}</span>
        </div>
        <div style="font-weight:600; font-size:0.98rem;">${escapeHtml(p.title)}</div>
        ${p.notes ? `<div class="muted" style="margin-top:4px;">${escapeHtml(p.notes)}</div>` : ''}
        ${p.answered && p.answeredDate ? `<div style="font-size:0.8rem; color:var(--sage); font-weight:600; margin-top:6px;">Answered on ${escapeHtml(p.answeredDate)}</div>` : ''}
        <div class="prayer-actions">
          <button type="button" class="btn-sm btn-primary" data-action="pray">Prayed Today</button>
          <button type="button" class="btn-sm btn-sage" data-action="toggle-answered">${p.answered ? 'Move to Active' : 'Mark Answered'}</button>
          <button type="button" class="btn-sm btn-danger" data-action="delete">Remove</button>
        </div>
      </div>
    `).join('');
  }

  document.getElementById('prayerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const titleEl = document.getElementById('prayerTitle');
    const catEl = document.getElementById('prayerCategory');
    const notesEl = document.getElementById('prayerNotes');
    const title = titleEl.value.trim();
    if (!title) return;
    state.prayers.unshift({
      id: 'p-' + Date.now(),
      title,
      category: catEl.value,
      notes: notesEl.value.trim(),
      prayedCount: 0,
      lastPrayed: null,
      answered: false,
      answeredDate: null,
      createdAt: new Date().toISOString()
    });
    titleEl.value = '';
    notesEl.value = '';
    state.prayerFilter = 'active';
    saveState();
    renderPrayers();
    showToast('Prayer request added');
  });

  document.getElementById('prayerFilterPills').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    state.prayerFilter = btn.dataset.filter;
    saveState();
    renderPrayers();
  });

  document.getElementById('prayerListContainer').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const itemEl = btn.closest('.prayer-item');
    const id = itemEl.dataset.id;
    const prayer = state.prayers.find(p => p.id === id);
    if (!prayer) return;
    const action = btn.dataset.action;

    if (action === 'pray') {
      prayer.prayedCount = (prayer.prayedCount || 0) + 1;
      prayer.lastPrayed = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      saveState();
      renderPrayers();
      showToast('Lifted in prayer');
    } else if (action === 'toggle-answered') {
      prayer.answered = !prayer.answered;
      prayer.answeredDate = prayer.answered
        ? new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
        : null;
      saveState();
      renderPrayers();
      showToast(prayer.answered ? 'Praise God — marked answered!' : 'Moved back to active');
    } else if (action === 'delete') {
      pendingDeleteId = id;
      document.getElementById('confirmMessage').textContent = `Remove “${prayer.title}” from your prayer list?`;
      document.getElementById('confirmModal').classList.add('open');
    }
  });

  document.getElementById('confirmCancelBtn').addEventListener('click', () => {
    pendingDeleteId = null;
    document.getElementById('confirmModal').classList.remove('open');
  });

  document.getElementById('confirmOkBtn').addEventListener('click', () => {
    if (pendingDeleteId) {
      state.prayers = state.prayers.filter(p => p.id !== pendingDeleteId);
      pendingDeleteId = null;
      saveState();
      renderPrayers();
      showToast('Prayer removed');
    }
    document.getElementById('confirmModal').classList.remove('open');
  });

  function renderCreeds() {
    const c = CREEDS[state.creed] || CREEDS.apostles;
    document.querySelectorAll('#creedPills .pill').forEach(p => {
      p.classList.toggle('active', p.dataset.creed === state.creed);
    });
    document.getElementById('creedContent').innerHTML =
      `<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap; margin-bottom:8px;">` +
      `<div><strong>${escapeHtml(c.title)}</strong><div class="muted">${escapeHtml(c.subtitle)}</div></div>` +
      `<button type="button" class="btn-sm" id="copyCreedBtn">Copy Creed</button>` +
      `</div>` +
      `<p class="muted" style="margin:6px 0 10px;">${escapeHtml(c.note)}</p>` +
      `<div class="scripture-block">${escapeHtml(c.text)}</div>`;
    document.getElementById('copyCreedBtn').addEventListener('click', () => {
      copyText(`${c.title}\n\n${c.text}`, c.title);
    });
  }

  document.getElementById('creedPills').addEventListener('click', (e) => {
    const btn = e.target.closest('.pill');
    if (!btn) return;
    state.creed = btn.dataset.creed;
    saveState();
    renderCreeds();
  });

  renderHeaderControls();
  renderTabs();
  renderRhythm();
  renderTimer();
  renderLordsPrayer();
  renderJournal();
  renderReadingPlan();
  renderAnchorPassage();
  renderPrayers();
  renderCreeds();
})();
