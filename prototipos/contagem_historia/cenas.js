// História: cinco cenas novas para a contagem da Arena (protótipo de 2026-11-27), no formato de arena-contagem.js:
// html(s, decorrido) monta a cena; depois(caixa, s) faz o que muda a cada segundo; texto(s) é o que vai no número (sempre
// em algarismos romanos, como nas outras cenas de História; o zero é N, de nulla). O estado sai sempre do segundo (s),
// para um celular que entra no meio ver a cena certa: o svg de cada cena leva data-s, e o CSS desenha cada segundo a
// partir dele. As classes "ultimos" (3, 2, 1 e também 0) e "fim" (0) ficam na caixa da contagem, como no app.
// Sem legendas de texto embaixo (a pedido do usuário, desde as cenas de Artes e Pensamento).
// Medidas em --u. No protótipo, --u vale 1.8cqmin (o palco é um contêiner); no app, 1.8vmin e "cqw" vira "vw".
// Os sons de cada cena estão em sons.js, na mesma ordem (no app, "História|5" a "|9", depois das cinco que já existem).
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
const badge = `<span class="badge" style="background:#2F5BEA;color:#fff">História</span>`;
const rot = `<div class="rot">Próxima pergunta em</div>`;
// O fundo das cenas some nas bordas (uma máscara de gradiente radial), para a cena não parecer uma caixa no preto. A
// máscara "-m" some só em cima e embaixo: serve aos objetos que ficam na borda do lado (as torres, a câmera).
const vinheta = (id, x, y, w, h) => { const borda = (eixo, b) => `<linearGradient id="${id}-${eixo}" x1="0" y1="0" x2="${eixo === "h" ? 1 : 0}" y2="${eixo === "h" ? 0 : 1}">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${b}" stop-color="#fff"/><stop offset="${1 - b}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const area = `maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"`, ret = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  return `${borda("h", .16)}${borda("v", .17)}<mask id="${id}-m" ${area}><rect ${ret} fill="url(#${id}-v)"/></mask>
    <mask id="${id}" ${area}><rect ${ret} fill="url(#${id}-h)" mask="url(#${id}-m)"/></mask>`; };
// Grava o segundo no svg da cena (o CSS desenha o estado a partir dele) e devolve o svg.
const marcar = (c, s) => { const svg = c.querySelector(".hx svg"); if (svg) svg.dataset.s = s; return svg; };
// Atraso que acerta as animações de 1 s com o relógio da contagem, para quem entra no meio de um segundo.
const fracao = d => `--f:${(-(d % 1)).toFixed(2)}s`;
const ROMANOS = ["N", "I", "II", "III", "IV", "V", "VI", "VII"];
const romano = s => ROMANOS[s] ?? String(s);
const numero = (s, x, y) => `<text class="num" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${romano(s)}</text>`;

// ---------------------------------------------------------------- 1. Aníbal nos Alpes (218 a.C.)
// Os elefantes de Aníbal sobem a trilha nevada, um a mais por segundo; a coluna inteira avança uma posição a cada
// segundo, e o da frente leva Aníbal (capa vermelha e elmo de bronze). Nos três últimos, nevasca. No zero, o primeiro
// chega ao passo, as nuvens se abrem, a luz da Itália aparece atrás das montanhas e ele ergue a tromba. O número está
// gravado na rocha.
const POS_ANI = k => k < 0 ? [0, 131, 1.06] : [22 + k * 22, 118 - k * 11 + 3.2 * Math.sin(k * 1.4), 1 - k * .075];
// A trilha passa pelas posições dos elefantes, em curvas (cada trecho é uma quadrática que passa pelo meio dos pontos).
const TRILHA_ANI = (() => { const p = [-1, 0, 1, 2, 3, 4, 5, 6, 7].map(POS_ANI); let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let k = 1; k < p.length - 1; k++) d += ` Q${f1(p[k][0])} ${f1(p[k][1])} ${f1((p[k][0] + p[k + 1][0]) / 2)} ${f1((p[k][1] + p[k + 1][1]) / 2)}`;
  return d + ` L${f1(p[p.length - 1][0])} ${f1(p[p.length - 1][1])}`; })();
const tAni = k => { const [x, y, e] = POS_ANI(k); return `translate(${f1(x)}px,${f1(y)}px) scale(${e.toFixed(3)})`; };
// O elefante j (0 é o de Aníbal) está, no segundo s, na posição 7 - s - j da trilha (antes de entrar, fora: -1).
const posAni = (j, s) => Math.max(-1, 7 - s - j);
const elefante = lider => `<g class="anda">
  <path class="pata tras" style="transform-origin:-5.2px -8px" d="M-7 -8.4 h3.6 v8.4 h-3.6 Z"/>
  <path class="pata frente" style="transform-origin:6px -8px" d="M4.2 -8.4 h3.6 v8.4 h-3.6 Z"/>
  <path class="rabo" d="M-10.2 -14 Q-13 -10 -12.4 -5.6"/>
  <ellipse class="pele" cx="0" cy="-13" rx="10.6" ry="7.4"/>
  <path class="manta" d="M-6.4 -19.8 Q0 -21.6 6 -19.8 L5 -11 Q0 -10 -5.4 -11 Z"/>
  <path class="pata tras b" style="transform-origin:-1.8px -8px" d="M-3.6 -8.4 h3.6 v8.4 h-3.6 Z"/>
  <path class="pata frente b" style="transform-origin:9.1px -8px" d="M7.4 -8.4 h3.4 v8.4 h-3.4 Z"/>
  <circle class="pele" cx="10" cy="-15.6" r="5.4"/>
  <path class="orelha" d="M7.6 -20.2 Q3.2 -14 7.2 -9.2 Q10.6 -12.6 10 -19 Z"/>
  <g class="tromba" style="transform-origin:13.2px -13.4px"><path class="pele" d="M12.8 -16.4 Q17.8 -12 16.2 -3.6 Q15.8 -1.4 14.3 -2 Q15 -7 11.8 -11 Z"/></g>
  <path class="presa" d="M13.4 -11.6 Q16.6 -9.6 17.8 -11.4"/>
  <circle cx="11.8" cy="-17.6" r=".6" fill="#1d1b19"/>
  ${lider ? `<path d="M2.2 -21 L-3.4 -14.6 L2.4 -15.4 Z" fill="#b3261e"/><path d="M2.6 -20.6 L3.6 -27.6 L6.6 -27.6 L7.2 -20.6 Z" fill="#7a2018"/>
    <circle cx="5.2" cy="-29.6" r="1.9" fill="#c79670"/><path d="M3.2 -30.2 Q5.2 -33.6 7.2 -30.2 Z" fill="#c9a14a"/><path d="M5.2 -32.6 L5.2 -34.6" stroke="#b3261e" stroke-width="1"/>`
  : `<path d="M3 -20.6 L3.8 -26 L6.4 -26 L7 -20.6 Z" fill="#e2d6bb"/><circle cx="5.1" cy="-27.8" r="1.7" fill="#a8764f"/>`}
</g>`;
const FLOCOS_ANI = (() => { const r = aleatorio(83); let h = "";
  for (let k = 0; k < 36; k++) h += `<circle class="floco" cx="${f1(r() * 236 - 8)}" cy="0" r="${(.5 + r() * .7).toFixed(2)}" style="--d:${(-r() * 4).toFixed(2)}s;--t:${(2.6 + r() * 1.8).toFixed(2)}s;--dx:${f1(r() * 16 - 8)}px"/>`;
  for (let k = 0; k < 40; k++) h += `<circle class="floco nevasca" cx="${f1(r() * 280 - 20)}" cy="0" r="${(.45 + r() * .6).toFixed(2)}" style="--d:${(-r() * 1.2).toFixed(2)}s"/>`;
  return h; })();
const RAIOS_ANI = Array.from({ length: 9 }, (_, k) => { const a = (-160 + k * 17.5) * Math.PI / 180;
  return `M184 38 L${f1(184 + Math.cos(a) * 70)} ${f1(38 + Math.sin(a) * 70)}`; }).join("");
const anibal = {
  html: s => `<div class="cena hx hx-ani">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("hx-ani-v", -12, -6, 244, 146)}
      <linearGradient id="hx-ani-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ea3ba"/><stop offset=".7" stop-color="#dfe5eb"/></linearGradient>
      <linearGradient id="hx-ani-neve" x1="0" y1="0" x2="0" y2="140" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f6f8fb"/><stop offset=".45" stop-color="#d9e0e7"/><stop offset="1" stop-color="#a3b0bd"/></linearGradient>
      <radialGradient id="hx-ani-luz" cx="184" cy="36" r="80" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff4c7"/><stop offset=".35" stop-color="#ffd77a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd77a" stop-opacity="0"/></radialGradient></defs>
    <g mask="url(#hx-ani-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#hx-ani-ceu)"/>
      <g class="luz"><rect x="-12" y="-6" width="244" height="146" fill="url(#hx-ani-luz)"/><path class="raios" d="${RAIOS_ANI}"/></g>
      <path d="M-12 74 L14 52 L34 60 L58 36 L80 50 L100 30 L122 46 L140 30 L160 40 L178 32 L200 44 L232 34 V140 H-12 Z" fill="#c4cdd8"/>
      <path d="M-12 98 L30 80 L70 64 L110 46 L150 22 L168 36 L184 38 L198 18 L214 8 L232 24 V140 H-12 Z" fill="url(#hx-ani-neve)"/>
      <path d="M150 22 L156 34 L146 40 Z M198 18 L204 30 L194 34 Z M110 46 L116 58 L104 60 Z M70 64 L76 74 L62 78 Z" fill="#8d9aa8" opacity=".55"/>
      <g class="nuvem e"><ellipse cx="40" cy="14" rx="40" ry="9" fill="#9aa7b6"/><ellipse cx="96" cy="8" rx="34" ry="8" fill="#a6b2c0"/></g>
      <g class="nuvem d"><ellipse cx="176" cy="12" rx="38" ry="9" fill="#9aa7b6"/><ellipse cx="214" cy="20" rx="26" ry="7" fill="#a6b2c0"/></g>
      <path class="beira" d="${TRILHA_ANI}"/>
      <path class="trilha" d="${TRILHA_ANI}"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(j => `<g class="elefante${j === 0 ? " lider" : ""}" data-j="${j}" style="transform:${tAni(posAni(j, s))}">${elefante(j === 0)}</g>`).join("")}
      <path class="rocha" d="M160 134 L162 106 Q168 94 183 93 Q199 94 204 106 L208 134 Z"/>
      <path d="M166 104 Q174 97 185 97" stroke="#c9d1da" stroke-width="1.2" fill="none" opacity=".7"/>
      <g class="neve">${FLOCOS_ANI}</g>
    </g>
    ${numero(s, 183, 115)}
  </svg></div>`,
  texto: romano,
  depois: (c, s) => { const svg = marcar(c, s); svg.querySelectorAll(".elefante").forEach(g => g.style.transform = tAni(posAni(+g.dataset.j, s))); },
};
// Quem ainda não entrou fica transparente (no html e a cada segundo, pelo data-s).
const CSS_ANI_FORA = [7, 6, 5, 4, 3, 2].map(s => Array.from({ length: s - 1 }, (_, k) => `.contagem .hx-ani svg[data-s="${s}"] .elefante[data-j="${8 - s + k}"]`).join(", ") + " { opacity: 0; }").join("\n");

// ---------------------------------------------------------------- 2. O cortejo de Tiradentes (1792)
// Rio de Janeiro, 21 de abril de 1792. O cortejo atravessa a rua: o tambor, os soldados, Tiradentes de alva branca, com
// o crucifixo nas mãos, e o frade; a cada segundo, um passo adiante; o povo olha de costas, e o céu escurece nos três
// últimos. No zero, a cena escurece e sobe a bandeira com o lema dos inconfidentes, "Libertas quæ sera tamen". A
// execução não aparece. O número está no relógio da torre.
const X_TIR = { 7: 50, 6: 61, 5: 72, 4: 83, 3: 94, 2: 105, 1: 116, 0: 116 };
const tTir = s => `translateX(${X_TIR[s]}px)`;
const pernas = (cor, lado) => `<path class="perna" style="transform-origin:0 -12px" d="M-1.4 -12 L-2.2 0" stroke="${cor}"/><path class="perna b" style="transform-origin:0 -12px" d="M1.2 -12 L2 0" stroke="${cor}"/>`;
const soldado = (x, tambor) => `<g transform="translate(${x} 0)"><g class="marcha">${pernas("#ece8dc")}
  <path d="M-4 -24 L4 -24 L5 -11.6 L-5 -11.6 Z" fill="#243a6b"/><path d="M-4 -23 L4 -13 M4 -23 L-4 -13" stroke="#f1eee4" stroke-width=".9"/>
  <circle cx="0" cy="-27" r="2.7" fill="#d4a37c"/><path d="M-4.6 -28.4 L4.6 -28.4 L3 -31.6 L-3 -31.6 Z" fill="#1b1b1d"/>
  ${tambor ? `<g class="baquetas"><path class="baq a" d="M3 -20 L8.6 -21.4"/><path class="baq b" d="M3 -18 L8.6 -17"/></g>
    <rect x="3.6" y="-17.6" width="6.6" height="6" rx="1" fill="#b4342c"/><path d="M3.6 -17.6 L10.2 -11.6 M10.2 -17.6 L3.6 -11.6" stroke="#e8d9a8" stroke-width=".5"/><ellipse cx="6.9" cy="-17.6" rx="3.3" ry=".9" fill="#efe6cf"/>`
  : `<path d="M-2 -22 L-8 -38" stroke="#3a2a1c" stroke-width="1"/><path d="M-8 -38 L-9.4 -42" stroke="#c9ced6" stroke-width=".6"/>`}
