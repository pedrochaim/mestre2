// Artes e Pensamento: oito cenas novas para a contagem da Arena (protótipo de 2026-11-27), no formato de arena-contagem.js:
// html(s, decorrido) monta a cena; depois(caixa, s) faz o que muda a cada segundo; texto(s), quando há, é o que vai no
// número. O estado sai sempre do segundo (s), para um celular que entra no meio ver a cena certa: o svg de cada cena leva
// data-s, e o CSS desenha cada segundo a partir dele. As classes "ultimos" (3, 2, 1 e também 0) e "fim" (0) ficam na caixa
// da contagem, como no app.
// Medidas em --u. No protótipo, --u vale 1.8cqmin (o palco é um contêiner); no app, 1.8vmin e "cqw" vira "vw".
// Os sons de cada cena estão em sons.js, na mesma ordem (no app, "Artes e Pensamento|1" a "|8"; a 0 continua a pincelada).
// Uma cena por subtema; Religiões fica de fora porque História já tem a cena das religiões do mundo.
(() => {
const f1 = n => (Math.round(n * 10) / 10).toString();
function aleatorio(semente) {  // mulberry32, como em arena-contagem.js
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const badge = `<span class="badge" style="background:#F7941D;color:#000">Artes e Pensamento</span>`;
const rot = `<div class="rot">Próxima pergunta em</div>`;
// O fundo das cenas some nas bordas (uma máscara de gradiente radial), para a cena não parecer uma caixa no preto.
const vinheta = (id, x, y, w, h) => { const borda = (eixo, b) => `<linearGradient id="${id}-${eixo}" x1="0" y1="0" x2="${eixo === "h" ? 1 : 0}" y2="${eixo === "h" ? 0 : 1}">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${b}" stop-color="#fff"/><stop offset="${1 - b}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const area = `maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"`, ret = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  return `${borda("h", .16)}${borda("v", .17)}<mask id="${id}-m" ${area}><rect ${ret} fill="url(#${id}-v)"/></mask>
    <mask id="${id}" ${area}><rect ${ret} fill="url(#${id}-h)" mask="url(#${id}-m)"/></mask>`; };
// Grava o segundo no svg da cena (o CSS desenha o estado a partir dele) e devolve o svg.
const marcar = (c, s) => { const svg = c.querySelector(".ar svg"); if (svg) svg.dataset.s = s; return svg; };
// Atraso que acerta as animações de 1 s com o relógio da contagem, para quem entra no meio de um segundo.
const fracao = d => `--f:${(-(d % 1)).toFixed(2)}s`;
// Marca, no html, as classes de cada peça (o mesmo que depois() faz a cada segundo).
const classes = (html, re, f) => html.replace(re, f);

// ---------------------------------------------------------------- 1. Cordel
// Na feira, o cordelista imprime um folheto por segundo: o rolo passa a tinta na xilogravura e a capa sai com o número.
// No segundo seguinte, a capa voa para o cordão e fica presa num prendedor, ao lado das outras. Embaixo, um verso por
// segundo de uma setilha (a estrofe de sete versos do cordel). No zero, a capa diz FIM, como a última página dos folhetos,
// e os sete balançam no cordão.
const SETILHA = { 7: "Vou contar de sete a um", 6: "no cordão da minha feira,", 5: "cada folha tem um número", 4: "balançando a tarde inteira;",
  3: "quando chegar no final", 2: "vem pergunta sem igual", 1: "pra cabeça mais ligeira.", 0: "— literatura de cordel —" };
const PAPEL_COR = { 7: "#f3a6b4", 6: "#f6d36b", 5: "#a6d8ae", 4: "#a9c8ec", 3: "#f5b48a", 2: "#cdb6ea", 1: "#9fe0d6", 0: "#efe7d3" };
const CAPA_COR = [110, 78];
const slotCor = k => { const x = 26 + 28 * k, t = (x - 5.5) / 209; return [x, 11 + 34 * t * (1 - t)]; };
const MINI_COR = Array.from({ length: 7 }, (_, k) => { const [x, y] = slotCor(k), n = 7 - k, cor = PAPEL_COR[n];
  return `<g transform="translate(${x} ${f1(y)})"><g class="folheto" data-k="${k}" style="--dx:${f1(CAPA_COR[0] - x)}px;--dy:${f1(CAPA_COR[1] - 36 - y)}px;--r:${[2, -3, 1.5, -2, 3, -1.5, 2.5][k]}deg">
    <rect x="-8" y="0" width="16" height="20.6" fill="${cor}"/><rect x="-6" y="1.2" width="12" height="1.1" fill="#16110c" opacity=".75"/>
    <rect x="-6.6" y="3.1" width="13.2" height="14.3" fill="#16110c"/>
    <text class="mini" x="0" y="10.6" text-anchor="middle" dominant-baseline="central" fill="${cor}">${n}</text>
    <rect x="-1.4" y="-2.6" width="2.8" height="5.2" rx=".7" fill="#9a6a38"/></g></g>`; }).join("");
const RAIOS_COR = Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4 + .2;
  return `M${f1(16 + Math.cos(a) * 5)} ${f1(-17 + Math.sin(a) * 5)}L${f1(16 + Math.cos(a) * 7.4)} ${f1(-17 + Math.sin(a) * 7.4)}`; }).join("");
const cordel = {
  html: (s, d) => classes(`<div class="cena ar ar-cor">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" style="${fracao(d)}" aria-hidden="true">
    <defs>${vinheta("ar-cor-v", -12, -6, 244, 146)}
      <linearGradient id="ar-cor-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ea6d6"/><stop offset=".8" stop-color="#f4dfae"/></linearGradient></defs>
    <g mask="url(#ar-cor-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#ar-cor-ceu)"/>
      <path d="M-12 84 Q22 72 58 80 T130 76 T232 80 V140 H-12 Z" fill="#c4935c"/>
      <path d="M-12 92 Q60 88 120 91 T232 90 V140 H-12 Z" fill="#b5713a"/>
      <path d="M186 93 V74 M186 81 H181 V76 M186 85 H191 V79 M34 93 V80 M34 86 H30.5 V82" stroke="#55702f" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <rect x="-12" y="106" width="244" height="40" fill="#6b4423"/>
      <path d="M-12 106.6 H232" stroke="#8d5c2e" stroke-width="1.6"/><path d="M-12 115 H232 M-12 123.5 H232" stroke="#55361b" stroke-width=".6"/>
      <rect x="2" y="2" width="5" height="106" fill="#7a4e2a"/><rect x="213" y="2" width="5" height="106" fill="#7a4e2a"/>
    </g>
    <g class="capa" transform="translate(${CAPA_COR[0]} ${CAPA_COR[1]})">
      <rect x="-26.6" y="-34.4" width="56" height="72" fill="#0005"/>
      <rect class="papel" x="-28" y="-36" width="56" height="72"/>
      <rect x="-26" y="-34" width="52" height="68" fill="none" stroke="#16110c" stroke-width=".45"/>
      <text class="cab" x="0" y="-28.4" text-anchor="middle">LITERATURA DE CORDEL</text>
      <path class="bloco" d="M-23 -25 L-8 -25.6 L9 -24.8 L23 -25.3 L23.4 -8 L22.8 10 L23.2 25 L6 25.5 L-10 24.8 L-23.2 25.2 L-22.7 6 L-23.3 -12 Z"/>
      <g class="talho"><circle class="sol" cx="16" cy="-17" r="3.4"/><path d="${RAIOS_COR}"/>
        <path d="M-21 17.6 L-15 15.6 L-9 18 L-2 16 L5 18.3 L12 15.9 L21 17.5 M-21 21.4 L-12 19.9 L-3 21.9 L6 20.2 L14 21.9 L21 20.7"/>
        <path class="cacto" d="M-16 15.2 V-3 M-16 3.5 H-19.4 V-1.5 M-16 7.5 H-12.8 V1.5"/><path d="M-7 -19.5 q1.4 -1.5 2.8 0 q1.4 -1.5 2.8 0"/></g>
      <text class="num" x="0" y="2.5" text-anchor="middle" dominant-baseline="central">${s === 0 ? "FIM" : s}</text>
      <rect class="tinta" x="-24" y="-26.5" width="48" height="53"/>
      <g class="rolo"><path d="M4 2 L13 21" stroke="#7a4b24" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="-3.2" y="-28" width="6.4" height="56" rx="3.2" fill="#262422"/><rect x="-1.6" y="-26" width="1.4" height="52" fill="#4d4a46"/></g>
      <path class="enfeite" d="M-8 31 l1.4 -1.4 l1.4 1.4 l-1.4 1.4 Z M-1.4 31 l1.4 -1.4 l1.4 1.4 l-1.4 1.4 Z M5.2 31 l1.4 -1.4 l1.4 1.4 l-1.4 1.4 Z"/>
    </g>
    <path class="cordao" d="M5.5 11 Q110 28 214.5 11"/>
    <g class="varal">${MINI_COR}</g>
    <text class="leg verso" x="110" y="127" text-anchor="middle">${SETILHA[s]}</text>
  </svg></div>`, /class="folheto" data-k="(\d)"/g, (m, k) => `class="folheto${+k < 6 - s ? " pendurado" : ""}${+k === 6 - s ? " chega" : ""}" data-k="${k}"`),
  texto: s => s === 0 ? "FIM" : s,
  depois: (c, s) => {
    const svg = marcar(c, s);
    svg.querySelectorAll(".folheto").forEach(g => { const k = +g.dataset.k; g.classList.toggle("pendurado", k < 6 - s); g.classList.toggle("chega", k === 6 - s); });
    svg.querySelector(".verso").textContent = SETILHA[s];
  },
};

// ---------------------------------------------------------------- 2. Dom Quixote e os moinhos
// La Mancha, à tarde. Dom Quixote, em Rocinante e de lança em riste, galopa para o moinho achando que é um gigante; Sancho
// Pança vem atrás, no burro. Embaixo, a conversa dos dois (do capítulo 8). Ele chega mais perto a cada segundo; nos três
// últimos, o vento aperta e as pás giram mais depressa. No zero, a lança bate na pá, quebra, e o cavaleiro sai voando.
// O número está no sol.
const X_QUI = { 7: 22, 6: 38, 5: 54, 4: 70, 3: 88, 2: 106, 1: 124, 0: 124 };
const FALA_QUI = { 7: "Dom Quixote: “Lá estão trinta gigantes!”", 6: "Sancho: “Que gigantes, senhor?”", 5: "Dom Quixote: “Aqueles de braços compridos!”",
  4: "Sancho: “São moinhos de vento!”", 3: "Dom Quixote: “Não fujais, covardes!”", 2: "Dom Quixote: “Por Dulcineia!”", 1: "Dom Quixote: “Avante, Rocinante!”",
  0: "Sancho: “Eu bem que avisei…”" };
const tQui = s => `translate(${X_QUI[s]}px,113px)`;
const pernas = lista => lista.map(([x, y], k) => `<path class="perna" style="transform-origin:${x}px ${y}px;animation-delay:${(-k * .13).toFixed(2)}s" d="M${x} ${y} L${x} 0"/>`).join("");
const PA_QUI = [0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><path d="M0 -2 V-38" stroke="#3b2a1d" stroke-width="1.3"/>
  <path d="M.6 -37 H6.6 V-7 H.6 Z" fill="#efe3c7" fill-opacity=".9" stroke="#3b2a1d" stroke-width=".5"/>
  <path d="${[-11, -15, -19, -23, -27, -31, -35].map(y => `M.6 ${y}H6.6`).join("")}M3.6 -37V-7" stroke="#3b2a1d" stroke-width=".35"/></g>`).join("");
const moinhoLonge = (x, y, e, a) => `<g transform="translate(${x} ${y}) scale(${e})" fill="#e9dcc0"><path d="M-11 0 L-8 -42 L8 -42 L11 0 Z"/><path d="M-10 -42 L0 -56 L10 -42 Z" fill="#6d5340"/>
  <g transform="translate(0 -45) rotate(${a})" stroke="#4a3a2c" stroke-width="3">${[0, 90, 180, 270].map(b => `<path d="M0 0 L${f1(Math.cos(b * Math.PI / 180) * 34)} ${f1(Math.sin(b * Math.PI / 180) * 34)}"/>`).join("")}</g></g>`;
const quixote = {
  html: (s, d) => `<div class="cena ar ar-qui">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" style="${fracao(d)}" aria-hidden="true">
    <defs>${vinheta("ar-qui-v", -12, -6, 244, 146)}
      <linearGradient id="ar-qui-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb0dc"/><stop offset=".62" stop-color="#cfe0e6"/><stop offset="1" stop-color="#f7d79a"/></linearGradient>
      <radialGradient id="ar-qui-halo"><stop offset=".45" stop-color="#fff3c0" stop-opacity=".7"/><stop offset="1" stop-color="#fff3c0" stop-opacity="0"/></radialGradient></defs>
    <g mask="url(#ar-qui-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#ar-qui-ceu)"/>
      <path d="M-12 30 q14 -6 30 -2 q10 -6 22 0 M120 18 q12 -5 26 -1 q8 -4 18 1" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>
      <path d="M-12 88 Q30 80 70 86 T150 82 T232 86 V140 H-12 Z" fill="#a9b1c4"/>
      ${moinhoLonge(132, 86, .3, 20)}${moinhoLonge(150, 84, .34, 55)}
      <path d="M-12 92 Q60 88 120 91 T232 90 V140 H-12 Z" fill="#d6a443"/>
      <path d="M-12 100 Q80 96 232 99 M-12 109 Q90 104 232 108 M-12 119 Q100 114 232 118 M-12 129 Q100 124 232 128" stroke="#b8862e" stroke-width=".7" fill="none"/>
    </g>
    <circle cx="36" cy="30" r="25" fill="url(#ar-qui-halo)"/><circle cx="36" cy="30" r="16" fill="#ffd560"/>
    <text class="num" x="36" y="31" text-anchor="middle" dominant-baseline="central">${s}</text>
    <g class="moinho" transform="translate(178 0)">
      <path d="M-11 108 L-8 64 L8 64 L11 108 Z" fill="#f2ead8" stroke="#8c7a5c" stroke-width=".6"/>
      <path d="M-10 64.5 L0 50 L10 64.5 Z" fill="#5a3e2b"/>
      <rect x="-3" y="92" width="6" height="16" rx="3" fill="#5a3e2b"/><rect x="-2" y="74" width="4" height="5" fill="#5a3e2b"/>
      <g transform="translate(0 60)"><g class="pas"><g class="pas2">${PA_QUI}</g></g><circle r="2.2" fill="#3b2a1d"/></g>
    </g>
    <g class="dupla" style="transform:${tQui(s)}">
      <g transform="translate(-34 0) scale(.92)"><g class="trote">
        ${pernas([[4, -7.5], [2.6, -7.5], [-4.8, -7.5], [-3.4, -7.5]])}
        <path class="sil" d="M-7.4 -11 L-9.6 -6" stroke="#24160c" stroke-width="1.2"/>
        <ellipse class="sil" cx="0" cy="-10" rx="7.5" ry="3.8"/>
        <path class="sil" d="M5 -11 L9 -16 L12.4 -14.4 L11.2 -12.6 L8.4 -13 L6 -8.6 Z M9 -16 L8.4 -21 L10 -16.2 Z M9.8 -15.8 L10.8 -20.6 L10.8 -15.6 Z"/>
        <path d="M1 -13 L2.6 -8.6" stroke="#24160c" stroke-width="1.8" stroke-linecap="round"/>
        <circle class="sil" cx=".5" cy="-16.6" r="4.4"/><circle class="sil" cx="1.2" cy="-23" r="2.3"/>
        <ellipse class="sil" cx="1.2" cy="-24.6" rx="4.4" ry="1"/><path class="sil" d="M-.6 -24.8 Q1.2 -28.4 3 -24.8 Z"/>
      </g></g>
      <g class="cavalo"><g class="corre">
        ${pernas([[7.5, -14], [5.6, -14], [-8.6, -14.6], [-7, -14.6]])}
        <path class="sil" d="M-11.6 -17.4 C-14.6 -17 -16.2 -13.6 -16 -8.6 L-15 -8.4 C-15 -12 -13.8 -14.6 -11.4 -15.4 Z"/>
        <path class="sil" d="M-12 -18 C-11 -21 -4 -21.5 3 -20.5 C6 -20.2 7.5 -21 9 -23.5 C10.5 -26 12.5 -28.8 14.6 -30 L15.4 -32.6 L16.6 -30.2 C17.8 -29.6 18.6 -28.4 19.4 -26.6 C20.2 -25.2 21 -23.8 20.6 -23 C20 -22.3 18.8 -22.6 17.6 -23.4 C16.6 -24 15.4 -24.6 14.6 -24 C12.6 -21.8 11 -18.6 9.6 -16 C8 -13.4 4 -12.6 -1 -12.8 C-6 -13 -10 -13 -11.6 -14.6 C-12.4 -15.6 -12.4 -16.8 -12 -18 Z"/>
        <g class="cavaleiro">
          <path d="M-2.2 -19 L-1 -14.6 L1.2 -12.6" stroke="#24160c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <path class="sil" d="M-3.4 -19.6 L-2.6 -30.6 L.8 -31 L1.6 -19.6 Z"/>
          <circle class="sil" cx="-.6" cy="-33.4" r="2.2"/><path class="sil" d="M.6 -33.4 L1.8 -29.6 L-.2 -31.4 Z"/>
          <path d="M-3.2 -34.6 Q-.6 -38.8 2 -34.6 Z" fill="#d1b060"/><path d="M-3.9 -34.4 H2.7" stroke="#d1b060" stroke-width=".8"/>
          <path d="M-1 -28.6 L3.2 -26.4" stroke="#24160c" stroke-width="1.4" stroke-linecap="round"/>
          <path class="lanca" d="M-8 -24.6 L38 -38" stroke="#3a2614" stroke-width="1.1"/>
          <circle cx="-3.4" cy="-24.8" r="3.4" fill="#8c6b3c" stroke="#24160c" stroke-width=".6"/>
        </g>
      </g>
      <g class="lascas">${[[-6, -16, -120], [8, -20, 160], [12, -6, 90], [-2, -24, -200]].map(([dx, dy, r]) =>
        `<path class="lasca" style="--dx:${dx}px;--dy:${dy}px;--r:${r}deg" d="M33 -36.6 L38 -38"/>`).join("")}</g></g>
    </g>
    <text class="leg" x="110" y="127" text-anchor="middle">${FALA_QUI[s]}</text>
    <text class="grito" x="150" y="40" text-anchor="middle">PLAFT!</text>
  </svg></div>`,
  depois: (c, s) => { marcar(c, s); c.querySelector(".ar-qui .dupla").style.transform = tQui(s); c.querySelector(".ar-qui .leg").textContent = FALA_QUI[s]; },
};

// ---------------------------------------------------------------- 3. A noite estrelada
// A tela em branco ganha um pedaço do quadro por segundo, em pinceladas curtas, como Van Gogh pintava: o céu, as colinas,
// a vila, a igreja, o redemoinho, as estrelas e, no 1, o cipreste. A lua, com o número, está lá desde o começo. No zero,
// o céu gira, as estrelas pulsam e o cipreste balança.
const ELEM_NOI = ["o céu", "as colinas", "a vila", "a igreja", "o redemoinho", "as estrelas", "o cipreste"];
const LEG_NOI = s => s === 0 ? "A noite estrelada · Van Gogh, 1889" : `pintando ${ELEM_NOI[7 - s]}…`;
// Pinceladas: traços curtos [x, y, ângulo, comprimento, ordem (0 a 1), cor], juntados num <path> por cor e por grupo de
// atraso (a ordem vira o atraso em que o grupo aparece, dentro do segundo).
function baldes(tracos, grupos = 8, atraso = .7) {
  const b = {};
  for (const [x, y, a, c, o, cor] of tracos) {
    const g = Math.min(grupos - 1, Math.floor(o * grupos)), dx = Math.cos(a) * c / 2, dy = Math.sin(a) * c / 2;
    (b[`${g}|${cor}`] ||= []).push(`M${f1(x - dx)} ${f1(y - dy)}L${f1(x + dx)} ${f1(y + dy)}`);
  }
  return Object.entries(b).map(([k, d]) => { const [g, cor] = k.split("|");
    return `<path class="pinc" style="--d:${(+g / grupos * atraso).toFixed(2)}s" stroke="${cor}" d="${d.join("")}"/>`; }).join("");
}
const sorteia = (r, lista) => lista[Math.floor(r() * lista.length)];
const CEU_NOI = (() => { const r = aleatorio(41), t = [], cores = ["#2d4c9a", "#4467b8", "#6b8ad0", "#9db5e8", "#223d84"];
  for (let y = 3; y < 96; y += 5.2) for (let x = -10; x < 232; x += 7.5) { const xx = x + r() * 4, yy = y + r() * 3;
    t.push([xx, yy, .35 * Math.sin(xx / 17 + yy / 9), 5.5 + r() * 2, Math.min(.999, (xx + 10) / 242 * .8 + r() * .2), sorteia(r, cores)]); }
  return baldes(t); })();
const COLINA_NOI = "M-12 93 C14 85 40 89 66 91 C92 93 116 83 146 86 C172 89 196 84 232 88 L232 140 L-12 140 Z";
const TRACOS_COLINA = (() => { const r = aleatorio(43), t = [], cores = ["#24406e", "#2e5a6f", "#3d6b7a", "#162a4a", "#1f4a5e"];
  for (let x = -10; x < 232; x += 4.4) for (let y = 84; y < 128; y += 3.6) { const xx = x + r() * 3, yy = y + r() * 2;
    t.push([xx, yy, -.15 + r() * .3 + .25 * Math.cos(xx / 20), 4.5 + r() * 2, Math.min(.999, (xx + 10) / 242), sorteia(r, cores)]); }
  return baldes(t, 6, .6); })();
const CASAS_NOI = [[60, 112], [70, 114], [80, 111], [92, 115], [102, 112], [113, 116], [138, 113], [148, 111], [158, 115], [170, 112], [182, 114], [194, 111], [205, 114]]
  .map(([x, y], k) => `<g class="casa" style="--d:${(k * .05).toFixed(2)}s"><path d="M${x - 4} ${y} V${y - 4} L${x} ${y - 7.5} L${x + 4} ${y - 4} V${y} Z" fill="#33508a"/>
    <path d="M${x - 4.6} ${y - 3.6} L${x} ${y - 8} L${x + 4.6} ${y - 3.6}" stroke="#15254a" stroke-width="1" fill="none"/>
    <rect class="janela" style="--j:${(-k * .37).toFixed(2)}s" x="${x - 1.2}" y="${y - 3}" width="2.2" height="2" fill="#f5d76e"/></g>`).join("");
function espiral(cx, cy, voltas, r0, r1, sentido, semente) {
  const r = aleatorio(semente), t = [], n = Math.round(voltas * 26), cores = ["#d6e4f8", "#9fbbe9", "#f2f6ff", "#7f9fda", "#bcd0f0"];
  for (let i = 0; i < n; i++) {
    const u = i / n, th = sentido * u * voltas * 2 * Math.PI, rr = r0 + (r1 - r0) * u, a = Math.atan2(Math.cos(th) * .8 * sentido, -Math.sin(th) * sentido);
    for (const off of [0, 2.4]) { const x = cx + (rr + off) * Math.cos(th), y = cy + (rr + off) * Math.sin(th) * .8;
      t.push([x + (r() - .5), y + (r() - .5), a, 4 + r() * 1.6, u, sorteia(r, cores)]); }
  }
  return baldes(t, 10, .85);
}
const ONDA_NOI = (() => { const r = aleatorio(47), t = [], cores = ["#c9dbf5", "#8fb0e6", "#e8f0ff"];
  for (let x = 24; x < 186; x += 3.2) for (const off of [0, 2.6]) { const y = 44 + 9 * Math.sin((x - 24) / 162 * Math.PI * 2) + off, a = Math.atan(9 * Math.cos((x - 24) / 162 * Math.PI * 2) * Math.PI * 2 / 162);
    if (Math.hypot(x - 86, (y - 40) / .8) < 21 || Math.hypot(x - 122, (y - 46) / .8) < 17) continue;
    t.push([x + (r() - .5), y + (r() - .5), a, 4.2, (x - 24) / 162, sorteia(r, cores)]); }
  return baldes(t, 8, .8); })();
const ESTRELAS_NOI = [[22, 22, 1], [46, 10, .8], [58, 62, .9], [150, 14, 1.1], [158, 56, .9], [178, 74, .7], [30, 72, .8], [138, 74, .7], [206, 52, .8], [108, 11, .8]];
const CIPRESTE_NOI = "M14 140 C9 116 18 96 16 80 C14 62 22 46 24 32 C26 20 28 10 31 3 C34 13 37 26 38 40 C40 54 36 68 40 82 C44 98 40 118 47 140 Z";
const TRACOS_CIPRESTE = (() => { const r = aleatorio(53), t = [], cores = ["#24412c", "#355a33", "#1b3326", "#4a6b3a", "#2c4a2a"];
  for (let y = 4; y < 136; y += 2.6) for (let k = 0; k < 4; k++) { const meio = 30 - (y - 4) * .02, larg = 3 + Math.min(1, y / 60) * 10;
    t.push([meio + (r() - .5) * 2 * larg, y + r() * 2, -1.35 + (r() - .5) * .6, 5 + r() * 2.4, Math.min(.999, 1 - y / 140), sorteia(r, cores)]); }
  return baldes(t, 8, .75); })();
const noite = {
  html: s => classes(`<div class="cena ar ar-noi">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("ar-noi-v", -12, -6, 244, 146)}
      <clipPath id="ar-noi-colina"><path d="${COLINA_NOI}"/></clipPath><clipPath id="ar-noi-cip"><path d="${CIPRESTE_NOI}"/></clipPath></defs>
    <g mask="url(#ar-noi-v)">
      <rect class="tela" x="-12" y="-6" width="244" height="146"/>
      <g class="el" data-k="0"><rect class="base" x="-12" y="-6" width="244" height="146" fill="#172f6c"/><g class="ceu-tracos">${CEU_NOI}</g></g>
      <g class="el" data-k="1"><path class="base" d="${COLINA_NOI}" fill="#14284a"/><g clip-path="url(#ar-noi-colina)">${TRACOS_COLINA}</g></g>
    <g class="el" data-k="2">${CASAS_NOI}</g>
    <g class="el" data-k="3"><g class="casa" style="--d:.1s"><path d="M119 116 V103 H129 V116 Z" fill="#2c4676" stroke="#101f40" stroke-width=".6"/>
      <path d="M121.4 103.4 L124 74 L126.6 103.4 Z" fill="#2a4374" stroke="#101f40" stroke-width=".6"/><rect x="122.8" y="107" width="2.4" height="3.4" fill="#f5d76e"/></g></g>
    <g class="el" data-k="4"><g class="onda">${ONDA_NOI}</g><g class="giro1">${espiral(86, 40, 2.3, 2, 19, 1, 59)}</g><g class="giro2">${espiral(122, 46, 1.9, 2, 15, -1, 61)}</g></g>
    <g class="el" data-k="5">${ESTRELAS_NOI.map(([x, y, e], k) => `<g transform="translate(${x} ${y}) scale(${e})"><g class="estrela" style="--d:${(k * .07).toFixed(2)}s">
      <circle r="8" fill="#f6e58d" opacity=".16"/><circle class="anel a" r="6.6"/><circle class="anel b" r="4.3"/><circle r="2.3" fill="#fff6c2"/></g></g>`).join("")}</g>
    <g class="el cipreste" data-k="6"><path class="base" d="${CIPRESTE_NOI}" fill="#10201a"/><g clip-path="url(#ar-noi-cip)">${TRACOS_CIPRESTE}</g></g>
    </g>
    <g class="lua" transform="translate(192 24)"><circle r="19" fill="#e9b740" opacity=".45"/><circle class="anel c" r="16.4"/><circle r="13" fill="#f4c94e"/>
      <path d="M-6 -11.4 A13 13 0 0 0 -6 11.4 A10.5 10.5 0 0 1 -6 -11.4 Z" fill="#fff0a4"/></g>
    <text class="num" x="193" y="25" text-anchor="middle" dominant-baseline="central">${s}</text>
    <text class="leg" x="118" y="127" text-anchor="middle">${LEG_NOI(s)}</text>
  </svg></div>`, /class="el( cipreste)?" data-k="(\d)"/g, (m, c, k) => `class="el${c || ""}${s === 0 || +k < 7 - s ? " feita" : ""}${s > 0 && +k === 7 - s ? " nova" : ""}" data-k="${k}"`),
  depois: (c, s) => {
    const svg = marcar(c, s);
    svg.querySelectorAll(".el").forEach(g => { const k = +g.dataset.k; g.classList.toggle("feita", s === 0 || k < 7 - s); g.classList.toggle("nova", s > 0 && k === 7 - s); });
    svg.querySelector(".leg").textContent = LEG_NOI(s);
  },
};

// ---------------------------------------------------------------- 4. Catedral de Brasília
// O céu do Planalto ao entardecer. As dezesseis colunas de concreto da catedral de Niemeyer sobem do chão, duas ou três
// por segundo, e se encontram no anel do alto, abrindo-se como mãos. No zero, os vitrais azuis, verdes e brancos
// acendem entre as colunas e os sinos do campanário tocam. O número fica na nave, entre as colunas.
const CAT = { cx: 92, k: .12 };
const bez = (a, c, b, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * c + t * t * b;
const perfilCat = t => t < .72 ? { r: bez(40, 13, 12, t / .72), y: bez(110, 78, 50, t / .72) } : { r: bez(12, 11, 24, (t - .72) / .28), y: bez(50, 36, 22, (t - .72) / .28) };
function colunaCat(th) {
  const sn = Math.sin(th), cs = Math.cos(th), a = [], b = [];
  for (let i = 0; i <= 26; i++) {
    const t = i / 26, { r, y } = perfilCat(t), afina = 1 - Math.pow(t, 6);
    const d = (1.6 + 4.6 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * afina, e = (1.3 * Math.abs(cs) + .35) * afina + .15, yy = y + r * cs * CAT.k;
    const p = CAT.cx + (r - d / 2) * sn, q = CAT.cx + (r + d / 2) * sn;
    a.push([Math.min(p, q) - e, yy]); b.push([Math.max(p, q) + e, yy]);
  }
  return "M" + [...a, ...b.reverse()].map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L") + "Z";
}
const ORDEM_CAT = [0, 8, 4, 12, 2, 10, 6, 14, 1, 9, 5, 13, 3, 11, 7, 15];
const CONT_CAT = { 8: 0, 7: 2, 6: 4, 5: 6, 4: 9, 3: 11, 2: 13, 1: 16, 0: 16 };
const LEG_CAT = s => s === 0 ? "Catedral de Brasília · Oscar Niemeyer" : `${CONT_CAT[s]} de 16 colunas`;
const COLUNAS_CAT = Array.from({ length: 16 }, (_, i) => { const th = (i + .5) * Math.PI / 8; return { th, cs: Math.cos(th), sn: Math.sin(th), o: ORDEM_CAT.indexOf(i), d: colunaCat(th) }; })
  .sort((a, b) => a.cs - b.cs);
const colCat = c => `<path class="col ${c.cs < 0 ? "tras" : Math.abs(c.sn) > .7 ? "lado" : "frente"}" data-o="${c.o}" d="${c.d}"/>`;
const CASCO_CAT = (() => { const e = [], d = []; for (let i = 0; i <= 24; i++) { const { r, y } = perfilCat(i / 24); e.push([CAT.cx - r - 1.5, y]); d.push([CAT.cx + r + 1.5, y]); }
  return "M" + [...e, ...d.reverse()].map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L") + "Z"; })();
const VITRAL_CAT = (() => { const r = aleatorio(71); let h = "";
  for (let k = 0; k < 9; k++) { const x = 58 + r() * 68, y = 30 + r() * 70; h += `<path d="M${f1(x)} ${f1(y)} q${f1(6 + r() * 8)} ${f1(-6 - r() * 6)} ${f1(14 + r() * 10)} ${f1(r() * 4 - 2)}"/>`; }
  return h; })();
const SINOS_CAT = [170, 174.5, 185, 189.5].map((x, k) => `<g transform="translate(${x} 47.6)"><g class="sino-c" style="--k:${k}"><path d="M0 0 V1.4" stroke="#8a6a2a" stroke-width=".5"/>
  <path d="M-1.9 5.6 Q-1.9 1.4 0 1.4 Q1.9 1.4 1.9 5.6 L2.4 6.4 H-2.4 Z" fill="#c4932f"/></g></g>`).join("");
const catedral = {
  html: s => classes(`<div class="cena ar ar-cat">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("ar-cat-v", -12, -6, 244, 146)}
      <linearGradient id="ar-cat-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#18234f"/><stop offset=".5" stop-color="#4b5ea6"/><stop offset=".86" stop-color="#f0a465"/><stop offset="1" stop-color="#f7c98a"/></linearGradient>
      <linearGradient id="ar-cat-vitral" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f5f6"/><stop offset=".35" stop-color="#3f86c9"/><stop offset=".65" stop-color="#2f9b8f"/><stop offset="1" stop-color="#1f4f9a"/></linearGradient>
      <radialGradient id="ar-cat-luz"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <clipPath id="ar-cat-agua"><rect x="-12" y="117" width="244" height="10"/></clipPath><clipPath id="ar-cat-casco"><path d="${CASCO_CAT}"/></clipPath></defs>
    <g mask="url(#ar-cat-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#ar-cat-ceu)"/>
      <g fill="#4a4f70"><rect x="13" y="88" width="3.2" height="16"/><rect x="18" y="88" width="3.2" height="16"/><path d="M2 104 A5 4 0 0 1 12 104 Z"/><path d="M23 100 H35 A6 4 0 0 1 23 100 Z"/>
        <rect x="38" y="100" width="9" height="4"/><rect x="140" y="100" width="12" height="4"/><rect x="198" y="99" width="12" height="5"/></g>
      <rect x="-12" y="104" width="244" height="40" fill="#c9bea8"/>
      <path d="M-12 108 H232 M-12 113 H232" stroke="#b3a68d" stroke-width=".5"/>
      <rect x="-12" y="117" width="244" height="10" fill="#2a5f9c"/>
      <path d="M8 120 h14 M40 123 h18 M120 121 h12 M160 124 h20 M190 120 h10" stroke="#8fbbe6" stroke-width=".5" opacity=".7"/>
      <rect x="-12" y="127" width="244" height="20" fill="#c9bea8"/>
      <g clip-path="url(#ar-cat-agua)" opacity=".3"><g transform="translate(0 234) scale(1 -1)">${COLUNAS_CAT.filter(c => c.cs >= 0).map(colCat).join("")}</g></g>
    </g>
    <rect x="175" y="46" width="5" height="70" fill="#e6e6e1"/><path d="M167 46.6 H193 M177.5 33 V46 M174.5 37.4 H180.5" stroke="#e6e6e1" stroke-width="1.8"/>${SINOS_CAT}
    ${COLUNAS_CAT.filter(c => c.cs < 0).map(colCat).join("")}
    <path class="vidro" d="${CASCO_CAT}" fill="url(#ar-cat-vitral)"/>
    <g class="vidro" clip-path="url(#ar-cat-casco)" stroke="#fff" stroke-width=".6" fill="none" opacity=".6">${VITRAL_CAT}</g>
    <ellipse class="clarao" cx="${CAT.cx}" cy="78" rx="30" ry="34" fill="url(#ar-cat-luz)"/>
    ${COLUNAS_CAT.filter(c => c.cs >= 0).map(colCat).join("")}
    <text class="num" x="${CAT.cx}" y="85" text-anchor="middle" dominant-baseline="central">${s}</text>
    <text class="leg" x="110" y="128" text-anchor="middle">${LEG_CAT(s)}</text>
  </svg></div>`, /class="col ([a-z]+)" data-o="(\d+)"/g, (m, l, o) => { const antes = CONT_CAT[s + 1], agora = CONT_CAT[s], nova = s > 0 && +o >= antes && +o < agora;
    return `class="col ${l}${s === 0 || +o < antes ? " feita" : ""}${nova ? " nova" : ""}"${nova ? ` style="--d:${((+o - antes) * .24).toFixed(2)}s"` : ""} data-o="${o}"`; }),
  depois: (c, s) => {
    const svg = marcar(c, s), antes = CONT_CAT[s + 1], agora = CONT_CAT[s];
    svg.querySelectorAll(".col").forEach(p => { const o = +p.dataset.o, nova = s > 0 && o >= antes && o < agora;
      p.classList.toggle("feita", s === 0 || o < antes); p.classList.toggle("nova", nova);
      if (nova) p.style.setProperty("--d", ((o - antes) * .24).toFixed(2) + "s"); });
    svg.querySelector(".leg").textContent = LEG_CAT(s);
  },
};

// ---------------------------------------------------------------- 5. A Quinta de Beethoven
// A orquestra no palco e, em cima, a partitura da Sinfonia nº 5: a cada segundo, o motivo de três notas curtas e uma
// longa ("pa-pa-pa-pam"), com as notas acendendo no tempo do som, os arcos dos violinos e a batuta marcando junto. Os
// dois primeiros compassos são os da sinfonia (com as fermatas); depois o motivo sobe até o dó maior do zero, tocado
// pela orquestra inteira, com o "Bravo!" da plateia. O número é a marca de ensaio, no quadrado da partitura.
const Y_BEE = { 7: [26, 30, 1], 6: [28, 32, 1], 5: [26, 24, 0], 4: [24, 26, 0], 3: [16, 20, 0], 2: [14, 18, 0], 1: [12, 18, 0] };
const X_BEE = [104, 118, 132, 166];
const cabecaNota = (x, y, cheia = true) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="1.65" transform="rotate(-22 ${x} ${y})" ${cheia ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width=".9"'}/>`;
const ACORDE_BEE = `<g class="n n0">${[20, 16, 12].map(y => cabecaNota(160, y, false)).join("")}</g><path class="fermata" d="M156 6.4 A4 3.4 0 0 1 164 6.4"/><circle cx="160" cy="5.6" r=".7"/><text class="ff" x="155" y="38.4">ff</text>`;
function notasBee(s) {
  if (s === 0) return ACORDE_BEE;
  const [y8, yl, fer] = Y_BEE[s], cima = y8 >= 22, cimaL = yl >= 22;
  const haste = (x, y, up) => up ? `M${x + 2.1} ${y - .4} V${y - 12}` : `M${x - 2.1} ${y + .4} V${y + 12}`;
  const yb = cima ? y8 - 12 : y8 + 12, xb = X_BEE.slice(0, 3).map(x => cima ? x + 2.1 : x - 2.1);
  return `<path class="pausa" d="M91.4 19.8 a1 1 0 1 1 .9 1.5 q1.3 -.1 2.2 -1.6 L90.8 27.4"/>` +
    X_BEE.slice(0, 3).map((x, k) => `<g class="n n${k}">${cabecaNota(x, y8)}</g>`).join("") +
    `<path class="haste" d="${X_BEE.slice(0, 3).map(x => haste(x, y8, cima)).join("")}${haste(X_BEE[3], yl, cimaL)}"/>` +
    `<path class="viga" d="M${xb[0] - .3} ${yb} L${xb[2] + .3} ${yb}"/>` +
    `<g class="n n3">${cabecaNota(X_BEE[3], yl, false)}</g>` +
    (fer ? `<path class="fermata" d="M${X_BEE[3] - 4} 8 A4 3.6 0 0 1 ${X_BEE[3] + 4} 8"/><circle cx="${X_BEE[3]}" cy="7.2" r=".7"/>` : "");
}
const bemol = (x, y) => `M${x} ${y - 6.5} V${y + 1.6} C${x + 2.6} ${y + .2} ${x + 3} ${y - 2.6} ${x + .1} ${y - 1.9}`;
const PELE = ["#f0c8a0", "#c68b5e", "#8a5536", "#e6b48a", "#5c3823", "#d3a077", "#a86e47"];
const cabecaMusico = (k, y = -4.4) => `<circle cy="${y}" r="2.9" fill="${PELE[k % PELE.length]}"/><path class="cabelo" d="M-3 ${y - .4} Q-2.8 ${y - 3.6} 0 ${y - 3.5} Q2.9 ${y - 3.6} 3 ${y - .4} Q1.6 ${y - 2.2} -3 ${y - .4} Z"/>`;
const ROUPA = `<path class="roupa" d="M-5.4 8 Q-5.4 -.6 0 -.8 Q5.4 -.6 5.4 8 Z"/>`;
const violinista = (x, y, k) => `<g transform="translate(${x} ${y})">${ROUPA}${cabecaMusico(k)}<path d="M1 -2.2 L7.6 -.2 L7.2 1.6 L.6 0 Z" fill="#a0561f"/>
  <g class="arco" style="transform-origin:-6px 1.2px;animation-delay:calc(var(--fn, 0s) - ${(k * .015).toFixed(3)}s)"><path d="M-6 1.2 L9 -3.8" stroke="#efe0bd" stroke-width=".55"/></g></g>`;
const violoncelista = (x, y, k) => `<g transform="translate(${x} ${y})">${ROUPA}${cabecaMusico(k + 3)}<path d="M0 -6 V2" stroke="#3a200c" stroke-width=".8"/>
  <ellipse cx="0" cy="5" rx="3.6" ry="4.6" fill="#8e4a1b"/><g class="arco h"><path d="M-6.5 4 H6.5" stroke="#efe0bd" stroke-width=".55"/></g></g>`;
const sopro = (x, y, k, metal) => `<g transform="translate(${x} ${y})">${ROUPA}${cabecaMusico(k + 5)}${metal
  ? `<circle cx="4.6" cy="1.6" r="2.6" fill="none" stroke="#d9a63a" stroke-width="1.1"/>` : `<path d="M.6 -3 L1.6 5" stroke="#1a1a1a" stroke-width="1.1"/>`}</g>`;
const beethoven = {
  html: (s, d) => `<div class="cena ar ar-bee">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" style="--fn:${(-(d % 1)).toFixed(2)}s" aria-hidden="true">
    <defs>${vinheta("ar-bee-v", -12, -6, 244, 146)}
      <radialGradient id="ar-bee-luz" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient></defs>
    <g mask="url(#ar-bee-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="#2a1608"/>
      <path d="${Array.from({ length: 16 }, (_, k) => `M${-8 + k * 16} 40 V82`).join("")}" stroke="#3d2412" stroke-width="1.2"/>
      <path d="M-12 80 H232 L232 140 H-12 Z" fill="#6e4220"/>
      <path d="M-12 92 H232 M-12 106 H232 M-12 121 H232" stroke="#5c3619" stroke-width=".6"/>
      <ellipse cx="110" cy="96" rx="120" ry="44" fill="url(#ar-bee-luz)"/>
    </g>
    ${[44, 58, 72, 86].map((x, k) => sopro(x, 86, k, false)).join("")}${[134, 148, 162, 176].map((x, k) => sopro(x, 86, k + 2, true)).join("")}
    <g transform="translate(110 78)">${cabecaMusico(4, -3)}<path class="roupa" d="M-5 6 Q-5 0 0 0 Q5 0 5 6 Z"/>
      <g class="baqueta"><path d="M-3 2 L-8 6" stroke="#d8c8a8" stroke-width=".6"/></g></g>
    <g fill="#b9692b" stroke="#6e3a12" stroke-width=".5"><path d="M95 88 A7 3.6 0 0 0 109 88 Z"/><path d="M111 88 A7 3.6 0 0 0 125 88 Z"/></g>
    <g fill="#d9935a"><ellipse cx="102" cy="88" rx="7" ry="1.3"/><ellipse cx="118" cy="88" rx="7" ry="1.3"/></g>
    ${[22, 36, 50, 64, 78].map((x, k) => violinista(x, 102, k)).join("")}${[142, 156, 170, 184, 198].map((x, k) => violoncelista(x, 102, k)).join("")}
    <g class="maestro" transform="translate(110 132)">
      <rect x="-13" y="-8" width="26" height="8" fill="#2b1a0f"/>
      <path d="M-8 -8 L-9.2 -28 Q-9 -36 0 -37 Q9 -36 9.2 -28 L8 -8 Z" fill="#0d0d10"/>
      <circle cy="-40.5" r="4.4" fill="#e7e2d8"/>
      <g class="braco-d" style="transform-origin:7px -33px"><path d="M7 -33 L14 -40" stroke="#0d0d10" stroke-width="3" stroke-linecap="round"/><path d="M14 -40 L22 -50" stroke="#fff" stroke-width=".8"/></g>
      <g class="braco-e" style="transform-origin:-7px -33px"><path d="M-7 -33 L-14 -38" stroke="#0d0d10" stroke-width="3" stroke-linecap="round"/><circle cx="-14.6" cy="-38.6" r="1.4" fill="#e9c4a0"/></g>
    </g>
    <rect class="papel" x="4" y="3" width="212" height="38" rx="1.5"/>
    <g class="pauta">${[14, 18, 22, 26, 30].map(y => `<path d="M48 ${y} H196"/>`).join("")}</g>
    <path class="clave" d="M57.5 34.5 C55 35.2 53.6 33 55.2 31.8 C56.4 31 57.6 32 57 33.2 M56.6 34.2 L58.8 8 C59.2 5 61.6 5.4 61.4 8.4 C61.2 12 57 15.6 54.6 19.6 C52.2 23.6 53.6 28.4 57.8 28.6 C61.8 28.8 62.4 23.4 59 22.4 C56.4 21.6 54.8 24.4 56.4 26"/>
    <path class="bemol" d="${bemol(64.5, 22)}${bemol(68.5, 16)}${bemol(72.5, 24)}"/>
    <text class="compasso" x="80" y="21.6" text-anchor="middle">2</text><text class="compasso" x="80" y="29.6" text-anchor="middle">4</text>
    <path class="barra-c" d="M146 14 V30 M196 14 V30"/>
    <text class="allegro" x="86" y="9.4">Allegro con brio</text>
    <rect class="caixa-ensaio" x="9" y="7" width="33" height="30"/>
    <text class="num" x="25.5" y="23" text-anchor="middle" dominant-baseline="central">${s}</text>
    <g class="notas" style="--fnota:${(-(d % 1)).toFixed(2)}s">${notasBee(s)}</g>
    <rect class="flash" x="-12" y="-6" width="244" height="146" mask="url(#ar-bee-v)"/>
    <text class="grito" x="110" y="62" text-anchor="middle">BRAVO!</text>
  </svg></div>`,
  depois: (c, s) => { const svg = marcar(c, s), n = svg.querySelector(".notas"); n.style.removeProperty("--fnota"); n.innerHTML = notasBee(s); },
};

// ---------------------------------------------------------------- 6. Os três sinais
// O teatro, com a cortina fechada. O público vai chegando e conversando (as poltronas vazias vão se enchendo); no 4, o
// oboé dá o lá e a orquestra afina. Nos três últimos, os três sinais: a campainha toca uma, duas e três vezes, as luzes
// da plateia vão se apagando e a ribalta acende. No zero, a cortina abre e a soprano canta no foco de luz. O número
// fica no medalhão dourado, em cima do palco.
const OCUPA_TEA = { 8: 0, 7: .5, 6: .66, 5: .8, 4: .92, 3: 1, 2: 1, 1: 1, 0: 1 };
const LEG_TEA = { 7: "o público vai chegando", 6: "cada um na sua poltrona", 5: "celular no silencioso, por favor", 4: "o oboé dá o lá e a orquestra afina",
  3: "primeiro sinal", 2: "segundo sinal", 1: "terceiro sinal: silêncio!", 0: "abrem-se as cortinas" };
const PLATEIA = (() => { const r = aleatorio(61), h = [];
  [[115, 0, 4.4], [124, 6, 5], [134, 0, 5.8]].forEach(([y, off, ra]) => { for (let x = -8 + off; x < 234; x += ra * 2.5) { const o = r();
    h.push(`<g class="pessoa" data-o="${o.toFixed(3)}" style="--b:${(r() * 1.4 + 1).toFixed(2)}s;--bd:${(-r() * 2).toFixed(2)}s">
      <path class="poltrona" d="M${f1(x - ra)} ${y + 7} V${f1(y - ra * .5)} Q${f1(x - ra)} ${f1(y - ra * 1.05)} ${f1(x)} ${f1(y - ra * 1.05)} Q${f1(x + ra)} ${f1(y - ra * 1.05)} ${f1(x + ra)} ${f1(y - ra * .5)} V${y + 7} Z"/>
      <g class="cab"><path d="M${f1(x - ra * 1.15)} ${y + 7} Q${f1(x - ra * 1.15)} ${f1(y + ra * .25)} ${f1(x)} ${f1(y + ra * .15)} Q${f1(x + ra * 1.15)} ${f1(y + ra * .25)} ${f1(x + ra * 1.15)} ${y + 7} Z"/>
        <circle cx="${f1(x)}" cy="${f1(y - ra * .5)}" r="${f1(ra * .72)}"/></g></g>`); } });
  return h.join(""); })();
const classesPlateia = (svg, s) => { const antes = OCUPA_TEA[s + 1], agora = OCUPA_TEA[s];
  svg.querySelectorAll(".pessoa").forEach(p => { const o = +p.dataset.o, chega = o >= antes && o < agora;
    p.classList.toggle("sentou", o < antes); p.classList.toggle("chega", chega);
    if (chega) p.style.setProperty("--c", (((o - antes) / Math.max(.01, agora - antes)) * .7).toFixed(2) + "s"); }); };
// A campainha: o tremor do sino em rajadas, nos mesmos instantes do som (porcentagens do segundo).
function toque(nome, rajadas) {
  const p = [];
  rajadas.forEach(([a, b]) => { for (let t = a, k = 0; t <= b; t += 2.5, k++) p.push(`${f1(t)}% { transform: rotate(${k % 2 ? 16 : -16}deg); }`); p.push(`${f1(b + 1)}% { transform: none; }`); });
  return `@keyframes ${nome} { 0% { transform: none; } ${p.join(" ")} 100% { transform: none; } }`;
}
const SINETA = `<g class="sineta"><path d="M-4.6 3.6 Q-4.6 -4.6 0 -4.6 Q4.6 -4.6 4.6 3.6 L5.6 5.2 H-5.6 Z" fill="#e0b04a" stroke="#7a5512" stroke-width=".6"/><circle cy="6.4" r="1.2" fill="#7a5512"/></g>`;
const ABERTURA_TEA = "M40 104 V36 Q40 24 52 24 H168 Q180 24 180 36 V104 Z";
const teatro = {
  html: s => { const html = `<div class="cena ar ar-tea">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("ar-tea-v", -12, -6, 244, 146)}
      <linearGradient id="ar-tea-prega" x1="0" x2="1"><stop offset="0" stop-color="#5e0b12"/><stop offset=".45" stop-color="#b8262e"/><stop offset=".7" stop-color="#90161f"/><stop offset="1" stop-color="#4c0910"/></linearGradient>
      <pattern id="ar-tea-pregas" width="9" height="140" patternUnits="userSpaceOnUse"><rect width="9" height="140" fill="url(#ar-tea-prega)"/></pattern>
      <linearGradient id="ar-tea-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8dc" stop-opacity=".55"/><stop offset="1" stop-color="#fff8dc" stop-opacity=".12"/></linearGradient>
      <clipPath id="ar-tea-boca"><path d="${ABERTURA_TEA}"/></clipPath></defs>
    <g mask="url(#ar-tea-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="#3a0b12"/>
      ${[[6, 30], [6, 62], [214, 30], [214, 62]].map(([x, y]) => `<path d="M${x - 10} ${y + 18} V${y + 6} Q${x - 10} ${y - 4} ${x} ${y - 4} Q${x + 10} ${y - 4} ${x + 10} ${y + 6} V${y + 18}" fill="#1e0508" stroke="#c9962e" stroke-width="1"/>`).join("")}
      <rect x="25" y="18" width="11" height="96" fill="#7a5518"/><rect x="184" y="18" width="11" height="96" fill="#7a5518"/>
      <path d="M27.5 18 V114 M33.5 18 V114 M186.5 18 V114 M192.5 18 V114" stroke="#d9a63e" stroke-width=".6"/>
    </g>
    <g clip-path="url(#ar-tea-boca)">
      <rect x="40" y="20" width="140" height="90" fill="#141a3c"/>
      <path class="cone" d="M104 22 L116 22 L136 104 L84 104 Z" fill="url(#ar-tea-cone)"/>
      <rect x="40" y="97" width="140" height="8" fill="#3b2416"/>
      <ellipse class="cone" cx="110" cy="101" rx="20" ry="2.4" fill="#fff6d0" opacity=".4"/>
      <g class="soprano" transform="translate(110 101)">
        <path d="M-7 0 L-3.4 -15 Q0 -16.6 3.4 -15 L7 0 Z" fill="#1f7a5c"/><path d="M-7 0 H7" stroke="#e0b04a" stroke-width=".8"/>
        <path d="M-2.6 -15 L-2.2 -20 Q0 -21 2.2 -20 L2.6 -15 Z" fill="#1f7a5c"/>
        <g class="braco-s e" style="transform-origin:-2.2px -19.4px"><path d="M-2.2 -19.4 L-7 -15.6" stroke="#c68b5e" stroke-width="1.1" stroke-linecap="round"/></g>
        <g class="braco-s d" style="transform-origin:2.2px -19.4px"><path d="M2.2 -19.4 L7 -15.6" stroke="#c68b5e" stroke-width="1.1" stroke-linecap="round"/></g>
        <circle cy="-23" r="2.4" fill="#c68b5e"/><path d="M-2.4 -23.4 Q-2 -26.4 0 -26 Q2.4 -26.4 2.4 -23.4 Q1 -25 -2.4 -23.4 Z M1.6 -26.4 a1.4 1.4 0 1 1 .01 0" fill="#2a170c"/>
        ${[[-6, .5], [5, .8], [-2, 1.1], [7, 1.4]].map(([dx, dl]) => `<g class="nota-m" style="--dx:${dx}px;--d:${dl}s"><ellipse cx="0" cy="-28" rx="1.3" ry="1" fill="#fff3c4"/><path d="M1.2 -28.2 V-33" stroke="#fff3c4" stroke-width=".5"/></g>`).join("")}
      </g>
      <g class="cortina e"><rect x="40" y="20" width="71" height="86" fill="url(#ar-tea-pregas)"/><path d="M110.4 20 V106" stroke="#e0b04a" stroke-width=".9"/></g>
      <g class="cortina d"><rect x="109" y="20" width="71" height="86" fill="url(#ar-tea-pregas)"/><path d="M109.6 20 V106" stroke="#e0b04a" stroke-width=".9"/></g>
      <path d="M38 22 H182 V31 ${Array.from({ length: 16 }, (_, k) => `Q${f1(177.5 - k * 9)} 37 ${f1(173 - k * 9)} 31`).join(" ")} V22 Z" fill="#8e1520" stroke="#e0b04a" stroke-width=".8"/>
    </g>
    <path d="${ABERTURA_TEA}" fill="none" stroke="#b8862b" stroke-width="5"/><path d="${ABERTURA_TEA}" fill="none" stroke="#f2cf6a" stroke-width=".7"/>
    <rect x="38" y="104" width="144" height="7" fill="#0b0506"/>
    <g class="ribalta">${Array.from({ length: 17 }, (_, k) => `<circle cx="${46 + k * 8}" cy="104.4" r="1.1"/>`).join("")}</g>
    <g fill="#ffd27a">${[96, 104, 116, 124].map(x => `<rect x="${x}" y="107.4" width="3" height=".8"/>`).join("")}</g><circle cx="110" cy="108.6" r="1.8" fill="#1d1012"/>
    <g class="plateia">${PLATEIA}</g>
    <path class="breu" fill-rule="evenodd" d="M-12 -6 H232 V140 H-12 Z ${ABERTURA_TEA}"/>
    <g transform="translate(110 15)"><ellipse rx="16" ry="12.4" fill="#d4a23c" stroke="#7a5512" stroke-width="1"/><ellipse rx="12.6" ry="9.4" fill="#f6e2a0"/>
      <path d="M-6 -12 Q0 -17 6 -12" fill="#d4a23c" stroke="#7a5512" stroke-width=".8"/></g>
    <text class="num" x="110" y="15.6" text-anchor="middle" dominant-baseline="central">${s}</text>
    <g transform="translate(13 50)">${SINETA}</g><g transform="translate(207 50)">${SINETA}</g>
    <text class="leg" x="110" y="128" text-anchor="middle">${LEG_TEA[s]}</text>
  </svg></div>`;
    const caixa = document.createElement("div"); caixa.innerHTML = html; classesPlateia(caixa.querySelector("svg"), s); return caixa.innerHTML; },
  depois: (c, s) => { const svg = marcar(c, s); classesPlateia(svg, s); svg.querySelector(".leg").textContent = LEG_TEA[s]; },
};

// ---------------------------------------------------------------- 7. Ícaro
// Pintado como num vaso grego de figuras negras: Dédalo e Ícaro fogem de Creta com asas de penas e cera. Ícaro sobe um
// pouco a cada segundo em direção ao sol (o número está no sol), e Dédalo segue embaixo, voando pelo meio, como avisou.
// Nos três últimos, a cera derrete: pingam gotas e caem penas, e as asas encolhem. No zero, Ícaro cai no mar.
const ICA = { 7: [62, 90], 6: [76, 83], 5: [90, 76], 4: [105, 68], 3: [120, 60], 2: [135, 52], 1: [150, 45], 0: [150, 45] };
const tIca = s => `translate(${ICA[s][0]}px,${ICA[s][1]}px)`;
const tDed = s => `translate(${ICA[s][0] - 40}px,101px)`;
const LEG_ICA = { 7: "Dédalo e Ícaro fogem de Creta", 6: "“Voe pelo meio, meu filho”", 5: "“nem perto do mar, nem perto do sol”", 4: "mas Ícaro sobe cada vez mais",
  3: "o sol amolece a cera…", 2: "…e as penas se soltam", 1: "perto demais do sol!", 0: "e cai no mar, que ganha o nome dele" };
const voador = barba => `<g class="asa-l"><path d="M1 -1.6 C-1 -9 -8 -16.5 -19 -19 C-15 -14.6 -13.4 -11 -13.6 -7.6 C-9 -7 -4.6 -4.4 -.6 .4 Z"/></g>
  <path d="M-4.5 -.2 L-17.5 -3.4 L-18 -1.6 L-5 2 Z"/><path d="M-4.4 1.2 L-15.6 4.6 L-15 6.2 L-3.8 3 Z"/>
  <ellipse cx="0" cy=".2" rx="6.4" ry="2.7" transform="rotate(-6)"/>
  <path d="M4 -.6 L12.4 2.6" stroke="#1a0f08" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="8.2" cy="-2.2" r="2.6"/><path d="M6.2 -3.8 C4.6 -2.6 4.4 -.4 5.6 1.8 L6.6 1.4 C5.8 -.2 6 -2 7 -3 Z"/>
  ${barba ? `<path d="M8.4 -.6 L10.6 3.2 L7.2 1.2 Z"/>` : ""}<circle class="inciso-p" cx="9.4" cy="-2.6" r=".5"/>
  <g class="encolhe"><g class="asa"><path d="M2 -2 C0 -11 -7 -20 -18 -24.5 C-14.4 -19.4 -13 -15 -13.4 -10.8 C-8.4 -9.8 -3.6 -6.4 .6 -.6 Z"/>
    <path class="inciso" d="M0 -4 L-13.6 -21 M-1.4 -3 L-12.4 -15.6 M-2.4 -1.8 L-10.6 -10.6 M-5 -6 L-15 -13.4"/></g></g>`;
const RAIOS_ICA = Array.from({ length: 16 }, (_, k) => { const a = k * Math.PI / 8, l = k % 2 ? 19 : 23, w = .15;
  return `M${f1(Math.cos(a - w) * 15)} ${f1(Math.sin(a - w) * 15)}L${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}L${f1(Math.cos(a + w) * 15)} ${f1(Math.sin(a + w) * 15)}Z`; }).join("");
const GREGA = Array.from({ length: 25 }, (_, k) => { const x = -12 + k * 10; return `M${x} 12.4 V4.6 H${x + 7.6} V10 H${x + 3} V7 H${x + 5.2}`; }).join("");
const ONDAS_ICA = Array.from({ length: 15 }, (_, k) => { const x = -14 + k * 17;
  return `M${x} 121 C${x + 4} 121 ${x + 6} 115.4 ${x + 10} 112.6 C${x + 14} 109.8 ${x + 19} 111.6 ${x + 18} 115.4 C${x + 17} 118.4 ${x + 13} 118.4 ${x + 13} 115.8 C${x + 13} 114.2 ${x + 15} 114 ${x + 15.6} 115`; }).join("");
const PLUMAS_ICA = [[-9, -14, -6, 0], [-13, -18, 4, .25], [-6, -9, -10, .5], [-15, -12, 8, .75]].map(([x, y, dx, dl]) =>
  `<path class="pluma" style="--x:${dx}px;--d:${-dl}s" d="M${x} ${y} c1 -1.2 4 -1.2 5 0 c-1 1.2 -4 1.2 -5 0 Z"/>`).join("") +
  [[-3, -6, .1], [-8, -10, .45], [-12, -15, .7]].map(([x, y, dl]) => `<circle class="cera" style="--d:${-dl}s" cx="${x}" cy="${y}" r=".8"/>`).join("");
const icaro = {
  html: s => `<div class="cena ar ar-ica">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("ar-ica-v", -12, -6, 244, 146)}
      <radialGradient id="ar-ica-barro" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#e58b3e"/><stop offset=".7" stop-color="#cf6f28"/><stop offset="1" stop-color="#a9521a"/></radialGradient></defs>
    <g mask="url(#ar-ica-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#ar-ica-barro)"/>
      <path d="M-12 2.6 H232 M-12 14.4 H232" stroke="#1a0f08" stroke-width=".9"/><path class="grega" d="${GREGA}"/>
      <path class="ondas" d="${ONDAS_ICA}"/><rect x="-12" y="121" width="244" height="25" fill="#1a0f08"/>
    </g>
    <g transform="translate(182 36)"><g class="raios"><path d="${RAIOS_ICA}" fill="#1a0f08"/></g><circle r="14.6" fill="#1a0f08"/>
      <circle class="calor" r="12.2" fill="none" stroke="#7c2314" stroke-width="1.2"/><circle r="12.2" fill="none" stroke="#d4772f" stroke-width=".45"/></g>
    <text class="num" x="182" y="37" text-anchor="middle" dominant-baseline="central">${s}</text>
    <g class="dedalo" style="transform:${tDed(s)}"><g transform="scale(1.22)"><g class="flutua figura">${voador(true)}</g></g></g>
    <g class="icaro" style="transform:${tIca(s)}"><g transform="scale(1.36)"><g class="cai"><g class="figura">${voador(false)}</g>${PLUMAS_ICA}</g></g></g>
    <g transform="translate(159 112)"><g class="respingo"><path d="M-10 0 C-8 -6 -4 -9 -2 -14 M10 0 C8 -6 4 -9 2 -14 M-4 0 C-3 -4 -1 -6 0 -9 M4 0 C3 -4 1 -6 0 -9" stroke="#1a0f08" stroke-width="1.4" fill="none"/>
      ${[[-12, -10], [-6, -16], [0, -19], [7, -15], [12, -9], [-2, -12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#efe3cc"/>`).join("")}</g></g>
    <text class="leg" x="110" y="129" text-anchor="middle">${LEG_ICA[s]}</text>
  </svg></div>`,
  depois: (c, s) => { marcar(c, s); c.querySelector(".ar-ica .icaro").style.transform = tIca(s); c.querySelector(".ar-ica .dedalo").style.transform = tDed(s);
    c.querySelector(".ar-ica .leg").textContent = LEG_ICA[s]; },
};

// ---------------------------------------------------------------- 8. A caverna de Platão
// A alegoria da caverna (A República, livro VII), em corte: lá no fundo, a fogueira; na frente dela, um muro, e atrás do
// muro passam pessoas levando objetos no alto; mais à frente, os prisioneiros acorrentados, que só veem a parede. A cada
// segundo, alguém passa levando um recorte do número, e a sombra dele, grande, desliza na parede: é o número da
// contagem. No zero, as correntes de um prisioneiro se soltam, ele se levanta e se vira, e a luz do sol entra pela boca
// da caverna.
const LEG_CAV = { 7: "prisioneiros acorrentados desde a infância", 6: "atrás deles, uma fogueira", 5: "entre os dois, passam objetos",
  4: "eles só veem as sombras na parede", 3: "e acham que as sombras são o real", 2: "até que um deles se solta…", 1: "…e olha para trás", 0: "e sai para a luz do sol" };
const preso = (x, k) => `<g transform="translate(${x} 105)"><g class="preso" data-k="${k}"><g class="sentado">
    <path d="M-6.5 0 C-7.2 -5 -6.4 -10.4 -3.2 -12.6 C-1 -14 1.6 -13.4 2.4 -11 L3.6 -6.4 C5.4 -9.4 8.4 -10 10.2 -8.4 L12.2 -1.4 L12.4 0 Z"/>
    <circle cx=".4" cy="-16.2" r="3.1"/><path class="corrente" d="M2 -13.6 C5 -10 6.4 -5 7.4 0"/></g>
  ${k === 1 ? `<g class="de-pe"><path d="M-3 0 L-2.2 -12 C-2.4 -16 -1 -19 1.2 -19.4 C3.4 -19 4.4 -16 4 -12 L4.4 0 L2.2 0 L1 -9 L-.6 0 Z"/><circle cx="1" cy="-22.4" r="3"/>
    <path d="M-.4 -17.6 L-5.4 -21.2 L-6 -23" stroke="#160c06" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
    ${[[-10, -8], [8, -14], [14, -4], [-4, -16]].map(([dx, dy], j) => `<path class="elo-solto" style="--dx:${dx}px;--dy:${dy}px" d="M${4 + j * .8} ${-6 + j * 1.6} h1.6"/>`).join("")}` : ""}
  <rect x="6.6" y="-1.6" width="1.8" height="2" fill="#5a5d63"/></g></g>`;
const caverna = {
  html: (s, d) => `<div class="cena ar ar-cav">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" style="${fracao(d)}" aria-hidden="true">
    <defs>${vinheta("ar-cav-v", -12, -6, 244, 146)}
      <radialGradient id="ar-cav-oco" cx="56" cy="90" r="190" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8a5634"/><stop offset=".45" stop-color="#5a3620"/><stop offset="1" stop-color="#2a1a0f"/></radialGradient>
      <radialGradient id="ar-cav-brasa"><stop offset="0" stop-color="#ffb347" stop-opacity=".5"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
      <linearGradient id="ar-cav-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe2ff"/><stop offset="1" stop-color="#fff6d8"/></linearGradient>
      <linearGradient id="ar-cav-raio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d6" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a8" stop-opacity=".1"/></linearGradient>
      <radialGradient id="ar-cav-parede" cx="194" cy="62" r="42" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c88a58" stop-opacity=".75"/><stop offset="1" stop-color="#c88a58" stop-opacity="0"/></radialGradient>
      <filter id="ar-cav-desfoca" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1"/></filter></defs>
    <g mask="url(#ar-cav-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="#160d07"/>
      <path d="M-12 44 C6 34 26 16 46 8 C80 -2 150 2 200 12 C222 16 232 22 232 30 V140 H-12 Z" fill="url(#ar-cav-oco)"/>
      <path d="M-12 -6 H52 C44 6 30 18 14 26 C4 31 -6 36 -12 40 Z" fill="url(#ar-cav-ceu)"/><circle cx="6" cy="4" r="9" fill="#fffbe8"/>
      <path d="M-12 40 C-6 36 4 31 14 26 L20 32 C10 40 2 46 -12 52 Z" fill="#3a2516"/>
      <ellipse cx="194" cy="62" rx="40" ry="46" fill="url(#ar-cav-parede)"/>
      <path d="M-12 105 C40 102 120 107 232 101 V140 H-12 Z" fill="#2a1a10"/>
      <path d="M20 112 h10 M60 118 h14 M150 114 h12 M190 120 h16" stroke="#3c2718" stroke-width=".8"/>
    </g>
    <circle class="brasa" cx="50" cy="92" r="44" fill="url(#ar-cav-brasa)"/>
    <g class="sombras-presos" filter="url(#ar-cav-desfoca)" fill="#140a04" opacity=".5">${[180, 194, 208].map(x => `<circle cx="${x}" cy="88" r="4"/><path d="M${x - 8} 104 Q${x - 7} 93 ${x} 93 Q${x + 7} 93 ${x + 8} 104 Z"/>`).join("")}</g>
    <g class="sombra" filter="url(#ar-cav-desfoca)"><rect x="191" y="76" width="3" height="26" fill="#140a04" opacity=".7"/>
      <text class="num" x="192" y="52" text-anchor="middle" dominant-baseline="central">${s}</text></g>
    <g class="fogo" transform="translate(50 101)"><path d="M-8 0 L8 -3 M-8 -3 L8 0" stroke="#4a2a14" stroke-width="2.6" stroke-linecap="round"/>
      <g class="chamas"><path class="ch1" d="M-6 -2 C-7 -8 -3 -10 -2 -16 C1 -11 2 -14 1 -20 C6 -13 8 -8 6 -2 Z" fill="#ff7a1a"/>
        <path class="ch2" d="M-3.6 -2 C-4 -6 -1 -8 -.6 -12 C2 -8 4 -6 3.6 -2 Z" fill="#ffc23a"/><path class="ch3" d="M-1.6 -2 C-1.8 -4.4 0 -6 .4 -8 C1.6 -6 2 -4 1.6 -2 Z" fill="#fff2a6"/></g></g>
    <g class="recorte"><path d="M88 94 V79" stroke="#2a180c" stroke-width="1.1"/><circle cx="88" cy="93" r="1.4" fill="#5a3620"/>
      <text class="mini" x="88" y="72" text-anchor="middle" dominant-baseline="central">${s}</text></g>
    <rect x="64" y="92" width="50" height="13" fill="#4b3320"/><path d="M64 96.4 H114 M64 100.8 H114 M74 92 V96.4 M90 92 V96.4 M104 92 V96.4 M68 96.4 V100.8 M84 96.4 V100.8 M98 96.4 V100.8 M78 100.8 V105 M94 100.8 V105 M110 100.8 V105" stroke="#33220f" stroke-width=".5"/>
    <g class="presos">${preso(128, 0)}${preso(146, 1)}${preso(164, 2)}</g>
    <path class="raio" d="M-4 -6 L52 -6 L178 106 L66 112 Z" fill="url(#ar-cav-raio)"/>
    <text class="leg" x="110" y="127" text-anchor="middle">${LEG_CAV[s]}</text>
  </svg></div>`,
  depois: (c, s) => { const svg = marcar(c, s); svg.querySelector(".recorte .mini").textContent = s; svg.querySelector(".leg").textContent = LEG_CAV[s]; },
};

// As fontes das cenas (no app, entram em FONTES de arena-contagem.js): o verso do cordel usa a Courier Prime, que o app
// já carrega para o Cotidiano; a partitura usa a Georgia do sistema. Nenhuma fonte nova.
const FONTES = "";

const CSS = `
/* ---- Artes e Pensamento: as oito cenas (prefixo ar-). O estado de cada segundo sai do data-s do svg. */
.contagem .ar svg { display: block; overflow: visible; width: calc(50 * var(--u)); max-width: 92cqw; height: auto; }
.contagem .ar .num { font-weight: 900; fill: #fff; transform-box: fill-box; transform-origin: center; animation: ct-pulso 1s ease-out both; }
.contagem .ar .leg { font: 700 6.4px var(--fonte, sans-serif); letter-spacing: .03em; fill: #f6ead6; paint-order: stroke; stroke: #000a; stroke-width: 1.6px; stroke-linejoin: round; }
.contagem .ar .grito { font: 900 13px var(--fonte, sans-serif); fill: #FFD100; letter-spacing: .03em; paint-order: stroke; stroke: #000; stroke-width: 3px;
                       stroke-linejoin: round; opacity: 0; }
.contagem.fim .ar .grito { animation: ar-grito .5s cubic-bezier(.2, 1.6, .4, 1) .25s both; transform-box: fill-box; transform-origin: center; }
@keyframes ar-grito { from { opacity: 0; transform: scale(.3); } to { opacity: 1; transform: none; } }
@keyframes ar-some { to { opacity: 0; } }
@keyframes ar-aparece { from { opacity: 0; } to { opacity: 1; } }

/* 1. Cordel */
.contagem .ar-cor svg[data-s="7"] { --papel: #f3a6b4; } .contagem .ar-cor svg[data-s="6"] { --papel: #f6d36b; } .contagem .ar-cor svg[data-s="5"] { --papel: #a6d8ae; }
.contagem .ar-cor svg[data-s="4"] { --papel: #a9c8ec; } .contagem .ar-cor svg[data-s="3"] { --papel: #f5b48a; } .contagem .ar-cor svg[data-s="2"] { --papel: #cdb6ea; }
.contagem .ar-cor svg[data-s="1"] { --papel: #9fe0d6; } .contagem .ar-cor svg[data-s="0"] { --papel: #efe7d3; }
.contagem .ar-cor .papel { fill: var(--papel); }
.contagem .ar-cor .cab { font: 800 3.5px var(--fonte, sans-serif); letter-spacing: .05em; fill: #16110c; }
.contagem .ar-cor .bloco { fill: #16110c; }
.contagem .ar-cor .talho { stroke: var(--papel); stroke-width: .9; fill: none; stroke-linecap: round; }
.contagem .ar-cor .talho .sol { fill: var(--papel); stroke: none; }
.contagem .ar-cor .talho .cacto { stroke-width: 2.1; }
.contagem .ar-cor .num { font-size: 28px; fill: var(--papel); }
.contagem .ar-cor svg[data-s="0"] .num { font-size: 19px; letter-spacing: .04em; }
.contagem .ar-cor .enfeite { fill: #16110c; }
.contagem .ar-cor .tinta { fill: var(--papel); transform-box: fill-box; transform-origin: 100% 50%; animation: ar-cor-tinta 1s linear var(--f, 0s) infinite; }
.contagem .ar-cor .rolo { opacity: 0; animation: ar-cor-rolo 1s linear var(--f, 0s) infinite; }
@keyframes ar-cor-tinta { 0%, 8% { transform: none; } 42%, 100% { transform: scaleX(0); } }
@keyframes ar-cor-rolo { 0% { transform: translateX(-27px); opacity: 0; } 8% { transform: translateX(-27px); opacity: 1; } 42% { transform: translateX(27px); opacity: 1; }
  52%, 100% { transform: translateX(34px); opacity: 0; } }
.contagem.fim .ar-cor .tinta { animation: ar-cor-tinta-fim 1s linear both; }
.contagem.fim .ar-cor .rolo { animation: ar-cor-rolo-fim 1s linear both; }
@keyframes ar-cor-tinta-fim { 0%, 8% { transform: none; } 42%, 100% { transform: scaleX(0); } }
@keyframes ar-cor-rolo-fim { 0% { transform: translateX(-27px); opacity: 0; } 8% { transform: translateX(-27px); opacity: 1; } 42% { transform: translateX(27px); opacity: 1; }
  52%, 100% { transform: translateX(34px); opacity: 0; } }
.contagem .ar-cor .cordao { fill: none; stroke: #4a3020; stroke-width: .8; }
.contagem .ar-cor .mini { font: 900 9px var(--fonte, sans-serif); }
.contagem .ar-cor .folheto { opacity: 0; transform: rotate(var(--r)); }
.contagem .ar-cor .folheto.pendurado { opacity: 1; }
.contagem .ar-cor .folheto.chega { opacity: 1; animation: ar-cor-chega .62s cubic-bezier(.3, .7, .4, 1) both; }
@keyframes ar-cor-chega { from { transform: translate(var(--dx), var(--dy)) scale(3.5); } 62% { transform: rotate(calc(var(--r) + 10deg)); }
  82% { transform: rotate(calc(var(--r) - 5deg)); } to { transform: rotate(var(--r)); } }
.contagem.fim .ar-cor .folheto.pendurado { animation: ar-cor-balanca 1.4s ease-in-out .15s both; }
@keyframes ar-cor-balanca { 0% { transform: rotate(var(--r)); } 20% { transform: rotate(calc(var(--r) + 12deg)); } 45% { transform: rotate(calc(var(--r) - 9deg)); }
  70% { transform: rotate(calc(var(--r) + 5deg)); } 100% { transform: rotate(var(--r)); } }
.contagem .ar-cor .verso { font: 700 6.6px "Courier Prime", "Courier New", monospace; fill: #f8e9c8; stroke: none; }
.contagem.fim .ar-cor .verso { fill: #FFD100; }

/* 2. Dom Quixote */
.contagem .ar-qui .num { font-size: 24px; fill: #6a3a10; }
.contagem .ar-qui .sil { fill: #24160c; }
.contagem .ar-qui .perna { stroke: #24160c; stroke-width: 1.5; stroke-linecap: round; animation: ar-qui-perna .5s ease-in-out infinite alternate; }
@keyframes ar-qui-perna { from { transform: rotate(-22deg); } to { transform: rotate(22deg); } }
.contagem .ar-qui .corre, .contagem .ar-qui .trote { animation: ar-qui-trote .25s ease-in-out infinite alternate; }
@keyframes ar-qui-trote { from { transform: translateY(0); } to { transform: translateY(-1.3px); } }
.contagem.ultimos .ar-qui .perna { animation-duration: .3s; }
.contagem.ultimos .ar-qui .corre { animation-duration: .15s; }
.contagem .ar-qui .dupla { transition: transform .95s linear; }
.contagem .ar-qui .pas { animation: ar-qui-gira 4s linear infinite; }
.contagem.ultimos .ar-qui .pas2 { animation: ar-qui-gira 2.4s linear infinite; }
@keyframes ar-qui-gira { to { transform: rotate(360deg); } }
.contagem .ar-qui .lasca { stroke: #3a2614; stroke-width: 1.1; opacity: 0; transform-box: fill-box; transform-origin: center; }
.contagem.fim .ar-qui .lanca { animation: ar-some .01s .14s both; }
.contagem.fim .ar-qui .lasca { animation: ar-qui-lasca .8s ease-out .14s both; }
@keyframes ar-qui-lasca { from { opacity: 1; transform: none; } to { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--r)); } }
.contagem.fim .ar-qui .perna, .contagem.fim .ar-qui .corre { animation: none; }
.contagem.fim .ar-qui .cavalo { transform-origin: -9px 0; animation: ar-qui-empina .8s ease-out .1s both; }
@keyframes ar-qui-empina { 0% { transform: none; } 30% { transform: rotate(-13deg); } 100% { transform: none; } }
.contagem.fim .ar-qui .cavaleiro { transform-box: fill-box; transform-origin: center; animation: ar-qui-voa 1.1s cubic-bezier(.25, .6, .45, 1) .14s both; }
@keyframes ar-qui-voa { 0% { transform: none; } 30% { transform: translate(12px, -34px) rotate(-160deg); } 60% { transform: translate(22px, -24px) rotate(-300deg); }
  100% { transform: translate(24px, 3px) rotate(-450deg); } }
.contagem .ar-qui .leg { fill: #3a240f; stroke: #f7e2b0; stroke-width: 1.4px; }

/* 3. A noite estrelada */
.contagem .ar-noi .tela { fill: #e6d8b8; }
.contagem .ar-noi .el { opacity: 0; }
.contagem .ar-noi .el.feita, .contagem .ar-noi .el.nova { opacity: 1; }
.contagem .ar-noi .pinc { fill: none; stroke-width: 1.9; stroke-linecap: round; }
.contagem .ar-noi :is(.giro1, .giro2, .onda) .pinc { stroke-width: 2.1; }
.contagem .ar-noi .cipreste .pinc { stroke-width: 2.3; }
.contagem .ar-noi .el.nova .base { animation: ar-aparece .45s ease-out both; }
.contagem .ar-noi .el.nova :is(.pinc, .casa, .estrela) { animation: ar-aparece .22s ease-out var(--d) both; }
.contagem .ar-noi .anel { fill: none; stroke-dasharray: 2.2 1.4; }
.contagem .ar-noi .anel.a { stroke: #e8d873; stroke-width: 1.1; opacity: .8; }
.contagem .ar-noi .anel.b { stroke: #fff3a8; stroke-width: 1.2; }
.contagem .ar-noi .anel.c { stroke: #f8dd7a; stroke-width: 1.3; opacity: .9; }
.contagem.ultimos .ar-noi .anel { animation: ar-noi-anel 4s linear infinite; }
.contagem.fim .ar-noi .anel { animation-duration: 1.6s; }
@keyframes ar-noi-anel { to { transform: rotate(360deg); } }
.contagem .ar-noi .num { font-size: 20px; fill: #1c2f6e; }
.contagem .ar-noi .giro1 { transform-origin: 86px 40px; } .contagem .ar-noi .giro2 { transform-origin: 122px 46px; }
.contagem.fim .ar-noi .giro1 { animation: ar-noi-gira 3s cubic-bezier(.3, .1, .5, 1) both; }
.contagem.fim .ar-noi .giro2 { animation: ar-noi-gira2 3s cubic-bezier(.3, .1, .5, 1) both; }
@keyframes ar-noi-gira { to { transform: rotate(70deg); } } @keyframes ar-noi-gira2 { to { transform: rotate(-70deg); } }
.contagem.fim .ar-noi :is(.ceu-tracos, .onda) { animation: ar-noi-fluxo .8s ease-in-out infinite alternate; }
@keyframes ar-noi-fluxo { from { transform: translate(-1px, .5px); } to { transform: translate(1.5px, -.5px); } }
.contagem.fim .ar-noi .estrela { animation: ar-noi-pulsa .5s ease-in-out infinite alternate; }
@keyframes ar-noi-pulsa { from { transform: scale(1); } to { transform: scale(1.3); } }
.contagem.fim .ar-noi .cipreste { transform-box: fill-box; transform-origin: 50% 100%; animation: ar-noi-balanca 1.1s ease-in-out infinite alternate; }
@keyframes ar-noi-balanca { from { transform: skewX(-2.5deg); } to { transform: skewX(2.5deg); } }
.contagem.fim .ar-noi .janela { animation: ar-noi-janela .6s ease-in-out var(--j) infinite alternate; }
@keyframes ar-noi-janela { from { opacity: 1; } to { opacity: .45; } }
.contagem .ar-noi .leg { fill: #fff3c4; stroke: #0c1530; stroke-width: 2px; }
.contagem.fim .ar-noi .leg { fill: #FFD100; }

/* 4. Catedral de Brasília */
.contagem .ar-cat .col { opacity: 0; transform-box: fill-box; transform-origin: 50% 100%; }
.contagem .ar-cat .col.tras { fill: #9aa2b2; } .contagem .ar-cat .col.lado { fill: #d6d9df; } .contagem .ar-cat .col.frente { fill: #f5f5f1; }
.contagem .ar-cat .col.feita { opacity: 1; }
.contagem .ar-cat .col.nova { opacity: 1; animation: ar-cat-sobe .5s cubic-bezier(.3, 1.25, .5, 1) var(--d, 0s) both; }
@keyframes ar-cat-sobe { from { transform: scaleY(0); } to { transform: none; } }
.contagem .ar-cat .vidro, .contagem .ar-cat .clarao { opacity: 0; }
.contagem.fim .ar-cat .vidro { animation: ar-cat-vidro .9s ease-out .05s both; }
@keyframes ar-cat-vidro { from { opacity: 0; } to { opacity: .88; } }
.contagem.fim .ar-cat .clarao { animation: ar-cat-clarao 1.6s ease-out .2s both; }
@keyframes ar-cat-clarao { 0% { opacity: 0; } 35% { opacity: 1; } 100% { opacity: .55; } }
.contagem .ar-cat .sino-c { transform-origin: 0 0; }
.contagem.fim .ar-cat .sino-c { animation: ar-cat-sino .6s ease-in-out calc(.15s + var(--k) * .08s) 3; }
@keyframes ar-cat-sino { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(26deg); } 75% { transform: rotate(-26deg); } }
.contagem .ar-cat .num { font-size: 30px; paint-order: stroke; stroke: #12204a; stroke-width: 3px; stroke-linejoin: round; }
.contagem.fim .ar-cat .leg { fill: #FFD100; }

/* 5. A Quinta de Beethoven */
.contagem .ar-bee .papel { fill: #f2e8d2; }
.contagem .ar-bee .pauta path { stroke: #2a1d10; stroke-width: .45; }
.contagem .ar-bee :is(.clave, .bemol, .haste, .pausa, .fermata) { fill: none; stroke: #1a1208; stroke-width: .75; stroke-linecap: round; }
.contagem .ar-bee .clave { stroke-width: 1; }
.contagem .ar-bee .barra-c { stroke: #1a1208; stroke-width: .6; }
.contagem .ar-bee .viga { stroke: #1a1208; stroke-width: 1.8; }
.contagem .ar-bee .compasso { font: 900 8.6px Georgia, "Times New Roman", serif; fill: #1a1208; }
.contagem .ar-bee .allegro { font: italic 700 5.2px Georgia, "Times New Roman", serif; fill: #2a1d10; }
.contagem .ar-bee .ff { font: italic 900 7px Georgia, "Times New Roman", serif; fill: #1a1208; }
.contagem .ar-bee .caixa-ensaio { fill: #fffaf0; stroke: #1a1208; stroke-width: 1.3; }
.contagem .ar-bee .num { font-size: 25px; fill: #1a1208; font-family: Georgia, "Times New Roman", serif; }
.contagem .ar-bee .n { color: #1a1208; animation: 1s linear var(--fnota, 0s) infinite; }
.contagem .ar-bee .n0 { animation-name: ar-bee-n0; } .contagem .ar-bee .n1 { animation-name: ar-bee-n1; }
.contagem .ar-bee .n2 { animation-name: ar-bee-n2; } .contagem .ar-bee .n3 { animation-name: ar-bee-n3; }
@keyframes ar-bee-n0 { 0%, 9.9% { color: #1a1208; } 10%, 100% { color: #e2700a; } }
@keyframes ar-bee-n1 { 0%, 21.9% { color: #1a1208; } 22%, 100% { color: #e2700a; } }
@keyframes ar-bee-n2 { 0%, 33.9% { color: #1a1208; } 34%, 100% { color: #e2700a; } }
@keyframes ar-bee-n3 { 0%, 45.9% { color: #1a1208; } 46%, 100% { color: #e2700a; } }
.contagem.fim .ar-bee .n { animation: none; color: #e2700a; }
.contagem .ar-bee .roupa { fill: #121014; } .contagem .ar-bee .cabelo { fill: #2a1a10; }
.contagem .ar-bee .arco { animation: ar-bee-arco 1s linear var(--fn, 0s) infinite; }
.contagem .ar-bee .arco.h { animation-name: ar-bee-arco-h; }
@keyframes ar-bee-arco { 0%, 9% { transform: rotate(0); } 14% { transform: rotate(11deg); } 21% { transform: rotate(0); } 26% { transform: rotate(11deg); } 33% { transform: rotate(0); }
  38% { transform: rotate(11deg); } 45% { transform: rotate(0); } 92% { transform: rotate(15deg); } 100% { transform: rotate(0); } }
@keyframes ar-bee-arco-h { 0%, 9% { transform: translateX(0); } 14% { transform: translateX(-3px); } 21% { transform: translateX(0); } 26% { transform: translateX(-3px); }
  33% { transform: translateX(0); } 38% { transform: translateX(-3px); } 45% { transform: translateX(0); } 92% { transform: translateX(-4.5px); } 100% { transform: translateX(0); } }
.contagem .ar-bee .braco-d { animation: ar-bee-batuta 1s linear var(--fn, 0s) infinite; }
@keyframes ar-bee-batuta { 0%, 5% { transform: rotate(-10deg); } 10% { transform: rotate(14deg); } 16% { transform: rotate(-4deg); } 22% { transform: rotate(14deg); }
  28% { transform: rotate(-4deg); } 34% { transform: rotate(14deg); } 40% { transform: rotate(-14deg); } 46% { transform: rotate(20deg); } 90% { transform: rotate(12deg); } 100% { transform: rotate(-10deg); } }
.contagem .ar-bee .braco-e { animation: ar-bee-esq 1s ease-in-out var(--fn, 0s) infinite; }
@keyframes ar-bee-esq { 0%, 40% { transform: rotate(0); } 50%, 85% { transform: rotate(28deg); } 100% { transform: rotate(0); } }
.contagem .ar-bee .baqueta { transform-origin: -3px 2px; }
.contagem.ultimos .ar-bee .baqueta { animation: ar-bee-baq 1s linear var(--fn, 0s) infinite; }
@keyframes ar-bee-baq { 0%, 40% { transform: rotate(-30deg); } 46% { transform: rotate(10deg); } 60%, 100% { transform: rotate(-30deg); } }
.contagem.ultimos .ar-bee .braco-d { animation-name: ar-bee-batuta-forte; }
@keyframes ar-bee-batuta-forte { 0%, 5% { transform: rotate(-18deg); } 10% { transform: rotate(20deg); } 16% { transform: rotate(-8deg); } 22% { transform: rotate(20deg); }
  28% { transform: rotate(-8deg); } 34% { transform: rotate(20deg); } 40% { transform: rotate(-22deg); } 46% { transform: rotate(28deg); } 90% { transform: rotate(16deg); } 100% { transform: rotate(-18deg); } }
.contagem.fim .ar-bee .braco-d { animation: ar-bee-fim-d .5s cubic-bezier(.2, 1.4, .4, 1) both; }
.contagem.fim .ar-bee .braco-e { animation: ar-bee-fim-e .5s cubic-bezier(.2, 1.4, .4, 1) both; }
@keyframes ar-bee-fim-d { to { transform: rotate(-70deg); } } @keyframes ar-bee-fim-e { to { transform: rotate(70deg); } }
.contagem.fim .ar-bee .arco { animation: ar-bee-arco .9s ease-out both; }
.contagem.fim .ar-bee .baqueta { animation: ar-bee-rufo .07s linear infinite alternate; }
@keyframes ar-bee-rufo { from { transform: rotate(-25deg); } to { transform: rotate(8deg); } }
.contagem .ar-bee .flash { fill: #fff3d0; opacity: 0; pointer-events: none; }
.contagem.fim .ar-bee .flash { animation: ar-bee-flash 1s ease-out both; }
@keyframes ar-bee-flash { 0% { opacity: .5; } 100% { opacity: 0; } }

/* 6. Os três sinais */
.contagem .ar-tea .num { font-size: 19px; fill: #5a0d14; }
.contagem .ar-tea .poltrona { fill: #6d1520; }
.contagem .ar-tea .cab { fill: #110506; stroke: #ffffff14; stroke-width: .4; opacity: 0; }
.contagem .ar-tea .pessoa.sentou .cab { opacity: 1; animation: ar-tea-conversa var(--b) ease-in-out var(--bd) infinite alternate; }
.contagem .ar-tea .pessoa.chega .cab { opacity: 1; animation: ar-tea-senta .45s ease-out var(--c, 0s) both; }
@keyframes ar-tea-conversa { from { transform: translateY(0); } to { transform: translateY(-.8px); } }
@keyframes ar-tea-senta { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: none; } }
.contagem.ultimos .ar-tea .pessoa.sentou .cab { animation: none; }
.contagem .ar-tea .breu { fill: #000; opacity: 0; transition: opacity .8s ease-in-out; }
.contagem .ar-tea svg[data-s="3"] .breu { opacity: .3; } .contagem .ar-tea svg[data-s="2"] .breu { opacity: .5; }
.contagem .ar-tea svg[data-s="1"] .breu { opacity: .66; } .contagem .ar-tea svg[data-s="0"] .breu { opacity: .72; }
.contagem .ar-tea .ribalta circle { fill: #ffe2a0; opacity: .35; transition: opacity .6s; }
.contagem .ar-tea svg:is([data-s="1"], [data-s="0"]) .ribalta circle { opacity: 1; filter: drop-shadow(0 0 1.5px #ffd27a); }
.contagem .ar-tea .sineta { transform-origin: 0 -4.6px; }
.contagem .ar-tea svg[data-s="3"] .sineta { animation: ar-tea-1 1s linear both; }
.contagem .ar-tea svg[data-s="2"] .sineta { animation: ar-tea-2 1s linear both; }
.contagem .ar-tea svg[data-s="1"] .sineta { animation: ar-tea-3 1s linear both; }
${toque("ar-tea-1", [[5, 60]])}
${toque("ar-tea-2", [[5, 33], [50, 78]])}
${toque("ar-tea-3", [[2, 18], [30, 46], [60, 76]])}
.contagem .ar-tea .cortina { transform-box: fill-box; }
.contagem .ar-tea .cortina.e { transform-origin: 0 0; } .contagem .ar-tea .cortina.d { transform-origin: 100% 0; }
.contagem.fim .ar-tea .cortina { animation: ar-tea-abre 1.1s cubic-bezier(.5, 0, .3, 1) .05s both; }
@keyframes ar-tea-abre { to { transform: scaleX(.13); } }
.contagem .ar-tea .cone { opacity: .25; }
.contagem.fim .ar-tea .cone { animation: ar-tea-foco .8s ease-out .5s both; }
@keyframes ar-tea-foco { from { opacity: .25; } to { opacity: 1; } }
.contagem.fim .ar-tea .braco-s.e { animation: ar-tea-braco-e .6s ease-out .7s both; }
.contagem.fim .ar-tea .braco-s.d { animation: ar-tea-braco-d .6s ease-out .7s both; }
@keyframes ar-tea-braco-e { to { transform: rotate(70deg); } } @keyframes ar-tea-braco-d { to { transform: rotate(-70deg); } }
.contagem .ar-tea .nota-m { opacity: 0; }
.contagem.fim .ar-tea .nota-m { animation: ar-tea-nota 1.6s ease-out var(--d) both; }
@keyframes ar-tea-nota { from { opacity: 0; transform: translate(0, 0); } 20% { opacity: 1; } to { opacity: 0; transform: translate(var(--dx), -22px); } }
.contagem.fim .ar-tea .leg { fill: #FFD100; }

/* 7. Ícaro */
.contagem .ar-ica .grega { fill: none; stroke: #1a0f08; stroke-width: 1.1; }
.contagem .ar-ica .ondas { fill: none; stroke: #1a0f08; stroke-width: 2.2; stroke-linecap: round; }
.contagem .ar-ica .figura { fill: #1a0f08; }
.contagem .ar-ica .inciso { fill: none; stroke: #d4772f; stroke-width: .45; }
.contagem .ar-ica .inciso-p { fill: #d4772f; }
.contagem .ar-ica .num { font-size: 19px; fill: #e0853a; }
.contagem .ar-ica .raios { animation: ar-ica-sol 12s linear infinite; }
@keyframes ar-ica-sol { to { transform: rotate(360deg); } }
.contagem .ar-ica .calor { opacity: 0; }
.contagem.ultimos .ar-ica .calor { opacity: 1; animation: ar-ica-calor .5s ease-in-out infinite alternate; }
@keyframes ar-ica-calor { from { stroke-width: .6; } to { stroke-width: 2.4; } }
.contagem .ar-ica .icaro, .contagem .ar-ica .dedalo { transition: transform .95s ease-in-out; }
.contagem .ar-ica .asa { transform-origin: 2px -2px; animation: ar-ica-bate .45s ease-in-out infinite alternate; }
.contagem .ar-ica .asa-l { transform-origin: 1px -1.6px; animation: ar-ica-bate .45s ease-in-out -.1s infinite alternate; }
@keyframes ar-ica-bate { from { transform: rotate(-18deg); } to { transform: rotate(24deg); } }
.contagem .ar-ica .flutua { animation: ar-ica-flutua 1.3s ease-in-out infinite alternate; }
@keyframes ar-ica-flutua { from { transform: translateY(-1px); } to { transform: translateY(1px); } }
.contagem .ar-ica .encolhe { transform-origin: 2px -2px; transition: transform .8s; }
.contagem .ar-ica svg[data-s="3"] .encolhe { transform: scale(.9); } .contagem .ar-ica svg[data-s="2"] .encolhe { transform: scale(.78); }
.contagem .ar-ica svg[data-s="1"] .encolhe { transform: scale(.66); } .contagem .ar-ica svg[data-s="0"] .encolhe { transform: scale(.4); }
.contagem .ar-ica .pluma { fill: #1a0f08; opacity: 0; transform-box: fill-box; transform-origin: center; }
.contagem .ar-ica .cera { fill: #efe3cc; opacity: 0; }
.contagem.ultimos .ar-ica .pluma { animation: ar-ica-pluma 1s ease-in var(--d) infinite; }
.contagem.ultimos .ar-ica .cera { animation: ar-ica-cera .8s ease-in var(--d) infinite; }
@keyframes ar-ica-pluma { 0% { opacity: 0; transform: translate(0, 0) rotate(0); } 10% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x), 26px) rotate(220deg); } }
@keyframes ar-ica-cera { 0% { opacity: 0; transform: none; } 15% { opacity: 1; } 100% { opacity: 0; transform: translateY(14px); } }
.contagem.fim .ar-ica .cai { animation: ar-ica-cai .95s cubic-bezier(.55, 0, .9, .6) .1s both; }
@keyframes ar-ica-cai { from { transform: none; } to { transform: translate(6px, 46px) rotate(140deg); } }
.contagem.fim .ar-ica .asa, .contagem.fim .ar-ica .asa-l { animation-duration: .12s; }
.contagem .ar-ica .respingo { opacity: 0; }
.contagem.fim .ar-ica .respingo { transform-box: fill-box; transform-origin: 50% 100%; animation: ar-ica-respingo .7s ease-out .95s both; }
@keyframes ar-ica-respingo { from { opacity: 1; transform: scale(.2); } 60% { opacity: 1; } to { opacity: 0; transform: scale(1.2); } }
.contagem .ar-ica .leg { fill: #e58b3e; stroke: none; }
.contagem.fim .ar-ica .leg { fill: #FFD100; }

/* 8. A caverna de Platão */
.contagem .ar-cav .chamas path { transform-box: fill-box; transform-origin: 50% 100%; animation: ar-cav-chama .21s ease-in-out infinite alternate; }
.contagem .ar-cav .ch2 { animation-duration: .16s !important; } .contagem .ar-cav .ch3 { animation-duration: .13s !important; }
@keyframes ar-cav-chama { from { transform: scale(.92, .84) skewX(-3deg); } to { transform: scale(1.04, 1.1) skewX(3deg); } }
.contagem .ar-cav .brasa { animation: ar-cav-brilha .37s ease-in-out infinite alternate; }
@keyframes ar-cav-brilha { from { opacity: .7; } to { opacity: 1; } }
.contagem .ar-cav .sombra { animation: ar-cav-passa 1s linear var(--f, 0s) infinite; }
.contagem .ar-cav .recorte { animation: ar-cav-leva 1s linear var(--f, 0s) infinite; }
@keyframes ar-cav-passa { 0% { transform: translateX(-12px); opacity: 0; } 9%, 90% { opacity: 1; } 100% { transform: translateX(12px); opacity: 0; } }
@keyframes ar-cav-leva { 0% { transform: translateX(-14px); opacity: 0; } 9%, 90% { opacity: 1; } 100% { transform: translateX(14px); opacity: 0; } }
.contagem .ar-cav .num { font-size: 56px; fill: #140a04; animation: none; }
.contagem .ar-cav .mini { font: 900 15px var(--fonte, sans-serif); fill: #140a04; }
.contagem .ar-cav .preso { fill: #170c06; stroke: #c27a3e66; stroke-width: .5; }
.contagem .ar-cav .corrente { fill: none; stroke: #8c9096; stroke-width: .9; stroke-dasharray: 1.3 .7; }
.contagem .ar-cav .de-pe, .contagem .ar-cav .elo-solto { opacity: 0; }
.contagem .ar-cav .elo-solto { fill: none; stroke: #9a9ea4; stroke-width: .9; }
.contagem.ultimos:not(.fim) .ar-cav .preso[data-k="1"] { animation: ar-cav-luta .18s ease-in-out infinite alternate; }
@keyframes ar-cav-luta { from { transform: translateX(-.4px); } to { transform: translateX(.4px); } }
.contagem.fim .ar-cav .preso[data-k="1"] .sentado { animation: ar-some .2s .25s both; }
.contagem.fim .ar-cav .preso[data-k="1"] .de-pe { animation: ar-aparece .3s .35s both; }
.contagem.fim .ar-cav .elo-solto { animation: ar-cav-elo .8s ease-out .12s both; }
@keyframes ar-cav-elo { from { opacity: 1; transform: none; } to { opacity: 0; transform: translate(var(--dx), var(--dy)); } }
.contagem .ar-cav .raio { opacity: 0; }
.contagem.fim .ar-cav .raio { animation: ar-cav-raio 1.2s ease-out .2s both; }
@keyframes ar-cav-raio { from { opacity: 0; } to { opacity: .85; } }
.contagem.fim .ar-cav :is(.sombra, .recorte, .sombras-presos) { animation: ar-some .5s .2s both; }
.contagem.fim .ar-cav .brasa { animation: ar-cav-apaga 1s ease-out both; }
@keyframes ar-cav-apaga { to { opacity: .3; } }
.contagem .ar-cav .leg { fill: #f1d9b5; }
.contagem.fim .ar-cav .leg { fill: #FFD100; }

@media (prefers-reduced-motion: reduce) {
  .contagem .ar *, .contagem .ar *::before { animation-duration: .01s !important; animation-iteration-count: 1 !important; transition: none !important; }
}`;

window.AR = {
  FONTES, CSS,
  CENAS: [
    { nome: "Cordel na feira", sub: "Literatura Brasileira", ...cordel },
    { nome: "Dom Quixote e os moinhos", sub: "Literatura Mundial", ...quixote },
    { nome: "A noite estrelada", sub: "Pintura", ...noite },
    { nome: "Catedral de Brasília", sub: "Escultura e Arquitetura", ...catedral },
    { nome: "A Quinta de Beethoven", sub: "Música Clássica", ...beethoven },
    { nome: "Os três sinais", sub: "Teatro e Ópera", ...teatro },
    { nome: "Ícaro", sub: "Mitologia", ...icaro },
    { nome: "A caverna de Platão", sub: "Filosofia", ...caverna },
  ],
};
})();
