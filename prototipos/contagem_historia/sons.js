// História: os sons das cinco cenas novas da contagem (protótipo de 2026-11-27), no formato de SONS_CENAS de
// arena-suspense.js: segundo(s) toca a cada número, de 7 a 1, no ritmo da animação; zero(em) toca o fim da cena, marcado
// no 1 para daqui a "em" segundos. ganho: [segundos, zero], medido (medir.html) para todas soarem no mesmo volume das
// outras cenas: perto de -25 LUFS de 7 a 4, -22 de 3 a 1 e -16 no zero, com pico até 0,85.
// Tudo sintetizado, sem arquivo. tom, ruido, sino, corda e aplauso são cópias dos de arena-suspense.js (com o ganho
// inicial zerado, o conserto do estalo de 2026-11-27). Nada abaixo de ~150 Hz sozinho: o alto-falante da TV quase não
// toca grave, então os sons graves levam corpo nos médios.
(() => {
let audio = null, ligado = true, mestre = null, eco = null, ganho = 1;
try { ligado = localStorage.getItem("mestre2.historia.som") !== "desligado"; } catch {}

function montar(ctx) { audio = ctx; ruidoBase = null; cordasProntas.clear(); criarSaida(); }
function criarSaida() {  // o volume geral e o eco, como em prepararSom() de arena-suspense.js
  mestre = audio.createGain(); mestre.gain.value = .9; mestre.connect(audio.destination);
  eco = audio.createConvolver();
  const n = Math.floor(audio.sampleRate * 1.8), imp = audio.createBuffer(2, n, audio.sampleRate);
  for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
  eco.buffer = imp; eco.connect(mestre);
}
async function prepararSom() {
  if (!audio) { try { montar(new (window.AudioContext || window.webkitAudioContext)()); } catch { return; } }
  try { await audio.resume(); } catch {}
}
const pronto = () => ligado && audio;
const nota = m => 440 * Math.pow(2, (m - 69) / 12);
const sorte = (a, b) => a + Math.random() * (b - a);
function saida(g, pan, comEco) {
  let no = g;
  if (pan && audio.createStereoPanner) { const p = audio.createStereoPanner(); p.pan.value = pan; g.connect(p); no = p; }
  no.connect(mestre); if (comEco) no.connect(eco);
}
function tom({ f, f2, tipo = "sine", dur = .3, vol = .3, ataque = .005, em = 0, filtro, vibrato, comEco = false, sustenta = false, pan = 0 }) {
  if (!pronto()) return;
  vol *= ganho;
  const t = audio.currentTime + .01 + em;
  const o = audio.createOscillator(), g = audio.createGain();
  g.gain.value = 0;  // antes de t o ganho seria 1 (o padrão): se a fonte começa uma amostra antes, sai um estalo
  o.type = tipo; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  if (vibrato) { const l = audio.createOscillator(), lg = audio.createGain(); l.frequency.value = vibrato.f; lg.gain.value = vibrato.prof;
                 l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur + .05); }
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  if (sustenta) g.gain.setValueAtTime(vol, t + Math.max(ataque, dur - .12));
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  let no = o;
  if (filtro) { const b = audio.createBiquadFilter(); b.type = filtro.tipo || "lowpass"; b.frequency.setValueAtTime(filtro.f, t);
                if (filtro.f2) b.frequency.exponentialRampToValueAtTime(filtro.f2, t + dur); b.Q.value = filtro.q || 1; o.connect(b); no = b; }
  no.connect(g); saida(g, pan, comEco);
  o.start(t); o.stop(t + dur + .05);
}
let ruidoBase = null;
const baseRuido = () => {
  if (!ruidoBase) { ruidoBase = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
                    const d = ruidoBase.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  return ruidoBase;
};
function ruido({ dur = .2, vol = .3, tipo = "bandpass", f = 1000, f2, q = 1, ataque = .005, em = 0, comEco = false, sustenta = false, pan = 0 }) {
  if (!pronto()) return;
  vol *= ganho;
  const t = audio.currentTime + .01 + em;
  const fonte = audio.createBufferSource(), b = audio.createBiquadFilter(), g = audio.createGain();
  g.gain.value = 0;  // antes de t o ganho seria 1 (o padrão): se a fonte começa uma amostra antes, sai um estalo
  fonte.buffer = baseRuido(); fonte.loop = true; b.type = tipo; b.Q.value = q;
  b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  if (sustenta) g.gain.setValueAtTime(vol, t + Math.max(ataque, dur - .2));
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  fonte.connect(b).connect(g); saida(g, pan, comEco);
  fonte.start(t, Math.random()); fonte.stop(t + dur + .05);
}
function sino(f, { dur = 1.2, vol = .25, em = 0, comEco = true } = {}) {
  [[1, 1], [2.76, .45], [5.4, .25], [8.9, .12]].forEach(([m, v], k) =>
    tom({ f: f * m, dur: dur / (1 + k * .7), vol: vol * v, ataque: .003, em, comEco }));
}
// Corda dedilhada (Karplus-Strong): um ruído curto e suavizado, repetido no período da nota, perdendo os agudos.
const cordasProntas = new Map();
function corda(f, { em = 0, vol = .4, dur = 2.4, pan = 0, comEco = true } = {}) {
  if (!pronto()) return;
  vol *= ganho;
  const chave = Math.round(f * 100);
  let b = cordasProntas.get(chave);
  if (!b) {
    const sr = audio.sampleRate, n = Math.floor(sr * 2.6), N = Math.max(2, Math.round(sr / f));
    b = audio.createBuffer(1, n, sr);
    const d = b.getChannelData(0);
    for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
    for (let p = 0; p < 2; p++) for (let i = 1; i < N; i++) d[i] = .5 * (d[i] + d[i - 1]);
    let m = 0; for (let i = 0; i < N; i++) m += d[i] / N;
    let pico = 0; for (let i = 0; i < N; i++) { d[i] -= m; pico = Math.max(pico, Math.abs(d[i])); }
    for (let i = 0; i < N; i++) d[i] /= pico || 1;
    for (let i = N; i < n; i++) d[i] = .998 * .5 * (d[i - N] + (i - N - 1 >= 0 ? d[i - N - 1] : 0));
    cordasProntas.set(chave, b);
  }
  const t = audio.currentTime + .01 + em, fonte = audio.createBufferSource(), lp = audio.createBiquadFilter(), g = audio.createGain();
  fonte.buffer = b; lp.type = "lowpass"; lp.frequency.value = Math.min(6000, f * 14);
  g.gain.value = 0;  // antes de t o ganho seria 1 (o padrão): se a fonte começa uma amostra antes, sai um estalo
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + Math.max(.01, dur - .12)); g.gain.linearRampToValueAtTime(0, t + dur);
  fonte.connect(lp).connect(g); saida(g, pan, comEco);
  fonte.start(t); fonte.stop(t + dur + .02);
}
// As formantes das vogais (as de falar() em arena-suspense.js), usadas pela voz da plateia e do Quixote.
const FORMANTES = { a: [800, 1250], e: [500, 1900], i: [320, 2400], o: [500, 900], u: [350, 800] };
function aplauso(em, dur = 1.8, n = 130) {
  for (let k = 0; k < n; k++) {
    const x = Math.random(), forca = Math.sin(Math.PI * Math.min(1, x * 1.3));  // cresce rápido e vai sumindo
    ruido({ dur: .035, vol: .2 + .8 * forca * Math.random(), f: 1200 + Math.random() * 2200, q: .9, em: em + x * dur, pan: Math.random() * 1.4 - .7 });
  }
}

// ---- A voz e o murmúrio (do teatro, em Artes e Pensamento)
// A voz é como a de falar() em arena-suspense.js, mas com a consoante proporcional à voz: a de falar() tem volume fixo
// e, com muitas vozes juntas (ou um ganho alto), as consoantes viram estalos.
const VOGAIS_TEA = ["aeo", "ia", "oe", "uai", "eio", "ao", "ie", "oa"];
function voz(vogais, { em = 0, f0 = 180, pan = 0, contorno = 0, vol = .1 } = {}) {
  if (!pronto()) return;
  let t = em;
  [...vogais].forEach((v, k) => {
    const [fa, fb] = FORMANTES[v], dur = .12 + Math.random() * .05, alt = f0 * (1 + contorno * k / Math.max(1, vogais.length - 1)) * (1 + (Math.random() - .5) * .08);
    tom({ f: alt, f2: alt * .93, tipo: "sawtooth", dur, vol, ataque: .02, em: t, sustenta: true, filtro: { tipo: "bandpass", f: fa, q: 4 }, pan });
    tom({ f: alt, f2: alt * .93, tipo: "sawtooth", dur, vol: vol * .5, ataque: .02, em: t, sustenta: true, filtro: { tipo: "bandpass", f: fb, q: 6 }, pan });
    ruido({ dur: .03, vol: vol * .35, tipo: "highpass", f: 3200, ataque: .004, em: t, pan });
    t += dur + .02;
  });
}
const murmurio = (n, vol) => { for (let k = 0; k < n; k++) voz(VOGAIS_TEA[Math.floor(Math.random() * VOGAIS_TEA.length)],
  { em: Math.random() * .6, f0: sorte(110, 230), pan: sorte(-.8, .8), contorno: sorte(-.2, .2), vol }); };
// ---- Instrumentos
// Aníbal: o passo pesado do elefante (o baque grave com corpo nos médios e a neve estalando), a trompa de guerra (serra
// num passa-baixa) e o barrido (uma serra que sobe e desce, áspera, num filtro de formante).
const passoElefante = (em, vol = .25, pan = 0) => { tom({ f: 140, f2: 95, dur: .18, vol: vol * .55, ataque: .006, em, pan }); tom({ f: 280, f2: 180, dur: .12, vol: vol * .6, ataque: .004, em, pan });
  tom({ f: 520, f2: 380, dur: .05, vol: vol * .25, ataque: .003, em, pan }); ruido({ dur: .14, vol: vol * .6, tipo: "lowpass", f: 800, ataque: .004, em, pan }); ruido({ dur: .08, vol: vol * .22, f: 2600, q: .9, ataque: .003, em: em + .01, pan }); };
const trompa = (m, em, dur, vol = .05) => { const f = nota(m); tom({ f, tipo: "sawtooth", dur, vol, ataque: .05, em, sustenta: true, filtro: { f: f * 5, q: .8 }, vibrato: { f: 5, prof: f * .006 }, comEco: true }); };
const barrido = (em, vol = .12) => { tom({ f: 420, f2: 1000, tipo: "sawtooth", dur: .28, vol, ataque: .03, em, filtro: { tipo: "bandpass", f: 1300, q: 1.6 }, vibrato: { f: 24, prof: 50 } });
  tom({ f: 1000, f2: 720, tipo: "sawtooth", dur: .7, vol, ataque: .02, em: em + .26, sustenta: true, filtro: { tipo: "bandpass", f: 1300, q: 1.6 }, vibrato: { f: 24, prof: 60 }, comEco: true });
  ruido({ dur: .9, vol: vol * .5, f: 1500, q: 1.2, ataque: .05, em }); };
// Tiradentes: o tambor abafado (a caixa sem esteira da marcha fúnebre), o rufo, o passo dos soldados.
const tamborAbafado = (em, vol = .2, pan = 0) => { ruido({ dur: .16, vol, f: 700, q: .9, ataque: .003, em, pan }); tom({ f: 170, f2: 120, dur: .14, vol: vol * .6, ataque: .003, em, pan }); };
const rufo = (em, dur, de = .04, ate = .12, f = 1200) => { const n = Math.round(dur * 22); for (let k = 0; k < n; k++) ruido({ dur: .03, vol: de + (ate - de) * k / n, f, q: .8, ataque: .002, em: em + k / 22 }); };
const passoSoldado = (em, vol = .06, pan = 0) => ruido({ dur: .07, vol, tipo: "lowpass", f: 900, ataque: .004, em, pan });
// Independência: cascos (o galope de três batidas), a corneta da cavalaria e o "shing" da espada saindo da bainha.
const casco = (em, vol = .1, pan = 0) => { tom({ f: 380, f2: 190, dur: .05, vol, ataque: .002, em, pan, filtro: { f: 1500 } }); ruido({ dur: .025, vol: vol * .6, f: 2000, q: 1.2, ataque: .001, em, pan }); };
const galope = (em, vol, pan) => [0, .075, .15].forEach((d, k) => casco(em + d, vol * (k === 2 ? 1.25 : .8), pan));
const corneta = (m, em, dur = .14, vol = .05, pan = 0) => { const f = nota(m); tom({ f, tipo: "sawtooth", dur, vol, ataque: .012, em, sustenta: true, filtro: { f: f * 6, q: .7 }, comEco: true, pan }); };
const espada = (em, vol = .06) => { ruido({ dur: .35, vol, tipo: "highpass", f: 4000, f2: 7000, ataque: .05, em }); tom({ f: 3200, f2: 4200, dur: .4, vol: vol * .35, ataque: .02, em: em + .05 }); };
// Canudos: o canto dos beatos (duas vozes, de homem e de mulher, num "ô" sustentado) e o rangido das rodas do canhão.
const canto = (m, em, dur, vol = .03) => { [[nota(m) / 2, 1], [nota(m), .7]].forEach(([f, v], k) =>
  tom({ f, tipo: "sawtooth", dur, vol: vol * v, ataque: .08, em, sustenta: true, filtro: { tipo: "bandpass", f: 620, q: 1.4 }, vibrato: { f: 5.2 + k * .5, prof: f * .012 }, comEco: true, pan: k ? .3 : -.3 })); };
const rangido = (em, dur = .5, vol = .05) => tom({ f: 58, f2: 76, tipo: "sawtooth", dur, vol, ataque: .06, em, filtro: { tipo: "bandpass", f: 900, q: 5 }, vibrato: { f: 3.5, prof: 7 } });
// Lampião: a coronha batendo no chão, as alpercatas arrastadas ("xa"), o pífano (um tom de flauta com sopro) e a zabumba.
const coronha = (em, vol = .2) => { tom({ f: 230, f2: 150, dur: .09, vol, ataque: .003, em }); ruido({ dur: .05, vol: vol * .6, tipo: "lowpass", f: 1000, ataque: .002, em }); tom({ f: 900, dur: .02, vol: vol * .2, ataque: .001, em }); };
const xa = (em, vol = .08, pan = 0) => ruido({ dur: .13, vol, f: 2800, f2: 2200, q: .8, ataque: .035, em, pan });
const pifano = (m, em, dur = .2, vol = .06) => { const f = nota(m); tom({ f, tipo: "triangle", dur, vol, ataque: .025, em, sustenta: true, vibrato: { f: 5.5, prof: f * .008 }, comEco: true });
  ruido({ dur, vol: vol * .25, f: f * 2, q: 6, ataque: .03, em, sustenta: true }); };
const zabumba = (em, vol = .3) => { tom({ f: 140, f2: 90, dur: .24, vol: vol * .6, ataque: .004, em }); tom({ f: 280, f2: 170, dur: .1, vol: vol * .5, ataque: .002, em }); ruido({ dur: .05, vol: vol * .3, tipo: "lowpass", f: 600, em }); };

// As notas de cada segundo.
const CHAMADA = { 7: [60, 67], 6: [60, 67], 5: [64, 67], 4: [64, 67, 72], 3: [67, 72, 76], 2: [67, 72, 76, 79], 1: [72, 76, 79, 84] };  // a corneta
const BENDITO = { 7: [57, 60], 6: [62, 60], 5: [57, 55], 4: [57, 60], 3: [64, 62], 2: [60, 62], 1: [64, 64] };  // o canto dos beatos, em lá menor
const PIFANO = { 7: [74, 78, 76], 6: [74, 72, 71], 5: [69, 71, 72], 4: [74, 76, 78], 3: [81, 79, 78, 76], 2: [78, 79, 81, 83], 1: [86, 84, 83, 81] };  // ré mixolídio

const SONS = [
  // 1. Aníbal: os passos dos elefantes (um a mais por segundo, até quatro), o vento da montanha; nos três últimos, a
  // nevasca e a trompa de guerra. No zero, as trompas em acorde, o brilho da luz e o barrido do elefante de Aníbal.
  { nome: "Passos de elefante, vento e barrido", ganho: [2.54, 2.64],
    segundo: s => {
      [0, .5, .25, .75].slice(0, Math.min(4, Math.max(3, 9 - s))).forEach((t, k) => passoElefante(t, k ? .16 : .22, -.4 + k * .25));
      ruido({ dur: 1.05, vol: s <= 3 ? .05 : .035, f: s <= 3 ? 700 : 450, f2: s <= 3 ? 1300 : 700, q: 1.1, ataque: .35, sustenta: true });
      if (s <= 3) { ruido({ dur: 1, vol: .018, tipo: "highpass", f: 3500, ataque: .3, sustenta: true });
                    const [a, b] = { 3: [50, 57], 2: [52, 59], 1: [55, 62] }[s]; trompa(a, .1, .35, .035); trompa(b, .5, .45, .035); }
    },
    zero: em => { passoElefante(em, .2); [50, 57, 62, 66].forEach(m => trompa(m, em + .15, 1.5, .03));
                  [86, 90, 93].forEach((m, k) => sino(nota(m), { dur: 1.2, vol: .03, em: em + .45 + k * .12 }));
                  barrido(em + .9, .12); } },
  // 2. Tiradentes: o tambor abafado da marcha fúnebre (forte no começo do segundo, fraco no meio), o passo dos soldados,
  // o sino de finados e o povo murmurando; nos três últimos, o rufo crescendo. No zero, o rufo para, o sino grave e um
  // acorde que sobe, com a bandeira tremulando.
  { nome: "Tambor abafado, sino e bandeira", ganho: [1.5, 2.09],
    segundo: s => {
      if (s <= 3) ganho *= 1.38;
      tamborAbafado(0, .2); tamborAbafado(.5, .12);
      [.25, .75].forEach(t => passoSoldado(t, .06, .2));
      sino(nota(57), { dur: 1.8, vol: .07 });
      if (s >= 4) murmurio(2, .04);
      if (s <= 3) rufo(.55, .42, .03, .09 + (3 - s) * .03);
    },
    zero: em => { sino(nota(57), { dur: 2.2, vol: .14, em: em + .1 });
                  [55, 62, 67, 71, 74].forEach((m, k) => tom({ f: nota(m), tipo: "sawtooth", dur: 1.8, vol: .016, ataque: .5, em: em + .3 + k * .06, sustenta: true, filtro: { f: 1600 }, comEco: true }));
                  for (let k = 0; k < 14; k++) ruido({ dur: .06, vol: .05 + .03 * Math.sin(k), f: 900, q: .8, ataque: .01, em: em + .4 + k * .085 }); } },
  // 3. Independência: o galope de cada dragão que chega (do lado de onde vem), a corneta da cavalaria; nos três últimos,
  // a caixa rufando e, no 3, a espada saindo da bainha. No zero, o grito de todos ("Independência ou morte!", na melodia
  // das vogais), a fanfarra, o tímpano e as espadas.
  { nome: "Galope, corneta e o grito", ganho: [2.46, 2.03],
    segundo: s => {
      if (s <= 3) ganho *= 1.2;
      if (s < 7) { const pan = (6 - s) % 2 ? -.6 : .6; [0, .33, .66].forEach(t => galope(t, .1, pan)); }
      else galope(.1, .07, 0);
      const c = CHAMADA[s]; c.forEach((m, k) => corneta(m, .08 + k * .15, k === c.length - 1 ? .3 : .12, .045));
      if (s <= 3) for (let k = 0; k < 20; k++) ruido({ dur: .025, vol: .04 + k * .002, f: 2200, q: .7, ataque: .002, em: .1 + k * .04 });
      if (s === 3) espada(.6, .05);
    },
    zero: em => { for (let k = 0; k < 6; k++) voz("ieeeiaooe", { em: em + .15 + Math.random() * .04, f0: sorte(150, 260), pan: sorte(-.7, .7), contorno: -.1, vol: .12 });
                  [60, 64, 67, 72].forEach(m => corneta(m, em + .05, .9, .035));
                  tom({ f: 294, f2: 280, dur: .6, vol: .14, ataque: .004, em }); tom({ f: 147, f2: 142, dur: .7, vol: .18, ataque: .004, em });
                  espada(em + .02, .05); } },
  // 4. Canudos: o sino da torre a cada segundo, o canto dos beatos e, no morro, o Exército preparando o canhão: as rodas
  // (7), os soldados chegando (6), o soquete (5), a bala (4), a manivela da pontaria (3 e 2) e o pavio chiando (1). No
  // zero, o tiro, o assobio da bala, o impacto na torre e o sino batendo forte.
  { nome: "Sino, bendito e canhão", ganho: [1, 1.45],
    segundo: s => {
      if (s <= 3) ganho *= 1.2;
      sino(nota(55), { dur: 1.8, vol: .12 });
      const [a, b] = BENDITO[s]; canto(a, .05, .45, .03); canto(b, .52, .45, .03);
      if (s === 7) { rangido(.2, .6, .06); tom({ f: 150, f2: 90, dur: .15, vol: .15, em: .75 }); }
      if (s === 6) [.2, .4, .6, .8].forEach((t, k) => passoSoldado(t, .07, .6));
      if (s === 5) { ruido({ dur: .3, vol: .07, f: 1800, f2: 900, q: 3, ataque: .1, em: .2, pan: .6 }); ruido({ dur: .3, vol: .07, f: 900, f2: 1800, q: 3, ataque: .1, em: .55, pan: .6 }); }
      if (s === 4) { tom({ f: 260, f2: 160, dur: .12, vol: .12, ataque: .003, em: .4, pan: .6 }); ruido({ dur: .08, vol: .08, tipo: "lowpass", f: 900, em: .4, pan: .6 }); }
      if (s === 3 || s === 2) for (let k = 0; k < 6; k++) ruido({ dur: .015, vol: .08, f: 3000, q: 1.5, ataque: .001, em: .3 + k * .07, pan: .6 });
      if (s === 1) { ruido({ dur: .9, vol: .05, tipo: "highpass", f: 5000, ataque: .4, em: .1, sustenta: true, pan: .6 });
                     for (let k = 0; k < 8; k++) ruido({ dur: .008, vol: .08, tipo: "highpass", f: 4000, ataque: .001, em: .2 + Math.random() * .7, pan: .6 }); }
    },
    zero: em => { tom({ f: 120, f2: 60, dur: .7, vol: .22, ataque: .006, em, pan: .5 }); tom({ f: 260, f2: 110, dur: .45, vol: .22, ataque: .004, em, pan: .5 });
                  ruido({ dur: 1.2, vol: .4, tipo: "lowpass", f: 1200, f2: 200, ataque: .005, em, pan: .5 }); ruido({ dur: .05, vol: .2, f: 2500, q: .8, ataque: .001, em, pan: .5 });
                  tom({ f: 1600, f2: 900, dur: .45, vol: .03, ataque: .05, em: em + .05 });
                  ruido({ dur: .9, vol: .35, tipo: "lowpass", f: 3000, f2: 300, ataque: .005, em: em + .5, pan: -.5 });
                  for (let k = 0; k < 12; k++) ruido({ dur: .02, vol: .1, f: sorte(1500, 3500), q: 2, ataque: .001, em: em + .55 + Math.random() * .6, pan: -.5 });
                  sino(nota(55), { dur: 2.4, vol: .18, em: em + .52 }); sino(nota(55) * 1.03, { dur: 2, vol: .1, em: em + .53 }); } },
  // 5. Lampião: o xaxado (a coronha no chão, as alpercatas arrastadas) e o pífano; os passos de quem chega; nos três
  // últimos, a zabumba. No zero, o clique do obturador, o "fuff" do magnésio, o crepitar e a câmera de filmar rodando.
  { nome: "Xaxado, pífano e magnésio", ganho: [1.6, 3.7],
    segundo: s => {
      if (s <= 3) ganho *= 1.25;
      coronha(0, .2); xa(.25); coronha(.5, .16); xa(.62, .07, -.2); xa(.75, .07, .2);
      const n = PIFANO[s]; n.forEach((m, k) => pifano(m, .02 + k / n.length, .9 / n.length - .03, .06));
      [.05, .3, .55].forEach(t => ruido({ dur: .06, vol: .05, f: 1800, q: .8, ataque: .005, em: t, pan: .6 }));
      if (s <= 3) { zabumba(0, .25); zabumba(.5, .18); }
    },
    zero: em => { ruido({ dur: .015, vol: .2, f: 3000, q: 1, ataque: .001, em }); ruido({ dur: .015, vol: .15, f: 2400, q: 1, ataque: .001, em: em + .05 });
                  ruido({ dur: .6, vol: .35, tipo: "lowpass", f: 400, f2: 3500, ataque: .02, em: em + .06 }); ruido({ dur: .5, vol: .12, tipo: "highpass", f: 4000, ataque: .01, em: em + .08 });
                  for (let k = 0; k < 10; k++) ruido({ dur: .008, vol: .1, tipo: "highpass", f: 5000, ataque: .001, em: em + .1 + Math.random() * .4 });
                  for (let k = 0; k < 22; k++) { tom({ f: 640, dur: .018, vol: .05, ataque: .001, em: em + .8 + k / 16 }); ruido({ dur: .012, vol: .04, f: 2000, q: 2, em: em + .8 + k / 16 }); }
                  pifano(86, em + .9, .45, .05); pifano(81, em + 1.35, .8, .05); } },
];

// Toca o som do segundo s da cena i (e, no 1, o do zero), com o ganho medido da cena.
function somContagem(s, i) {
  if (!pronto() || s < 1) return;
  const c = SONS[i]; if (!c) return;
  const [gs, gz] = c.ganho;
  try { ganho = gs; c.segundo(s); if (s === 1) { ganho = gz; c.zero(1); } }
  finally { ganho = 1; }
}
// A contagem foi interrompida: desliga a saída em que os sons já marcados estão ligados e cria outra.
function pararContagem() {
  if (!audio || !mestre) return;
  const velho = mestre; velho.gain.setTargetAtTime(0, audio.currentTime, .05);
  setTimeout(() => velho.disconnect(), 300);
  criarSaida();
}
function ligarSom(v) { ligado = v; try { localStorage.setItem("mestre2.historia.som", v ? "ligado" : "desligado"); } catch {} if (!v) pararContagem(); }

window.HISOM = {
  prepararSom, somContagem, pararContagem, ligarSom, somLigado: () => ligado, NOMES: SONS.map(c => c.nome),
  // Para a medição de volume (medir.html): toca um segundo ou o zero da cena num contexto qualquer (offline). Com
  // comGanho, usa o ganho gravado da cena (como no jogo); sem ele, ganho 1.
  medir: { usar: ctx => { ligado = true; montar(ctx); },
           segundo: (i, s, comGanho = false) => { ganho = comGanho ? SONS[i].ganho[0] : 1; SONS[i].segundo(s); ganho = 1; },
           zero: (i, comGanho = false) => { ganho = comGanho ? SONS[i].ganho[1] : 1; SONS[i].zero(0); ganho = 1; }, ganhos: SONS.map(c => c.ganho),
           instrumentos: { voz, murmurio, tom, ruido } },
};
})();
