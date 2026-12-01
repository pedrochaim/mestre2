// Arena: a comemoração dos vencedores (2026-12-01). Quando a partida acaba, a tela grande comemora por cima do palco (a
// barra do alto e os controles continuam à vista), depois da animação de quem acertou na última rodada. São duas,
// sorteadas pela partida (a mesma em qualquer tela que a abra), escolhidas pelo usuário entre cinco protótipos (pódio,
// painel de chegadas, holofotes, medalhas e fogos):
// - Pódio: os degraus sobem do chão, cada colocado cai no seu, do 3º para o 1º, e o confete estoura nas cores dos temas
//   quando o vencedor pousa, com raios dourados girando atrás dele.
// - Fogos: um foguete sobe e a primeira explosão, dourada, revela o vencedor em tamanho grande; os fogos seguem nas cores
//   dos temas, cada vez mais espaçados, e param depois de um minuto (a tela pode ficar ligada muito tempo no fim).
// As duas terminam paradas na classificação: os que chegaram em destaque e, embaixo, os outros, pela casa, e a duração.
// A cena é um quadro 16:9 no meio do palco (medidas em cqh, a altura do quadro); o confete e os fogos usam o palco todo.
// Tocar (ou Esc) fecha e mostra o fim de antes, com o tabuleiro; lá, um botão repete a comemoração.

import { avatarValido, desenhoAvatar } from "./arena-avatares.js";
import { corDe, esc, el, iniciais, ficha } from "./arena-comum.js";