</g></g>`;
const TIRADENTES = `<g transform="translate(30 0)"><g class="balanca">
  <path d="M-3.8 -30.4 Q0 -34.4 3.8 -30.4 L4 -23.6 L-4 -23.6 Z" fill="#5a3a22"/>
  <path d="M-4.6 -24.6 L4.6 -24.6 L6.2 0 L-6.2 0 Z" fill="#f2efe4"/><path d="M-1.6 -22 L-2.6 -1 M1.8 -22 L2.8 -1" stroke="#d8d2c2" stroke-width=".5"/>
  <circle cx="0" cy="-27.8" r="2.9" fill="#d8a985"/><path d="M-2.5 -27.2 Q0 -21 2.5 -27.2 Z" fill="#5a3a22"/>
  <path d="M-3 -18 L3.6 -16" stroke="#d8a985" stroke-width="1.6" stroke-linecap="round"/><path d="M4.2 -20.4 V-13 M2.6 -18.4 H5.8" stroke="#3a2a1c" stroke-width=".8"/>
</g></g>`;
const FRADE = `<g transform="translate(46 0)"><g class="balanca b">
  <path d="M-5 -25 L5 -25 L6.6 0 L-6.6 0 Z" fill="#5b4330"/><path d="M-5 -14 H5" stroke="#e8e0cc" stroke-width=".6"/>
  <path d="M-3.4 -29 Q0 -33.6 3.4 -29 L3.6 -25 L-3.6 -25 Z" fill="#4a3526"/><circle cx="0" cy="-27.6" r="2.4" fill="#d1a07a"/>
  <path d="M6.2 -42 V-6" stroke="#2a1c12" stroke-width="1"/><path d="M3.4 -37.4 H9" stroke="#2a1c12" stroke-width="1"/>
