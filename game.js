/* ==========================================================================
   Letter Safari — game logic
   Works completely offline: sounds are synthesised with Web Audio, pictures
   are emoji + one hand-drawn SVG, and the voice uses the browser's built-in
   speech synthesis (when available).
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Data
     ------------------------------------------------------------------------ */

  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const ITEMS = {
    en: [
      { letter: 'A', name: 'Apple', emoji: '🍎', hue: 355 },
      { letter: 'B', name: 'Ball', emoji: '🏀', hue: 22 },
      { letter: 'C', name: 'Cat', emoji: '🐱', hue: 42 },
      { letter: 'D', name: 'Dog', emoji: '🐶', hue: 205 },
      { letter: 'E', name: 'Elephant', emoji: '🐘', hue: 215 },
      { letter: 'F', name: 'Frog', emoji: '🐸', hue: 108 },
      { letter: 'G', name: 'Giraffe', emoji: '🦒', hue: 44 },
      { letter: 'H', name: 'Horse', emoji: '🐴', hue: 28 },
      { letter: 'I', name: 'Ice Cream', emoji: '🍦', hue: 325 },
      { letter: 'J', name: 'Juice', emoji: '🧃', hue: 28 },
      { letter: 'K', name: 'Koala', emoji: '🐨', hue: 158 },
      { letter: 'L', name: 'Lion', emoji: '🦁', hue: 38 },
      { letter: 'M', name: 'Monkey', emoji: '🐵', hue: 26 },
      { letter: 'N', name: 'Nose', emoji: '👃', hue: 12 },
      { letter: 'O', name: 'Owl', emoji: '🦉', hue: 264 },
      { letter: 'P', name: 'Penguin', emoji: '🐧', hue: 198 },
      { letter: 'Q', name: 'Queen', emoji: '👑', hue: 278 },
      { letter: 'R', name: 'Rabbit', emoji: '🐰', hue: 332 },
      { letter: 'S', name: 'Sun', emoji: '☀️', hue: 45 },
      { letter: 'T', name: 'Tiger', emoji: '🐯', hue: 30 },
      { letter: 'U', name: 'Unicorn', emoji: '🦄', hue: 292 },
      { letter: 'V', name: 'Violin', emoji: '🎻', hue: 12 },
      { letter: 'W', name: 'Whale', emoji: '🐳', hue: 200 },
      { letter: 'X', name: 'Xylophone', svg: true, hue: 172 },
      { letter: 'Y', name: 'Yo-yo', emoji: '🪀', hue: 350 },
      { letter: 'Z', name: 'Zebra', emoji: '🦓', hue: 50 },
    ],
    de: [
      { letter: 'A', name: 'Apfel', emoji: '🍎', hue: 355 },
      { letter: 'B', name: 'Ball', emoji: '🏀', hue: 22 },
      { letter: 'C', name: 'Chamäleon', emoji: '🦎', hue: 108 },
      { letter: 'D', name: 'Dino', emoji: '🦖', hue: 28 },
      { letter: 'E', name: 'Elefant', emoji: '🐘', hue: 215 },
      { letter: 'F', name: 'Frosch', emoji: '🐸', hue: 108 },
      { letter: 'G', name: 'Giraffe', emoji: '🦒', hue: 44 },
      { letter: 'H', name: 'Hund', emoji: '🐶', hue: 28 },
      { letter: 'I', name: 'Igel', emoji: '🦔', hue: 26 },
      { letter: 'J', name: 'Jaguar', emoji: '🐆', hue: 42 },
      { letter: 'K', name: 'Katze', emoji: '🐱', hue: 42 },
      { letter: 'L', name: 'Löwe', emoji: '🦁', hue: 38 },
      { letter: 'M', name: 'Maus', emoji: '🐭', hue: 332 },
      { letter: 'N', name: 'Nase', emoji: '👃', hue: 12 },
      { letter: 'O', name: 'Oktopus', emoji: '🐙', hue: 292 },
      { letter: 'P', name: 'Pinguin', emoji: '🐧', hue: 198 },
      { letter: 'Q', name: 'Qualle', emoji: '🪼', hue: 198 },
      { letter: 'R', name: 'Rakete', emoji: '🚀', hue: 205 },
      { letter: 'S', name: 'Sonne', emoji: '☀️', hue: 45 },
      { letter: 'T', name: 'Tiger', emoji: '🐯', hue: 30 },
      { letter: 'U', name: 'Uhr', emoji: '⏰', hue: 200 },
      { letter: 'V', name: 'Vogel', emoji: '🐦', hue: 198 },
      { letter: 'W', name: 'Wal', emoji: '🐳', hue: 200 },
      { letter: 'X', name: 'Xylophon', svg: true, hue: 172 },
      { letter: 'Y', name: 'Yak', emoji: '🐂', hue: 28 },
      { letter: 'Z', name: 'Zebra', emoji: '🦓', hue: 50 },
    ],
  };

  const ITEM_BY_LETTER = {};
  Object.keys(ITEMS).forEach((lang) => {
    ITEM_BY_LETTER[lang] = {};
    ITEMS[lang].forEach((item) => { ITEM_BY_LETTER[lang][item.letter] = item; });
  });

  /* Seven chunky, toy-like tile colours (cycled through A..Z). */
  const PALETTE = [
    { base: '#f0464f', light: '#ff8087', dark: '#b01c29', text: '#ffffff', shadow: 'rgba(60, 0, 10, 0.3)' },
    { base: '#f59312', light: '#ffbe5c', dark: '#bb6400', text: '#3f2100', shadow: 'rgba(255, 255, 255, 0.35)' },
    { base: '#84cb1c', light: '#b6ea5c', dark: '#528f07', text: '#163500', shadow: 'rgba(255, 255, 255, 0.35)' },
    { base: '#1e97ea', light: '#66c3ff', dark: '#0d69ad', text: '#ffffff', shadow: 'rgba(0, 20, 60, 0.3)' },
    { base: '#8f55e3', light: '#bd97ff', dark: '#6031ab', text: '#ffffff', shadow: 'rgba(20, 0, 50, 0.3)' },
    { base: '#ef5aa0', light: '#ff94c5', dark: '#b32b6c', text: '#ffffff', shadow: 'rgba(60, 0, 25, 0.3)' },
    { base: '#19bfae', light: '#63e6d8', dark: '#088477', text: '#053732', shadow: 'rgba(255, 255, 255, 0.35)' },
  ];

  /* All visible text, spoken lines and word lists for each language. */
  const LOCALES = {
    en: {
      htmlLang: 'en',
      title: 'Letter Safari — Alphabet Game for Kids',
      description: 'Letter Safari is a fun alphabet game for kids. Look at the picture and tap the letter that starts its name!',
      brandSubtitle: 'Tap the letter that starts the picture!',
      boardLabel: 'Alphabet board',
      stageLabel: 'Picture puzzle',
      lettersLabel: (letter) => `Letter ${letter}`,
      starsLabel: (count) => `${count} of 26 stars earned`,
      soundOffAction: 'Turn sound off',
      soundOnAction: 'Turn sound on',
      soundOnTitle: 'Sound is on',
      soundOffTitle: 'Sound is off',
      soundHintOn: '<span aria-hidden="true">🔊</span> Turn up your sound for cheerful chimes and a friendly voice.',
      soundHintOff: '<span aria-hidden="true">🔇</span> Sound is off. Tap the speaker button after you start to turn it on.',
      sayLabel: (name) => `Hear the word ${name}`,
      sayTitle: 'Hear it again',
      tip: 'Tap a letter on the board — or press a letter key on your keyboard!',
      langLabel: 'Language',
      tagline: 'Look at the picture, then tap the letter that starts its name!',
      howLookTitle: 'Look',
      howLookSub: 'at the picture',
      howTapTitle: 'Tap',
      howTapSub: 'the first letter',
      howCollectTitle: 'Collect',
      howCollectSub: 'all 26 stars',
      playBtn: "Let's Play!",
      winTitle: 'You did it!',
      winText: 'You matched all <strong>26</strong> letters. What a superstar!',
      againBtn: 'Play Again',
      promptIdle: (name) => `Which letter starts <strong>${name}</strong>?`,
      promptCorrect: (praise, letter, name) => `${praise.emoji} ${praise.word}! <strong>${letter}</strong> is for <strong>${name}</strong>!`,
      roundSpeech: (name) => `${name}! Which letter does ${name} start with?`,
      correctSpeech: (praise, letter, name) => `${praise.word}! ${letter} is for ${name}! Great job!`,
      liveRound: (name) => `${name}. Which letter does ${name} start with?`,
      liveCorrect: (letter, name) => `Correct! ${letter} is for ${name}.`,
      liveWrong: (letter) => `Oops! Not ${letter}. Try again.`,
      liveWin: 'You did it! You matched all 26 letters!',
      winSpeech: "Hooray! You did it! You know all your letters! You're a superstar!",
      fxWrong: ['Try again!', 'Oops!', 'Not that one!'],
      praises: [
        { emoji: '🎉', word: 'Yes' },
        { emoji: '🌟', word: 'Awesome' },
        { emoji: '🥳', word: 'Brilliant' },
        { emoji: '💫', word: 'Super' },
        { emoji: '🏆', word: 'Wonderful' },
      ],
      oopsLines: [
        '🙈 Oops! Try again!',
        '😜 Not quite! Try again!',
        '🤪 Whoopsie! Try again!',
        '🙃 Almost! Try again!',
      ],
      oopsVoices: [
        'Oops! Try again!',
        'Not quite! Try again!',
        'Whoopsie! Try again!',
        'Almost! Try again!',
      ],
    },
    de: {
      htmlLang: 'de',
      title: 'Letter Safari – Buchstabenspiel für Kinder',
      description: 'Letter Safari ist ein lustiges Alphabet-Spiel für Kinder. Schau dir das Bild an und tippe auf den Buchstaben, mit dem das Wort beginnt!',
      brandSubtitle: 'Tippe den Buchstaben, mit dem das Bild beginnt!',
      boardLabel: 'Alphabet-Tafel',
      stageLabel: 'Bilderrätsel',
      lettersLabel: (letter) => `Buchstabe ${letter}`,
      starsLabel: (count) => `${count} von 26 Sternen gesammelt`,
      soundOffAction: 'Ton ausschalten',
      soundOnAction: 'Ton einschalten',
      soundOnTitle: 'Ton ist an',
      soundOffTitle: 'Ton ist aus',
      soundHintOn: '<span aria-hidden="true">🔊</span> Dreh den Ton auf – für fröhliche Klänge und eine freundliche Stimme.',
      soundHintOff: '<span aria-hidden="true">🔇</span> Der Ton ist aus. Tippe nach dem Start auf den Lautsprecher, um ihn einzuschalten.',
      sayLabel: (name) => `Das Wort ${name} anhören`,
      sayTitle: 'Nochmal anhören',
      tip: 'Tippe auf einen Buchstaben – oder drücke eine Buchstabentaste auf deiner Tastatur!',
      langLabel: 'Sprache',
      tagline: 'Schau dir das Bild an und tippe auf den Buchstaben, mit dem das Wort beginnt!',
      howLookTitle: 'Schauen',
      howLookSub: 'aufs Bild',
      howTapTitle: 'Tippen',
      howTapSub: 'erster Buchstabe',
      howCollectTitle: 'Sammeln',
      howCollectSub: 'alle 26 Sterne',
      playBtn: "Los geht's!",
      winTitle: 'Du hast es geschafft!',
      winText: 'Du hast alle <strong>26</strong> Buchstaben gefunden. Du bist ein Star!',
      againBtn: 'Nochmal spielen',
      promptIdle: (name) => `Mit welchem Buchstaben beginnt <strong>${name}</strong>?`,
      promptCorrect: (praise, letter, name) => `${praise.emoji} ${praise.word}! <strong>${name}</strong> beginnt mit <strong>${letter}</strong>!`,
      roundSpeech: (name) => `${name}! Mit welchem Buchstaben beginnt ${name}?`,
      correctSpeech: (praise, letter, name) => `${praise.word}! ${name} beginnt mit ${letter}! Toll gemacht!`,
      liveRound: (name) => `${name}. Mit welchem Buchstaben beginnt ${name}?`,
      liveCorrect: (letter, name) => `Richtig! ${name} beginnt mit ${letter}.`,
      liveWrong: (letter) => `Ups! Nicht ${letter}. Versuch es nochmal.`,
      liveWin: 'Du hast es geschafft! Du hast alle 26 Buchstaben gefunden!',
      winSpeech: 'Hurra! Du hast es geschafft! Du kennst alle Buchstaben! Du bist ein Star!',
      fxWrong: ['Nochmal!', 'Ups!', 'Nicht der!'],
      praises: [
        { emoji: '🎉', word: 'Juhu' },
        { emoji: '🌟', word: 'Super' },
        { emoji: '🥳', word: 'Toll' },
        { emoji: '💫', word: 'Klasse' },
        { emoji: '🏆', word: 'Spitze' },
      ],
      oopsLines: [
        '🙈 Ups! Versuch es nochmal!',
        '😜 Fast! Versuch es nochmal!',
        '🤪 Hoppla! Versuch es nochmal!',
        '🙃 Nicht ganz! Versuch es nochmal!',
      ],
      oopsVoices: [
        'Ups! Versuch es nochmal!',
        'Fast! Versuch es nochmal!',
        'Hoppla! Versuch es nochmal!',
        'Nicht ganz! Versuch es nochmal!',
      ],
    },
  };

  const FALLBACK_LANGUAGE = 'en';

  function xylophoneSVG() {
    const bars = [
      { y: 18, w: 44, color: '#ff6b9a', dark: '#d42a68' },
      { y: 32, w: 52, color: '#ffa41b', dark: '#c76b00' },
      { y: 46, w: 60, color: '#ffd23f', dark: '#c08a00' },
      { y: 60, w: 68, color: '#7bd44a', dark: '#459a1c' },
      { y: 74, w: 76, color: '#3bb0f2', dark: '#1072b3' },
      { y: 88, w: 84, color: '#a56bf0', dark: '#6c38ba' },
    ].map((b) => {
      const x = 60 - b.w / 2;
      const screw = b.w / 2 - 6.5;
      return `<rect x="${x}" y="${b.y + 2.5}" width="${b.w}" height="10.5" rx="5.25" fill="${b.dark}"/>` +
        `<rect x="${x}" y="${b.y}" width="${b.w}" height="10.5" rx="5.25" fill="${b.color}"/>` +
        `<rect x="${x + 4}" y="${b.y + 1.6}" width="${b.w - 8}" height="2.4" rx="1.2" fill="#ffffff" opacity=".35"/>` +
        `<circle cx="${60 - screw}" cy="${b.y + 5.3}" r="1.5" fill="#ffffff" opacity=".85"/>` +
        `<circle cx="${60 + screw}" cy="${b.y + 5.3}" r="1.5" fill="#ffffff" opacity=".85"/>`;
    }).join('');

    return `<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">` +
      `<defs><linearGradient id="xyloRail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a4d"/><stop offset="1" stop-color="#8c5224"/></linearGradient></defs>` +
      `<path d="M27 106 L45 17" fill="none" stroke="#7a4a21" stroke-width="8" stroke-linecap="round" opacity=".9"/>` +
      `<path d="M93 106 L75 17" fill="none" stroke="#7a4a21" stroke-width="8" stroke-linecap="round" opacity=".9"/>` +
      `<path d="M27 105 L45 17" fill="none" stroke="url(#xyloRail)" stroke-width="6.5" stroke-linecap="round"/>` +
      `<path d="M93 105 L75 17" fill="none" stroke="url(#xyloRail)" stroke-width="6.5" stroke-linecap="round"/>` +
      bars +
      `<path d="M10 108 L36 84" stroke="#8a5526" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M10 108 L36 84" stroke="#b97a3e" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="40" cy="80" r="7.8" fill="#ffd23f" stroke="#c08a00" stroke-width="2"/>` +
      `<circle cx="37.6" cy="77.4" r="2" fill="#ffffff" opacity=".55"/>` +
      `<path d="M110 108 L84 84" stroke="#8a5526" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M110 108 L84 84" stroke="#b97a3e" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="80" cy="80" r="7.8" fill="#ff8fab" stroke="#c2255c" stroke-width="2"/>` +
      `<circle cx="77.6" cy="77.4" r="2" fill="#ffffff" opacity=".55"/>` +
      `</svg>`;
  }

  /* ------------------------------------------------------------------------
     Tiny helpers
     ------------------------------------------------------------------------ */

  const $ = (sel, root = document) => root.querySelector(sel);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const rand = (list) => list[Math.floor(Math.random() * list.length)];

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     Sound effects (Web Audio API — no audio files needed)
     ------------------------------------------------------------------------ */

  const Sound = (() => {
    let ctx = null;
    let master = null;
    let enabled = true;

    function ensureCtx() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try {
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = enabled ? 0.85 : 0;
          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 20;
          comp.ratio.value = 5;
          comp.attack.value = 0.004;
          comp.release.value = 0.2;
          master.connect(comp);
          comp.connect(ctx.destination);
        } catch (err) {
          ctx = null;
          master = null;
          return null;
        }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function ready() {
      if (!enabled) return null;
      return ensureCtx();
    }

    function setEnabled(value) {
      enabled = value;
      if (ctx && master) {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(value ? 0.85 : 0, now, 0.015);
      }
    }

    function unlock() { ensureCtx(); }

    function tone(opts) {
      const c = ready();
      if (!c) return;
      const {
        freq, endFreq = freq, start = 0, dur = 0.25, type = 'sine',
        gain = 0.15, attack = 0.012, pan = 0,
      } = opts;
      const t0 = c.currentTime + start;
      const osc = c.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
      }
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      let out = g;
      if (pan && typeof c.createStereoPanner === 'function') {
        const p = c.createStereoPanner();
        p.pan.value = clamp(pan, -1, 1);
        g.connect(p);
        out = p;
      }
      out.connect(master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.06);
    }

    function noise(opts) {
      const c = ready();
      if (!c) return;
      const { start = 0, dur = 0.3, gain = 0.05, freq = 6000, q = 0.7, type = 'highpass' } = opts;
      const length = Math.max(1, Math.floor(c.sampleRate * dur));
      const buffer = c.createBuffer(1, length, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource();
      src.buffer = buffer;
      const filter = c.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const g = c.createGain();
      const t0 = c.currentTime + start;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(master);
      src.start(t0);
      src.stop(t0 + dur + 0.03);
    }

    /* Soft bubble-pop for buttons */
    function pop() {
      if (!ready()) return;
      tone({ freq: 520, endFreq: 880, dur: 0.09, type: 'sine', gain: 0.1 });
      tone({ freq: 1040, endFreq: 1320, start: 0.03, dur: 0.08, type: 'triangle', gain: 0.035 });
    }

    /* Gentle whoosh-pop when a new picture slides in */
    function roundStart() {
      if (!ready()) return;
      tone({ freq: 420, endFreq: 720, dur: 0.16, type: 'sine', gain: 0.055 });
      tone({ freq: 840, endFreq: 1180, start: 0.05, dur: 0.16, type: 'triangle', gain: 0.024 });
      noise({ start: 0, dur: 0.18, gain: 0.016, freq: 2200, q: 0.6, type: 'bandpass' });
    }

    /* Happy rising chime + sparkle for a correct answer */
    function correct() {
      if (!ready()) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const start = i * 0.075;
        tone({ freq: f, start, dur: 0.34, type: 'triangle', gain: 0.16 });
        tone({ freq: f * 2, start, dur: 0.22, type: 'sine', gain: 0.035 });
      });
      [1046.5, 1318.51, 1567.98].forEach((f, i) => {
        tone({ freq: f, start: 0.3, dur: 0.62, type: 'sine', gain: 0.06, pan: (i - 1) * 0.35 });
      });
      [1568, 2093, 2637].forEach((f, i) => {
        tone({ freq: f, start: 0.34 + i * 0.07, dur: 0.18, type: 'triangle', gain: 0.03, pan: i === 1 ? 0.4 : -0.3 });
      });
      noise({ start: 0.32, dur: 0.45, gain: 0.032, freq: 6000, q: 0.7 });
    }

    /* Silly springy "boing" for a wrong tap */
    function wrong() {
      const c = ready();
      if (!c) return;
      const t0 = c.currentTime;
      const osc = c.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, t0);
      osc.frequency.exponentialRampToValueAtTime(150, t0 + 0.16);
      osc.frequency.exponentialRampToValueAtTime(205, t0 + 0.27);
      osc.frequency.exponentialRampToValueAtTime(105, t0 + 0.46);
      const lfo = c.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(24, t0);
      const lfoGain = c.createGain();
      lfoGain.gain.setValueAtTime(26, t0);
      lfoGain.gain.linearRampToValueAtTime(4, t0 + 0.42);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1000;
      filter.Q.value = 0.7;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.015);
      g.gain.setValueAtTime(0.2, t0 + 0.28);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
      osc.connect(filter);
      filter.connect(g);
      g.connect(master);
      lfo.start(t0);
      lfo.stop(t0 + 0.56);
      osc.start(t0);
      osc.stop(t0 + 0.56);
      tone({ freq: 130, endFreq: 78, dur: 0.16, type: 'sine', gain: 0.13 });
    }

    /* Big finish for completing the whole alphabet */
    function fanfare() {
      if (!ready()) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone({ freq: f, start: i * 0.12, dur: 0.3, type: 'triangle', gain: 0.16 });
      });
      tone({ freq: 1318.51, start: 0.48, dur: 0.28, type: 'triangle', gain: 0.13 });
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        tone({ freq: f, start: 0.78, dur: 1.1, type: i < 2 ? 'triangle' : 'sine', gain: i < 2 ? 0.08 : 0.07, pan: (i - 2) * 0.25 });
      });
      [1568, 2093, 2637, 3136].forEach((f, i) => {
        tone({ freq: f, start: 0.86 + i * 0.09, dur: 0.25, type: 'triangle', gain: 0.035, pan: i % 2 ? 0.4 : -0.4 });
      });
      noise({ start: 0.78, dur: 0.9, gain: 0.038, freq: 6000, q: 0.7 });
    }

    return { unlock, setEnabled, pop, roundStart, correct, wrong, fanfare };
  })();

  /* ------------------------------------------------------------------------
     Friendly voice (Speech Synthesis API — optional, degrades silently)
     ------------------------------------------------------------------------ */

  const Speech = (() => {
    const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
    let enabled = true;
    let timer = null;
    let voice = null;
    let lang = 'en';
    const preferredNames = {
      en: [
        'Google US English', 'Samantha', 'Microsoft Aria', 'Microsoft Zira',
        'Microsoft Jenny', 'Microsoft Ana', 'Karen', 'Moira', 'Tessa',
        'Google UK English Female',
      ],
      de: [
        'Google Deutsch', 'Microsoft Katja', 'Microsoft Hedda', 'Microsoft Elsa',
        'Microsoft Amala', 'Microsoft Seraphina', 'Anna', 'Markus', 'Petra', 'Vicki',
      ],
    };
    const defaultVoiceLang = { en: 'en-US', de: 'de-DE' };

    function pickVoice() {
      if (!synth) return;
      let voices = [];
      try { voices = synth.getVoices() || []; } catch (err) { voices = []; }
      if (!voices.length) return;
      const matching = voices.filter((v) => new RegExp(`^${lang}([-_]|$)`, 'i').test(v.lang || ''));
      /* Only use a voice that speaks the selected language. If none is
         installed, leave the voice unset and let the browser pick its default
         for en-US / de-DE. */
      if (!matching.length) { voice = null; return; }
      for (const name of preferredNames[lang] || []) {
        const found = matching.find((v) => (v.name || '').includes(name));
        if (found) { voice = found; return; }
      }
      voice = matching.find((v) => v.default) || matching[0] || null;
    }

    if (synth) {
      pickVoice();
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', pickVoice);
      }
      setTimeout(pickVoice, 300);
      setTimeout(pickVoice, 1200);
    }

    function clearTimer() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    }

    function cancel() {
      clearTimer();
      if (synth) {
        try { synth.cancel(); } catch (err) { /* ignore */ }
      }
    }

    function speak(text, opts = {}) {
      if (!enabled || !synth) return;
      const { delay = 0, rate = 0.95, pitch = 1.08 } = opts;
      clearTimer();
      if (synth.speaking || synth.pending) {
        try { synth.cancel(); } catch (err) { /* ignore */ }
      }
      /* A tiny gap after cancel() avoids a Chrome quirk where a new
         utterance is silently dropped when queued in the same tick. */
      timer = setTimeout(() => {
        timer = null;
        if (!enabled || !synth) return;
        try {
          const utterance = new SpeechSynthesisUtterance(text);
          if (voice) utterance.voice = voice;
          utterance.lang = (voice && voice.lang) || defaultVoiceLang[lang] || 'en-US';
          utterance.rate = rate;
          utterance.pitch = pitch;
          utterance.volume = 1;
          synth.speak(utterance);
        } catch (err) { /* speech is a nice-to-have */ }
      }, Math.max(0.04, delay) * 1000);
    }

    function setEnabled(value) {
      enabled = value;
      if (!value) cancel();
    }

    function setLanguage(next) {
      lang = next === 'de' ? 'de' : 'en';
      voice = null;
      cancel();
      pickVoice();
    }

    return { speak, cancel, setEnabled, setLanguage };
  })();

  /* ------------------------------------------------------------------------
     Confetti (lightweight canvas particle system)
     ------------------------------------------------------------------------ */

  class Confetti {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.parts = [];
      this.running = false;
      this.last = 0;
      this.w = 0;
      this.h = 0;
      this.dpr = 1;
      this.colors = ['#ff4d6d', '#ffb703', '#8ac926', '#219ebc', '#9b5de5', '#ff7b00', '#00c2a8', '#ff8fab', '#ffd23f'];
      this.resize = this.resize.bind(this);
      this.tick = this.tick.bind(this);
      window.addEventListener('resize', this.resize);
      this.resize();
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    makeParticle(overrides) {
      const life = overrides.life;
      return Object.assign({
        x: 0, y: 0, vx: 0, vy: 0, gravity: 0.3, drag: 0.985,
        w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
        color: this.colors[(Math.random() * this.colors.length) | 0],
        shape: Math.random() < 0.24 ? 'circle' : (Math.random() < 0.2 ? 'star' : 'rect'),
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.32,
        phase: Math.random() * Math.PI * 2,
        flap: 0.12 + Math.random() * 0.14,
        life, maxLife: life,
      }, overrides);
    }

    burst(x, y, count = 64) {
      if (reduceMotion.matches) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 10;
        const life = 60 + Math.random() * 55;
        this.parts.push(this.makeParticle({
          x, y,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 2,
          vy: Math.sin(angle) * speed - 3.2,
          gravity: 0.26 + Math.random() * 0.12,
          drag: 0.985,
          life,
        }));
      }
      this.start();
    }

    rain(count = 150) {
      if (reduceMotion.matches) return;
      for (let i = 0; i < count; i++) {
        const life = 190 + Math.random() * 80;
        this.parts.push(this.makeParticle({
          x: Math.random() * this.w,
          y: -30 - Math.random() * 280,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 2.2 + Math.random() * 3.4,
          gravity: 0.045,
          drag: 0.998,
          flap: 0.05 + Math.random() * 0.08,
          life,
        }));
      }
      this.start();
    }

    clear() {
      this.parts.length = 0;
      this.running = false;
      this.last = 0;
      this.ctx.clearRect(0, 0, this.w, this.h);
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.last = 0;
      requestAnimationFrame(this.tick);
    }

    drawStar(ctx, cx, cy, outer, inner) {
      let rot = -Math.PI / 2;
      const step = Math.PI / 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - outer);
      for (let i = 0; i < 5; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
        rot += step;
        ctx.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
        rot += step;
      }
      ctx.closePath();
      ctx.fill();
    }

    tick(ts) {
      if (!this.running) return;
      let dt = this.last ? (ts - this.last) / 16.667 : 1;
      dt = Math.min(Math.max(dt, 0.1), 2.5);
      this.last = ts;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.w, this.h);
      const alive = [];
      for (const p of this.parts) {
        p.vy += p.gravity * dt;
        p.vx *= Math.pow(p.drag, dt);
        p.vy *= Math.pow(0.995, dt);
        p.x += (p.vx + Math.sin(p.phase) * 0.8) * dt;
        p.y += p.vy * dt;
        p.phase += p.flap * dt;
        p.rot += p.vr * dt;
        p.life -= dt;
        if (p.life <= 0 || p.y > this.h + 40) continue;
        alive.push(p);
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life / 18);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'star') {
          this.drawStar(ctx, 0, 0, p.w * 0.85, p.w * 0.4);
        } else {
          ctx.scale(1, 0.35 + Math.abs(Math.cos(p.phase)) * 0.65);
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      this.parts = alive;
      if (this.parts.length) {
        requestAnimationFrame(this.tick);
      } else {
        this.running = false;
        this.last = 0;
        ctx.clearRect(0, 0, this.w, this.h);
      }
    }
  }

  /* ------------------------------------------------------------------------
     DOM references + state
     ------------------------------------------------------------------------ */

  const board = $('#board');
  const stage = $('#stage');
  const pictureFrame = $('#pictureFrame');
  const pictureArt = $('#pictureArt');
  const promptEl = $('#prompt');
  const wordEl = $('#word');
  const sayBtn = $('#sayBtn');
  const tilesLayer = $('#tilesLayer');
  const fxLayer = $('#fxLayer');
  const liveEl = $('#live');
  const starCounter = $('#starCounter');
  const starCountEl = $('#starCount');
  const soundBtn = $('#soundBtn');
  const soundHint = $('#soundHint');
  const heroTitle = $('#startTitle');
  const startOverlay = $('#startOverlay');
  const playBtn = $('#playBtn');
  const winOverlay = $('#winOverlay');
  const againBtn = $('#againBtn');
  const metaDescription = $('#metaDescription');
  const langOptions = $('#langOptions');
  const langButtons = Array.from(document.querySelectorAll('.lang-btn'));
  const confetti = new Confetti($('#confetti'));

  const STORAGE_KEY = 'letter-safari-v1';
  const state = {
    started: false,
    locked: false,
    current: null,
    bag: [],
    lastLetter: null,
    progress: 0,
    soundOn: true,
    language: FALLBACK_LANGUAGE,
  };

  function loc() {
    return LOCALES[state.language] || LOCALES[FALLBACK_LANGUAGE];
  }

  let tileEls = [];
  let tileByLetter = new Map();
  let advanceTimer = null;
  let winTimer = null;
  let rainTimer = null;

  /* ------------------------------------------------------------------------
     Board layout: 26 tiles evenly spaced around a rounded-rectangle ring
     ------------------------------------------------------------------------ */

  const TILE_COUNT = ALPHABET.length;

  function minPairDistance(positions) {
    let min = Infinity;
    for (let i = 0; i < positions.length; i++) {
      const a = positions[i];
      const b = positions[(i + 1) % positions.length];
      min = Math.min(min, Math.hypot(a.x - b.x, a.y - b.y));
    }
    return min;
  }

  function ringLayout(w, h, tile) {
    const margin = Math.max(4, tile * 0.145);
    const inset = margin + tile / 2;
    const x0 = inset;
    const y0 = inset;
    const x1 = w - inset;
    const y1 = h - inset;
    const rw = x1 - x0;
    const rh = y1 - y0;
    const gap = Math.max(5, tile * 0.085);
    const stageInset = margin + tile + gap;

    const blank = {
      positions: [],
      tile,
      minDist: 0,
      stage: {
        left: stageInset, top: stageInset,
        width: Math.max(0, w - stageInset * 2), height: Math.max(0, h - stageInset * 2),
      },
    };
    if (rw <= 8 || rh <= 8) return blank;

    const cr = Math.max(0, Math.min(120, Math.min(rw, rh) * 0.24));
    const straightW = rw - 2 * cr;
    const straightH = rh - 2 * cr;
    const half = rw / 2 - cr;
    const arc = (Math.PI / 2) * cr;
    const arcPoint = (cx, cy, a) => ({ x: cx + cr * Math.cos(a), y: cy + cr * Math.sin(a) });

    /* Clockwise path, starting at the top-centre point. */
    const segs = [
      { len: half, at: (t) => ({ x: w / 2 + t * half, y: y0 }) },
      { len: arc, at: (t) => arcPoint(x1 - cr, y0 + cr, -Math.PI / 2 + t * Math.PI / 2) },
      { len: straightH, at: (t) => ({ x: x1, y: y0 + cr + t * straightH }) },
      { len: arc, at: (t) => arcPoint(x1 - cr, y1 - cr, t * Math.PI / 2) },
      { len: straightW, at: (t) => ({ x: x1 - cr - t * straightW, y: y1 }) },
      { len: arc, at: (t) => arcPoint(x0 + cr, y1 - cr, Math.PI / 2 + t * Math.PI / 2) },
      { len: straightH, at: (t) => ({ x: x0, y: y1 - cr - t * straightH }) },
      { len: arc, at: (t) => arcPoint(x0 + cr, y0 + cr, Math.PI + t * Math.PI / 2) },
      { len: half, at: (t) => ({ x: x0 + cr + t * half, y: y0 }) },
    ];

    const total = segs.reduce((sum, s) => sum + s.len, 0);
    const positions = [];
    for (let i = 0; i < TILE_COUNT; i++) {
      let s = (i / TILE_COUNT) * total;
      let seg = segs[8];
      for (const candidate of segs) {
        if (candidate.len <= 0) continue;
        if (s <= candidate.len + 1e-9) { seg = candidate; break; }
        s -= candidate.len;
      }
      const t = seg.len > 0 ? clamp(s / seg.len, 0, 1) : 0;
      positions.push(seg.at(t));
    }

    return { positions, tile, minDist: minPairDistance(positions), stage: blank.stage };
  }

  function computeBoardLayout(w, h) {
    /* Aim for chunky tiles, then shrink just enough that neighbours never touch. */
    let tile = clamp(Math.min(Math.max(w / 14, 46), h / 5.2), 30, 68);
    let layout = ringLayout(w, h, tile);
    let guard = 0;
    while (guard++ < 60 && tile > 30 && layout.minDist < tile + 3.2) {
      tile -= 1;
      layout = ringLayout(w, h, tile);
    }
    return layout;
  }

  function layoutBoard() {
    const w = board.clientWidth;
    const h = board.clientHeight;
    if (w < 40 || h < 40) return;
    const layout = computeBoardLayout(w, h);
    board.style.setProperty('--tile', `${layout.tile.toFixed(2)}px`);
    stage.style.left = `${layout.stage.left.toFixed(2)}px`;
    stage.style.top = `${layout.stage.top.toFixed(2)}px`;
    stage.style.width = `${layout.stage.width.toFixed(2)}px`;
    stage.style.height = `${layout.stage.height.toFixed(2)}px`;
    tileEls.forEach((btn, i) => {
      const p = layout.positions[i];
      if (!p) return;
      btn.style.left = `${(p.x - layout.tile / 2).toFixed(2)}px`;
      btn.style.top = `${(p.y - layout.tile / 2).toFixed(2)}px`;
    });
  }

  let layoutRaf = 0;
  function scheduleLayout() {
    if (layoutRaf) return;
    layoutRaf = requestAnimationFrame(() => {
      layoutRaf = 0;
      layoutBoard();
    });
  }

  /* ------------------------------------------------------------------------
     Rendering helpers
     ------------------------------------------------------------------------ */

  function buildHeroTitle() {
    const colors = ['#f0464f', '#f59312', '#84cb1c', '#1e97ea', '#8f55e3', '#ef5aa0', '#19bfae'];
    heroTitle.textContent = '';
    let letterIdx = 0;
    [...'Letter Safari'].forEach((ch) => {
      const span = document.createElement('span');
      if (ch === ' ') {
        span.className = 'space';
        span.textContent = ' ';
      } else {
        span.className = 'hl';
        span.textContent = ch;
        span.style.setProperty('--c', colors[letterIdx % colors.length]);
        span.style.setProperty('--i', String(letterIdx));
        letterIdx += 1;
      }
      heroTitle.append(span);
    });
  }

  function buildTiles(order) {
    const L = loc();
    tilesLayer.textContent = '';
    tileEls = [];
    tileByLetter = new Map();
    order.forEach((letter) => {
      const pal = PALETTE[ALPHABET.indexOf(letter) % PALETTE.length];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'letter-tile';
      btn.dataset.letter = letter;
      btn.setAttribute('aria-label', L.lettersLabel(letter));
      btn.style.setProperty('--tile-base', pal.base);
      btn.style.setProperty('--tile-light', pal.light);
      btn.style.setProperty('--tile-dark', pal.dark);
      btn.style.setProperty('--tile-text', pal.text);
      btn.style.setProperty('--tile-shadow', pal.shadow);

      const face = document.createElement('span');
      face.className = 'tile-face';
      face.setAttribute('aria-hidden', 'true');
      face.textContent = letter;
      btn.append(face);

      tilesLayer.append(btn);
      tileEls.push(btn);
      tileByLetter.set(letter, btn);
    });
    layoutBoard();
  }

  function setPrompt(html) {
    promptEl.innerHTML = html;
    promptEl.classList.remove('pop');
    void promptEl.offsetWidth;
    promptEl.classList.add('pop');
  }

  function renderWord(item, reveal) {
    wordEl.textContent = '';
    wordEl.classList.toggle('revealed', Boolean(reveal));
    const words = item.name.split(' ');
    let chIdx = 0;
    words.forEach((wordText, wi) => {
      if (wi > 0) {
        const gap = document.createElement('span');
        gap.className = 'word-gap';
        wordEl.append(gap);
      }
      const part = document.createElement('span');
      part.className = 'word-part';
      [...wordText].forEach((ch, ci) => {
        const span = document.createElement('span');
        if (wi === 0 && ci === 0) {
          span.className = 'slot';
          span.textContent = reveal ? item.letter : '?';
        } else {
          span.className = 'ch';
          span.textContent = ch.toLowerCase();
          span.style.setProperty('--i', String(chIdx));
          chIdx += 1;
        }
        part.append(span);
      });
      wordEl.append(part);
    });
  }

  function updateStars(animate) {
    starCountEl.textContent = String(state.progress);
    starCounter.setAttribute('aria-label', loc().starsLabel(state.progress));
    if (animate) {
      starCounter.classList.remove('bump');
      void starCounter.offsetWidth;
      starCounter.classList.add('bump');
    }
  }

  function tileCenterInBoard(tile) {
    return {
      x: tile.offsetLeft + tile.offsetWidth / 2,
      y: tile.offsetTop + tile.offsetHeight / 2,
    };
  }

  function showFx(x, y, text, type) {
    const el = document.createElement('span');
    el.className = `float-fx ${type}`;
    el.textContent = text;
    el.style.left = `${x.toFixed(1)}px`;
    el.style.top = `${y.toFixed(1)}px`;
    fxLayer.append(el);
    const remove = () => el.remove();
    el.addEventListener('animationend', remove, { once: true });
    setTimeout(remove, 1700);
  }

  function clearTimers() {
    clearTimeout(advanceTimer);
    clearTimeout(winTimer);
    clearTimeout(rainTimer);
    advanceTimer = null;
    winTimer = null;
    rainTimer = null;
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && typeof data.soundOn === 'boolean') state.soundOn = data.soundOn;
      if (data && Object.prototype.hasOwnProperty.call(LOCALES, data.language)) {
        state.language = data.language;
      }
    } catch (err) { /* private mode / storage blocked */ }
  }

  function savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        soundOn: state.soundOn,
        language: state.language,
      }));
    } catch (err) { /* ignore */ }
  }

  /* ------------------------------------------------------------------------
     Game flow
     ------------------------------------------------------------------------ */

  function roundSpeech(item) {
    return loc().roundSpeech(item.name);
  }

  function refillBag() {
    const bag = shuffle(ALPHABET);
    /* Avoid showing the same picture twice in a row (even across games). */
    if (state.lastLetter && bag.length > 1 && bag[bag.length - 1] === state.lastLetter) {
      const tmp = bag[0];
      bag[0] = bag[bag.length - 1];
      bag[bag.length - 1] = tmp;
    }
    state.bag = bag;
  }

  function renderRound() {
    const L = loc();
    const item = state.current;
    stage.dataset.mood = 'idle';
    /* Put any previously highlighted tile back to normal. */
    tileEls.forEach((btn) => btn.classList.remove('is-correct', 'is-wrong'));
    pictureFrame.style.setProperty('--h', String(item.hue));

    if (item.svg) {
      pictureArt.innerHTML = xylophoneSVG();
      pictureArt.classList.add('is-svg');
    } else {
      pictureArt.textContent = item.emoji;
      pictureArt.classList.remove('is-svg');
    }

    pictureFrame.classList.remove('is-entering');
    void pictureFrame.offsetWidth;
    pictureFrame.classList.add('is-entering');

    setPrompt(L.promptIdle(item.name));
    renderWord(item, false);
    sayBtn.setAttribute('aria-label', L.sayLabel(item.name));
    sayBtn.title = L.sayTitle;
    liveEl.textContent = L.liveRound(item.name);
  }

  function nextRound({ announce = true } = {}) {
    if (!state.bag.length) refillBag();
    const letter = state.bag.pop();
    state.lastLetter = letter;
    state.current = ITEM_BY_LETTER[state.language][letter];
    renderRound();
    state.locked = false;
    if (announce) {
      Sound.roundStart();
      Speech.speak(roundSpeech(state.current), { delay: 0.15, rate: 0.93, pitch: 1.08 });
    }
  }

  function startNewGame({ announce = true } = {}) {
    clearTimers();
    state.locked = false;
    state.progress = 0;
    state.current = null;
    winOverlay.classList.add('hidden');
    fxLayer.textContent = '';
    confetti.clear();
    updateStars(false);
    buildTiles(shuffle(ALPHABET));
    refillBag();
    nextRound({ announce });
  }

  function retriggerClass(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    const onEnd = (event) => {
      if (event.target !== el) return;
      el.classList.remove(cls);
      el.removeEventListener('animationend', onEnd);
    };
    el.addEventListener('animationend', onEnd);
  }

  function handleCorrect(tile) {
    const L = loc();
    const item = state.current;
    const letter = item.letter;
    state.locked = true;

    const praise = rand(L.praises);
    tile.classList.remove('is-wrong');
    tile.classList.add('is-correct');

    stage.dataset.mood = 'correct';
    setPrompt(L.promptCorrect(praise, letter, item.name));
    renderWord(item, true);
    liveEl.textContent = L.liveCorrect(letter, item.name);

    /* Cheerful chime + spoken praise */
    Sound.correct();
    Speech.cancel();
    Speech.speak(L.correctSpeech(praise, letter, item.name), { delay: 0.32, rate: 0.98, pitch: 1.12 });

    /* Confetti pops from the tapped letter and from the picture window */
    const tileRect = tile.getBoundingClientRect();
    confetti.burst(tileRect.left + tileRect.width / 2, tileRect.top + tileRect.height / 2, 56);
    const frameRect = pictureFrame.getBoundingClientRect();
    confetti.burst(frameRect.left + frameRect.width / 2, frameRect.top + frameRect.height * 0.45, 26);

    const center = tileCenterInBoard(tile);
    showFx(center.x, center.y, '+1 ⭐', 'correct');

    state.progress += 1;
    updateStars(true);

    if (state.progress >= TILE_COUNT) {
      winTimer = setTimeout(() => {
        winTimer = null;
        showWin();
      }, 1500);
    } else {
      advanceTimer = setTimeout(() => {
        advanceTimer = null;
        nextRound();
      }, 2200);
    }
  }

  function handleWrong(tile) {
    const L = loc();
    const oopsIdx = Math.floor(Math.random() * L.oopsLines.length);
    Sound.wrong();
    Speech.cancel();
    Speech.speak(L.oopsVoices[oopsIdx], { delay: 0.06, rate: 1.04, pitch: 1.22 });

    retriggerClass(tile, 'is-wrong');
    stage.dataset.mood = 'wrong';
    setPrompt(L.oopsLines[oopsIdx]);
    liveEl.textContent = L.liveWrong(tile.dataset.letter);

    const center = tileCenterInBoard(tile);
    showFx(center.x, center.y, rand(L.fxWrong), 'wrong');
  }

  function handleLetter(letter, tile) {
    if (!state.started || state.locked || !state.current) return;
    if (!startOverlay.classList.contains('hidden') || !winOverlay.classList.contains('hidden')) return;
    if (letter === state.current.letter) {
      handleCorrect(tile);
    } else {
      handleWrong(tile);
    }
  }

  function showWin() {
    const L = loc();
    state.locked = true;
    appEl.inert = true;
    winOverlay.classList.remove('hidden');
    liveEl.textContent = L.liveWin;
    Sound.fanfare();
    Speech.cancel();
    Speech.speak(L.winSpeech, { delay: 0.35, rate: 0.95, pitch: 1.14 });
    confetti.rain(170);
    rainTimer = setTimeout(() => {
      rainTimer = null;
      if (!winOverlay.classList.contains('hidden')) confetti.rain(80);
    }, 950);
    requestAnimationFrame(() => againBtn.focus({ preventScroll: true }));
  }

  /* ------------------------------------------------------------------------
     Controls, events + startup
     ------------------------------------------------------------------------ */

  const appEl = $('.app');

  function blurActive() {
    const active = document.activeElement;
    if (active && typeof active.blur === 'function') active.blur();
  }

  function applySoundState() {
    const L = loc();
    soundBtn.classList.toggle('is-muted', !state.soundOn);
    soundBtn.setAttribute('aria-label', state.soundOn ? L.soundOffAction : L.soundOnAction);
    soundBtn.title = state.soundOn ? L.soundOnTitle : L.soundOffTitle;
    if (soundHint) {
      soundHint.innerHTML = state.soundOn ? L.soundHintOn : L.soundHintOff;
    }
    Sound.setEnabled(state.soundOn);
    Speech.setEnabled(state.soundOn);
  }

  /* Apply every static text, aria label and document-level string for the
     selected language. Dynamic round text is handled in renderRound(). */
  function applyLocale() {
    const L = loc();
    document.documentElement.lang = L.htmlLang;
    document.title = L.title;
    if (metaDescription) metaDescription.setAttribute('content', L.description);
    starCounter.setAttribute('aria-label', L.starsLabel(state.progress));
    tileEls.forEach((btn) => btn.setAttribute('aria-label', L.lettersLabel(btn.dataset.letter)));

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = L[el.dataset.i18n];
      if (typeof value === 'string') el.textContent = value;
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const value = L[el.dataset.i18nHtml];
      if (typeof value === 'string') el.innerHTML = value;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const value = L[el.dataset.i18nAria];
      if (typeof value === 'string') el.setAttribute('aria-label', value);
    });

    langButtons.forEach((btn) => {
      const active = btn.dataset.lang === state.language;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setLanguage(next) {
    if (!Object.prototype.hasOwnProperty.call(LOCALES, next) || next === state.language) return;
    state.language = next;
    savePrefs();
    Speech.setLanguage(next);
    applyLocale();
    applySoundState();
    if (state.current) {
      state.current = ITEM_BY_LETTER[state.language][state.current.letter];
      renderRound();
    }
  }

  function handlePlay() {
    if (state.started) return;
    Sound.unlock();
    Sound.pop();
    startOverlay.classList.add('hidden');
    appEl.inert = false;
    state.started = true;
    startNewGame({ announce: true });
    blurActive();
  }

  function handleAgain() {
    Sound.unlock();
    Sound.pop();
    winOverlay.classList.add('hidden');
    appEl.inert = false;
    state.started = true;
    startNewGame({ announce: true });
    blurActive();
  }

  function replayWord() {
    if (!state.started || !state.current) return;
    if (!startOverlay.classList.contains('hidden') || !winOverlay.classList.contains('hidden')) return;
    if (state.locked && stage.dataset.mood === 'correct') return;
    Sound.pop();
    Speech.cancel();
    Speech.speak(roundSpeech(state.current), { rate: 0.9, pitch: 1.08 });
  }

  playBtn.addEventListener('click', handlePlay);
  againBtn.addEventListener('click', handleAgain);
  sayBtn.addEventListener('click', replayWord);

  langOptions.addEventListener('click', (event) => {
    const btn = event.target.closest ? event.target.closest('.lang-btn') : null;
    if (!btn || !langOptions.contains(btn)) return;
    setLanguage(btn.dataset.lang);
  });

  soundBtn.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    savePrefs();
    applySoundState();
    if (state.soundOn) {
      Sound.unlock();
      Sound.pop();
    } else {
      Speech.cancel();
    }
  });

  /* One delegated click handler for all 26 letter tiles */
  board.addEventListener('click', (event) => {
    const tile = event.target.closest ? event.target.closest('.letter-tile') : null;
    if (!tile || !board.contains(tile)) return;
    handleLetter(tile.dataset.letter, tile);
  });

  /* Keyboard play: press any letter key to "tap" that letter */
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.repeat) return;
    if (!state.started || state.locked) return;
    if (!startOverlay.classList.contains('hidden') || !winOverlay.classList.contains('hidden')) return;
    const key = event.key;
    if (typeof key !== 'string' || key.length !== 1) return;
    const letter = key.toUpperCase();
    if (letter < 'A' || letter > 'Z') return;
    const tile = tileByLetter.get(letter);
    if (!tile) return;
    event.preventDefault();
    handleLetter(letter, tile);
  });

  if ('ResizeObserver' in window) {
    new ResizeObserver(scheduleLayout).observe(board);
  }
  window.addEventListener('resize', scheduleLayout);
  window.addEventListener('orientationchange', () => setTimeout(scheduleLayout, 180));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleLayout).catch(() => {});
  }

  function init() {
    buildHeroTitle();
    loadPrefs();
    Speech.setLanguage(state.language);
    applyLocale();
    applySoundState();

    state.started = false;
    state.locked = false;
    state.progress = 0;
    state.bag = [];
    state.current = null;
    startOverlay.classList.remove('hidden');
    winOverlay.classList.add('hidden');
    appEl.inert = true;
    updateStars(false);
    fxLayer.textContent = '';

    /* Preview a picture behind the welcome card — silent until "Let's Play!" */
    buildTiles(shuffle(ALPHABET));
    refillBag();
    nextRound({ announce: false });
    state.started = false;
    state.locked = false;

    requestAnimationFrame(() => {
      layoutBoard();
      playBtn.focus({ preventScroll: true });
    });
  }

  init();
})();