const CORES = ["#00A84F", "#8CC63F", "#F7941D", "#E8412C", "#E4007C", "#8E4FC9", "#00A3E0", "#2F5BEA"];  // as dos temas
const OURO = "#FFD100", PRATA = "#C9CED6", BRONZE = "#D08A4E";
const metal = p => p === 1 ? OURO : p === 2 ? PRATA : BRONZE;
const FOGOS_POR = 60;  // segundos de fogos; depois, só terminam os que estão no ar
function aleatorio(semente) {  // mulberry32, como em linear.js
  let a = semente >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const CSS = `
.festa { position: absolute; inset: 0; z-index: 4; background: #000; container-type: size; display: grid; place-items: center;
         overflow: hidden; cursor: pointer; }
.festa[hidden] { display: none; }
.festa > canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.fv-palco { position: relative; z-index: 1; width: min(100cqw, 177.78cqh); aspect-ratio: 16 / 9; container-type: size; line-height: 1.1; }
.fv-dica { position: absolute; z-index: 3; top: 1vmin; right: 1.5vmin; color: var(--suave); background: #000c; padding: .2em .6em;
           border-radius: .4em; font-size: clamp(.8rem, 1.8vmin, 1.1rem); animation: fv-aparece .6s 6s both; }
@keyframes fv-surge { from { opacity: 0; transform: translateY(2.5cqh); } }
@keyframes fv-aparece { from { opacity: 0; } }
.fv-av { width: var(--a); height: var(--a); border-radius: 50%; background: #24241f; box-shadow: 0 0 0 calc(var(--a) * .045) var(--cor);
         flex: none; display: grid; place-items: center; font-weight: 800; font-size: calc(var(--a) * .36); color: var(--ct); }
.fv-av.sem { background: var(--cor); }
.fv-av svg { display: block; width: 100%; height: 100%; }
.fv-rod { position: absolute; left: 3cqh; right: 3cqh; bottom: 2.4cqh; z-index: 5; display: flex; flex-wrap: wrap; justify-content: center;
          align-items: center; gap: 1.2cqh 1.6cqh; font-size: 2.6cqh; color: var(--suave); animation: fv-aparece .8s var(--d) both; }
.fv-rod.muitos { font-size: 2cqh; }

/* Pódio */
.fv-tit { position: absolute; top: 5cqh; left: 3cqh; right: 3cqh; text-align: center; font-weight: 800; font-size: var(--fs);
          letter-spacing: -.02em; text-wrap: balance; animation: fv-surge .7s var(--d) both; }
.fv-chao { position: absolute; left: 8%; right: 8%; bottom: var(--chao); height: 1px; background: var(--linha); }
.fv-base { position: absolute; left: 0; right: 0; bottom: var(--chao); display: flex; justify-content: center; align-items: flex-end; }
.fv-col { display: flex; flex-direction: column; align-items: center; width: var(--w); }
.fv-gente { position: relative; isolation: isolate; display: flex; justify-content: center; align-items: flex-end; gap: 3cqh; }
.fv-pessoa { display: flex; flex-direction: column; align-items: center; animation: fv-cai 1s var(--d2) both; }
.fv-nome { font-weight: 800; font-size: 3.6cqh; margin: 1.6cqh 0 1.4cqh; max-width: calc(var(--a) + 8cqh); text-align: center;
           overflow-wrap: anywhere; animation: fv-aparece .5s calc(var(--d2) + .6s) both; }
.fv-raios { position: absolute; left: 50%; top: calc(var(--a) / 2); width: 80cqh; height: 80cqh; margin: -40cqh 0 0 -40cqh;
            border-radius: 50%; z-index: -1; background: repeating-conic-gradient(#FFD10033 0 6deg, #FFD10000 6deg 18deg);
            -webkit-mask: radial-gradient(closest-side, #000 25%, #0000); mask: radial-gradient(closest-side, #000 25%, #0000);
            animation: fv-aparece 1s calc(var(--d2) + .55s) both, fv-gira 50s linear infinite; }
@keyframes fv-gira { to { transform: rotate(1turn); } }
.fv-poco { overflow: hidden; width: 100%; }
.fv-bloco { height: var(--h); background: linear-gradient(#1c1e23, #0a0b0d); border-top: 1cqh solid var(--m);
            box-shadow: inset 1px 0 #ffffff14, inset -1px 0 #ffffff14; display: flex; justify-content: center; padding-top: 1.2cqh;
            font-weight: 800; font-size: var(--f); line-height: 1; color: var(--m); animation: fv-sobe .8s var(--d1) both cubic-bezier(.2, .9, .25, 1); }
@keyframes fv-sobe { from { transform: translateY(102%); } }
@keyframes fv-cai {
  0% { transform: translateY(-120cqh); animation-timing-function: cubic-bezier(.5, 0, 1, 1); }
  55% { transform: translateY(0); animation-timing-function: ease-out; }
  70% { transform: translateY(-5cqh); animation-timing-function: ease-in; }
  82% { transform: translateY(0); animation-timing-function: ease-out; }
  91% { transform: translateY(-1.2cqh); animation-timing-function: ease-in; }
  100% { transform: none; } }

/* Fogos */
.fv-centro { position: absolute; left: 0; right: 0; top: 7cqh; display: flex; flex-direction: column; align-items: center; isolation: isolate; }
.fv-centro::before { content: ""; position: absolute; left: 22%; right: 22%; top: 22cqh; height: 52cqh; z-index: -1;
                     background: radial-gradient(closest-side, #000c, #0000); }
.fv-vence { display: flex; gap: 5cqh; }
.fv-vence .fv-av { animation: fv-pop 1s .95s both; }
@keyframes fv-pop { 0% { opacity: 0; transform: scale(.2); } 55% { opacity: 1; transform: scale(1.08); } 100% { transform: none; } }
.fv-grande { font-weight: 800; font-size: var(--fs); letter-spacing: -.02em; margin: 3.6cqh 3cqh 0; text-align: center; text-wrap: balance;
             animation: fv-surge .6s 1.35s both; }
.fv-sub { font-size: 3.4cqh; color: var(--suave); margin-top: .8cqh; animation: fv-surge .6s 1.55s both; }
.fv-outros { display: flex; flex-wrap: wrap; justify-content: center; gap: 2cqh; margin-top: 3.4cqh; font-size: 3.2cqh;
             animation: fv-surge .6s 2.1s both; }
.fv-outros .pos { font-weight: 800; }

@media (prefers-reduced-motion: reduce) { .festa * { animation: none !important; transition: none !important; } }`;
function instalarCss() {
  if (document.getElementById("css-festa")) return;
  const s = document.createElement("style"); s.id = "css-festa"; s.textContent = CSS; document.head.append(s);
}

// O avatar grande: o desenho do app com o anel na cor do jogador; sem avatar, o disco da cor com as iniciais.
function avatar(j, a) {
  const [c, ct] = corDe(j.tema);
  const desenho = avatarValido(j.avatar) ? desenhoAvatar(j.avatar) : "";
  return `<div class="fv-av${desenho ? "" : " sem"}" style="--a:${a}cqh;--cor:${c};--ct:${ct}">${desenho || esc(iniciais(j.nome))}</div>`;
}
// Tamanho do título para caber numa linha do quadro (o nick tem até 30 letras).
const tamanho = (texto, max) => Math.min(max, 150 / (Math.max(1, texto.length) * .56)).toFixed(2);
// Embaixo: quem não chegou, pela casa, e a duração da partida.
function rodape(c, d, atraso) {
  const r = el("div", { className: "fv-rod" + (d.resto.length > 4 ? " muitos" : "") });
  r.style.setProperty("--d", atraso + "s");
  for (const y of d.resto) r.append(ficha(y.j, `<span class="casa">${y.pos}º · casa ${y.casa}</span>`));
  if (d.duracao) r.append(el("span", { textContent: d.duracao }));
  c.append(r);
}
function tela(caixa, atras, z) {
  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.zIndex = z;
  atras ? caixa.prepend(cv) : caixa.append(cv);
  const ctx = cv.getContext("2d");
  const o = { cv, ctx, W: 0, H: 0, conferir() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (w !== o.W || h !== o.H) {
      const dpr = Math.min(1.5, devicePixelRatio || 1);
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h;
    }
  } };
  o.conferir();
  return o;
}