</g></g>`;
const SOBRADOS = (() => { const r = aleatorio(91), cores = ["#e9dfc8", "#d9c3a0", "#c9d3c9", "#e7cfb6", "#d6dce2"]; let h = "";
  for (let x = 56, k = 0; x < 236; k++) { const w = 22 + Math.round(r() * 8), c = cores[k % cores.length], topo = 50 + Math.round(r() * 8);
    h += `<rect x="${x}" y="${topo}" width="${w}" height="${100 - topo}" fill="${c}" stroke="#8d7b62" stroke-width=".4"/><path d="M${x - 1} ${topo} L${x + w / 2} ${topo - 6} L${x + w + 1} ${topo} Z" fill="#a3462e"/>`;
    for (const yy of [topo + 8, topo + 26]) for (let j = 0; j < 3; j++) { const xx = x + 3 + j * (w - 6) / 3;
      h += `<rect x="${f1(xx)}" y="${yy}" width="${f1((w - 6) / 3 - 2)}" height="9" fill="#2f5d50"/>`; }
    h += `<path d="M${x + 2} ${topo + 18} H${x + w - 2}" stroke="#3a3a3a" stroke-width=".8"/>`;
    x += w + 1; }
  return h; })();
const PLATEIA_TIR = (() => { const r = aleatorio(97); let h = "";
  for (let x = -10, k = 0; x < 236; x += 10 + r() * 4, k++) { const y = 121 + r() * 5, chapeu = r();
    h += `<path d="M${f1(x - 6)} 136 Q${f1(x - 6)} ${f1(y + 2)} ${f1(x)} ${f1(y + 1)} Q${f1(x + 6)} ${f1(y + 2)} ${f1(x + 6)} 136 Z" fill="#2a231d"/><circle cx="${f1(x)}" cy="${f1(y - 3)}" r="3.3" fill="#2a231d"/>`;
    if (chapeu < .35) h += `<path d="M${f1(x - 5)} ${f1(y - 5)} L${f1(x + 5)} ${f1(y - 5)} L${f1(x + 3)} ${f1(y - 8.6)} L${f1(x - 3)} ${f1(y - 8.6)} Z" fill="#17130f"/>`;
    else if (chapeu < .55) h += `<path d="M${f1(x - 4)} ${f1(y - 1)} Q${f1(x)} ${f1(y - 10)} ${f1(x + 4)} ${f1(y - 1)}" fill="#3a2e3a"/>`; }
  return h; })();
const MARCAS_RELOGIO = Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6;
  return `M${f1(31 + Math.sin(a) * 13.4)} ${f1(44 - Math.cos(a) * 13.4)}L${f1(31 + Math.sin(a) * 15)} ${f1(44 - Math.cos(a) * 15)}`; }).join("");
const tiradentes = {
  html: (s, d) => `<div class="cena hx hx-tir">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" style="${fracao(d)}" aria-hidden="true">
    <defs>${vinheta("hx-tir-v", -12, -6, 244, 146)}
      <linearGradient id="hx-tir-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8ca1"/><stop offset=".7" stop-color="#d8d0bd"/></linearGradient>
      <path id="hx-tir-arco" d="M-27 4 A27 27 0 0 1 27 4"/></defs>
    <g mask="url(#hx-tir-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#hx-tir-ceu)"/>
      <path d="M-12 78 Q30 60 74 70 T150 60 T232 68 V140 H-12 Z" fill="#8b9886"/>
      ${SOBRADOS}
      <rect x="-12" y="100" width="244" height="40" fill="#9b8f7c"/>
      <path d="${Array.from({ length: 22 }, (_, k) => `M${-10 + k * 11} 106 q5 -2 10 0 M${-5 + k * 11} 112 q5 -2 10 0`).join(" ")}" stroke="#857a69" stroke-width=".6" fill="none"/>
      <g class="cortejo" style="transform:${tTir(s)}"><g transform="translate(0 112)">${soldado(0, true)}${soldado(14, false)}${TIRADENTES}${FRADE}${soldado(60, false)}${soldado(73, false)}</g></g>
      ${PLATEIA_TIR}
      <rect class="nublado" x="-12" y="-6" width="244" height="146" fill="#1d2230"/>
      <rect class="breu" x="-12" y="-6" width="244" height="146" fill="#120e0b"/>
    </g>
    <g mask="url(#hx-tir-v-m)">
      <rect x="8" y="18" width="46" height="90" fill="#eee7d7"/><rect x="46" y="18" width="8" height="90" fill="#d9cfba"/>
      <path d="M6 18 H56 M6 66 H56" stroke="#c39a5a" stroke-width="2.2"/><path d="M10 18 Q31 2 52 18 Z" fill="#c39a5a"/><path d="M31 3 V-4 M28 -1 H34" stroke="#6b5232" stroke-width="1"/>
      <rect x="22" y="74" width="18" height="34" rx="9" fill="#5a4632"/>
    </g>
    <circle cx="31" cy="44" r="17" fill="#c39a5a"/><circle cx="31" cy="44" r="15.4" fill="#f8f4ea"/><path d="${MARCAS_RELOGIO}" stroke="#3a3128" stroke-width=".7"/>
    ${numero(s, 31, 44.6)}
    <g class="bandeira" transform="translate(132 58)"><g class="sobe"><g class="ondula">
      <path d="M-46 -30 V36" stroke="#5a4632" stroke-width="1.6"/>
      <rect x="-45" y="-30" width="88" height="56" fill="#f7f4ec"/><path d="M0 -14 L12.4 7.4 L-12.4 7.4 Z" fill="#c8102e"/>
      <text class="lema"><textPath href="#hx-tir-arco" startOffset="50%" text-anchor="middle">LIBERTAS QUÆ SERA TAMEN</textPath></text>
    </g></g></g>
  </svg></div>`,
  texto: romano,
  depois: (c, s) => { marcar(c, s); c.querySelector(".hx-tir .cortejo").style.transform = tTir(s); },
};

// ---------------------------------------------------------------- 3. Independência (1822)
// Às margens do Ipiranga, Dom Pedro a cavalo, no alto da colina; os dragões da guarda chegam a galope, um por segundo,
// e se alinham atrás dele; à esquerda, o carro de boi e o carreiro, como no quadro de Pedro Américo. Nos três últimos,
// Dom Pedro desembainha e ergue a espada. No zero, o sol da liberdade se abre "em raios fúlgidos", todos erguem as espadas
// e vem o grito. O número está no sol (e começa em VII, como o 7 de setembro).
const GUARDAS = [[140, 89, -1], [84, 89, 1], [158, 92, -1], [66, 92, 1], [176, 95, -1], [48, 95, 1]];
const tGuarda = (j, s) => { const [x, y, lado] = GUARDAS[j], dentro = j < 7 - s || s === 0;
  return `translate(${dentro ? x : (lado < 0 ? 262 : -42)}px,${y}px) scale(${lado * .62},.62)`; };
const cavaleiro = (corCavalo, chefe) => `<g class="cavalo">
  <path class="pata" style="transform-origin:8px -15px" d="M8 -15 L9 0" stroke="${corCavalo}"/><path class="pata b" style="transform-origin:-9px -15px" d="M-9 -15 L-10 0" stroke="${corCavalo}"/>
  <path d="M-12 -18 C-16 -17 -18 -12 -17 -5 C-15 -9 -14 -13 -11.6 -15.6 Z" fill="#1c1410"/>
  <path d="M-12 -17 C-12 -22 -3 -23 4 -22 C8 -22 10 -23 12 -26 C14 -29 16 -32 19 -33 L20 -36 L21.4 -33 C23 -32 24.4 -29.6 25 -27.6 C25.6 -26 25 -25 23.6 -25.4 C22 -26 20.6 -26 19.4 -25 C17 -22 15 -18.6 13 -16 C11 -13 5 -12.4 -1 -12.6 C-7 -12.8 -11 -13 -12 -15.4 Z" fill="${corCavalo}"/>
  <path d="M11.6 -25.6 C13.6 -29.6 16 -32.4 19.4 -33.6 C17 -30.4 15 -27.4 13.6 -23.4 Z" fill="#1c1410"/>
  <path class="pata" style="transform-origin:10px -15px" d="M10.4 -15 L12 0" stroke="${corCavalo}"/><path class="pata b" style="transform-origin:-7px -15px" d="M-7 -15 L-6.4 0" stroke="${corCavalo}"/>
  <path d="M-1 -21 L0 -15 L2 -13" stroke="#f1eee6" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M1.4 -14 L2.8 -12.4" stroke="#111" stroke-width="2"/>
  <path d="M-3 -21.6 L-2 -32 L2.4 -32 L3.2 -21.6 Z" fill="${chefe ? "#1a2650" : "#22346a"}"/><path d="M-2.6 -31 L2.4 -31" stroke="#d9b24a" stroke-width="1.2"/>
  <circle cx=".3" cy="-34.4" r="2.2" fill="#d4a37c"/>
  ${chefe ? `<path d="M-3.8 -35.8 Q.4 -40.6 4.8 -35.8 Q.4 -37.2 -3.8 -35.8 Z" fill="#111"/>` : `<path d="M-1.8 -36.2 Q.4 -39 2.6 -36.2 Z" fill="#c9a14a"/><path d="M-1.6 -37.6 Q-4.2 -40.6 -.6 -41.4" stroke="#111" stroke-width="1.1" fill="none"/>`}
  <g class="braco" style="transform-origin:.6px -30px"><path d="M.6 -30 L.6 -36" stroke="${chefe ? "#1a2650" : "#22346a"}" stroke-width="1.6" stroke-linecap="round"/><path class="espada" d="M.6 -36 L.6 -49" stroke="#e3e9f0" stroke-width=".8"/></g>
