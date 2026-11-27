// Artes e Pensamento: os sons das oito cenas novas da contagem (protótipo de 2026-11-27), no formato de SONS_CENAS de
// arena-suspense.js: segundo(s) toca a cada número, de 7 a 1, no ritmo da animação; zero(em) toca o fim da cena, marcado
// no 1 para daqui a "em" segundos. ganho: [segundos, zero], medido (medir.html) para todas soarem no mesmo volume das
// outras cenas: perto de -25 LUFS de 7 a 4, -22 de 3 a 1 e -16 no zero, com pico até 0,85.
// Tudo sintetizado, sem arquivo. tom, ruido, sino, corda e aplauso são cópias dos de arena-suspense.js. Nada abaixo
// de ~150 Hz sozinho: o alto-falante da TV quase não toca grave, então os sons graves levam corpo nos médios.
(() => {
let audio = null, ligado = true, mestre = null, eco = null, ganho = 1;
try { ligado = localStorage.getItem("mestre2.artes.som") !== "desligado"; } catch {}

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

// ---- Instrumentos
// Viola nordestina: a corda e a oitava de cima, como nos pares de cordas da viola. Rabeca: arco num filtro anasalado.
// A oitava vai sem eco: o eco soma os ataques das duas cordas e dava picos.
const viola = (m, em, vol = .3, pan = 0) => { const f = nota(m); corda(f, { em, vol, dur: 1.3, pan }); corda(f * 2, { em: em + .006, vol: vol * .4, dur: .9, pan, comEco: false }); };
const rabeca = (m, em, dur, vol = .04, m2) => { const f = nota(m);
  tom({ f, f2: m2 ? nota(m2) : undefined, tipo: "sawtooth", dur, vol, ataque: .07, em, sustenta: true, filtro: { tipo: "bandpass", f: Math.min(3200, f * 3), q: 1.3 }, vibrato: { f: 6, prof: f * .012 }, comEco: true }); };
// Cascos na terra seca (o galope de três batidas), o rangido de madeira das pás do moinho e o clarim da carga.
const casco = (em, vol = .1, pan = 0) => { tom({ f: 380, f2: 190, dur: .05, vol, ataque: .002, em, pan, filtro: { f: 1500 } }); ruido({ dur: .025, vol: vol * .6, f: 2000, q: 1.2, ataque: .001, em, pan }); };
const galope = (em, vol, pan) => [0, .075, .15].forEach((d, k) => casco(em + d, vol * (k === 2 ? 1.25 : .8), pan));
const rangido = (em, dur = .5, vol = .05) => tom({ f: 48, f2: 64, tipo: "sawtooth", dur, vol, ataque: .06, em, filtro: { tipo: "bandpass", f: 900, q: 5 }, vibrato: { f: 3.5, prof: 7 } });
const clarim = (m, em, dur = .14, vol = .05) => { const f = nota(m); tom({ f, tipo: "sawtooth", dur, vol, ataque: .015, em, sustenta: true, filtro: { f: f * 4, q: .8 }, comEco: true }); };
// Piano (a fundamental e dois harmônicos que somem antes) e a pincelada molhada.
const piano = (m, em, vol = .1, dur = 1.4, pan = 0) => { const f = nota(m); tom({ f, dur, vol, ataque: .004, em, pan, comEco: true });
  tom({ f: f * 2, dur: dur * .5, vol: vol * .4, ataque: .004, em, pan }); tom({ f: f * 3, dur: dur * .25, vol: vol * .15, ataque: .003, em, pan }); };
const pincelada = (em, vol = .06, pan = 0) => ruido({ dur: .26, vol, f: 900, f2: 1900, q: 1.1, ataque: .09, em, pan });
// Órgão (harmônicos parados), coro ("ah": serras num filtro largo, com vibrato), o baque do concreto e a corrente do guindaste.
const orgao = (m, em, dur, vol = .03) => { const f = nota(m); [[1, m < 52 ? .45 : 1], [2, .5], [3, .3], [4, .18], [6, .08]].forEach(([h, v]) =>
  tom({ f: f * h, dur, vol: vol * v, ataque: .05, em, sustenta: true, comEco: true })); };
const coro = (m, em, dur, vol = .03) => { const f = nota(m); [-8, 0, 9].forEach((c, k) => { const ff = f * Math.pow(2, c / 1200);
  tom({ f: ff, tipo: "sawtooth", dur, vol, ataque: .25, em, sustenta: true, filtro: { tipo: "bandpass", f: 950, q: 1.1 }, vibrato: { f: 5 + k * .4, prof: ff * .01 }, comEco: true, pan: (k - 1) * .5 }); }); };
const baque = (em, vol = .3) => { tom({ f: 210, f2: 120, dur: .2, vol, ataque: .004, em }); tom({ f: 420, f2: 300, dur: .07, vol: vol * .5, em });
  ruido({ dur: .12, vol: vol * .5, tipo: "lowpass", f: 900, em }); };
const corrente = (em, n = 6, vol = .04) => { for (let k = 0; k < n; k++) tom({ f: sorte(2600, 4200), dur: .03, vol, ataque: .001, em: em + k * .05 + Math.random() * .02 }); };
// As cordas da orquestra (três serras levemente desafinadas entre si) e o tímpano.
const tutti = (m, em, dur, vol = .045, ataque = .01) => { const f = nota(m); [-7, 0, 8].forEach((c, k) =>
  tom({ f: f * Math.pow(2, c / 1200), tipo: "sawtooth", dur, vol, ataque, em, sustenta: true, filtro: { f: Math.min(6000, f * 7), q: .6 },
        vibrato: k === 1 ? { f: 5.5, prof: f * .005 } : undefined, comEco: true, pan: (k - 1) * .35 })); };
const timpano = (em, f = 98, vol = .3) => { tom({ f: f * 2, f2: f * 1.9, dur: .5, vol: vol * .5, ataque: .003, em }); tom({ f, f2: f * .97, dur: .6, vol, ataque: .003, em });
  ruido({ dur: .06, vol: vol * .4, tipo: "lowpass", f: 900, em }); };
// O teatro: a conversa da plateia, a campainha elétrica dos sinais e o oboé.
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
const campainha = (em, dur, vol = .05) => { for (let t = 0; t < dur; t += 1 / 24) { tom({ f: 2350, dur: .05, vol, ataque: .002, em: em + t });
  tom({ f: 2350 * 2.4, dur: .03, vol: vol * .3, ataque: .002, em: em + t }); } tom({ f: 470, dur, vol: vol * .5, ataque: .01, em, sustenta: true, filtro: { f: 1200 } }); };
const oboe = (m, em, dur, vol = .05) => { const f = nota(m); tom({ f, tipo: "sawtooth", dur, vol, ataque: .06, em, sustenta: true, filtro: { tipo: "bandpass", f: 1400, q: 1.6 }, vibrato: { f: 5, prof: f * .004 }, comEco: true }); };
// A lira (corda dedilhada) e as asas: pulsos de ruído grave.
const lira = (m, em, vol = .3, pan = 0) => corda(nota(m), { em, vol, dur: 1.6, pan });
const asas = (em, n, intervalo, vol = .06, f = 900) => { for (let k = 0; k < n; k++) ruido({ dur: intervalo * .8, vol, tipo: "lowpass", f, ataque: .01, em: em + k * intervalo }); };
// A caverna: o crepitar do fogo, os elos da corrente (metálicos, inarmônicos) e os passos de quem carrega os objetos.
const crepitar = (n, janela, em = 0, vol = .08) => { for (let k = 0; k < n; k++) ruido({ dur: .012, vol: vol * sorte(.5, 1), f: sorte(1800, 4200), q: 1, ataque: .001, em: em + Math.random() * janela }); };
const elo = (em, vol = .05, pan = 0) => [1, 2.76, 4.1].forEach((m, k) => tom({ f: 1350 * m * sorte(.97, 1.03), dur: .09 / (1 + k * .5), vol: vol / (1 + k), ataque: .001, em, pan }));
const passo = (em, vol = .1, pan = 0) => { ruido({ dur: .09, vol, tipo: "lowpass", f: 700, ataque: .01, em, pan }); ruido({ dur: .05, vol: vol * .5, f: 2500, q: 1, em: em + .02, pan }); };

// As notas de cada segundo.
const PONTEIO = { 7: [62, 66, 69], 6: [67, 66, 64], 5: [62, 64, 66], 4: [69, 67, 66], 3: [72, 71, 69, 67], 2: [74, 72, 71, 69], 1: [74, 76, 78, 81] };  // ré mixolídio, o modo nordestino
const NOTURNO = { 7: [64, 71], 6: [66, 73], 5: [68, 76], 4: [69, 76, 80], 3: [71, 78, 83], 2: [73, 80, 85], 1: [76, 83, 88] };
const CONT_CAT = { 8: 0, 7: 2, 6: 4, 5: 6, 4: 9, 3: 11, 2: 13, 1: 16 };  // colunas de pé ao fim de cada segundo (o mesmo de cenas.js)
const ORGAO_CAT = { 7: [48], 6: [48, 55], 5: [48, 55, 60], 4: [48, 55, 60, 64], 3: [48, 55, 60, 64, 67], 2: [48, 55, 60, 64, 67, 72], 1: [48, 55, 60, 64, 67, 72, 76] };
const MOTIVO = { 7: [67, 63], 6: [65, 62], 5: [67, 68], 4: [68, 67], 3: [75, 72], 2: [77, 74], 1: [79, 74] };  // [as três curtas, a longa]
const FRASE_ICA = { 7: [52, 59, 64], 6: [54, 61, 66], 5: [55, 62, 67], 4: [57, 64, 69], 3: [59, 66, 71], 2: [61, 67, 73], 1: [64, 71, 76] };  // mi dórico

const SONS = [
  // 1. Cordel: o rolo de tinta passando na matriz, o folheto que voa para o cordão e o "tic" do prendedor; a viola ponteia
  // três notas por segundo (quatro nos três últimos), com a rabeca por baixo, que sobe para o ré nos três últimos. No zero, o rasqueado da viola e a rabeca.
  { nome: "Rolo de tinta, viola e rabeca", ganho: [1.1, 1.13],
    segundo: s => {
      if (s <= 3) ganho *= 1.3;
      if (s === 1) ganho *= 1.2;  // as notas agudas da viola se apagam mais depressa
      ruido({ dur: .34, vol: .045, f: 900, f2: 1600, q: 1.3, ataque: .06, em: .06 });
      for (let k = 0; k < 6; k++) ruido({ dur: .012, vol: .04, tipo: "highpass", f: 3000, ataque: .001, em: .08 + k * .055 });
      if (s <= 6) { ruido({ dur: .2, vol: .05, tipo: "highpass", f: 2500, f2: 5000, ataque: .04 }); tom({ f: 1900, dur: .025, vol: .07, ataque: .001, em: .5 });
                    ruido({ dur: .015, vol: .08, f: 2600, q: 2, ataque: .001, em: .5 }); }
      const notas = PONTEIO[s]; notas.forEach((m, k) => viola(m, k / notas.length + .02, .15, (k - 1) * .25));
      // A rabeca por baixo, sustentada, leva boa parte do volume: a viola (corda sorteada a cada sessão) varia muito de pico.
      rabeca(s <= 3 ? 62 : 57, 0, 1.02, s <= 3 ? .045 : .036);
    },
    zero: em => { const acorde = [50, 57, 62, 66, 69, 72];
                  [0, .26].forEach((t, j) => acorde.forEach((m, k) => viola(m, em + t + (j ? 5 - k : k) * .014, .2, (k - 2.5) * .12)));
                  rabeca(69, em + .3, 1.3, .045, 74); ruido({ dur: .04, vol: .12, tipo: "lowpass", f: 900, em }); } },
  // 2. Dom Quixote: o galope de Rocinante (dois por segundo, três nos últimos), o vento de La Mancha e o rangido das pás;
  // nos três últimos, o clarim da carga. No zero, a lança quebra, o cavaleiro voa (o apito de êmbolo) e cai, e ele geme.
  { nome: "Galope, moinho e lança quebrada", ganho: [4.61, 3],
    segundo: s => {
      if (s === 3) ganho *= .78;  // o clarim mais grave do 3 soa mais forte que o do 2 e do 1
      const pan = -.6 + (7 - s) * .15;
      (s <= 3 ? [0, .33, .66] : [0, .5]).forEach(t => galope(t, .12, pan));
      ruido({ dur: 1.05, vol: .025, f: 500, f2: 800, q: .7, ataque: .3 });
      rangido(.5, .45, s <= 3 ? .06 : .045);
      if (s <= 3) { const b = { 3: 67, 2: 72, 1: 76 }[s]; [[0, .09, 0], [.11, .09, 0], [.22, .3, 5]].forEach(([t, d, i]) => clarim(b + i, .05 + t, d, .02)); }
    },
    zero: em => { ruido({ dur: .12, vol: .12, f: 1500, q: .7, ataque: .005, em: em + .14 }); tom({ f: 700, f2: 300, dur: .12, vol: .09, ataque: .004, em: em + .14 });
                  for (let k = 0; k < 4; k++) ruido({ dur: .025, vol: .06, f: sorte(1800, 3200), q: 2, ataque: .003, em: em + .16 + k * .04 });
                  ruido({ dur: .9, vol: .3, f: 500, f2: 2200, q: 1.5, ataque: .45, em: em + .2 });
                  // o apito de êmbolo do voo, subindo, e da queda, descendo: um tom quase puro, que dá volume sem pico
                  tom({ f: 520, f2: 1600, dur: .62, vol: .056, ataque: .05, em: em + .22, sustenta: true, vibrato: { f: 7, prof: 14 } });
                  tom({ f: 1600, f2: 480, dur: .3, vol: .05, ataque: .02, em: em + .82 }); rangido(em + .2, 1.2, .2);
                  tom({ f: 260, f2: 140, dur: .24, vol: .12, ataque: .012, em: em + 1.1 }); ruido({ dur: .2, vol: .12, tipo: "lowpass", f: 1100, ataque: .01, em: em + 1.1 }); voz("aiai", { em: em + 1.35, f0: 210, contorno: -.3, vol: .3 }); } },
  // 3. A noite estrelada: duas pinceladas molhadas por segundo e um noturno de piano que sobe; nos três últimos, um brilho
  // tremido. No zero, o redemoinho (um sopro que sobe e desce), uma harpa subindo e o acorde com sinos.
  { nome: "Pinceladas e noturno", ganho: [1.05, 1.64],
    segundo: s => {
      if (s <= 3) ganho *= 1.3;
      pincelada(.02, .06, -.3); pincelada(.45, .055, .3);
      NOTURNO[s].forEach((m, k) => piano(m, .05 + k * .18, .09, 1.4, (k - 1) * .2));
      piano(52 + (s <= 3 ? 4 : 0), .05, .06, 1.2);
      if (s <= 3) for (let k = 0; k < 8; k++) tom({ f: nota(88 + (k % 2) * 3), dur: .1, vol: .012, ataque: .01, em: .1 + k * .11 });
    },
    zero: em => { ruido({ dur: 1.6, vol: .1, f: 500, f2: 2600, q: 2, ataque: .7, em }); ruido({ dur: 1.3, vol: .07, f: 2600, f2: 600, q: 2, ataque: .4, em: em + .8 });
                  [64, 66, 68, 71, 73, 76, 78, 80, 83, 85, 88].forEach((m, k) => corda(nota(m), { em: em + k * .045, vol: .16, dur: 1.6, pan: (k - 5) * .1 }));
                  [52, 59, 64, 68, 71].forEach(m => tom({ f: nota(m), dur: 2, vol: .035, ataque: .3, em: em + .4, comEco: true, sustenta: true }));
                  [88, 92, 95].forEach((m, k) => sino(nota(m), { dur: 1.2, vol: .04, em: em + .5 + k * .15 })); } },
  // 4. Catedral de Brasília: para cada coluna que sobe, a corrente do guindaste e o baque do concreto; um órgão vai
  // somando notas a cada segundo. No zero, os sinos do campanário e o coro.
  { nome: "Concreto, órgão e coro", ganho: [0.91, 1.68],
    segundo: s => {
      if (s <= 3) ganho *= 1.25;
      const novas = CONT_CAT[s] - CONT_CAT[s + 1];
      for (let k = 0; k < novas; k++) { corrente(k * .24, 5, .03); baque(k * .24 + .3, .26); }
      const v = ORGAO_CAT[s]; v.forEach(m => orgao(m, 0, 1.05, .035 / Math.sqrt(v.length)));
    },
    zero: em => { [48, 55, 60, 64, 67, 72].forEach(m => orgao(m, em, 2, .016));
                  [60, 64, 67, 72].forEach(m => coro(m, em + .05, 2, .02));
                  [[67, .1], [72, .4], [64, .7], [60, 1]].forEach(([m, t]) => sino(nota(m), { dur: 1.6, vol: .12, em: em + t })); } },
  // 5. A Quinta de Beethoven: o motivo, três curtas e uma longa, nas cordas, com os baixos uma oitava abaixo; nos três
  // últimos, o tímpano na nota longa. No zero, o dó maior da orquestra inteira, o rufo do tímpano e o aplauso.
  { nome: "Pa-pa-pa-pam e bravo", ganho: [1.21, 1.97],
    segundo: s => {
      const [a, b] = MOTIVO[s];
      [.1, .22, .34].forEach(t => { tutti(a, t, .1, .045, .006); tutti(a - 12, t, .1, .035, .006); });
      tutti(b, .46, .5, .045); tutti(b - 12, .46, .5, .035);
      if (s <= 3) timpano(.46, nota(b - 12), .1);
    },
    zero: em => { [55, 60, 64, 67, 72].forEach(m => tutti(m, em, 1.3, .022, .02));
                  [60, 64, 67].forEach(m => tom({ f: nota(m), tipo: "sawtooth", dur: 1.3, vol: .025, ataque: .03, em, sustenta: true, filtro: { f: 1800 }, comEco: true }));
                  for (let k = 0; k < 16; k++) timpano(em + k * .06, 196, .05 + k * .004);
                  const g0 = ganho; ganho *= .5; aplauso(em + 1.3, 1.6, 90); ganho = g0; } },  // o aplauso pela metade: ele é sorteado e dava picos
  // 6. Os três sinais: a plateia conversando (cada vez menos), as poltronas; no 4, o oboé dá o lá e as cordas afinam;
  // no 3, 2 e 1, a campainha toca uma, duas e três vezes, e no 1 alguém pede silêncio. No zero, a cortina abre, a
  // orquestra dá o acorde e a soprano canta.
  { nome: "Plateia, campainha e soprano", ganho: [2.39, 1.61],
    segundo: s => {
      if (s <= 3) ganho *= 1.2;
      if (s >= 5) { murmurio(6, .25); tom({ f: 320, f2: 260, tipo: "sawtooth", dur: .15, vol: .02, ataque: .02, em: sorte(.2, .7), filtro: { tipo: "bandpass", f: 900, q: 4 } }); }
      if (s === 5) [76, 81, 88].forEach((m, k) => tom({ f: nota(m), dur: .09, vol: .04, ataque: .004, em: .55 + k * .09 }));
      if (s === 4) { oboe(69, .02, 1, .065); [57, 64, 76].forEach((m, k) => tom({ f: nota(m) * 1.02, f2: nota(m), tipo: "sawtooth", dur: .8, vol: .014, ataque: .1, em: .2 + k * .1, sustenta: true, filtro: { f: 2000 } }));
                     murmurio(3, .12); }
      if (s === 3) { campainha(.05, .55, .045); murmurio(4, .12); }
      if (s === 2) { campainha(.05, .28, .062); campainha(.5, .28, .062); murmurio(3, .08); }
      if (s === 1) { [0, .3, .6].forEach(t => campainha(t + .02, .16, .075)); ruido({ dur: .5, vol: .1, f: 3800, q: 1.6, ataque: .08, em: .82 }); }
    },
    zero: em => { ruido({ dur: 1.1, vol: .14, tipo: "lowpass", f: 400, f2: 2200, ataque: .4, em });
                  [57, 64, 69, 73].forEach(m => tutti(m, em + .35, .9, .016, .02)); timpano(em + .35, 110, .2);
                  const f = nota(81); tom({ f, dur: 1.8, vol: .1, ataque: .15, em: em + .6, sustenta: true, vibrato: { f: 5.6, prof: 22 }, comEco: true });
                  tom({ f: f * 2, dur: 1.8, vol: .02, ataque: .15, em: em + .6, sustenta: true, vibrato: { f: 5.6, prof: 44 } });
                  tom({ f: f * 3, dur: 1.8, vol: .01, ataque: .15, em: em + .6, sustenta: true, vibrato: { f: 5.6, prof: 66 } }); } },
  // 7. Ícaro: a lira sobe três notas por segundo (mi dórico), as asas batem e o vento cresce com a altura; nos três
  // últimos, a cera chiando, as penas caindo e um aulo tenso. No zero, o assobio da queda, o mergulho e a lira lamentando.
  { nome: "Lira, asas e mergulho", ganho: [0.56, 1.3],
    segundo: s => {
      if (s <= 3) ganho *= 1.3;
      if (s === 1) ganho *= 1.2;  // as notas agudas da lira se apagam mais depressa
      if (s === 2) ganho *= 1.12;  // o 2 media 1 dB abaixo dos outros
      FRASE_ICA[s].forEach((m, k) => lira(m, k * .3 + .02, .26, (k - 1) * .3));
      asas(.1, 2, .22, .05, 700); asas(.6, 2, .22, .05, 700);
      ruido({ dur: 1.05, vol: .02 + (7 - s) * .006, f: 500 + (7 - s) * 140, q: .9, ataque: .3, sustenta: true });
      if (s <= 3) { for (let k = 0; k < 10; k++) ruido({ dur: .01, vol: .06, tipo: "highpass", f: 5000, ataque: .001, em: Math.random() });
                    ruido({ dur: .35, vol: .04, f: 2200, f2: 700, q: 2, ataque: .1, em: .4 });
                    tom({ f: nota({ 3: 76, 2: 77, 1: 79 }[s]), tipo: "sawtooth", dur: 1, vol: .02, ataque: .2, sustenta: true, filtro: { tipo: "bandpass", f: 1400, q: 3 }, vibrato: { f: 6, prof: 6 } }); }
    },
    zero: em => { tom({ f: 1500, f2: 260, dur: .95, vol: .1, ataque: .02, em, comEco: true }); ruido({ dur: .9, vol: .06, f: 1200, f2: 500, q: 1.2, ataque: .2, em });
                  ruido({ dur: .9, vol: .4, tipo: "lowpass", f: 3000, f2: 400, ataque: .005, em: em + .95 }); tom({ f: 180, f2: 70, dur: .3, vol: .3, ataque: .004, em: em + .95 });
                  for (let k = 0; k < 6; k++) { const f = sorte(380, 980); tom({ f, f2: f * 1.7, dur: .045, vol: .05, ataque: .004, em: em + 1.1 + Math.random() * .5 }); }
                  [64, 59, 55, 52].forEach((m, k) => lira(m, em + 1.3 + k * .22, .22)); } },
  // 8. A caverna de Platão: o zumbido da caverna, o crepitar do fogo, os passos de quem leva os objetos e o tilintar das
  // correntes; nos três últimos, o prisioneiro forçando as correntes e o zumbido subindo. No zero, a corrente arrebenta,
  // a luz entra (um sopro que sobe), um acorde claro se abre e, lá fora, passarinhos.
  { nome: "Fogo, correntes e luz do sol", ganho: [3.6, 1.82],
    segundo: s => {
      if (s <= 3) ganho *= 1.3;
      const base = 57 + (s <= 3 ? 3 - s : 0);
      [0, 7].forEach(c => tom({ f: nota(base + c) * (1 + c * .0007), tipo: "sawtooth", dur: 1.05, vol: .018, ataque: .15, sustenta: true, filtro: { f: 700 } }));
      crepitar(6, 1, 0, .1);
      passo(.15, .08, -.2); passo(.62, .08, .1);
      elo(sorte(.2, .8), .035, .4);
      if (s <= 3) for (let k = 0; k < 4 + (3 - s) * 2; k++) elo(.1 + Math.random() * .8, .03, .45);
    },
    zero: em => { [1, 2.3, 3.9].forEach((m, k) => tom({ f: 900 * m, dur: .5 / (1 + k * .6), vol: .15 / (1 + k * .5), ataque: .001, em: em + .1, comEco: true }));
                  ruido({ dur: .05, vol: .3, f: 2500, q: .8, ataque: .001, em: em + .1 });
                  for (let k = 0; k < 8; k++) elo(em + .18 + k * .07 + Math.random() * .03, .05, sorte(-.3, .6));
                  ruido({ dur: 1.4, vol: .08, f: 600, f2: 4000, q: 1.2, ataque: .9, em: em + .2 });
                  [60, 64, 67, 72, 76].forEach((m, k) => tom({ f: nota(m), dur: 1.8, vol: .045, ataque: .5, em: em + .35 + k * .05, sustenta: true, comEco: true }));
                  [[1.1, 3200, 4200], [1.25, 3600, 2900], [1.5, 3000, 4000], [1.62, 3800, 3100]].forEach(([t, a, b]) => tom({ f: a, f2: b, dur: .09, vol: .04, ataque: .005, em: em + t, pan: .5 })); } },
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
function ligarSom(v) { ligado = v; try { localStorage.setItem("mestre2.artes.som", v ? "ligado" : "desligado"); } catch {} if (!v) pararContagem(); }

window.ARSOM = {
  prepararSom, somContagem, pararContagem, ligarSom, somLigado: () => ligado, NOMES: SONS.map(c => c.nome),
  // Para a medição de volume (medir.html): toca um segundo ou o zero da cena num contexto qualquer (offline). Com
  // comGanho, usa o ganho gravado da cena (como no jogo); sem ele, ganho 1.
  medir: { usar: ctx => { ligado = true; montar(ctx); },
           segundo: (i, s, comGanho = false) => { ganho = comGanho ? SONS[i].ganho[0] : 1; SONS[i].segundo(s); ganho = 1; },
           zero: (i, comGanho = false) => { ganho = comGanho ? SONS[i].ganho[1] : 1; SONS[i].zero(0); ganho = 1; }, ganhos: SONS.map(c => c.ganho),
           instrumentos: { voz, murmurio, campainha, oboe, tom, ruido } },
};
})();