// ---------------------------------------------------------------- Pódio
function podio(c, d, x) {
  const grupos = [2, 1, 3].map(p => ({ p, gente: d.colocados.filter(y => p === 3 ? y.pos >= 3 : y.pos === p).map(y => y.j) }))
    .filter(g => g.gente.length);
  const cfg = { 1: { h: 33, a: 21, f: 17, d1: .5 }, 2: { h: 23, a: 16, f: 12, d1: .35 }, 3: { h: 16, a: 16, f: 9, d1: .2 } };
  // Caem do pior colocado ao vencedor.
  [...grupos].sort((a, b) => b.p - a.p).forEach((g, i) => { g.d2 = 1.2 + i * .8; });
  const ult = 1.2 + (grupos.length - 1) * .8;
  c.style.setProperty("--chao", d.resto.length > 4 ? "17cqh" : "13cqh");
  c.innerHTML = `<div class="fv-tit" style="--d:${ult + .7}s;--fs:${tamanho(d.frase, 8)}cqh">${esc(d.frase)}</div>
    <div class="fv-chao"></div><div class="fv-base">${grupos.map(g => {
      const k = cfg[g.p], n = g.gente.length, a = n > 2 ? k.a * .8 : k.a, w = Math.max(26, n * a + (n - 1) * 3 + 9);
      return `<div class="fv-col" style="--w:${w}cqh;--h:${k.h}cqh;--a:${a}cqh;--f:${k.f}cqh;--m:${metal(g.p)};--d1:${k.d1}s;--d2:${g.d2}s">
        <div class="fv-gente">${g.p === 1 ? `<div class="fv-raios"></div>` : ""}${g.gente.map(j =>
          `<div class="fv-pessoa">${avatar(j, a)}<div class="fv-nome">${esc(j.nome)}</div></div>`).join("")}</div>
        <div class="fv-poco"><div class="fv-bloco">${g.p}</div></div></div>`;
    }).join("")}</div>`;
  rodape(c, d, ult + 1.4);
  x.depois(ult + .55, () => confete(x));
}
function confete(x) {
  if (x.reduz) return;
  const T = tela(x.caixa, false, 2), { ctx } = T, P = [];
  const nova = (px, py, vx, vy) => P.push({ x: px, y: py, vx, vy, rot: Math.random() * 6.3, vr: (Math.random() - .5) * 12,
    w: .7 + Math.random() * .6, h: .35 + Math.random() * .4, cor: CORES[Math.random() * 8 | 0], fl: 4 + Math.random() * 6, ph: Math.random() * 6.3 });
  let ant = 0, primeiro = true;
  x.laco(t => {
    T.conferir();
    const W = T.W, H = T.H, dt = Math.min(.033, t - ant); ant = t;
    if (primeiro) {  // dois canhões, um em cada canto de baixo
      primeiro = false;
      for (let i = 0; i < 90; i++) for (const lado of [0, 1]) {
        const a = (lado ? -Math.PI + 1 : -1) + (Math.random() - .5) * .6, v = H * (1.5 + Math.random() * 1.3);
        nova(lado ? W : 0, H, Math.cos(a) * v, Math.sin(a) * v);
      }
    }
    if (t < 3.5 && Math.random() < 45 * dt) nova(Math.random() * W, -10, (Math.random() - .5) * H * .1, H * .1);  // e a chuva
    ctx.clearRect(0, 0, W, H);
    const s = H * .016, dr = Math.exp(-2.2 * dt);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.vx *= dr; p.vy = p.vy * dr + H * .75 * dt;
      p.x += (p.vx + Math.sin(t * p.fl + p.ph) * H * .03) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > H + 20) { P.splice(i, 1); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(t * p.fl * .8 + p.ph));
      ctx.fillStyle = p.cor; ctx.fillRect(-p.w * s / 2, -p.h * s / 2, p.w * s, p.h * s); ctx.restore();
    }
    if (t > 4 && !P.length) { T.cv.remove(); return false; }
  });
}