</g>`;
const RAIOS_IPI = Array.from({ length: 16 }, (_, k) => { const a = k * Math.PI / 8, w = .11;
  return `M${f1(Math.cos(a - w) * 16)} ${f1(Math.sin(a - w) * 16)}L${f1(Math.cos(a) * (k % 2 ? 22 : 27))} ${f1(Math.sin(a) * (k % 2 ? 22 : 27))}L${f1(Math.cos(a + w) * 16)} ${f1(Math.sin(a + w) * 16)}Z`; }).join("");
const ipiranga = {
  html: s => `<div class="cena hx hx-ipi">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("hx-ipi-v", -12, -6, 244, 146)}
      <linearGradient id="hx-ipi-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f9fd8"/><stop offset=".75" stop-color="#dcebf3"/></linearGradient>
      <radialGradient id="hx-ipi-halo"><stop offset=".3" stop-color="#fff1b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff1b0" stop-opacity="0"/></radialGradient></defs>
    <g mask="url(#hx-ipi-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#hx-ipi-ceu)"/>
      <g fill="#fff" opacity=".85"><ellipse cx="44" cy="22" rx="24" ry="6"/><ellipse cx="60" cy="18" rx="14" ry="6"/><ellipse cx="118" cy="34" rx="20" ry="5"/></g>
      <path d="M-12 84 Q40 70 90 78 T180 72 T232 78 V140 H-12 Z" fill="#8fb07a"/>
      <path d="M-12 104 Q40 94 80 92 Q120 86 150 94 Q190 100 232 94 V140 H-12 Z" fill="#6f9a4a"/>
      <path d="M-12 110 Q50 104 110 108 T232 106" stroke="#5c8a3c" stroke-width="1" fill="none"/>
      ${GUARDAS.map((_, j) => `<g class="guarda" data-j="${j}" style="transform:${tGuarda(j, s)}">${cavaleiro(["#3b2a20", "#5a3a26", "#2b211c", "#6a4a32", "#4a3428", "#3f2c22"][j], false)}</g>`).join("")}
      <path d="M-12 118 Q60 112 120 118 T232 116 V128 Q160 124 100 128 T-12 126 Z" fill="#4f86b4"/>
      <path class="agua" d="M4 121 h14 M40 124 h18 M92 120 h12 M140 123 h20 M186 120 h12" stroke="#cfe3f3" stroke-width=".7"/>
      <g transform="translate(46 112)">
        <ellipse cx="-24" cy="-7" rx="8.4" ry="4.6" fill="#ece2cf"/><ellipse cx="-31" cy="-5" rx="8" ry="4.4" fill="#8a5a3a"/>
        <path d="M-33 -11 L-37 -14 M-29 -11 L-26 -14 M-39 -9 L-43 -12" stroke="#d9cdb5" stroke-width=".8"/>
        <path d="M-36 -2 V0 M-27 -2 V0 M-20 -3 V0 M-29 -3 V0" stroke="#3a2a1c" stroke-width="1.2"/>
        <path d="M-16 -8 H-8" stroke="#5a3a20" stroke-width="1"/><path d="M-8 -12 H16 V-6 H-8 Z" fill="#8a5a32"/>
        <circle cx="4" cy="-5" r="5.4" fill="#6b4423"/><circle cx="4" cy="-5" r="1.4" fill="#3a2614"/>
        <path d="M20 0 L20.4 -9" stroke="#e8e0d0" stroke-width="2"/><path d="M18.4 -9 L22.4 -9 L22 -15 L18.8 -15 Z" fill="#efe9dc"/><circle cx="20.6" cy="-17" r="1.8" fill="#c58e64"/>
        <ellipse cx="20.6" cy="-18.4" rx="3.6" ry=".9" fill="#d9bf7a"/><path d="M22 -12 L30 -26" stroke="#6b4a2a" stroke-width=".7"/>
      </g>
    </g>
    <g transform="translate(112 105) scale(-.95,.95)"><g class="chefe">${cavaleiro("#7a4a2a", true)}</g></g>
    <g transform="translate(186 30)"><circle r="30" fill="url(#hx-ipi-halo)"/><g class="raios"><path d="${RAIOS_IPI}" fill="#ffd24a"/></g><circle r="15.4" fill="#ffd447"/></g>
    ${numero(s, 186, 31)}
    <text class="grito" x="86" y="58" text-anchor="middle">INDEPENDÊNCIA OU MORTE!</text>
  </svg></div>`,
  texto: romano,
  depois: (c, s) => { marcar(c, s); c.querySelectorAll(".hx-ipi .guarda").forEach(g => g.style.transform = tGuarda(+g.dataset.j, s)); },
};

// ---------------------------------------------------------------- 4. Canudos (1897)
// O arraial de Belo Monte, no sertão da Bahia. Na frente da torre da Igreja Nova, Antônio Conselheiro, de camisolão
// azul e cajado, prega aos beatos; o sino toca a cada segundo. No morro da Favela, o Exército prepara o canhão que os
// soldados chamavam de Matadeira: chegam os soldados, a carga, a bala, a pontaria sobe e, no 1, o pavio acende. No
// zero, o tiro atinge a torre. O número está no sino.
const CASAS_CAN = (() => { const r = aleatorio(101); let h = "";
  for (let k = 0; k < 64; k++) { const y = 72 + r() * 40, e = .55 + (y - 72) / 40 * .6, x = 64 + r() * (y < 92 ? 70 : 150), w = 7 * e, a = 5 * e;
    if (x > 120 && y < 90) continue;
    h += `<g transform="translate(${f1(x)} ${f1(y)})"><rect x="${f1(-w / 2)}" y="${f1(-a)}" width="${f1(w)}" height="${f1(a)}" fill="${r() < .5 ? "#c99c6a" : "#b88a5a"}"/>
      <path d="M${f1(-w / 2 - .6)} ${f1(-a)} L0 ${f1(-a - 3 * e)} L${f1(w / 2 + .6)} ${f1(-a)} Z" fill="${r() < .6 ? "#8c5a36" : "#a5824e"}"/><rect x="${f1(-.8 * e)}" y="${f1(-a * .6)}" width="${f1(1.6 * e)}" height="${f1(a * .6)}" fill="#4a3322"/></g>`; }
  return h; })();