// ---------------------------------------------------------------- Fogos
function fogos(c, d, x) {
  const outros = d.colocados.filter(y => y.pos !== 1), n = d.venc.length, a = n > 2 ? 22 : n > 1 ? 27 : 33;
  c.innerHTML = `<div class="fv-centro"><div class="fv-vence">${d.venc.map(j => avatar(j, a)).join("")}</div>
    <div class="fv-grande" style="--fs:${tamanho(d.nomes, 9)}cqh">${esc(d.nomes)}</div>
    <div class="fv-sub">${d.empate ? "empate no 1º lugar" : "venceu a partida"}</div></div>`;
  if (outros.length) {
    const caixa = el("div", { className: "fv-outros" });
    for (const y of outros) {
      const f = ficha(y.j);
      f.insertBefore(el("span", { className: "pos", textContent: `${y.pos}º` }), f.querySelector(".nome"));
      caixa.append(f);
    }
    c.querySelector(".fv-centro").append(caixa);
  }
  rodape(c, d, 2.8);
  if (x.reduz) return;
  const T = tela(x.caixa, true, 0), { ctx } = T, F = [], P = [], CF = [...CORES, OURO, OURO];
  let ant = 0, prox = 0, lancados = 0;
  const estoura = f => {
    const k = f.grande ? 160 : (60 + Math.random() * 50) | 0, sp = T.H * (f.grande ? .62 : .36) * (.8 + Math.random() * .4);
    for (let i = 0; i < k; i++) {
      const ang = i / k * Math.PI * 2 + Math.random() * .08, v = sp * (.5 + .5 * Math.random()), vida = 1.1 + Math.random() * .7;
      P.push({ x: f.x1, y: f.y1, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida, v0: vida,
               cor: Math.random() < .12 ? "#fff" : f.cor, r: T.H * (f.grande ? .0055 : .0042) });
    }
  };
  x.laco(t => {
    T.conferir();
    const W = T.W, H = T.H, dt = Math.min(.033, t - ant); ant = t;
    if (t >= prox && t < FOGOS_POR) {
      const um = lancados === 0, tx = um ? .5 : .1 + Math.random() * .8, ty = um ? .3 : .1 + Math.random() * .32;
      F.push({ x0: (tx + (Math.random() - .5) * .08) * W, x1: tx * W, y1: ty * H, t0: t, dur: um ? .9 : .8 + Math.random() * .35,
               cor: um ? OURO : CF[Math.random() * CF.length | 0], grande: um, px: null, py: null });
      lancados++;
      prox = um ? 1.05 : t + (t < 6 ? .2 + Math.random() * .2 : t < 20 ? .9 + Math.random() * 1.1 : 1.8 + Math.random() * 2);
    }
    // Rastro: o quadro anterior vai sumindo (o canvas fica transparente, o fundo é o da página).
    ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = 1; ctx.fillStyle = "rgba(0,0,0,.26)"; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (let i = F.length - 1; i >= 0; i--) {
      const f = F[i], p = (t - f.t0) / f.dur;
      if (p >= 1) { estoura(f); F.splice(i, 1); continue; }
      const e = 1 - (1 - p) ** 2, px = f.x0 + (f.x1 - f.x0) * e, py = H + (f.y1 - H) * e;
      ctx.globalAlpha = .9; ctx.strokeStyle = f.cor; ctx.lineWidth = H * .004;
      ctx.beginPath(); ctx.moveTo(f.px ?? px, f.py ?? py + H * .02); ctx.lineTo(px, py); ctx.stroke();
      f.px = px; f.py = py;
    }
    const dr = Math.exp(-1.9 * dt);
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.vida -= dt;
      if (q.vida <= 0) { P.splice(i, 1); continue; }
      q.vx *= dr; q.vy = q.vy * dr + H * .2 * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      ctx.globalAlpha = Math.min(1, (q.vida / q.v0) ** 1.4 * 1.2); ctx.fillStyle = q.cor;
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    if (t >= FOGOS_POR && !F.length && !P.length) { T.cv.remove(); return false; }
  });
}

// ---------------------------------------------------------------- o que a página usa
const CENAS = [podio, fogos];
export const NOMES_FESTAS = ["Pódio", "Fogos"];
// A comemoração da partida, sorteada pela semente dela.
export const escolherFesta = chave => Math.floor(aleatorio((chave ^ 0x7E57A5) >>> 0)() * CENAS.length);

// Liga a comemoração a um elemento do palco (vazio, com hidden). mostrar(id, k, dados) começa a cena k (de novo, se já
// estava na tela); dados: {colocados: [{j, pos}], resto: [{j, pos, casa}], duracao: texto}, com j o jogador da partida.
// esconder() fecha; id é o da comemoração na tela (null se nenhuma).
export function criarFesta(caixa) {
  instalarCss();
  let atual = null;  // {id, vivo, timers}
  function esconder() {
    if (atual) { atual.vivo = false; atual.timers.forEach(clearTimeout); }
    atual = null;
    caixa.hidden = true;
    caixa.innerHTML = "";
  }
  caixa.addEventListener("click", esconder);
  addEventListener("keydown", e => { if (e.key === "Escape" && atual) { e.preventDefault(); esconder(); } });
  return {
    mostrar(id, k, dados) {
      esconder();
      const venc = dados.colocados.filter(y => y.pos === 1).map(y => y.j);
      if (!venc.length) return;
      const run = { id, vivo: true, timers: [] };
      atual = run;
      const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const x = {
        caixa, reduz,
        depois: (s, f) => run.timers.push(setTimeout(() => { if (run.vivo) f(); }, reduz ? 0 : s * 1000)),
        // Um laço por quadro, com o tempo desde o começo; para quando a função devolve false ou a cena some.
        laco: fn => { let t0 = null; const passo = ts => { if (!run.vivo) return; if (t0 === null) t0 = ts;
          if (fn((ts - t0) / 1000) !== false) requestAnimationFrame(passo); }; requestAnimationFrame(passo); },
      };
      const nomes = venc.map(j => j.nome).join(" e ");
      const d = { ...dados, venc, nomes, empate: venc.length > 1, frase: venc.length > 1 ? "Empate no 1º lugar!" : `${nomes} venceu!` };
      caixa.className = "festa";
      caixa.innerHTML = `<div class="fv-palco"></div><span class="fv-dica">Toque para ver o tabuleiro</span>`;
      caixa.hidden = false;
      CENAS[Math.max(0, Math.min(CENAS.length - 1, k))](caixa.querySelector(".fv-palco"), d, x);
    },
    esconder,
    get id() { return atual?.id ?? null; },
  };
}