const beato = (x, cor) => `<g transform="translate(${x} 118)"><path d="M-3.4 0 Q-4.4 -7 0 -9 Q3.4 -8 3.4 0 Z" fill="${cor}"/><circle cx="-2.6" cy="-9" r="2" fill="#b88760"/></g>`;
const canudos = {
  html: (s, d) => `<div class="cena hx hx-can">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" style="${fracao(d)}" aria-hidden="true">
    <defs>${vinheta("hx-can-v", -12, -6, 244, 146)}
      <linearGradient id="hx-can-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5d48c"/><stop offset=".6" stop-color="#eea85c"/></linearGradient>
      <linearGradient id="hx-can-bronze" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6324"/><stop offset=".45" stop-color="#d9ad55"/><stop offset="1" stop-color="#7a5520"/></linearGradient>
      <radialGradient id="hx-can-sol"><stop offset=".4" stop-color="#fffbe6"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></radialGradient></defs>
    <g mask="url(#hx-can-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#hx-can-ceu)"/>
      <circle cx="120" cy="16" r="16" fill="url(#hx-can-sol)"/>
      <path d="M-12 82 Q40 70 90 76 T232 70 V140 H-12 Z" fill="#c99a62"/>
      <path d="M108 80 Q140 54 172 44 Q198 38 214 42 Q226 46 232 52 V100 H108 Z" fill="#a8794a"/>
      <g fill="#7d8a5a">${[[134, 66], [150, 58], [166, 52], [214, 52], [124, 74], [204, 60], [222, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/><circle cx="${x + 2.6}" cy="${y + .6}" r="1.8"/>`).join("")}</g>
      <g fill="#f4efe2" stroke="#b9a886" stroke-width=".4">${[[192, 40], [204, 43], [214, 47], [182, 46]].map(([x, y]) => `<path d="M${x - 5} ${y} L${x} ${y - 6} L${x + 5} ${y} Z"/>`).join("")}</g>
      <path d="M198 37 V24" stroke="#5a4632" stroke-width=".7"/><rect x="198" y="24" width="8" height="5" fill="#2e8b45"/><path d="M199.6 26.5 L202 25 L204.4 26.5 L202 28 Z" fill="#f2c230"/>
      <g class="canhao" transform="translate(168 47)">
        <g class="cano"><path d="M0 -2.2 L-23 -1.3 L-23 1.3 L0 2.2 Z" fill="#4a3f33"/><rect x="-24.4" y="-1.8" width="2" height="3.6" fill="#3a3128"/>
          <g class="fumaca">${[[-26, 0, 3], [-30, -3, 4], [-34, -1, 5], [-29, 3, 3.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
          <circle class="clarao" cx="-25" cy="0" r="4" fill="#fff2a0"/></g>
        <path d="M-2 1 L8 5" stroke="#5a4632" stroke-width="2"/><circle cx="0" cy="3" r="4.4" fill="none" stroke="#3a2a1c" stroke-width="1.4"/>
        <path d="M0 -1.4 V7.4 M-4.4 3 H4.4" stroke="#3a2a1c" stroke-width=".6"/>
      </g>
      <g class="soldado s1" transform="translate(178 46)"><path d="M-1.6 0 L-1.2 -7 L1.2 -7 L1.6 0 Z" fill="#f0ece2"/><path d="M-2 -7 L2 -7 L2 -12 L-2 -12 Z" fill="#34507e"/><circle cy="-13.6" r="1.6" fill="#c08b62"/><rect x="-1.8" y="-16" width="3.6" height="1.6" fill="#34507e"/>
        <path class="soquete" d="M-1 -10 L-12 -6" stroke="#7a5a3a" stroke-width=".7"/></g>
      <g class="soldado s2" transform="translate(186 48)"><path d="M-1.6 0 L-1.2 -7 L1.2 -7 L1.6 0 Z" fill="#f0ece2"/><path d="M-2 -7 L2 -7 L2 -12 L-2 -12 Z" fill="#34507e"/><circle cy="-13.6" r="1.6" fill="#a8764f"/><rect x="-1.8" y="-16" width="3.6" height="1.6" fill="#34507e"/>
        <circle class="bala" cx="-3" cy="-8" r="1.6" fill="#222"/></g>
      <g class="soldado s3" transform="translate(160 51)"><path d="M-1.6 0 L-1.2 -7 L1.2 -7 L1.6 0 Z" fill="#f0ece2"/><path d="M-2 -7 L2 -7 L2 -12 L-2 -12 Z" fill="#34507e"/><circle cy="-13.6" r="1.6" fill="#d4a37c"/><rect x="-1.8" y="-16" width="3.6" height="1.6" fill="#34507e"/>
        <path d="M1 -10 L5 -5" stroke="#5a4632" stroke-width=".6"/><circle class="faisca" cx="5.2" cy="-4.8" r="1.1" fill="#ffd35a"/></g>
      ${CASAS_CAN}
      <g transform="translate(150 82)"><rect x="-6" y="-8" width="12" height="8" fill="#efe6d2"/><rect x="-3" y="-15" width="6" height="7" fill="#efe6d2"/><path d="M-3.6 -15 L0 -18.6 L3.6 -15 Z" fill="#c9a46a"/></g>
      <rect x="-12" y="116" width="244" height="24" fill="#dcbf8f"/><path d="M-12 123 Q50 119 110 123 T232 121" stroke="#6f9bc0" stroke-width="1.4" fill="none"/>
      ${beato(76, "#efe8d8")}${beato(86, "#8a6a4a")}${beato(96, "#efe8d8")}${beato(106, "#6b5a7a")}
    </g>
    <g class="torre"><g mask="url(#hx-can-v-m)">
      <rect x="-4" y="6" width="52" height="140" fill="#ece2cc"/><rect x="40" y="6" width="8" height="140" fill="#d6c8aa"/>
      <path d="M-6 18 H50 M-6 64 H50" stroke="#c7b48e" stroke-width="2.4"/><path d="M-4 6 H48 V2 H-4 Z" fill="#c7b48e"/>
      <path d="M7 60 V30 Q24 12 41 30 V60 Z" fill="#3a2a1e"/><path d="M8 24 H40" stroke="#5a4632" stroke-width="1.4"/>
      <path d="M2 84 h6 M14 96 h8 M30 88 h6 M4 112 h10 M26 120 h8" stroke="#d3c5a6" stroke-width=".8"/>
    </g>
      <g transform="translate(24 24)"><g class="sino"><path d="M-13.4 15 Q-12.8 2 0 1 Q12.8 2 13.4 15 L15.6 19.4 H-15.6 Z" fill="url(#hx-can-bronze)"/>
        <path d="M-15.6 19.4 H15.6" stroke="#5a3d14" stroke-width="1"/><circle class="badalo" cx="0" cy="20.6" r="1.8" fill="#4a3412"/>
        ${numero(s, 0, 11.4)}</g></g>
      <g class="poeira">${[[22, 16, 6], [12, 20, 5], [32, 19, 5], [24, 11, 4.4], [16, 13, 3.6]].map(([x, y, r], k) => `<circle cx="${x}" cy="${y}" r="${r}" style="--d:${(k * .04).toFixed(2)}s"/>`).join("")}</g>
    </g>
    <g transform="translate(60 117) scale(1.3)">
      <path d="M-3.8 -35.4 Q0 -39.4 3.8 -35.4 L4.2 -26.6 L-4.2 -26.6 Z" fill="#2e2620"/>
      <path d="M-4.6 -30 L4.6 -30 L6.4 0 L-6.4 0 Z" fill="#2c4a86"/><path d="M-1 -27 L-1.6 -1 M2 -27 L2.8 -1" stroke="#203a6e" stroke-width=".5"/>
      <circle cx="0" cy="-33" r="3" fill="#c79a72"/><path d="M-2.6 -32 Q0 -21.6 2.6 -32 Z" fill="#2e2620"/>
      <path d="M5.8 -44 L5 0" stroke="#6b4a2a" stroke-width="1.2"/><path d="M3.6 -27 L5.6 -21" stroke="#2c4a86" stroke-width="1.8" stroke-linecap="round"/>
      <g class="braco-c" style="transform-origin:-3.8px -27.6px"><path d="M-3.8 -27.6 L-9.4 -36" stroke="#2c4a86" stroke-width="1.8" stroke-linecap="round"/><circle cx="-9.8" cy="-36.8" r="1.1" fill="#c79a72"/></g>
    </g>
    <circle class="tiro" cx="0" cy="0" r="1.6" fill="#1d1712"/>
  </svg></div>`,
  texto: romano,
  depois: (c, s) => { marcar(c, s); },
};

// ---------------------------------------------------------------- 5. Lampião (1936)
// Na caatinga, o bando de Lampião se arruma para a foto de Benjamin Abrahão, que fotografou e filmou os cangaceiros em
// 1936: a cada segundo chega um (Lampião primeiro, de óculos redondos, depois Maria Bonita) e toma o seu lugar. Nos três
// últimos, o fotógrafo ergue a bandeja do magnésio e todos ficam parados. No zero, o clarão do flash, a fumaça, e a
// cena vira uma foto sépia de bordas brancas. O número está na lateral da câmera de fole.
const SLOT_LAM = [140, 124, 156, 108, 172, 92, 188];
const tLam = (j, s) => `translate(${j < 8 - s || s === 0 ? SLOT_LAM[j] : 252}px,114px) scale(${[1.04, .94, 1, .98, 1.02, .96, 1][j]})`;
const cangaceiro = (j) => { const lenco = ["#c0392b", "#2e7d4f", "#d4a017", "#7b3f8a", "#c0392b", "#1f6aa5", "#d4a017"][j], maria = j === 1;
  return `<g class="corpo" style="--d:${(-j * .37).toFixed(2)}s">
  ${maria ? `<path d="M-2.6 -6 L-2.8 0 M2.6 -6 L2.8 0" stroke="#c58e64" stroke-width="1.6"/><path d="M-6 -30 L6 -30 L8.4 -5 L-8.4 -5 Z" fill="#3d5a8a"/>
    <path d="M-7 -14 H7 M-7.6 -9 H7.6" stroke="#e8d9a8" stroke-width=".5"/>`
  : `<path d="M-4 -16 L-4.6 0 M1.6 -16 L2.2 0" stroke="#6b5536" stroke-width="3"/><path d="M-6.6 0 H-1.8 M.6 0 H5.2" stroke="#3a2614" stroke-width="1.4"/>
    <path d="M-7 -30.4 L7 -30.4 L6.4 -14.6 L-6.4 -14.6 Z" fill="#8f7448"/>`}
  <path d="M-6.4 -29.4 L5.6 -16 M6.4 -29.4 L-5.6 -16" stroke="#5a3a1e" stroke-width="2.2"/>
  <path d="M-6.4 -29.4 L5.6 -16 M6.4 -29.4 L-5.6 -16" stroke="#d9b24a" stroke-width=".7" stroke-dasharray=".6 1"/>
  <rect x="-8.6" y="-17" width="4.6" height="5.4" rx="1" fill="#b5452c"/><rect x="4" y="-17" width="4.6" height="5.4" rx="1" fill="#2e6b5a"/>
  <path d="M-3 -30.6 L3 -30.6 L0 -26.8 Z" fill="${lenco}"/>
  <path d="M-7 -29.6 L-9 -18" stroke="${maria ? "#3d5a8a" : "#8f7448"}" stroke-width="2.4" stroke-linecap="round"/><path d="M7 -29.6 L9 -19" stroke="${maria ? "#3d5a8a" : "#8f7448"}" stroke-width="2.4" stroke-linecap="round"/>
  ${maria ? "" : `<path d="M10.2 -35 L10.2 -3" stroke="#2a2420" stroke-width="1.3"/><path d="M9.2 -6.4 L11.6 -6.4 L11.8 -1.2 L9.4 -1.2 Z" fill="#6b4423"/>`}
  <circle cx="0" cy="-33.8" r="3.3" fill="${["#c58e64", "#d9a982", "#a8764f", "#c08b62", "#8a5a3a", "#d4a37c", "#b07a52"][j]}"/>
  ${j === 0 ? `<circle cx="-1.4" cy="-34.2" r="1.1" fill="none" stroke="#1a1a1a" stroke-width=".5"/><circle cx="1.4" cy="-34.2" r="1.1" fill="none" stroke="#1a1a1a" stroke-width=".5"/><path d="M-.3 -34.2 H.3" stroke="#1a1a1a" stroke-width=".4"/>` : ""}
  ${maria ? `<path d="M-3.4 -33 Q-4.6 -27 -2.6 -26.6 M3.4 -33 Q4.6 -27 2.6 -26.6" stroke="#2a1a10" stroke-width="1.2" fill="none"/>` : `<path d="M-2.2 -31.4 Q0 -29.6 2.2 -31.4" stroke="#3a2614" stroke-width=".6" fill="none"/>`}
  <path d="M${maria ? "-8 -36 Q0 -33.6 8 -36 L6.4 -40.4 Q0 -45 -6.4 -40.4" : "-10.4 -35.6 Q0 -32.6 10.4 -35.6 L8.4 -42 Q0 -48.4 -8.4 -42"} Z" fill="#6a4524" stroke="#3a2412" stroke-width=".4"/>
  <path d="M0 ${maria ? -41.6 : -43.4} l.6 1.6 1.7 .1 -1.3 1.1 .4 1.7 -1.4 -.9 -1.4 .9 .4 -1.7 -1.3 -1.1 1.7 -.1 Z" fill="#e6c25a"/>
  <path d="M${maria ? "-5 -38" : "-7 -38.6"} h.01 M${maria ? "5 -38" : "7 -38.6"} h.01" stroke="#e6c25a" stroke-width="1.6" stroke-linecap="round"/>
</g>`; };
const TREE_LAM = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})" stroke="#8a7a68" stroke-width="1.1" fill="none" stroke-linecap="round">
  <path d="M0 0 V-20 M0 -12 L-7 -20 M0 -16 L6 -24 M-7 -20 L-10 -24 M-7 -20 L-5 -26 M6 -24 L9 -28 M6 -24 L4 -30 M0 -20 L1 -28"/></g>`;
const lampiao = {
  html: s => `<div class="cena hx hx-lam">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("hx-lam-v", -12, -6, 244, 146)}
      <linearGradient id="hx-lam-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d2a2"/><stop offset=".65" stop-color="#f4e5c2"/></linearGradient></defs>
    <g mask="url(#hx-lam-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#hx-lam-ceu)"/>
      <path d="M-12 84 Q30 72 70 78 T150 72 T232 78 V140 H-12 Z" fill="#c59c66"/>
      <rect x="-12" y="96" width="244" height="44" fill="#c99d5e"/>
      <path d="M-12 104 Q60 100 232 103 M-12 118 Q90 113 232 117" stroke="#b48a50" stroke-width=".8" fill="none"/>
      ${TREE_LAM(76, 98, 1.1)}${TREE_LAM(210, 98, 1.3)}
      <path d="M200 98 V72 M200 84 H195 V77 M200 88 H205 V80" stroke="#5e7a3a" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      <g fill="#6d8a46"><ellipse cx="88" cy="99" rx="3.4" ry="2"/><ellipse cx="94" cy="100" rx="2.6" ry="1.6"/></g>
      <g fill="#a88a62"><ellipse cx="62" cy="112" rx="6" ry="2.6"/><ellipse cx="206" cy="118" rx="8" ry="3"/></g>
      <g class="bando">${[6, 5, 4, 3, 2, 1, 0].map(j => `<g class="figura" data-j="${j}" style="transform:${tLam(j, s)}">${cangaceiro(j)}</g>`).join("")}</g>
    </g>
    <g mask="url(#hx-lam-v-m)">
      <path d="M30 90 L14 136 M30 90 L30 136 M30 90 L46 136" stroke="#6b4423" stroke-width="2.2"/>
      <path d="M14 54 Q2 56 -2 72 L0 96 L12 96 L14 72 Z" fill="#161616"/><path d="M4 96 L3 120 M10 96 L11 120" stroke="#5a4a36" stroke-width="2.4"/>
      <g class="bandeja"><path d="M6 66 V36" stroke="#5a4a36" stroke-width="1.2"/><path d="M0 36 H12 L11 38 H1 Z" fill="#b9bcc2"/>
        <g class="fumaca-m">${[[6, 30, 5], [1, 24, 6], [11, 22, 6], [6, 14, 7]].map(([x, y, r], k) => `<circle cx="${x}" cy="${y}" r="${r}" style="--d:${(k * .06).toFixed(2)}s"/>`).join("")}</g></g>
      <rect x="10" y="56" width="42" height="36" rx="2" fill="#7a4b28" stroke="#4a2c14" stroke-width=".8"/>
      <path d="M52 60 L60 64 L60 84 L52 88 Z" fill="#2a2420"/><path d="M54 61 V87 M56.6 62.4 V85.6 M59 63.6 V84.4" stroke="#4a4038" stroke-width=".5"/>
      <rect x="60" y="66" width="4" height="16" fill="#6a4020"/><circle cx="66" cy="74" r="5.4" fill="#c9a14a"/><circle cx="66" cy="74" r="3.4" fill="#2a3340"/><circle cx="64.8" cy="72.8" r=".9" fill="#9fb0c4"/>
      <rect x="13" y="60" width="34" height="27" rx="1" fill="#efe3c6"/>
    </g>
    ${numero(s, 30, 74.2)}
    <rect class="flash" x="-12" y="-6" width="244" height="146" mask="url(#hx-lam-v)"/>
    <rect class="moldura" x="3" y="3" width="214" height="126" rx="1.5"/>
  </svg></div>`,
  texto: romano,
  depois: (c, s) => { marcar(c, s); c.querySelectorAll(".hx-lam .figura").forEach(g => g.style.transform = tLam(+g.dataset.j, s)); },
};

// As fontes das cenas (no app, entram em FONTES de arena-contagem.js): os romanos usam a Georgia do sistema. Nenhuma
// fonte nova.
const FONTES = "";

const CSS = `
/* ---- História: as cinco cenas novas (prefixo hx-). O estado de cada segundo sai do data-s do svg. */
.contagem .hx svg { display: block; overflow: visible; width: calc(50 * var(--u)); max-width: 92cqw; height: auto; }
.contagem .hx .num { font: 700 19px Georgia, "Times New Roman", serif; letter-spacing: .04em; fill: #fff; transform-box: fill-box; transform-origin: center;
                     animation: ct-pulso 1s ease-out both; }
.contagem .hx .grito { font: 900 11px var(--fonte, sans-serif); fill: #FFD100; letter-spacing: .03em; paint-order: stroke; stroke: #000; stroke-width: 3px;
                       stroke-linejoin: round; opacity: 0; }
.contagem.fim .hx .grito { animation: hx-grito .5s cubic-bezier(.2, 1.6, .4, 1) .3s both; transform-box: fill-box; transform-origin: center; }
@keyframes hx-grito { from { opacity: 0; transform: scale(.3); } to { opacity: 1; transform: none; } }
@keyframes hx-some { to { opacity: 0; } }
@keyframes hx-aparece { from { opacity: 0; } to { opacity: 1; } }

/* 1. Aníbal */
.contagem .hx-ani .num { fill: #2c3138; paint-order: stroke; stroke: #c9d0d8; stroke-width: .8px; }
.contagem .hx-ani .beira { fill: none; stroke: #a7b3bf; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }
.contagem .hx-ani .trilha { fill: none; stroke: #f1f4f7; stroke-width: 3.8; stroke-dasharray: 9 1.4; stroke-linecap: round; stroke-linejoin: round; }
.contagem .hx-ani .rocha { fill: #858b93; }
.contagem .hx-ani .elefante { transition: transform .95s linear, opacity .5s; }
${CSS_ANI_FORA}
.contagem .hx-ani .pele { fill: #8b8781; } .contagem .hx-ani .pata { fill: #75716b; } .contagem .hx-ani .orelha { fill: #77736d; }
.contagem .hx-ani .manta { fill: #a8322a; stroke: #e2b84a; stroke-width: .5; }
.contagem .hx-ani .rabo { fill: none; stroke: #75716b; stroke-width: .8; }
.contagem .hx-ani .presa { fill: none; stroke: #f2ead6; stroke-width: 1; stroke-linecap: round; }
.contagem .hx-ani .pata { animation: hx-ani-pata .5s ease-in-out infinite alternate; }
.contagem .hx-ani .pata.b { animation-delay: -.5s; }
@keyframes hx-ani-pata { from { transform: rotate(-14deg); } to { transform: rotate(14deg); } }
.contagem .hx-ani .anda { animation: hx-ani-anda .5s ease-in-out infinite alternate; }
@keyframes hx-ani-anda { from { transform: translateY(0); } to { transform: translateY(-.7px); } }
.contagem .hx-ani .tromba { animation: hx-ani-tromba 1s ease-in-out infinite alternate; }
@keyframes hx-ani-tromba { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
.contagem.fim .hx-ani .lider .tromba { animation: hx-ani-ergue .6s cubic-bezier(.2, 1.3, .4, 1) .9s both; }
@keyframes hx-ani-ergue { to { transform: rotate(-120deg); } }
.contagem .hx-ani .floco { fill: #fff; animation: hx-ani-neve var(--t) linear var(--d) infinite; }
@keyframes hx-ani-neve { from { transform: translate(0, -10px); } to { transform: translate(var(--dx), 146px); } }
.contagem .hx-ani .floco.nevasca { opacity: 0; animation: hx-ani-nevasca 1.1s linear var(--d) infinite; transition: opacity .6s; }
@keyframes hx-ani-nevasca { from { transform: translate(40px, -10px); } to { transform: translate(-50px, 146px); } }
.contagem.ultimos:not(.fim) .hx-ani .floco.nevasca { opacity: .9; }
.contagem .hx-ani .neve { transition: opacity 1.2s; }
.contagem.fim .hx-ani .neve { opacity: 0; }
.contagem .hx-ani .luz { opacity: 0; }
.contagem.fim .hx-ani .luz { animation: hx-aparece 1.2s ease-out .5s both; }
.contagem .hx-ani .raios { fill: none; stroke: #fff3c4; stroke-width: 2.4; opacity: .5; }
.contagem.fim .hx-ani .nuvem.e { animation: hx-ani-nuvem-e 2s ease-out .3s both; }
.contagem.fim .hx-ani .nuvem.d { animation: hx-ani-nuvem-d 2s ease-out .3s both; }
@keyframes hx-ani-nuvem-e { to { transform: translateX(-60px); opacity: .4; } } @keyframes hx-ani-nuvem-d { to { transform: translateX(60px); opacity: .4; } }

/* 2. Tiradentes */
.contagem .hx-tir .num { font-size: 16px; fill: #241e18; }
.contagem .hx-tir .cortejo { transition: transform .95s linear; }
.contagem .hx-tir .perna { fill: none; stroke-width: 2.1; stroke-linecap: round; animation: hx-tir-passo .5s ease-in-out infinite alternate; }
.contagem .hx-tir .perna.b { animation-delay: -.5s; }
@keyframes hx-tir-passo { from { transform: rotate(-16deg); } to { transform: rotate(16deg); } }
.contagem .hx-tir .marcha { animation: hx-tir-sobe .25s ease-in-out infinite alternate; }
@keyframes hx-tir-sobe { from { transform: translateY(0); } to { transform: translateY(-.6px); } }
.contagem .hx-tir .balanca { transform-origin: 0 0; animation: hx-tir-balanca .5s ease-in-out infinite alternate; }
.contagem .hx-tir .balanca.b { animation-delay: -.25s; }
@keyframes hx-tir-balanca { from { transform: rotate(-2.5deg); } to { transform: rotate(2.5deg); } }
.contagem .hx-tir .baq { stroke: #e8d9a8; stroke-width: .6; transform-origin: 3px -19px; animation: hx-tir-baq .5s ease-in var(--f, 0s) infinite; }
.contagem .hx-tir .baq.b { animation-delay: calc(var(--f, 0s) - .25s); }
@keyframes hx-tir-baq { 0%, 70% { transform: rotate(-20deg); } 100% { transform: rotate(10deg); } }
.contagem .hx-tir .nublado { opacity: 0; transition: opacity .9s; }
.contagem .hx-tir svg[data-s="3"] .nublado { opacity: .14; } .contagem .hx-tir svg[data-s="2"] .nublado { opacity: .24; }
.contagem .hx-tir svg[data-s="1"] .nublado { opacity: .34; } .contagem .hx-tir svg[data-s="0"] .nublado { opacity: .34; }
.contagem .hx-tir .breu { opacity: 0; }
.contagem.fim .hx-tir .breu { animation: hx-tir-breu .8s ease-out .1s both; }
@keyframes hx-tir-breu { to { opacity: .55; } }
.contagem.fim .hx-tir :is(.perna, .marcha, .balanca, .baq) { animation-play-state: paused; }
.contagem .hx-tir .bandeira { opacity: 0; }
.contagem.fim .hx-tir .bandeira { opacity: 1; }
.contagem .hx-tir .sobe { transform: translateY(60px) scale(.2); }
.contagem.fim .hx-tir .sobe { animation: hx-tir-sobe-b .9s cubic-bezier(.2, 1.1, .4, 1) .35s both; }
@keyframes hx-tir-sobe-b { from { transform: translateY(60px) scale(.2); opacity: 0; } to { transform: none; opacity: 1; } }
.contagem .hx-tir .ondula { transform-origin: -46px 0; animation: hx-tir-ondula 1.4s ease-in-out infinite alternate; }
@keyframes hx-tir-ondula { from { transform: skewY(-2deg) scaleX(.98); } to { transform: skewY(2deg) scaleX(1); } }
.contagem .hx-tir .lema { font: 700 4.3px Georgia, "Times New Roman", serif; letter-spacing: .04em; fill: #1a1a1a; }

/* 3. Independência */
.contagem .hx-ipi .num { font-size: 17px; fill: #7a4300; }
.contagem .hx-ipi .guarda { transition: transform 1s cubic-bezier(.2, .7, .3, 1); }
.contagem .hx-ipi .pata { fill: none; stroke-width: 2.2; stroke-linecap: round; animation: hx-ipi-pata .4s ease-in-out infinite alternate; }
.contagem .hx-ipi .pata.b { animation-delay: -.4s; }
@keyframes hx-ipi-pata { from { transform: rotate(-12deg); } to { transform: rotate(12deg); } }
.contagem .hx-ipi .cavalo { animation: hx-ipi-trota .4s ease-in-out infinite alternate; }
@keyframes hx-ipi-trota { from { transform: translateY(0); } to { transform: translateY(-1px); } }
.contagem .hx-ipi .braco { transform: rotate(165deg); transition: transform .5s cubic-bezier(.3, 1.4, .5, 1); }
.contagem .hx-ipi .espada { opacity: 0; transition: opacity .2s; }
.contagem .hx-ipi svg[data-s="3"] .chefe .braco { transform: rotate(120deg); } .contagem .hx-ipi svg[data-s="2"] .chefe .braco { transform: rotate(80deg); }
.contagem .hx-ipi svg[data-s="1"] .chefe .braco { transform: rotate(40deg); }
.contagem .hx-ipi svg:is([data-s="3"], [data-s="2"], [data-s="1"]) .chefe .espada { opacity: 1; }
.contagem .hx-ipi svg[data-s="0"] .braco { transform: rotate(-12deg); transition-delay: .15s; }
.contagem .hx-ipi svg[data-s="0"] .espada { opacity: 1; }
.contagem .hx-ipi svg[data-s="0"] .chefe .braco { transform: rotate(-18deg); transition-delay: 0s; }
.contagem.fim .hx-ipi .chefe .cavalo { transform-origin: -10px 0; animation: hx-ipi-empina .9s ease-out both; }
@keyframes hx-ipi-empina { 0% { transform: none; } 35% { transform: rotate(-14deg); } 100% { transform: rotate(-4deg); } }
.contagem .hx-ipi .raios { animation: hx-ipi-gira 18s linear infinite; }
@keyframes hx-ipi-gira { to { transform: rotate(360deg); } }
.contagem.fim .hx-ipi .raios { animation: hx-ipi-raios 1.4s cubic-bezier(.2, 1.2, .4, 1) .1s both; }
@keyframes hx-ipi-raios { from { transform: scale(1) rotate(0); } to { transform: scale(1.35) rotate(30deg); } }
.contagem .hx-ipi .agua { fill: none; stroke-dasharray: 6 5; animation: hx-ipi-agua 1.6s linear infinite; }
@keyframes hx-ipi-agua { to { stroke-dashoffset: -11; } }
.contagem .hx-ipi .grito { font-size: 10px; }

/* 4. Canudos */
.contagem .hx-can .num { font-size: 13.5px; fill: #3a260c; animation: none; }
.contagem .hx-can .sino { transform-origin: 0 0; animation: hx-can-sino 1s ease-in-out var(--f, 0s) infinite; }
@keyframes hx-can-sino { 0% { transform: rotate(7deg); } 50% { transform: rotate(-7deg); } 100% { transform: rotate(7deg); } }
.contagem .hx-can .badalo { animation: hx-can-badalo 1s ease-in-out var(--f, 0s) infinite; }
@keyframes hx-can-badalo { 0% { transform: translateX(-4px); } 50% { transform: translateX(4px); } 100% { transform: translateX(-4px); } }
.contagem .hx-can .braco-c { animation: hx-can-prega 1s ease-in-out var(--f, 0s) infinite alternate; }
@keyframes hx-can-prega { from { transform: rotate(0); } to { transform: rotate(-16deg); } }
.contagem .hx-can .soldado { opacity: 0; transition: opacity .5s; }
.contagem .hx-can svg:not([data-s="7"]) .s1, .contagem .hx-can svg:not([data-s="7"]):not([data-s="6"]) .s2,
.contagem .hx-can svg:is([data-s="4"], [data-s="3"], [data-s="2"], [data-s="1"], [data-s="0"]) .s3 { opacity: 1; }
.contagem .hx-can .soquete { animation: hx-can-soca .5s ease-in-out infinite alternate; }
@keyframes hx-can-soca { from { transform: translateX(0); } to { transform: translateX(-4px); } }
.contagem .hx-can .bala { opacity: 0; } .contagem .hx-can svg[data-s="5"] .bala { opacity: 1; }
.contagem .hx-can .cano { transition: transform .9s cubic-bezier(.3, 1.2, .5, 1); }
.contagem .hx-can svg[data-s="4"] .cano { transform: rotate(4deg); } .contagem .hx-can svg[data-s="3"] .cano { transform: rotate(8deg); }
.contagem .hx-can svg[data-s="2"] .cano { transform: rotate(12deg); } .contagem .hx-can svg:is([data-s="1"], [data-s="0"]) .cano { transform: rotate(15deg); }
.contagem .hx-can .faisca { opacity: 0; } .contagem .hx-can svg[data-s="1"] .faisca { opacity: 1; animation: hx-can-faisca .12s linear infinite alternate; }
@keyframes hx-can-faisca { from { transform: scale(.6); } to { transform: scale(1.3); } }
.contagem .hx-can .clarao, .contagem .hx-can .fumaca, .contagem .hx-can .tiro, .contagem .hx-can .poeira { opacity: 0; }
.contagem .hx-can .fumaca { fill: #e9e2d4; }
.contagem.fim .hx-can .clarao { animation: hx-can-clarao .25s ease-out both; }
@keyframes hx-can-clarao { from { opacity: 1; transform: scale(.5); } to { opacity: 0; transform: scale(2.4); } }
.contagem.fim .hx-can .fumaca { transform-box: fill-box; transform-origin: center; animation: hx-can-fumaca 2s ease-out both; }
@keyframes hx-can-fumaca { from { opacity: .95; transform: scale(.4); } to { opacity: .35; transform: scale(2) translate(-4px, -6px); } }
.contagem.fim .hx-can .tiro { animation: hx-can-tiro .5s cubic-bezier(.3, 0, .7, 1) .05s both; }
@keyframes hx-can-tiro { 0% { opacity: 1; transform: translate(143px, 43px); } 50% { transform: translate(84px, 14px); } 99% { opacity: 1; transform: translate(26px, 12px); } 100% { opacity: 0; transform: translate(24px, 12px); } }
.contagem .hx-can .poeira { fill: #d8c7a4; }
.contagem.fim .hx-can .poeira { opacity: 1; }
.contagem.fim .hx-can .poeira circle { transform-box: fill-box; transform-origin: center; animation: hx-can-poeira 1.6s ease-out calc(.55s + var(--d)) both; }
@keyframes hx-can-poeira { from { opacity: 0; transform: scale(.2); } 15% { opacity: .95; } to { opacity: 0; transform: scale(2) translateY(-2px); } }
.contagem.fim .hx-can .torre { animation: hx-can-treme .5s linear .55s both; }
@keyframes hx-can-treme { 0%, 100% { transform: none; } 20% { transform: translate(-1.2px, .6px); } 40% { transform: translate(1px, -.6px); } 60% { transform: translate(-.8px, .4px); } 80% { transform: translate(.6px, 0); } }
.contagem.fim .hx-can .sino { animation: hx-can-sino-forte .3s ease-in-out .55s 4 alternate both; }
@keyframes hx-can-sino-forte { from { transform: rotate(18deg); } to { transform: rotate(-18deg); } }

/* 5. Lampião */
.contagem .hx-lam .num { font-size: 17px; fill: #3a2616; }
.contagem .hx-lam .figura { transition: transform .9s cubic-bezier(.3, .6, .4, 1); }
.contagem .hx-lam .corpo { transform-origin: 0 0; animation: hx-lam-ginga 1.6s ease-in-out var(--d) infinite alternate; }
@keyframes hx-lam-ginga { from { transform: rotate(-1.6deg); } to { transform: rotate(1.6deg); } }
.contagem.ultimos .hx-lam .corpo { animation: none; }
.contagem .hx-lam .bandeja { transform: translateY(28px); transition: transform .6s cubic-bezier(.3, 1.3, .5, 1); }
.contagem.ultimos .hx-lam .bandeja { transform: none; }
.contagem .hx-lam .fumaca-m { fill: #e8e4dc; opacity: 0; }
.contagem.fim .hx-lam .fumaca-m { opacity: 1; }
.contagem.fim .hx-lam .fumaca-m circle { transform-box: fill-box; transform-origin: center; animation: hx-lam-fumaca 1.6s ease-out calc(.1s + var(--d)) both; }
@keyframes hx-lam-fumaca { from { opacity: 0; transform: scale(.2); } 20% { opacity: .9; } to { opacity: 0; transform: scale(2) translateY(-8px); } }
.contagem .hx-lam .flash { fill: #fffdf4; opacity: 0; pointer-events: none; }
.contagem.fim .hx-lam .flash { animation: hx-lam-flash .7s ease-out .05s both; }
@keyframes hx-lam-flash { 0% { opacity: 0; } 8% { opacity: .95; } 100% { opacity: 0; } }
.contagem .hx-lam svg { transition: filter .5s .25s; }
.contagem.fim .hx-lam svg { filter: sepia(.88) saturate(.9) contrast(1.04); }
.contagem .hx-lam .moldura { fill: none; stroke: #f4ecd8; stroke-width: 5; opacity: 0; }
.contagem.fim .hx-lam .moldura { animation: hx-aparece .4s ease-out .35s both; }

@media (prefers-reduced-motion: reduce) {
  .contagem .hx *, .contagem .hx *::before { animation-duration: .01s !important; animation-iteration-count: 1 !important; transition: none !important; }
}`;

window.HI = {
  FONTES, CSS,
  CENAS: [
    { nome: "Aníbal nos Alpes", sub: "Roma Antiga", ...anibal },
    { nome: "O cortejo de Tiradentes", sub: "História do Brasil", ...tiradentes },
    { nome: "Independência", sub: "História do Brasil", ...ipiranga },
    { nome: "Canudos", sub: "História do Brasil", ...canudos },
    { nome: "Lampião", sub: "História do Brasil", ...lampiao },
  ],
};
})();
