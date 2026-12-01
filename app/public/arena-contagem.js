// Arena: a contagem da próxima pergunta automática ("Próxima pergunta em X"), na tela grande (arena.html) e nos celulares
// (jogar.html). Desde 2026-11-24, a animação é a do TEMA DA PRÓXIMA PERGUNTA (sorteada pela tela grande quando a contagem
// começa e gravada em "proxima.tema"): Geografia, uma de onze cenas (o globo e, desde 2026-11-26, dez com som
// próprio: aeroporto, bússola, monumentos, bandeiras, idiomas, vulcão, Everest, Rio São Francisco, farol e biomas); História, uma de dez cenas (as cinco de
// 2026-11-24, abaixo, e, desde 2026-11-27, cinco com som próprio: Aníbal, Tiradentes, Independência, Canudos e Lampião); Natureza, o
// broto; Artes e Pensamento, uma de nove cenas (a pincelada e, desde 2026-11-27, oito com som próprio, uma por subtema);
// Cotidiano, uma de dez cenas (o despertador e, desde 2026-11-27, nove com som
// próprio: micro-ondas, elevador, semáforo de pedestres, panela de pressão, caixa do supermercado, máquina de escrever,
// festa junina, bolo de aniversário e máquina de costura); Ciências, uma de oito cenas (o átomo e, desde
// 2026-11-26, sete com som próprio: foguete, eclipse, colisor de partículas, lousa, registrador binário, pH e monitor
// cardíaco); Entretenimento, uma de onze cenas
// (o começo do filme e, desde 2026-11-26, claquete, pipoca, TV de tubo, toca-discos, violão, quadrinhos, mangá, cartas,
// fliperama e nave, estas com som próprio); Esportes, uma de cinco cenas (futebol, vôlei, basquete, tênis e automobilismo), sorteada como a de História e sem
// olhar o subtema da pergunta. Sem tema conhecido, o número gigante. Primeira versão de cada uma (os protótipos de
// 2026-11-24), para ser melhorada depois, tema a tema. História já tem cinco cenas (pirâmide, Coliseu, relógio de sol,
// Muralha da China e religiões do mundo), sempre em algarismos romanos; a cena é sorteada a cada contagem pela "chave"
// (semente da partida e rodada), a mesma em todos os aparelhos.
// Medidas em --u (1,8vmin): na TV deitada, perto de 1% da largura; no celular em pé, a cena ocupa boa parte da tela.
// Usa as variáveis de cor da página (--acento, --linha) e as fontes (--fonte, --mono).
// Tema qualquer (2026-11-26): quando a próxima posição da sequência dos temas é ★ Qualquer, no lugar da cena do tema entra
// uma de quatro roletas (arena-roleta.js), sorteada pela chave, que para no tema da pergunta: mostrar(..., qualquer = true).

import { QUANTAS_ROLETAS, planejarRoleta, desenharRoleta } from "./arena-roleta.js";

export const SEGUNDOS = 7;  // duração da contagem entre uma pergunta e outra (2026-11-24: de 10 para 7)
// Quanto o zero fica na tela antes de a próxima pergunta ser pedida (2026-11-30): o fim de cada cena (o gol, "Feijão
// pronto!", a borboleta saindo…) acontece depois do zero e leva perto de 1,5 s. A cena fica no zero até a pergunta nova
// chegar, na tela grande e nos celulares.
export const ZERO = 1.5;

// Cores dos temas na identidade Metrô (as mesmas de CORES em arena-comum.js): [fundo, texto].
export const CORES = {
  "Geografia": ["#00A84F", "#000"], "Natureza": ["#8CC63F", "#000"], "Artes e Pensamento": ["#F7941D", "#000"],
  "Cotidiano": ["#E8412C", "#000"], "Ciências": ["#E4007C", "#fff"], "Entretenimento": ["#8E4FC9", "#fff"],
  "Esportes": ["#00A3E0", "#000"], "História": ["#2F5BEA", "#fff"],
};

const CSS = `
.contagem { --u: 1.8vmin; position: fixed; inset: 0; z-index: 5; pointer-events: none; display: grid; place-items: center;
            align-content: center; font-family: var(--fonte, system-ui, sans-serif);
            background: radial-gradient(ellipse at center, #000d 0%, #0008 50%, #0003 80%); animation: ct-entra .3s ease-out both; }
/* A contagem entra aos poucos, por baixo da animação de quem acertou, que sai ao mesmo tempo. */
@keyframes ct-entra { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .contagem { animation: none; } }
.contagem .cena { display: grid; justify-items: center; gap: calc(1.2 * var(--u)); position: relative; max-width: 96vw; }
.contagem .badge { border-radius: calc(.7 * var(--u)); padding: .25em .8em; font-size: calc(1.5 * var(--u)); font-weight: 800; }
.contagem .rot { font-size: calc(2.2 * var(--u)); font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: #fff;
                 text-shadow: 0 0 calc(2 * var(--u)) #000; text-align: center; }
.contagem .num { font-weight: 900; color: #fff; line-height: .9; font-variant-numeric: tabular-nums; }
@keyframes ct-pulso { 0% { transform: scale(1.22); } 60% { transform: scale(1); } 100% { transform: scale(.97); } }
@keyframes ct-piscar { 0%, 100% { opacity: 1; } 50% { opacity: .25; } }
@keyframes ct-bater { 0% { transform: scale(1.25); opacity: 1; } 70% { transform: scale(1); opacity: .85; } 100% { transform: scale(.96); opacity: .35; } }
@keyframes ct-brotar { from { transform: scale(0); } to { transform: scale(1); } }

/* Tema qualquer: a roleta, num canvas do tamanho da tela (arena-roleta.js). */
.contagem .roleta { position: absolute; inset: 0; }
.contagem .roleta canvas { width: 100%; height: 100%; display: block; }

/* Sem tema: o número gigante. */
.contagem .gigante .rot { font-size: clamp(1.2rem, 4.5vmin, 3.2rem); animation: ct-piscar 1s ease-in-out infinite; }
.contagem .gigante .num { font-size: clamp(6rem, 42vmin, 30rem); text-shadow: 0 0 6vmin #000, 0 0 3vmin var(--acento);
                          animation: ct-bater 1s ease-out both; }

/* Geografia: o globo girando, com o número por cima. */
.contagem .geo .globo { position: relative; width: calc(26 * var(--u)); aspect-ratio: 1; }
.contagem .geo svg { width: 100%; height: 100%; display: block; overflow: visible; }
.contagem .geo .mar { fill: #04170c; stroke: #00A84F; stroke-width: 2; }
.contagem .geo .lat { stroke: #00A84F; stroke-width: .8; opacity: .55; }
.contagem .geo .mer { fill: none; stroke: #00A84F; stroke-width: 1.1; transform-box: fill-box; transform-origin: center;
                      animation: ct-meridiano 4s ease-in-out infinite; }
@keyframes ct-meridiano { 0% { transform: scaleX(1); opacity: .15; } 50% { transform: scaleX(.04); opacity: 1; } 100% { transform: scaleX(1); opacity: .15; } }
.contagem .geo .pino { fill: var(--acento); transform-box: fill-box; transform-origin: 50% 100%; animation: ct-pino 1s ease-out infinite; }
@keyframes ct-pino { 0% { transform: translateY(-6px); } 30% { transform: translateY(0); } 45% { transform: translateY(-2px); } 60%, 100% { transform: none; } }
.contagem .geo .num { position: absolute; inset: 0; display: grid; place-items: center; font-size: calc(13 * var(--u));
                      text-shadow: 0 0 calc(2 * var(--u)) #000, 0 0 var(--u) #000; animation: ct-pulso 1s ease-out both; }

/* História: sempre em algarismos romanos (o zero é N, de nulla); cinco cenas, uma sorteada a cada contagem. */
.contagem .hist .num { letter-spacing: .06em; animation: ct-pulso 1s ease-out both; }
.contagem .hist svg { display: block; overflow: visible; height: auto; }
/* — Pirâmide em construção: uma fiada de blocos por segundo e o topo dourado no zero; o sol atravessa o céu. */
.contagem .hp .linha { display: flex; align-items: flex-end; gap: calc(3 * var(--u)); }
.contagem .hp svg { width: calc(30 * var(--u)); }
.contagem .hp .chao { fill: #2a2316; }
.contagem .hp .camada { stroke: #8a6a2a; stroke-width: .6; transform-box: fill-box; transform-origin: 50% 100%;
                        animation: ct-assentar .5s cubic-bezier(.2, 1.4, .4, 1) both; }
.contagem .hp .camada.a { fill: #E2BC6E; } .contagem .hp .camada.b { fill: #D4AC5B; }
@keyframes ct-assentar { from { transform: translateY(-140%); opacity: 0; } to { transform: none; opacity: 1; } }
.contagem .hp .topo { fill: #FFD100; filter: drop-shadow(0 0 3px #FFD100); transform-box: fill-box; transform-origin: 50% 100%;
                      animation: ct-assentar .5s cubic-bezier(.2, 1.4, .4, 1) calc(var(--atraso, 0s) + 6.6s) both; }
.contagem .hp .numbox { display: grid; justify-items: start; gap: calc(.6 * var(--u)); padding-bottom: var(--u); }
.contagem .hp .num { font-size: calc(12 * var(--u)); transform-origin: left bottom; text-shadow: 0 0 calc(2 * var(--u)) #2F5BEA; }
/* — Coliseu à noite: os sete arcos do térreo, acesos por tochas, apagam um por segundo. */
.contagem .hc svg { width: calc(40 * var(--u)); max-width: 94vw; }
.contagem .hc .pedra { fill: #CDB88E; } .contagem .hc .friso { fill: #9c8a64; }
.contagem .hc .vao, .contagem .hc .arco { fill: #14161c; }
.contagem .hc .arco { transition: fill .4s; }
.contagem .hc .arco.acesa { fill: #FFB347; filter: drop-shadow(0 0 2px #FFB347) drop-shadow(0 0 5px #ff8a00); }
.contagem .hc .num { font-size: calc(10 * var(--u)); letter-spacing: .08em; text-shadow: 0 0 calc(2 * var(--u)) #FFB347, 0 0 var(--u) #000; }
/* — Relógio de sol: a sombra passa pelas horas de VII a I e a hora da vez acende; o sol atravessa o céu. */
.contagem .hs .linha { display: flex; align-items: center; gap: calc(3 * var(--u)); }
.contagem .hs svg { width: calc(34 * var(--u)); }
.contagem .hs .mostrador { fill: #2b2f38; stroke: #2F5BEA; stroke-width: 1.5; }
.contagem .hs .raio { stroke: #A0A4AB55; stroke-width: .6; }
.contagem .hs .hora { font: 800 6.5px var(--fonte, sans-serif); fill: #A0A4AB; text-anchor: middle; dominant-baseline: central; transition: fill .3s; }
.contagem .hs .hora.agora { fill: #FFD100; }
.contagem .hs .gnomon { fill: #8b93a7; }
.contagem .hs .sombra { fill: #000; opacity: .85; transform-box: fill-box; transform-origin: 0% 50%; transition: transform .9s ease-in-out; }
.contagem .hs .astro { fill: #FFD100; filter: drop-shadow(0 0 4px #FFD100); }
.contagem .hs .romano { display: grid; justify-items: start; gap: calc(.5 * var(--u)); }
.contagem .hs .num { font-size: calc(11 * var(--u)); transform-origin: left center; text-shadow: 0 0 calc(2 * var(--u)) #2F5BEA; }
/* — Muralha da China: as torres acendem os faróis de fogo uma por segundo, como os sinais que corriam pela muralha. */
.contagem .hm svg { width: calc(50 * var(--u)); max-width: 94vw; }
.contagem .hm .serra { fill: #161b29; } .contagem .hm .serra2 { fill: #1e2537; }
.contagem .hm .muro { fill: none; stroke: #b49f72; stroke-width: 7; stroke-linejoin: round; stroke-linecap: round; }
.contagem .hm .ameias { fill: none; stroke: #CDB88E; stroke-width: 3; stroke-dasharray: 2.2 2; }
.contagem .hm .torre { fill: #CDB88E; stroke: #8a7650; stroke-width: .6; }
.contagem .hm .janela { fill: #14161c; }
.contagem .hm .farol { opacity: 0; transition: opacity .3s; }
.contagem .hm .farol.acesa { opacity: 1; }
.contagem .hm .chama { fill: #FFB347; filter: drop-shadow(0 0 2px #ff8a00) drop-shadow(0 0 5px #ff6a00); transform-box: fill-box;
                       transform-origin: 50% 100%; animation: ct-chama .35s ease-in-out infinite alternate; }
@keyframes ct-chama { from { transform: scale(.85, .9); } to { transform: scale(1.1, 1.15); } }
.contagem .hm .fumaca { fill: #8b93a7; transform-box: fill-box; transform-origin: center; animation: ct-fumaca 1.6s ease-out infinite; }
@keyframes ct-fumaca { from { transform: translateY(0) scale(.6); opacity: .7; } to { transform: translateY(-16px) scale(1.6); opacity: 0; } }
.contagem .hm .num { font-size: calc(10 * var(--u)); letter-spacing: .08em; text-shadow: 0 0 calc(2 * var(--u)) #ff8a00, 0 0 var(--u) #000; }
/* — Religiões do mundo: sete símbolos num anel que gira devagar; um acende a cada segundo; o número fica no centro.
     O "view-box" tem a origem no (0, 0) do desenho, que é o centro do anel. */
.contagem .hr .roda { position: relative; width: calc(30 * var(--u)); aspect-ratio: 1; }
.contagem .hr svg { width: 100%; height: 100%; }
.contagem .hr .giro { transform-box: view-box; transform-origin: 0 0; animation: ct-girar 28s linear infinite; }
@keyframes ct-girar { to { transform: rotate(360deg); } }
.contagem .hr .contra { transform-box: fill-box; transform-origin: center; animation: ct-girar 28s linear infinite reverse; }
.contagem .hr .aro { fill: none; stroke: #2F5BEA; stroke-width: .8; opacity: .6; }
.contagem .hr .disco { fill: #0b1230; stroke: #2F5BEA; stroke-width: 1; transition: fill .4s, stroke .4s; }
.contagem .hr .simbolo { fill: #A0A4AB; transition: fill .4s; }
.contagem .hr .simbolo .tra { fill: none; stroke: #A0A4AB; transition: stroke .4s; }
.contagem .hr .simbolo .furo { fill: #0b1230; }
.contagem .hr .acesa .disco { fill: #1c2a6b; stroke: #FFD100; }
.contagem .hr .acesa .simbolo { fill: #FFD100; filter: drop-shadow(0 0 2px #FFD100); }
.contagem .hr .acesa .simbolo .tra { stroke: #FFD100; }
.contagem .hr .acesa .simbolo .furo { fill: #1c2a6b; }
.contagem .hr .om { font: 700 9px "Nirmala UI", "Noto Sans Devanagari", "Mangal", sans-serif; text-anchor: middle; dominant-baseline: central; }
.contagem .hr .num { position: absolute; inset: 0; display: grid; place-items: center; font-size: calc(8 * var(--u));
                     text-shadow: 0 0 calc(2 * var(--u)) #2F5BEA, 0 0 var(--u) #000; }

/* Natureza: o broto cresce, uma folha a cada segundo, e floresce no zero. */
.contagem .nat .linha { display: flex; align-items: flex-end; gap: calc(2 * var(--u)); }
.contagem .nat .numbox { display: grid; justify-items: center; gap: calc(.6 * var(--u)); padding-bottom: calc(2 * var(--u)); }
.contagem .nat .num { font-size: calc(15 * var(--u)); text-shadow: 0 0 calc(2 * var(--u)) #000, 0 0 calc(1.4 * var(--u)) #8CC63F88;
                      animation: ct-pulso 1s ease-out both; }
.contagem .nat .planta { width: calc(17 * var(--u)); height: auto; display: block; overflow: visible; }
.contagem .nat .solo { fill: #3a2a1a; }
.contagem .nat .caule { fill: none; stroke: #8CC63F; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 110; stroke-dashoffset: 110;
                        animation: ct-crescer 6.6s ease-out var(--atraso, 0s) both; }
@keyframes ct-crescer { to { stroke-dashoffset: 0; } }
.contagem .nat .folha { transform-box: fill-box; animation: ct-brotar .5s cubic-bezier(.2, 1.5, .4, 1) both; }
.contagem .nat .folha.esq { transform-origin: 100% 60%; fill: #8CC63F; }
.contagem .nat .folha.dir { transform-origin: 0% 60%; fill: #5E9A28; }
.contagem .nat .flor { transform-box: fill-box; transform-origin: center;
                       animation: ct-brotar .6s cubic-bezier(.2, 1.6, .4, 1) calc(var(--atraso, 0s) + 6.6s) both; }

/* Artes e Pensamento: numa moldura, a pincelada passa e o número é pintado a cada segundo. */
.contagem .arte .moldura { padding: var(--u); background: #F7941D; border-radius: calc(.6 * var(--u));
                           box-shadow: inset 0 0 0 calc(.35 * var(--u)) #a85a07, 0 0 calc(4 * var(--u)) #F7941D44; }
.contagem .arte .tela { position: relative; width: calc(24 * var(--u)); aspect-ratio: 4 / 3; background: #F1E6D0; overflow: hidden;
                        box-shadow: inset 0 0 calc(1.6 * var(--u)) #0004; display: grid; place-items: center; }
.contagem .arte .pincel { position: absolute; left: 8%; right: 8%; top: 38%; height: 26%; border-radius: 40% 60% 55% 45%;
                          background: #F7941D55; transform-origin: left center; animation: ct-pincelar .45s ease-out both; }
@keyframes ct-pincelar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.contagem .arte svg { position: relative; width: 100%; height: 100%; display: block; }
.contagem .arte .num { font-family: var(--fonte, sans-serif); font-size: 62px; font-weight: 900; fill: #1a1208; fill-opacity: 0;
                       stroke: #1a1208; stroke-width: 1.6; stroke-linejoin: round; stroke-dasharray: 260; stroke-dashoffset: 260;
                       animation: ct-pintar .8s ease-out both; }
@keyframes ct-pintar { 60% { stroke-dashoffset: 0; fill-opacity: 0; } to { stroke-dashoffset: 0; fill-opacity: 1; } }

/* Cotidiano: o despertador, com o ponteiro dando a volta; nos 3 últimos segundos, ele treme. */
.contagem .coti .relogio { position: relative; width: calc(24 * var(--u)); }
.contagem .coti svg { width: 100%; height: auto; display: block; overflow: visible; }
.contagem .coti .corpo { fill: #E8412C; }
.contagem .coti .mostrador { fill: #101114; }
.contagem .coti .marca { stroke: #A0A4AB; stroke-width: 1.4; stroke-linecap: round; }
.contagem .coti .ponteiro { stroke: var(--acento); stroke-width: 2.6; stroke-linecap: round; }
.contagem .coti .num { position: absolute; left: 0; right: 0; top: 13%; bottom: 0; display: grid; place-items: center;
                       font-size: calc(9 * var(--u)); text-shadow: 0 0 var(--u) #000; animation: ct-pulso 1s ease-out both; }
.contagem.ultimos .coti .relogio { animation: ct-tremer .14s linear infinite; }
.contagem.ultimos .coti .sino { animation: ct-badalar .14s linear infinite; transform-box: fill-box; transform-origin: center; }
@keyframes ct-tremer { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-4deg) translateX(-.5vmin); } 75% { transform: rotate(4deg) translateX(.5vmin); } }
@keyframes ct-badalar { 50% { transform: scale(1.12); } }

/* Ciências: o átomo, com os elétrons em órbita e o número no núcleo, pulsando. */
.contagem .cien .atomo { position: relative; width: calc(28 * var(--u)); aspect-ratio: 1; }
.contagem .cien svg { width: 100%; height: 100%; display: block; overflow: visible; }
.contagem .cien .orbita { fill: none; stroke: #E4007C; stroke-width: 1.2; opacity: .8; }
.contagem .cien .eletron { fill: #F4F4F2; }
.contagem .cien .nucleo { fill: #E4007C; animation: ct-brilho 1s ease-out infinite; transform-box: fill-box; transform-origin: center; }
@keyframes ct-brilho { 0% { transform: scale(1.18); filter: drop-shadow(0 0 6px #E4007C); } 100% { transform: scale(1); filter: none; } }
.contagem .cien .num { position: absolute; inset: 0; display: grid; place-items: center; font-size: calc(8 * var(--u));
                       animation: ct-pulso 1s ease-out both; }

/* Entretenimento: a contagem do começo do filme, com a varredura, a cruz e a película. */
@property --ct-ang { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
.contagem .ent .pelicula { display: flex; gap: var(--u); align-items: stretch; background: #0e0a16; padding: var(--u);
                           border-radius: calc(.6 * var(--u)); box-shadow: 0 0 calc(4 * var(--u)) #8E4FC944; }
.contagem .ent .furos { width: calc(1.6 * var(--u));
                        background: repeating-linear-gradient(to bottom, transparent 0 calc(.9 * var(--u)), #2a2236 calc(.9 * var(--u)) calc(2.4 * var(--u)), transparent calc(2.4 * var(--u)) calc(3 * var(--u))); }
.contagem .ent .quadro { position: relative; width: calc(30 * var(--u)); aspect-ratio: 4 / 3; background: #1b1428; overflow: hidden;
                         display: grid; place-items: center; animation: ct-tremular .12s steps(2) infinite; }
@keyframes ct-tremular { 50% { filter: brightness(1.08); } }
.contagem .ent .anel { position: absolute; aspect-ratio: 1; border-radius: 50%; border: calc(.3 * var(--u)) solid #ffffff77; }
.contagem .ent .anel.a1 { width: 70%; } .contagem .ent .anel.a2 { width: 58%; }
.contagem .ent .cruz { position: absolute; inset: 0; }
.contagem .ent .cruz::before, .contagem .ent .cruz::after { content: ""; position: absolute; background: #ffffff55; }
.contagem .ent .cruz::before { left: 0; right: 0; top: 50%; height: calc(.2 * var(--u)); }
.contagem .ent .cruz::after { top: 0; bottom: 0; left: 50%; width: calc(.2 * var(--u)); }
.contagem .ent .varredura { position: absolute; width: 70%; aspect-ratio: 1; border-radius: 50%;
                            background: conic-gradient(#8E4FC9aa 0deg, #8E4FC9aa var(--ct-ang), transparent var(--ct-ang));
                            animation: ct-varrer-filme 1s linear infinite; }
@keyframes ct-varrer-filme { from { --ct-ang: 0deg; } to { --ct-ang: 360deg; } }
.contagem .ent .num { position: relative; font-size: calc(15 * var(--u)); text-shadow: 0 0 calc(1.4 * var(--u)) #000; }
.contagem .ent .riscos { position: absolute; inset: 0; animation: ct-riscos .3s steps(3) infinite;
                         background: linear-gradient(90deg, transparent 31%, #ffffff22 31.3%, transparent 31.6%),
                                     linear-gradient(90deg, transparent 72%, #ffffff18 72.2%, transparent 72.5%); }
@keyframes ct-riscos { 33% { transform: translateX(3%); } 66% { transform: translateX(-4%); } }

/* Esportes: cinco cenas, uma sorteada a cada contagem (não depende do subtema da pergunta). */
.contagem .esp svg { display: block; overflow: visible; height: auto; }
.contagem .esp .num { font-size: calc(10 * var(--u)); text-shadow: 0 0 calc(2 * var(--u)) #00A3E0, 0 0 var(--u) #000;
                      animation: ct-pulso 1s ease-out both; }
.contagem .esp .grito { font: 900 calc(3 * var(--u)) var(--fonte, sans-serif); color: var(--acento); letter-spacing: .06em;
                        text-transform: uppercase; opacity: 0; }
.contagem.fim .esp .grito { animation: ct-grito .6s cubic-bezier(.2, 1.6, .4, 1) both; }
@keyframes ct-grito { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: scale(1); } }
/* — Futebol: a bola tradicional passa de jogador em jogador, um passe por segundo; no zero, entra no gol e a rede balança. */
.contagem .ef svg { width: calc(56 * var(--u)); max-width: 94vw; }
.contagem .ef .grama { fill: #1d6b35; } .contagem .ef .listra { fill: #23783d; }
.contagem .ef .cal { fill: none; stroke: #ffffffcc; stroke-width: 1; }
.contagem .ef .rede { fill: url(#ct-fut-rede); stroke: #fff; stroke-width: 1.2; }
.contagem .ef .trajeto { fill: none; stroke: #ffffff40; stroke-width: 1; stroke-dasharray: 2 3; }
.contagem .ef .jog { fill: var(--acento); stroke: #000; stroke-width: 1; }
.contagem .ef .bola { transition: transform .55s cubic-bezier(.4, 0, .2, 1); }
.contagem .ef .couro { fill: #fff; stroke: #000; stroke-width: .7; }
.contagem .ef .gomo { fill: #111; }
.contagem .ef .costura { fill: none; stroke: #000; stroke-width: .45; }
.contagem .ef .giro-bola { animation: ct-rolar .55s linear infinite; transform-box: fill-box; transform-origin: center; }
@keyframes ct-rolar { to { transform: rotate(360deg); } }
.contagem.fim .ef .rede { animation: ct-balanca .35s ease-in-out 3; transform-box: fill-box; transform-origin: 0 50%; }
@keyframes ct-balanca { 50% { transform: scaleX(1.25); } }
/* — Vôlei: na areia, a bola cruza a rede a cada segundo, numa parábola, como num rali. */
.contagem .ev svg { width: calc(48 * var(--u)); max-width: 94vw; }
.contagem .ev .areia { fill: #d8b26a; }
.contagem .ev .poste { stroke: #cfd3da; stroke-width: 2.4; }
.contagem .ev .rede { fill: url(#ct-vol-rede); stroke: #fff; stroke-width: 1; }
.contagem .ev .vaivem { animation: ct-vaivem 2s linear infinite; }
@keyframes ct-vaivem { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(110px); } }
.contagem .ev .alto { animation: ct-alto 1s infinite; }
@keyframes ct-alto { 0% { transform: translateY(0); animation-timing-function: cubic-bezier(.2, .6, .4, 1); }
                     50% { transform: translateY(-52px); animation-timing-function: cubic-bezier(.6, 0, .8, .4); }
                     100% { transform: translateY(0); } }
.contagem .ev .sombra { fill: #0006; animation: ct-vaivem 2s linear infinite; }
/* — Basquete: o número no relógio de posse, em vermelho, em cima da tabela; a bola quica; no zero, a luz da tabela pisca. */
.contagem .eb svg { width: calc(30 * var(--u)); }
.contagem .eb .caixa { fill: #0c0c0e; stroke: #3a3d44; stroke-width: 1.2; }
.contagem .eb .num { font: 600 24px var(--mono, monospace); fill: #ff3b30; text-anchor: middle; dominant-baseline: central;
                     text-shadow: none; filter: drop-shadow(0 0 3px #ff3b30); animation: none; }
.contagem .eb .tabela { fill: #ffffff12; stroke: #F4F4F2; stroke-width: 1.6; }
.contagem .eb .luz { fill: #ff3b30; opacity: .15; }
.contagem.fim .eb .luz { animation: ct-buzina .25s steps(2) 6; opacity: 1; }
@keyframes ct-buzina { 50% { opacity: .2; } }
.contagem .eb .aro { fill: none; stroke: #F7941D; stroke-width: 2.6; }
.contagem .eb .rede { fill: none; stroke: #F4F4F2aa; stroke-width: .8; }
.contagem .eb .bola { animation: ct-quique 1s infinite; }
@keyframes ct-quique { 0%, 100% { transform: translateY(0); animation-timing-function: cubic-bezier(.45, 0, .9, .5); }
                       50% { transform: translateY(20px); animation-timing-function: cubic-bezier(.1, .5, .55, 1); } }
.contagem .eb .bola circle { fill: #E8741D; } .contagem .eb .bola path { fill: none; stroke: #3a1a05; stroke-width: .9; }
/* — Tênis: no saibro, visto de cima, a bola cruza a rede a cada segundo e deixa a marca onde quica. */
.contagem .et svg { width: calc(50 * var(--u)); max-width: 94vw; }
.contagem .et .saibro { fill: #c2603a; } .contagem .et .fora { fill: #a9512f; }
.contagem .et .lin { fill: none; stroke: #fff; stroke-width: 1.1; }
.contagem .et .rede { stroke: #F4F4F2; stroke-width: 2.4; stroke-dasharray: 1.2 1; }
.contagem .et .marca { fill: #8a3b1e; opacity: 0; transition: opacity .3s; }
.contagem .et .marca.feita { opacity: .9; }
.contagem .et .bola { transition: transform .8s cubic-bezier(.3, .1, .3, 1); }
.contagem .et .bola circle { fill: #d7f03c; stroke: #8aa01a; stroke-width: .6; animation: ct-voo 1s ease-in-out both;
                             transform-box: fill-box; transform-origin: center; }
@keyframes ct-voo { 0% { transform: scale(1); } 45% { transform: scale(1.7); } 85%, 100% { transform: scale(1); } }
/* — Automobilismo: as luzes vermelhas da largada acendem uma por segundo; no zero, ficam verdes e o carro arranca. */
.contagem .ea svg { width: calc(46 * var(--u)); max-width: 94vw; }
.contagem .ea .portico { fill: #111316; stroke: #2a2d33; stroke-width: 1; }
.contagem .ea .luz { fill: #2a0d0c; stroke: #000; stroke-width: 1; transition: fill .1s; }
.contagem .ea .luz.acesa { fill: #ff3b30; filter: drop-shadow(0 0 4px #ff3b30); }
.contagem .ea .luz.verde { fill: #3DDC84; filter: drop-shadow(0 0 5px #3DDC84); }
.contagem .ea .pista { fill: #1b1d22; } .contagem .ea .faixa-pista { stroke: #F4F4F2; stroke-width: 1.4; stroke-dasharray: 8 6; }
.contagem .ea .carro { transition: transform 1.1s cubic-bezier(.6, 0, .9, .4); animation: ct-tremor .08s linear infinite; }
.contagem.fim .ea .carro { transform: translateX(260px); animation: none; }
@keyframes ct-tremor { 50% { transform: translateY(.4px); } }


/* Entretenimento (2026-11-26): onze cenas, uma sorteada a cada contagem, sem olhar o subtema: o começo do filme (acima) e
   dez com som próprio (arena-suspense.js): claquete, pipoca, TV de tubo, toca-discos, violão, quadrinhos, mangá, cartas,
   fliperama e nave. Fontes próprias (Bangers, Permanent Marker, Press Start 2P e Dela Gothic One), carregadas por
   instalarCss(). */
@keyframes ct-en-sacudir { 0%, 100% { translate: 0 0; } 20% { translate: -1.2% .8%; } 40% { translate: 1.1% -.7%; }
                           60% { translate: -.8% -1%; } 80% { translate: .9% 1%; } }
@keyframes ct-en-piscar { 50% { opacity: 0; } }
@keyframes ct-en-girar { to { transform: rotate(360deg); } }
.contagem .en svg { display: block; overflow: visible; height: auto; max-width: 100%; }
.contagem .en .grito { font: 900 calc(3.2 * var(--u))/1 var(--fonte, sans-serif); color: #FFD100; letter-spacing: .06em; text-transform: uppercase;
                       opacity: 0; text-shadow: 0 0 calc(1.5 * var(--u)) #000; }
.contagem.fim .en .grito { animation: ct-grito .6s cubic-bezier(.2, 1.6, .4, 1) both; }

/* 1 · Claquete: a haste bate a cada segundo; o número é a tomada, escrito a giz. */
.contagem .en-claq .claq { width: calc(40 * var(--u)); max-width: 100%; display: grid; margin-top: calc(6 * var(--u)); filter: drop-shadow(0 calc(.8 * var(--u)) calc(2 * var(--u)) #000a); }
.contagem .en-claq .bracos { position: relative; height: calc(6.8 * var(--u)); }
.contagem .en-claq .braco { position: absolute; left: 0; right: 0; height: calc(3 * var(--u)); border-radius: calc(.35 * var(--u));
  box-shadow: inset 0 0 0 calc(.25 * var(--u)) #141218; }
.contagem .en-claq .fixo { bottom: 0; background: repeating-linear-gradient(115deg, #F4F4F2 0 calc(2 * var(--u)), #141218 calc(2 * var(--u)) calc(4 * var(--u))); }
.contagem .en-claq .movel { bottom: calc(3.3 * var(--u)); transform-origin: calc(1 * var(--u)) 100%;
  background: repeating-linear-gradient(65deg, #F4F4F2 0 calc(2 * var(--u)), #141218 calc(2 * var(--u)) calc(4 * var(--u)));
  animation: ct-en-claque 1s both; }
@keyframes ct-en-claque { 0% { transform: rotate(-13deg); animation-timing-function: cubic-bezier(.7, 0, 1, .6); }
  9% { transform: rotate(0); } 13% { transform: rotate(-1.5deg); } 17%, 50% { transform: rotate(0); animation-timing-function: ease-in-out; }
  100% { transform: rotate(-13deg); } }
.contagem.fim .en-claq .movel { animation: ct-en-claque-fim .12s ease-in both; }
@keyframes ct-en-claque-fim { from { transform: rotate(-13deg); } to { transform: rotate(0); } }
.contagem .en-claq .bracos::after { content: ""; position: absolute; z-index: 2; left: calc(.3 * var(--u)); bottom: calc(2.5 * var(--u));
  width: calc(1.6 * var(--u)); aspect-ratio: 1; border-radius: 50%; background: #A0A4AB; box-shadow: 0 0 0 calc(.25 * var(--u)) #141218; }
.contagem .en-claq .lousa { background: #17151c; border-radius: 0 0 calc(.8 * var(--u)) calc(.8 * var(--u)); padding: var(--u);
  display: grid; gap: calc(.6 * var(--u)); color: #F4F4F2; }
.contagem .en-claq .trio { display: grid; grid-template-columns: 1fr 1fr 1.8fr; gap: calc(.6 * var(--u)); }
.contagem .en-claq .duo { display: grid; grid-template-columns: 1.3fr 1fr; gap: calc(.6 * var(--u)); }
.contagem .en-claq .campo { border: calc(.2 * var(--u)) solid #F4F4F2aa; border-radius: calc(.3 * var(--u)); min-width: 0;
  padding: calc(.35 * var(--u)) calc(.6 * var(--u)); display: grid; align-content: start; }
.contagem .en-claq .campo span { font: 800 calc(1 * var(--u))/1.1 var(--fonte, sans-serif); letter-spacing: .14em; text-transform: uppercase; color: #A0A4AB; }
.contagem .en-claq .campo b { font: 400 calc(2.1 * var(--u))/1.25 "Permanent Marker", var(--fonte, sans-serif); white-space: nowrap; overflow: hidden; }
.contagem .en-claq .tomada { justify-items: center; }
.contagem .en-claq .tomada span { justify-self: start; }
.contagem .en-claq .tomada b.num { font: 400 calc(8 * var(--u))/1 "Permanent Marker", var(--fonte, sans-serif); overflow: visible; animation: ct-pulso 1s ease-out both; }
.contagem .en-claq .grito { font-family: "Permanent Marker", var(--fonte, sans-serif); font-weight: 400; font-size: calc(3.6 * var(--u)); text-transform: none; }

/* 2 · Pipoca: a cada segundo estoura mais pipoca (1, 2, 3… 7); no zero, transborda. */
.contagem .en-pip svg { width: calc(32 * var(--u)); }
.contagem .en-pip .sombra { fill: #0007; }
.contagem .en-pip .verm { fill: #E8412C; } .contagem .en-pip .branca { fill: #F4F4F2; }
.contagem .en-pip .aro { fill: #F4F4F2; stroke: #c9c4bd; stroke-width: .5; }
.contagem .en-pip .marca { font: 900 4.4px var(--fonte, sans-serif); fill: #E8412C; text-anchor: middle; letter-spacing: .3em; }
.contagem .en-pip .faixa { fill: #8E4FC9; }
.contagem .en-pip .num { font: 900 34px var(--fonte, sans-serif); fill: #fff; text-anchor: middle; dominant-baseline: central;
  transform-box: fill-box; transform-origin: center; animation: ct-pulso 1s ease-out both; }
.contagem .en-pip .grao { opacity: 0; fill: #FFF3D9; stroke: #D9B56C; stroke-width: .5; transform: translate(var(--x), var(--y)) rotate(var(--g)); }
.contagem .en-pip .grao .miolo { fill: #F2C14E; stroke: none; }
.contagem .en-pip .grao.visto { opacity: 1; }
.contagem .en-pip .grao.pula { animation: ct-en-pular .55s cubic-bezier(.3, 1.3, .5, 1) var(--d, 0s) both; }
@keyframes ct-en-pular { 0% { opacity: 0; transform: translate(var(--x), 76px) scale(.4); } 20% { opacity: 1; }
  55% { transform: translate(var(--x), calc(var(--y) - 16px)) rotate(var(--g)); } 100% { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--g)); } }
.contagem .en-pip .sobra { opacity: 0; }
.contagem.fim .en-pip .sobra { animation: ct-en-transbordar 1s var(--d) both; }
@keyframes ct-en-transbordar { 0% { opacity: 0; transform: translate(60px, 58px) scale(.5); animation-timing-function: cubic-bezier(.2, .6, .4, 1); }
  12% { opacity: 1; } 45% { transform: translate(var(--mx), var(--my)) rotate(40deg); animation-timing-function: cubic-bezier(.5, 0, .9, .5); }
  100% { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--g)); } }

/* 3 · TV de tubo: troca de canal a cada segundo (barras de cor, chuvisco, padrão de teste…); no zero, no ar. */
.contagem .en-tv .tv { width: calc(44 * var(--u)); max-width: 100%; display: grid; justify-items: center; }
.contagem .en-tv .antena { position: relative; width: 40%; height: calc(7 * var(--u)); transform-origin: 50% 100%; animation: ct-en-ajeitar .6s ease-out both; }
@keyframes ct-en-ajeitar { 30% { transform: rotate(-5deg); } 65% { transform: rotate(3deg); } 100% { transform: none; } }
.contagem .en-tv .vara { position: absolute; left: 50%; bottom: calc(.6 * var(--u)); width: calc(.35 * var(--u)); height: calc(8.5 * var(--u));
  margin-left: calc(-.175 * var(--u)); border-radius: 99px; background: #cfd3da; transform-origin: 50% 100%; }
.contagem .en-tv .vara.e { rotate: -34deg; } .contagem .en-tv .vara.d { rotate: 26deg; }
.contagem .en-tv .vara::before { content: ""; position: absolute; top: calc(-.4 * var(--u)); left: 50%; width: calc(.9 * var(--u)); aspect-ratio: 1;
  margin-left: calc(-.45 * var(--u)); border-radius: 50%; background: #cfd3da; }
.contagem .en-tv .cupula { position: absolute; left: 50%; bottom: 0; width: calc(6 * var(--u)); height: calc(2.4 * var(--u)); margin-left: calc(-3 * var(--u));
  border-radius: 50% 50% 0 0 / 100% 100% 0 0; background: #2a2730; }
.contagem .en-tv .movel { width: 100%; display: grid; grid-template-columns: 1fr calc(7 * var(--u)); gap: calc(1.2 * var(--u)); padding: calc(1.4 * var(--u));
  border-radius: calc(1.8 * var(--u)); background: repeating-linear-gradient(90deg, #0000 0 calc(.9 * var(--u)), #00000016 calc(.9 * var(--u)) calc(1.3 * var(--u))),
  linear-gradient(180deg, #8a5a34, #5d3a20); box-shadow: inset 0 0 0 calc(.3 * var(--u)) #3d2614, 0 var(--u) calc(3 * var(--u)) #000a; }
.contagem .en-tv .moldura { background: #1b1a1f; border-radius: calc(1.6 * var(--u)); padding: var(--u); box-shadow: inset 0 0 0 calc(.35 * var(--u)) #34313b; }
.contagem .en-tv .tela-tv { position: relative; aspect-ratio: 4 / 3; border-radius: 10% / 13%; overflow: hidden; background: #0c0c0e;
  display: grid; place-items: center; isolation: isolate; }
.contagem .en-tv .canal, .contagem .en-tv .chuvisco, .contagem .en-tv .estalo, .contagem .en-tv .vidro { position: absolute; inset: 0; display: none; }
.contagem .en-tv [data-canal="barras"] .c-barras, .contagem .en-tv [data-canal="teste"] .c-teste, .contagem .en-tv [data-canal="rolando"] .c-rolando,
.contagem .en-tv [data-canal="noticias"] .c-noticias, .contagem .en-tv [data-canal="noar"] .c-noar, .contagem .en-tv [data-canal="chuvisco"] .chuvisco,
.contagem .en-tv .estalo, .contagem .en-tv .vidro { display: block; }
.contagem .en-tv .c-barras { background:
  linear-gradient(90deg, #c0c0c0 0 14.28%, #c0c000 0 28.57%, #00c0c0 0 42.86%, #00c000 0 57.14%, #c000c0 0 71.43%, #c00000 0 85.71%, #0000c0 0) 0 0 / 100% 67% no-repeat,
  linear-gradient(90deg, #0000c0 0 14.28%, #131313 0 28.57%, #c000c0 0 42.86%, #131313 0 57.14%, #00c0c0 0 71.43%, #131313 0 85.71%, #c0c0c0 0) 0 72.8% / 100% 8% no-repeat,
  linear-gradient(90deg, #00214c 0 17.8%, #fff 0 35.7%, #32006a 0 53.5%, #131313 0) 0 100% / 100% 25% no-repeat; }
.contagem .en-tv .c-teste { background:
  radial-gradient(circle at 50% 50%, #0000 0 26%, #F4F4F2 26.5% 28%, #0000 28.5%),
  linear-gradient(90deg, #0000 49.6%, #F4F4F2aa 49.6% 50.4%, #0000 50.4%), linear-gradient(0deg, #0000 49.4%, #F4F4F2aa 49.4% 50.6%, #0000 50.6%),
  repeating-linear-gradient(90deg, #ffffff38 0 1px, #0000 1px 12.5%), repeating-linear-gradient(0deg, #ffffff38 0 1px, #0000 1px 16.66%),
  linear-gradient(90deg, #26262b, #4a4a52 50%, #26262b); }
.contagem .en-tv .c-rolando { overflow: hidden; }
.contagem .en-tv .c-rolando::before { content: ""; position: absolute; left: 0; right: 0; top: -100%; height: 200%;
  background: repeating-linear-gradient(180deg, #000 0 4.5%, #2F5BEA 4.5% 20%, #8E4FC9 20% 35%, #F7941D 35% 50%); animation: ct-en-rolar .7s linear infinite; }
@keyframes ct-en-rolar { to { transform: translateY(50%); } }
.contagem .en-tv .c-noticias { background: radial-gradient(ellipse at 50% 30%, #2F5BEA, #0b1a4d 70%); }
.contagem .en-tv .aovivo { position: absolute; left: 9%; top: 10%; background: #E8412C; color: #fff; font: 800 calc(1.2 * var(--u))/1 var(--fonte, sans-serif);
  padding: .35em .5em .2em; border-radius: .2em; letter-spacing: .06em; }
.contagem .en-tv .letreiro { position: absolute; left: 0; right: 0; bottom: 10%; height: 15%; background: #F4F4F2; overflow: hidden; display: flex; align-items: center; }
.contagem .en-tv .letreiro span { white-space: nowrap; padding-left: 100%; font: 800 calc(1.25 * var(--u))/1 var(--fonte, sans-serif); color: #111; animation: ct-en-letreiro 5s linear infinite; }
@keyframes ct-en-letreiro { to { transform: translateX(-100%); } }
.contagem .en-tv .c-noar { background: radial-gradient(circle at 50% 18%, #ffffff40, #0000 55%), linear-gradient(160deg, #8E4FC9, #3a1466); }
.contagem .en-tv .chuvisco, .contagem .en-tv .estalo {
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='r'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='2.4' intercept='-.7'/%3E%3CfeFuncG type='linear' slope='2.4' intercept='-.7'/%3E%3CfeFuncB type='linear' slope='2.4' intercept='-.7'/%3E%3CfeFuncA type='linear' slope='0' intercept='1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23r)'/%3E%3C/svg%3E") 0 0 / calc(14 * var(--u)) calc(14 * var(--u));
  animation: ct-en-chiar .24s steps(1) infinite; }
@keyframes ct-en-chiar { 0% { background-position: 0 0; } 25% { background-position: calc(-5 * var(--u)) calc(3 * var(--u)); }
  50% { background-position: calc(4 * var(--u)) calc(-6 * var(--u)); } 75% { background-position: calc(-2 * var(--u)) calc(7 * var(--u)); } }
.contagem .en-tv .estalo { z-index: 1; opacity: 0; animation: ct-en-chiar .24s steps(1) infinite, ct-en-estalo .32s ease-out both; }
@keyframes ct-en-estalo { 0%, 45% { opacity: 1; } 100% { opacity: 0; } }
.contagem .en-tv .osd { position: absolute; z-index: 3; top: 10%; right: 10%; font: 600 calc(1.5 * var(--u))/1 var(--mono, monospace); color: #3DDC84;
  text-shadow: 0 0 calc(.6 * var(--u)) #3DDC84; }
.contagem .en-tv .num { position: relative; z-index: 2; font-size: calc(12 * var(--u));
  text-shadow: 0 0 calc(.8 * var(--u)) #000, 0 0 calc(2 * var(--u)) #000c; animation: ct-pulso 1s ease-out both; }
.contagem .en-tv .vidro { z-index: 4; background: repeating-linear-gradient(180deg, #0000 0 2px, #00000038 2px 3px),
  radial-gradient(ellipse at 28% 18%, #ffffff26, #0000 45%), radial-gradient(ellipse at center, #0000 58%, #000a 100%); }
.contagem .en-tv .painel { display: grid; align-content: start; justify-items: center; gap: calc(1.2 * var(--u)); padding-top: calc(.6 * var(--u)); }
.contagem .en-tv .botao { position: relative; width: calc(4.6 * var(--u)); aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #e9e6ee, #8b8794 70%); box-shadow: 0 0 0 calc(.3 * var(--u)) #2a2730, 0 calc(.3 * var(--u)) calc(.6 * var(--u)) #0008;
  transform: rotate(var(--giro, 0deg)); transition: transform .25s cubic-bezier(.3, 1.6, .5, 1); }
.contagem .en-tv .botao::after { content: ""; position: absolute; left: 50%; top: 8%; width: calc(.5 * var(--u)); height: 38%; margin-left: calc(-.25 * var(--u));
  background: #2a2730; border-radius: 99px; }
.contagem .en-tv .botao.b2 { width: calc(3.4 * var(--u)); }
.contagem .en-tv .grade-som { width: 100%; height: calc(7 * var(--u)); border-radius: calc(.6 * var(--u));
  background: repeating-linear-gradient(0deg, #2a1a10 0 calc(.45 * var(--u)), #b98a5a40 calc(.45 * var(--u)) calc(.9 * var(--u))); }
.contagem .en-tv .pes { display: flex; justify-content: space-between; width: 78%; }
.contagem .en-tv .pes i { width: var(--u); height: calc(2.2 * var(--u)); background: #3d2614; border-radius: 0 0 calc(.4 * var(--u)) calc(.4 * var(--u)); }
.contagem .en-tv .pes i:first-child { rotate: 12deg; } .contagem .en-tv .pes i:last-child { rotate: -12deg; }
.contagem .en-tv .grito { color: #fff; background: #E8412C; padding: .25em .6em .1em; border-radius: .25em; text-shadow: none; box-shadow: 0 0 calc(2 * var(--u)) #E8412C; }

/* 4 · Toca-discos: batida de 120 por minuto, o braço chega ao disco; nos três últimos, o DJ arranha o vinil. */
.contagem .en-vin .linha { display: flex; align-items: center; gap: calc(2.4 * var(--u)); }
.contagem .en-vin svg { width: calc(38 * var(--u)); }
.contagem .en-vin .num { font-size: calc(13 * var(--u)); text-shadow: 0 0 calc(2 * var(--u)) #8E4FC9, 0 0 var(--u) #000; animation: ct-en-batida 1s ease-out both; }
@keyframes ct-en-batida { 0% { transform: scale(1.25); } 15% { transform: scale(1); } 50% { transform: scale(1.1); } 65%, 100% { transform: scale(1); } }
.contagem .en-vin .base { fill: #141218; stroke: #2A2D33; stroke-width: 1; }
.contagem .en-vin .prato { fill: #2a2730; }
.contagem .en-vin .estrobo { fill: none; stroke: #c9c4d3; stroke-width: 1.4; stroke-dasharray: 1 2.1; }
.contagem .en-vin .disco { fill: #0b0a0d; }
.contagem .en-vin .sulco { fill: none; stroke: #ffffff14; stroke-width: .5; }
.contagem .en-vin .selo { fill: #8E4FC9; }
.contagem .en-vin .selo-txt { font: 800 3.4px var(--fonte, sans-serif); fill: #fff; text-anchor: middle; dominant-baseline: central; letter-spacing: .08em; }
.contagem .en-vin .eixo { fill: #d9d6df; }
.contagem .en-vin .brilho { fill: #ffffff10; }
.contagem .en-vin .gira { animation: ct-en-girar 1.8s linear infinite; }
.contagem.ultimos .en-vin .arranha { animation: ct-en-arranhar 1s ease-in-out both; }
@keyframes ct-en-arranhar { 0% { transform: rotate(0); } 12% { transform: rotate(-38deg); } 25% { transform: rotate(8deg); } 40% { transform: rotate(-30deg); }
  55% { transform: rotate(0); } 62% { transform: rotate(-38deg); } 75% { transform: rotate(8deg); } 88% { transform: rotate(-30deg); } 100% { transform: rotate(0); } }
.contagem .en-vin .braco { transition: transform .5s cubic-bezier(.4, 0, .2, 1); }
.contagem .en-vin .haste { fill: none; stroke: #d9d6df; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.contagem .en-vin .pivo { fill: #2a2730; stroke: #d9d6df; stroke-width: 1.2; }
.contagem .en-vin .contrapeso { fill: #3a3640; }
.contagem .en-vin .capsula { fill: #F4F4F2; }
.contagem .en-vin .trilho { fill: #0b0a0d; } .contagem .en-vin .pitch { fill: #A0A4AB; }
.contagem .en-vin .start { fill: #2a2730; stroke: #3a3640; }
.contagem .en-vin .led { fill: #5a1a14; }
.contagem.fim .en-vin .led { fill: #3DDC84; filter: drop-shadow(0 0 2px #3DDC84); }

/* 5 · Violão: afinando, uma corda solta por segundo (Mi, Lá, Ré, Sol, Si, Mi), harmônicos no 1 e o acorde de bossa no zero. */
.contagem .en-vio svg { width: calc(46 * var(--u)); filter: drop-shadow(0 var(--u) calc(2 * var(--u)) #000a); }
.contagem .en-vio .tampo { fill: #E3BF83; }
.contagem .en-vio .filete { fill: none; stroke: #3a2414; stroke-width: 1.8; }
.contagem .en-vio .filete2 { fill: none; stroke: #f1e2c4; stroke-width: .6; }
.contagem .en-vio .veio { fill: none; stroke: #b8894d; stroke-width: .35; opacity: .5; }
.contagem .en-vio .boca { fill: #120c08; }
.contagem .en-vio .anel { fill: none; stroke: #3a2414; }
.contagem .en-vio .mosaico-a { fill: none; stroke: #2f6e46; stroke-width: 2.6; stroke-dasharray: 1.1 1.1; }
.contagem .en-vio .mosaico-b { fill: none; stroke: #a8442c; stroke-width: 2.6; stroke-dasharray: 1.1 1.1; stroke-dashoffset: 1.1; }
.contagem .en-vio .escala { fill: #1f1714; }
.contagem .en-vio .traste { stroke: #c9c4bd; stroke-width: 1.1; }
.contagem .en-vio .cavalete { fill: #4a2a1a; } .contagem .en-vio .rastilho { fill: #EFE6CF; }
.contagem .en-vio .num { font: 900 32px var(--fonte, sans-serif); fill: #F4F4F2; text-anchor: middle; dominant-baseline: central; filter: drop-shadow(0 0 3px #8E4FC9);
  transform-box: fill-box; transform-origin: center; animation: ct-pulso 1s ease-out both; }
.contagem .en-vio .fio { stroke: #EDE6DA; }
.contagem .en-vio .bordao .fio { stroke: #C9B07A; }
.contagem .en-vio .vib { fill: #FFD10066; opacity: 0; transform-box: fill-box; transform-origin: center; }
.contagem .en-vio .corda.toca .vib { animation: ct-en-vibra 1.4s ease-out var(--d, 0s) both; }
@keyframes ct-en-vibra { 0% { opacity: 1; transform: scaleY(1); } 100% { opacity: 0; transform: scaleY(.15); } }
.contagem .en-vio .corda.toca .fio { animation: ct-en-acende 1.4s ease-out var(--d, 0s) both; }
@keyframes ct-en-acende { 0% { stroke: #FFD100; } }
.contagem .en-vio .corda.harm .vib { fill: #00E5FF66; }
.contagem .en-vio .corda.harm .fio { animation-name: ct-en-acende-h; }
@keyframes ct-en-acende-h { 0% { stroke: #00E5FF; } }
.contagem .en-vio .afinador { display: flex; align-items: center; gap: var(--u); background: #101114; border: calc(.2 * var(--u)) solid #2A2D33;
  border-radius: var(--u); padding: calc(.5 * var(--u)) calc(1.2 * var(--u)); color: #F4F4F2; }
.contagem .en-vio .mostrador { position: relative; width: calc(5 * var(--u)); height: calc(2.6 * var(--u)); overflow: hidden; }
.contagem .en-vio .mostrador::before { content: ""; position: absolute; inset: 0 0 -100% 0; border-radius: 50%; border: calc(.2 * var(--u)) solid #A0A4AB; }
.contagem .en-vio .agulha { position: absolute; left: 50%; bottom: 0; width: calc(.25 * var(--u)); height: 92%; margin-left: calc(-.125 * var(--u));
  background: #3DDC84; transform-origin: 50% 100%; animation: ct-en-afinar .8s cubic-bezier(.3, 1.4, .5, 1) both; }
@keyframes ct-en-afinar { 0% { transform: rotate(-50deg); background: #E8412C; } 60% { background: #E8412C; } 100% { transform: rotate(0); background: #3DDC84; } }
.contagem .en-vio .nota { font: 900 calc(2.6 * var(--u))/1 var(--fonte, sans-serif); min-width: calc(4 * var(--u)); }
.contagem .en-vio .qual { font: 700 calc(1.3 * var(--u))/1 var(--fonte, sans-serif); color: #A0A4AB; text-transform: uppercase; letter-spacing: .08em; }
.contagem.fim .en-vio .nota { color: #FFD100; }

/* 6 · Quadrinhos: um balão de explosão e uma onomatopeia por segundo; no zero, KABUM! */
.contagem .en-hq .painel-hq { position: relative; width: calc(42 * var(--u)); max-width: 100%; aspect-ratio: 16 / 10; overflow: hidden;
  border: calc(.6 * var(--u)) solid #111; background: #FFD100; display: grid; place-items: center; box-shadow: calc(.8 * var(--u)) calc(.8 * var(--u)) 0 #111; }
.contagem .en-hq .painel-hq.treme { animation: ct-en-sacudir .3s linear both; }
.contagem.fim .en-hq .painel-hq { animation: ct-en-sacudir .25s linear 3; }
.contagem .en-hq .retic { position: absolute; inset: 0; background: radial-gradient(circle, #F7941D 0 34%, transparent 37%) 0 0 / calc(1.2 * var(--u)) calc(1.2 * var(--u));
  -webkit-mask: radial-gradient(ellipse at center, transparent 22%, #000 80%); mask: radial-gradient(ellipse at center, transparent 22%, #000 80%); }
.contagem .en-hq .raios { position: absolute; inset: -40%; background: repeating-conic-gradient(#fff9 0 4deg, transparent 4deg 13deg);
  -webkit-mask: radial-gradient(circle, transparent 16%, #000 40%); mask: radial-gradient(circle, transparent 16%, #000 40%); transition: transform .3s ease-out; }
.contagem .en-hq .legenda { position: absolute; z-index: 3; left: var(--u); top: var(--u); background: #FFF6D5; border: calc(.3 * var(--u)) solid #111; color: #111;
  font: 400 calc(1.9 * var(--u))/1 "Bangers", var(--fonte, sans-serif); letter-spacing: .06em; padding: .35em .6em .25em; }
.contagem .en-hq .estouro { position: absolute; width: 60%; aspect-ratio: 1; }
.contagem .en-hq .estouro.pop { animation: ct-en-estourar .45s cubic-bezier(.2, 1.6, .4, 1) both; }
@keyframes ct-en-estourar { from { transform: scale(.15) rotate(-30deg); } to { transform: none; } }
.contagem .en-hq .estouro .som { fill: #111; transform: translate(3px, 3px); }
.contagem .en-hq .estouro .est { fill: var(--cor, #fff); stroke: #111; stroke-width: 2.4; stroke-linejoin: round; }
.contagem .en-hq .num { position: relative; z-index: 2; font: 400 calc(14 * var(--u))/1 "Bangers", var(--fonte, sans-serif); color: #fff; letter-spacing: .02em; padding-top: .08em;
  --o: calc(.5 * var(--u)); --e: calc(.36 * var(--u));
  text-shadow: var(--o) 0 #111, calc(-1 * var(--o)) 0 #111, 0 var(--o) #111, 0 calc(-1 * var(--o)) #111, var(--e) var(--e) #111,
    calc(-1 * var(--e)) var(--e) #111, var(--e) calc(-1 * var(--e)) #111, calc(-1 * var(--e)) calc(-1 * var(--e)) #111, var(--u) var(--u) 0 #E8412C;
  animation: ct-pulso 1s ease-out both; }
.contagem .en-hq .onoma { position: absolute; z-index: 3; font: 400 calc(5.2 * var(--u))/1 "Bangers", var(--fonte, sans-serif); color: #E8412C; letter-spacing: .04em;
  --o: calc(.32 * var(--u)); transform: rotate(var(--rot, 0deg));
  text-shadow: var(--o) 0 #111, calc(-1 * var(--o)) 0 #111, 0 var(--o) #111, 0 calc(-1 * var(--o)) #111, var(--o) var(--o) #111,
    calc(-1 * var(--o)) var(--o) #111, var(--o) calc(-1 * var(--o)) #111, calc(-1 * var(--o)) calc(-1 * var(--o)) #111, calc(.7 * var(--u)) calc(.7 * var(--u)) 0 #111; }
.contagem .en-hq .onoma.pop { animation: ct-en-onoma .4s cubic-bezier(.2, 1.7, .4, 1) both; }
@keyframes ct-en-onoma { from { transform: scale(0) rotate(calc(var(--rot, 0deg) - 25deg)); } to { transform: rotate(var(--rot, 0deg)); } }

/* 7 · Mangá: linhas de ação vibrando, o número em close e o numeral japonês no carimbo; no 3, 2, 1 os olhos se estreitam. */
.contagem .en-manga .pagina { width: calc(38 * var(--u)); max-width: 100%; display: grid; gap: calc(.9 * var(--u)); padding: calc(.9 * var(--u));
  background: #F7F5F0; box-shadow: 0 0 calc(3 * var(--u)) #0008; }
.contagem .en-manga .quadro { position: relative; overflow: hidden; border: calc(.45 * var(--u)) solid #111; }
.contagem .en-manga .tira { aspect-ratio: 4 / 1; background: radial-gradient(circle, #0002 30%, transparent 34%) 0 0 / calc(.7 * var(--u)) calc(.7 * var(--u)), #F7F5F0; }
.contagem .en-manga .tira svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.contagem .en-manga .principal { aspect-ratio: 16 / 10; display: grid; place-items: center; background: #F7F5F0; }
.contagem .en-manga .tom { position: absolute; inset: 0; background: radial-gradient(circle, #0005 32%, transparent 36%) 0 0 / calc(.8 * var(--u)) calc(.8 * var(--u));
  -webkit-mask: radial-gradient(ellipse at center, transparent 45%, #000 95%); mask: radial-gradient(ellipse at center, transparent 45%, #000 95%); }
.contagem .en-manga .focos { position: absolute; inset: 0; width: 100%; height: 100%; }
.contagem .en-manga .foco { fill: #111; }
.contagem .en-manga .foco.a { animation: ct-en-vaivem .14s steps(1) infinite; }
.contagem .en-manga .foco.b { animation: ct-en-vaivem .14s steps(1) -.07s infinite; }
@keyframes ct-en-vaivem { 50% { opacity: 0; } }
.contagem .en-manga .num { position: relative; font: 400 calc(14 * var(--u))/1 "Dela Gothic One", var(--fonte, sans-serif); color: #111;
  --o: calc(.8 * var(--u)); --e: calc(.57 * var(--u)); --c: #F7F5F0;
  text-shadow: var(--o) 0 var(--c), calc(-1 * var(--o)) 0 var(--c), 0 var(--o) var(--c), 0 calc(-1 * var(--o)) var(--c), var(--e) var(--e) var(--c),
    calc(-1 * var(--e)) var(--e) var(--c), var(--e) calc(-1 * var(--e)) var(--c), calc(-1 * var(--e)) calc(-1 * var(--e)) var(--c);
  animation: ct-en-zoom .45s cubic-bezier(.15, 1.1, .3, 1) both; }
@keyframes ct-en-zoom { from { transform: scale(2.4); opacity: 0; } 40% { opacity: 1; } to { transform: scale(1); } }
.contagem .en-manga .hanko { position: absolute; right: 5%; bottom: 8%; width: calc(5.4 * var(--u)); aspect-ratio: 1; display: grid; place-items: center;
  background: #C8102E; color: #F7F5F0; border-radius: calc(.6 * var(--u)); font: 400 calc(3.4 * var(--u))/1 "Dela Gothic One", serif; rotate: -6deg; }
.contagem .en-manga .hanko.carimba { animation: ct-en-carimbo .35s cubic-bezier(.3, 1.6, .5, 1) both; }
@keyframes ct-en-carimbo { from { transform: scale(1.8); opacity: 0; } to { transform: none; opacity: 1; } }
.contagem .en-manga .sfx { position: absolute; left: 6%; top: 8%; font: 400 calc(5 * var(--u))/1 "Dela Gothic One", var(--fonte, sans-serif); color: #F7F5F0; rotate: -10deg; opacity: 0;
  --o: calc(.4 * var(--u)); text-shadow: var(--o) 0 #8E4FC9, calc(-1 * var(--o)) 0 #8E4FC9, 0 var(--o) #8E4FC9, 0 calc(-1 * var(--o)) #8E4FC9; }
.contagem.fim .en-manga .sfx { animation: ct-grito .5s cubic-bezier(.2, 1.6, .4, 1) both; }
.contagem.ultimos .en-manga .principal { animation: ct-en-sacudir .16s linear infinite; }
.contagem.fim .en-manga .principal { background: #111; animation: none; }
.contagem.fim .en-manga .foco { fill: #F7F5F0; }
.contagem.fim .en-manga .tom { opacity: 0; }
.contagem.fim .en-manga .num { color: #F7F5F0; --c: #111; }
.contagem .en-manga .olho-in, .contagem .en-manga .sobrancelha { transition: transform .25s ease-out; }
.contagem.ultimos .en-manga .olho-in { transform: scaleY(.62); }
.contagem.ultimos .en-manga .sobrancelha { transform: translateY(3px) rotate(4deg); }
.contagem.fim .en-manga .olho-in { transform: scaleY(1.06); }
.contagem.fim .en-manga .sobrancelha { transform: translateY(-2px); }

/* 8 · Cartas: uma carta dada por segundo, do 7 ao Ás; no zero, o curinga. */
.contagem .en-cartas svg { width: calc(50 * var(--u)); }
.contagem .en-cartas .num { font-size: calc(10 * var(--u)); text-shadow: 0 0 calc(2 * var(--u)) #8E4FC9, 0 0 var(--u) #000; animation: ct-pulso 1s ease-out both; }
.contagem .en-cartas .borda-mesa { fill: #3a2416; } .contagem .en-cartas .feltro { fill: #0f5e3c; }
.contagem .en-cartas .risco { fill: none; stroke: #ffffff1c; stroke-width: .8; }
.contagem .en-cartas .face { fill: #FBFAF7; stroke: #0003; stroke-width: .4; }
.contagem .en-cartas .rank { font: 800 6.6px var(--fonte, sans-serif); text-anchor: middle; dominant-baseline: central; }
.contagem .en-cartas .monte { filter: drop-shadow(0 1px 1px #0008); }
.contagem .en-cartas .carta { display: none; transform: translate(var(--x), var(--y)) rotate(var(--g)); filter: drop-shadow(0 1px 1.2px #0008); }
.contagem .en-cartas .carta.dada { display: inline; }
.contagem .en-cartas .carta.nova { animation: ct-en-dar .42s cubic-bezier(.2, .8, .3, 1) both; }
@keyframes ct-en-dar { from { transform: translate(34px, 58px) rotate(-30deg); } }
.contagem .en-cartas .curinga { display: none; transform: translate(138px, 52px) scale(1.14); filter: drop-shadow(0 0 4px #FFD100); }
.contagem.fim .en-cartas .curinga { display: inline; animation: ct-en-curinga .6s cubic-bezier(.2, 1.3, .4, 1) both; }
@keyframes ct-en-curinga { from { transform: translate(34px, 58px) rotate(-40deg) scale(.9); } }
.contagem .en-cartas .cur { font: 800 3.4px var(--fonte, sans-serif); fill: #8E4FC9; text-anchor: middle; letter-spacing: .14em; }

/* 9 · Fliperama: a tela de “Continuar?” do fliperama; no zero, entra a ficha e é START. */
.contagem .en-arc .crt { position: relative; width: calc(40 * var(--u)); max-width: 100%; aspect-ratio: 4 / 3; border-radius: calc(2.4 * var(--u)); overflow: hidden;
  background: radial-gradient(ellipse at center, #1a1328 0%, #07060b 75%);
  box-shadow: 0 0 0 calc(.9 * var(--u)) #1b1922, 0 0 0 calc(1.3 * var(--u)) #8E4FC9, 0 0 calc(5 * var(--u)) #8E4FC955;
  display: grid; grid-template-rows: auto auto 1fr auto auto; justify-items: center; align-items: center;
  padding: calc(1.6 * var(--u)) calc(1.8 * var(--u)); font-family: "Press Start 2P", var(--mono, monospace); color: #F4F4F2; text-align: center; }
.contagem .en-arc .placar { justify-self: stretch; display: flex; justify-content: space-between; gap: var(--u); font-size: calc(1.1 * var(--u)); color: #00E5FF; }
.contagem .en-arc .placar .hi { color: #E8412C; }
.contagem .en-arc .placar b { color: #F4F4F2; font-weight: 400; }
.contagem .en-arc .pergunta, .contagem .en-arc .start { grid-row: 2; grid-column: 1; font-size: calc(2.3 * var(--u)); color: #FFD100; margin-top: calc(1.2 * var(--u)); }
.contagem .en-arc .start { display: none; color: #3DDC84; animation: ct-en-piscar .25s steps(1) infinite; }
.contagem .en-arc .num { grid-row: 3; font: 400 calc(10 * var(--u))/1 "Press Start 2P", var(--mono, monospace); text-shadow: calc(.6 * var(--u)) calc(.6 * var(--u)) 0 #8E4FC9;
  animation: ct-pulso 1s steps(4, end) both; }
.contagem .en-arc .robo { grid-row: 4; width: calc(6 * var(--u)); shape-rendering: crispEdges; }
.contagem .en-arc .ficha { grid-row: 5; display: grid; gap: calc(.7 * var(--u)); font-size: calc(1.15 * var(--u)); }
.contagem .en-arc .insira { animation: ct-en-piscar 1s steps(1) infinite; }
.contagem .en-arc .cred1, .contagem .en-arc .feliz { display: none; }
.contagem.fim .en-arc .cred0, .contagem.fim .en-arc .pergunta, .contagem.fim .en-arc .insira, .contagem.fim .en-arc .ko { display: none; }
.contagem.fim .en-arc .start, .contagem.fim .en-arc .cred1 { display: block; }
.contagem.fim .en-arc .feliz { display: inline; }
.contagem.fim .en-arc .robo { animation: ct-en-pulinho .3s steps(2) infinite alternate; }
@keyframes ct-en-pulinho { to { transform: translateY(calc(-1.2 * var(--u))); } }
.contagem .en-arc .scan { position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(180deg, transparent 0 2px, #0000004d 2px 4px);
  animation: ct-en-tremeluz .1s steps(2) infinite; }
@keyframes ct-en-tremeluz { 50% { opacity: .82; } }

/* 10 · Nave: a nave derruba um disco voador por segundo; no zero, salta para a próxima fase. */
.contagem .en-nave svg { width: calc(42 * var(--u)); shape-rendering: crispEdges; }
.contagem .en-nave .num { font-size: calc(10 * var(--u)); text-shadow: 0 0 calc(2 * var(--u)) #00A3E0, 0 0 var(--u) #000; animation: ct-pulso 1s ease-out both; }
.contagem .en-nave .espaco { fill: #05040a; stroke: #2A2D33; stroke-width: 1; }
.contagem .en-nave .estrelas.lentas { animation: ct-en-estrelas 7s linear infinite; }
.contagem .en-nave .estrelas.rapidas { animation: ct-en-estrelas 2.4s linear infinite; }
@keyframes ct-en-estrelas { to { transform: translateY(112px); } }
.contagem .en-nave .estrelas rect { transform-box: fill-box; transform-origin: center; transition: transform .3s; }
.contagem.fim .en-nave .estrelas rect { transform: scaleY(6); }
.contagem .en-nave .hud { font: 400 4.2px "Press Start 2P", var(--mono, monospace); fill: #F4F4F2; }
.contagem .en-nave .flutua { animation: ct-en-flutuar 1.4s ease-in-out infinite alternate; }
@keyframes ct-en-flutuar { from { transform: translateY(-1.2px); } to { transform: translateY(1.2px); } }
.contagem .en-nave .luz { animation: ct-en-piscar .5s steps(1) infinite; }
.contagem .en-nave .disco.abatido { display: none; }
.contagem .en-nave .disco.alvo { animation: ct-en-sumir .01s linear .46s both; }
@keyframes ct-en-sumir { to { opacity: 0; } }
.contagem .en-nave .nave { transition: transform .28s cubic-bezier(.3, .7, .4, 1); }
.contagem .en-nave .chama { animation: ct-en-piscar .12s steps(1) infinite; }
.contagem .en-nave .laser { fill: #FFD100; transform-box: fill-box; transform-origin: 50% 100%; animation: ct-en-laser .2s linear .3s both; }
@keyframes ct-en-laser { 0% { transform: scaleY(0); opacity: 1; } 50% { transform: scaleY(1); opacity: 1; } 100% { transform: scaleY(1); opacity: 0; } }
.contagem .en-nave .faisca { animation: ct-en-explodir .55s ease-out .45s both; }
@keyframes ct-en-explodir { 0% { opacity: 0; transform: none; } 1% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)); } }
.contagem .en-nave .clarao { fill: #fff; transform-box: fill-box; transform-origin: center; animation: ct-en-clarao .25s ease-out .45s both; }
@keyframes ct-en-clarao { 0% { opacity: 0; transform: scale(.2); } 10% { opacity: 1; } 100% { opacity: 0; transform: scale(1.8); } }
.contagem.fim .en-nave .sobe { animation: ct-en-warp .7s cubic-bezier(.6, 0, .9, .4) .1s both; }
@keyframes ct-en-warp { 30% { transform: translateY(6px); } 100% { transform: translateY(-140px) scaleY(1.8); } }
.contagem .en-nave .grito { font: 400 calc(2 * var(--u))/1.2 "Press Start 2P", var(--mono, monospace); text-transform: none; }


/* Geografia (2026-11-26): onze cenas, uma sorteada a cada contagem, sem olhar o subtema: o globo (acima) e dez com som
   próprio (arena-suspense.js): painel do aeroporto, bússola, monumentos à noite, bandeiras, idiomas, vulcão, Everest,
   Rio São Francisco, farol e biomas do Brasil. As fontes Noto (idiomas) são carregadas por instalarCss(). */
.contagem .ge svg { display: block; overflow: visible; height: auto; max-width: 100%; }
.contagem .ge .grito { font: 900 calc(3.2 * var(--u))/1 var(--fonte, sans-serif); color: #FFD100; letter-spacing: .06em; text-transform: uppercase;
                       opacity: 0; text-shadow: 0 0 calc(1.5 * var(--u)) #000; }
.contagem.fim .ge .grito { animation: ct-grito .6s cubic-bezier(.2, 1.6, .4, 1) both; }

/* Geografia: o número padrão das cenas, com o brilho verde do tema. */
.contagem .ge .num { font-size: calc(10 * var(--u)); text-shadow: 0 0 calc(2 * var(--u)) #00A84F, 0 0 var(--u) #000; animation: ct-pulso 1s ease-out both; }

/* 1 · Painel do aeroporto: as letras viram (split-flap) a cada segundo e o voo de cima embarca. */
.contagem .ge-aero .painel { width: max-content; max-width: 100%; background: #0c0d10; border-radius: var(--u); padding: var(--u);
  display: grid; gap: calc(.45 * var(--u)); box-shadow: 0 0 0 calc(.25 * var(--u)) #2A2D33, 0 var(--u) calc(3 * var(--u)) #000a; }
.contagem .ge-aero .topo-painel { display: flex; align-items: center; gap: var(--u); padding-bottom: calc(.4 * var(--u)); }
.contagem .ge-aero .topo-painel svg { width: calc(3 * var(--u)); fill: #FFD100; }
.contagem .ge-aero .topo-painel b { font: 800 calc(2.2 * var(--u))/1 var(--fonte, sans-serif); letter-spacing: .14em; color: #FFD100; flex: 1; }
.contagem .ge-aero .topo-painel small { font: 700 calc(1.1 * var(--u))/1.2 var(--fonte, sans-serif); color: #A0A4AB; letter-spacing: .1em; text-transform: uppercase; text-align: right; }
.contagem .ge-aero .placa { display: flex; gap: calc(.3 * var(--u)); }
.contagem .ge-aero .placa .num { position: relative; display: grid; place-items: center; width: calc(6 * var(--u)); height: calc(8 * var(--u));
  background: #1b1d22; border-radius: calc(.5 * var(--u)); font: 600 calc(6.4 * var(--u))/1 var(--mono, monospace); color: #F4F4F2; text-shadow: none;
  animation: ct-ge-placa .3s cubic-bezier(.3, 1.4, .5, 1) both; }
.contagem .ge-aero .placa .num::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: calc(.2 * var(--u)); background: #000; }
@keyframes ct-ge-placa { from { transform: scaleY(.1); filter: brightness(1.8); } to { transform: none; } }
.contagem .ge-aero .linha-voo { display: flex; gap: calc(.9 * var(--u)); }
.contagem .ge-aero .campo { display: flex; gap: calc(.15 * var(--u)); }
.contagem .ge-aero .cab { display: flex; gap: calc(.9 * var(--u)); font: 700 calc(1 * var(--u))/1 var(--fonte, sans-serif); letter-spacing: .12em; color: #A0A4AB; }
.contagem .ge-aero .cab span:nth-child(1) { width: calc(10 * 1.85 * var(--u) - .15 * var(--u)); }
.contagem .ge-aero .cab span:nth-child(2) { width: calc(3 * 1.85 * var(--u) - .15 * var(--u)); }
.contagem .ge-aero .cel { position: relative; display: grid; place-items: center; width: calc(1.7 * var(--u)); height: calc(2.5 * var(--u));
  background: #1b1d22; border-radius: calc(.2 * var(--u)); font: 600 calc(1.7 * var(--u))/1 var(--mono, monospace); color: #F4F4F2; }
.contagem .ge-aero .cel::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: #000c; }
.contagem .ge-aero .cel.va { animation: ct-ge-flap-a .09s ease-out; } .contagem .ge-aero .cel.vb { animation: ct-ge-flap-b .09s ease-out; }
@keyframes ct-ge-flap-a { from { transform: scaleY(.15); filter: brightness(1.7); } }
@keyframes ct-ge-flap-b { from { transform: scaleY(.15); filter: brightness(1.7); } }
.contagem .ge-aero .embarque .situacao .cel { color: #3DDC84; }
.contagem .ge-aero .embarque .situacao { animation: ct-en-piscar 1s steps(1) infinite; }
.contagem.fim .ge-aero .embarque .situacao { animation-duration: .3s; }

/* 2 · Bússola: a agulha procura um rumo a cada segundo (em português: L de leste, O de oeste) e acha o Norte no zero. */
.contagem .ge-bus .linha { display: flex; align-items: center; gap: calc(2.4 * var(--u)); }
.contagem .ge-bus svg { width: calc(32 * var(--u)); filter: drop-shadow(0 var(--u) calc(2 * var(--u)) #000a); }
.contagem .ge-bus .numbox { display: grid; justify-items: start; gap: calc(.4 * var(--u)); }
.contagem .ge-bus .num { font-size: calc(13 * var(--u)); }
.contagem .ge-bus .rumo { font: 800 calc(2.6 * var(--u))/1 var(--fonte, sans-serif); color: #00A84F; text-shadow: 0 0 var(--u) #000; }
.contagem .ge-bus .rumo small { font: 600 calc(1.8 * var(--u))/1 var(--mono, monospace); color: #A0A4AB; }
.contagem.fim .ge-bus .rumo { color: #FFD100; }
.contagem .ge-bus .aro1 { fill: #9c7425; } .contagem .ge-bus .aro2 { fill: #d9b25a; } .contagem .ge-bus .face { fill: #F1E6D0; }
.contagem .ge-bus .marca { stroke: #2a2730; stroke-width: .6; } .contagem .ge-bus .marca.forte { stroke-width: 1.1; }
.contagem .ge-bus .letra { font: 800 9px var(--fonte, sans-serif); fill: #2a2730; text-anchor: middle; dominant-baseline: central; }
.contagem .ge-bus .letra.n { fill: #E8412C; }
.contagem .ge-bus .letra.p { font-size: 5px; font-weight: 700; fill: #6b6f78; }
.contagem .ge-bus .rosa-a { fill: #0b6b39; } .contagem .ge-bus .rosa-b { fill: #00A84F; }
.contagem .ge-bus .agulha { transition: transform .9s cubic-bezier(.3, 1.7, .4, 1); }
.contagem .ge-bus .norte { fill: #E8412C; } .contagem .ge-bus .sul { fill: #F4F4F2; stroke: #2a2730; stroke-width: .5; }
.contagem .ge-bus .pino { fill: #d9b25a; stroke: #9c7425; stroke-width: .8; }
.contagem .ge-bus .vidro { fill: #ffffff14; }
.contagem.fim .ge-bus .letra.n { filter: drop-shadow(0 0 2px #E8412C); }

/* 3 · Monumentos à noite: um monumento se acende por segundo; no zero, fogos. */
.contagem .ge-mon svg { width: calc(50 * var(--u)); }
.contagem .ge-mon .estrela { fill: #F4F4F2; animation: ct-en-piscar 2.4s ease-in-out infinite; }
.contagem .ge-mon .chao { fill: #0a0f1f; } .contagem .ge-mon .morro { fill: #13241c; }
.contagem .ge-mon .facho { fill: url(#ct-ge-holofote); opacity: 0; transition: opacity .6s; }
.contagem .ge-mon .sil { fill: #2c3a61; transition: fill .5s, filter .5s; }
.contagem .ge-mon .det { fill: #1a2442; }
.contagem .ge-mon .acesa .facho { opacity: 1; }
.contagem .ge-mon .acesa .sil { fill: #F2C46B; filter: drop-shadow(0 0 1.5px #F2C46B); }
.contagem .ge-mon .acesa .det { fill: #a8742a; }
.contagem .ge-mon .acesa .relogio { fill: #FFF6D5; }
.contagem .ge-mon .acesa.branca .sil { fill: #FFF1D6; filter: drop-shadow(0 0 1.5px #FFF1D6); }
.contagem .ge-mon .onde { font: 700 calc(1.7 * var(--u))/1.2 var(--fonte, sans-serif); color: #F4F4F2; text-shadow: 0 0 var(--u) #000; }
.contagem .ge-mon .onde b { color: #F2C46B; }
.contagem .ge-mon .faisca { opacity: 0; }
.contagem.fim .ge-mon .faisca { animation: ct-ge-fogos 1.2s cubic-bezier(.2, .7, .3, 1) var(--d) both; }
@keyframes ct-ge-fogos { 0% { opacity: 1; transform: none; } 70% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), calc(var(--dy) + 6px)); } }

/* 4 · Bandeiras: uma bandeira hasteada por segundo, de fora para dentro; a do Brasil, no mastro do meio, no 1. */
.contagem .ge-band svg { width: calc(50 * var(--u)); }
.contagem .ge-band .chao { fill: #1b1d22; }
.contagem .ge-band .haste { stroke: #cfd3da; stroke-width: 1.3; stroke-linecap: round; }
.contagem .ge-band .ponta { fill: #FFD100; }
.contagem .ge-band .sobe { transform: translateY(46px); opacity: 0; transition: transform .8s cubic-bezier(.3, .8, .4, 1), opacity .15s; }
.contagem .ge-band .hasteada .sobe { transform: none; opacity: 1; }
.contagem .ge-band .tremula { animation: ct-ge-tremular 1.1s ease-in-out infinite alternate; }
@keyframes ct-ge-tremular { from { transform: skewY(-4deg) scaleX(.95); } to { transform: skewY(3deg) scaleX(1); } }
.contagem .ge-band .pais { font: 700 5.6px var(--fonte, sans-serif); fill: #A0A4AB; text-anchor: middle; opacity: 0; transition: opacity .4s .5s; }
.contagem .ge-band .hasteada .pais { opacity: 1; }
.contagem .ge-band .brasil .pais { fill: #FFD100; font-size: 6.4px; }
.contagem.fim .ge-band .tremula { animation-duration: .35s; }
.contagem .ge-band .confete { opacity: 0; }
.contagem.fim .ge-band .confete { animation: ct-ge-confete 1.4s ease-in var(--d) both; }
@keyframes ct-ge-confete { 0% { opacity: 1; transform: translate(0, 0) rotate(0); } 100% { opacity: 0; transform: translate(var(--dx), 110px) rotate(540deg); } }

/* 5 · Idiomas: um "olá" por segundo, em sete línguas e escritas; no zero, em português. */
.contagem .ge-idi .roda { position: relative; width: calc(48 * var(--u)); max-width: 100%; aspect-ratio: 48 / 32; }
.contagem .ge-idi .globinho { position: absolute; left: 50%; top: 50%; width: calc(12 * var(--u)); aspect-ratio: 1; translate: -50% -50%; }
.contagem .ge-idi .globinho svg { width: 100%; height: 100%; }
.contagem .ge-idi .mar { fill: #04170c; stroke: #00A84F; stroke-width: 2; }
.contagem .ge-idi .mer { fill: none; stroke: #00A84F; stroke-width: 1; opacity: .5; }
.contagem .ge-idi .num { position: absolute; inset: 0; display: grid; place-items: center; font-size: calc(9 * var(--u)); }
.contagem .ge-idi .balao { position: absolute; translate: -50% -50%; scale: 0; background: #F4F4F2; color: #111; border-radius: var(--u);
  padding: calc(.5 * var(--u)) calc(1 * var(--u)) calc(.6 * var(--u)); text-align: center; white-space: nowrap;
  box-shadow: 0 calc(.4 * var(--u)) var(--u) #0008; transition: scale .35s cubic-bezier(.3, 1.7, .5, 1); }
.contagem .ge-idi .balao b { display: block; font: 700 calc(2.9 * var(--u))/1.3 "Noto Sans", var(--fonte, sans-serif); }
.contagem .ge-idi .balao[lang="ja"] b { font-family: "Noto Sans JP", sans-serif; }
.contagem .ge-idi .balao[lang="zh"] b { font-family: "Noto Sans SC", sans-serif; }
.contagem .ge-idi .balao[lang="ar"] b { font-family: "Noto Sans Arabic", sans-serif; }
.contagem .ge-idi .balao[lang="hi"] b { font-family: "Noto Sans Devanagari", sans-serif; }
.contagem .ge-idi .balao small { display: block; font: 800 calc(1.1 * var(--u))/1 var(--fonte, sans-serif); color: #00843d; letter-spacing: .12em; text-transform: uppercase; }
.contagem .ge-idi .balao.dito { scale: 1; }
.contagem .ge-idi .balao.agora { background: #FFD100; }
.contagem.fim .ge-idi .balao.dito { animation: ct-ge-saltinho .5s ease-in-out var(--d) 2 alternate; }
@keyframes ct-ge-saltinho { to { translate: -50% -70%; } }
.contagem .ge-idi .grito { font-size: calc(4 * var(--u)); text-transform: none; color: #00A84F; }

/* 6 · Vulcão: a lava desce as encostas, a fumaça engrossa e o chão treme nos três últimos; no zero, a erupção. */
.contagem .ge-vul svg { width: calc(46 * var(--u)); }
.contagem.ultimos .ge-vul svg { animation: ct-en-sacudir .18s linear infinite; }
.contagem .ge-vul .serra { fill: #24161a; }
.contagem .ge-vul .cone { fill: #4a2e22; } .contagem .ge-vul .estrato { fill: none; stroke: #3a2219; stroke-width: 1.2; }
.contagem .ge-vul .brasa { opacity: var(--brasa, .2); transition: opacity .8s; }
.contagem .ge-vul .cratera { fill: #FF6A00; filter: drop-shadow(0 0 3px #FF6A00); }
.contagem .ge-vul .corrida { fill: none; stroke: #FF6A00; stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 1 2; transition: stroke-dashoffset 1s linear;
  filter: drop-shadow(0 0 1.5px #FF3B00); }
.contagem .ge-vul .fumo { fill: #6b6570; opacity: 0; transform-box: fill-box; transform-origin: center; animation: ct-ge-fumo 2.6s ease-out var(--d) infinite; }
@keyframes ct-ge-fumo { 0% { opacity: 0; transform: translate(0, 0) scale(.4); } 15% { opacity: .8; } 100% { opacity: 0; transform: translate(var(--dx), -38px) scale(2.2); } }
.contagem.ultimos .ge-vul .fumo { fill: #3a3540; animation-duration: 1.8s; }
.contagem .ge-vul .bomba { opacity: 0; }
.contagem.fim .ge-vul .bomba { animation: ct-ge-bomba 1.3s var(--d) both; }
@keyframes ct-ge-bomba { 0% { opacity: 1; transform: none; animation-timing-function: cubic-bezier(.2, .7, .4, 1); }
  45% { transform: translate(calc(var(--dx) * .5), calc(var(--up) * -1)); animation-timing-function: cubic-bezier(.6, 0, .9, .5); }
  85% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx), 60px); } }
.contagem .ge-vul .jorro { fill: #FFB347; opacity: 0; transform-box: fill-box; transform-origin: 50% 100%; }
.contagem.fim .ge-vul .jorro { animation: ct-ge-jorro 1.2s ease-out both; }
@keyframes ct-ge-jorro { 0% { opacity: 0; transform: scaleY(0); } 15% { opacity: 1; transform: scaleY(1.1); } 100% { opacity: 0; transform: scaleY(.6); } }
.contagem .ge-vul .grito { color: #FF6A00; }

/* 7 · Everest: o alpinista sobe de acampamento em acampamento; no zero, o cume, a 8.849 m. */
.contagem .ge-eve svg { width: calc(46 * var(--u)); }
.contagem .ge-eve .longe { fill: #6b7d99; } .contagem .ge-eve .neve { fill: #F4F4F2; } .contagem .ge-eve .rocha { fill: #4a5568; }
.contagem .ge-eve .sombra-neve { fill: #c9d3e3; }
.contagem .ge-eve .rota { fill: none; stroke: #FFD100; stroke-width: .9; stroke-dasharray: 2 2; opacity: .7; }
.contagem .ge-eve .tenda { fill: #F7941D; } .contagem .ge-eve .marco { fill: #FFD100; }
.contagem .ge-eve .alpinista { transition: transform .8s ease-in-out; }
.contagem .ge-eve .passo { animation: ct-ge-passo .25s ease-in-out infinite alternate; }
@keyframes ct-ge-passo { to { transform: translateY(-.7px); } }
.contagem .ge-eve .bandeira { opacity: 0; transform-box: fill-box; transform-origin: 0 100%; }
.contagem.fim .ge-eve .bandeira { opacity: 1; animation: ct-grito .5s cubic-bezier(.2, 1.6, .4, 1) both; }
.contagem .ge-eve .floco { fill: #fff; opacity: .5; animation: ct-ge-vento 1.1s linear var(--d) infinite; }
@keyframes ct-ge-vento { from { transform: translateX(30px); } to { transform: translateX(-80px); } }
.contagem.ultimos .ge-eve .floco { opacity: .9; animation-duration: .6s; }
.contagem .ge-eve .altitude { display: flex; gap: var(--u); align-items: baseline; font: 700 calc(1.7 * var(--u))/1.2 var(--fonte, sans-serif); color: #F4F4F2;
  background: #101114; border: calc(.2 * var(--u)) solid #2A2D33; border-radius: 99px; padding: calc(.4 * var(--u)) calc(1.4 * var(--u)); }
.contagem .ge-eve .altitude b { font: 700 calc(2 * var(--u))/1 var(--mono, monospace); color: #00A84F; }
.contagem.fim .ge-eve .altitude b { color: #FFD100; }

/* 8 · Rio São Francisco: a água corre da nascente, na Serra da Canastra, até a foz, entre Alagoas e Sergipe. */
.contagem .ge-rio svg { width: calc(46 * var(--u)); }
.contagem .ge-rio .terra { fill: #2d5a3a; } .contagem .ge-rio .seco { fill: #8a7a45; opacity: .5; }
.contagem .ge-rio .sertao { font: italic 700 5px var(--fonte, sans-serif); fill: #F1E6D0; opacity: .7; text-anchor: middle; letter-spacing: .2em; }
.contagem .ge-rio .mar { fill: #0d3b66; } .contagem .ge-rio .onda { fill: none; stroke: #2d6a9f; stroke-width: .8; }
.contagem .ge-rio .serra { fill: #6b5a3a; } .contagem .ge-rio .leito { fill: none; stroke: #1b3a26; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; }
.contagem .ge-rio .seg { fill: none; stroke: #3fa9f5; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1 2; stroke-dashoffset: 1; }
.contagem .ge-rio .seg.cheio { stroke-dashoffset: 0; }
.contagem .ge-rio .seg.corre { animation: ct-ge-correr 1s linear both; }
@keyframes ct-ge-correr { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
.contagem .ge-rio .cidade { fill: #1b1d22; stroke: #F4F4F2; stroke-width: .8; transition: fill .3s; }
.contagem .ge-rio .cidade.vista { fill: #FFD100; }
.contagem .ge-rio .rotulo { font: 700 4.4px var(--fonte, sans-serif); fill: #F4F4F2; opacity: 0; transition: opacity .4s; paint-order: stroke; stroke: #0008; stroke-width: 1.4px; }
.contagem .ge-rio .rotulo.visto { opacity: 1; }
.contagem .ge-rio .anel { fill: none; stroke: #3fa9f5; stroke-width: 1; opacity: 0; transform-box: fill-box; transform-origin: center; }
.contagem.fim .ge-rio .anel { animation: ct-ge-anel 1.4s ease-out var(--d) infinite; }
@keyframes ct-ge-anel { from { opacity: 1; transform: scale(.3); } to { opacity: 0; transform: scale(2.4); } }
.contagem .ge-rio .ondinha { animation: ct-ge-mar 3s linear infinite; }
@keyframes ct-ge-mar { to { transform: translateY(6px); } }
.contagem .ge-rio .ponto { display: flex; gap: var(--u); align-items: baseline; font: 700 calc(1.7 * var(--u))/1.2 var(--fonte, sans-serif); color: #F4F4F2;
  background: #101114; border: calc(.2 * var(--u)) solid #2A2D33; border-radius: 99px; padding: calc(.4 * var(--u)) calc(1.4 * var(--u)); }
.contagem .ge-rio .ponto small { color: #3fa9f5; font-size: calc(1.3 * var(--u)); text-transform: uppercase; letter-spacing: .1em; }

/* 9 · Farol: o facho gira e lampeja a cada segundo; o navio se aproxima; no zero, a buzina de nevoeiro. */
.contagem .ge-far svg { width: calc(46 * var(--u)); }
.contagem .ge-far .astro { fill: #F4F4F2; animation: ct-en-piscar 3s ease-in-out infinite; }
.contagem .ge-far .agua { fill: #0b2340; }
.contagem .ge-far .vaga { fill: none; stroke-width: 1.1; animation: ct-ge-vaga 2.4s linear infinite; }
.contagem .ge-far .vaga.v1 { stroke: #1f4d7a; } .contagem .ge-far .vaga.v2 { stroke: #2d6a9f; animation-duration: 3.4s; animation-direction: reverse; }
@keyframes ct-ge-vaga { to { transform: translateX(-20px); } }
.contagem .ge-far .rocha { fill: #121a26; }
.contagem .ge-far .faixa-v { fill: #E8412C; } .contagem .ge-far .faixa-b { fill: #F4F4F2; }
.contagem .ge-far .galeria { fill: #2a2730; } .contagem .ge-far .teto { fill: #a3261b; }
.contagem .ge-far .lanterna { fill: #FFE9A8; filter: drop-shadow(0 0 3px #FFE9A8); }
.contagem .ge-far .facho { animation: ct-ge-facho 1s linear both; }
@keyframes ct-ge-facho { 0% { transform: scaleX(1); } 25% { transform: scaleX(0); } 50% { transform: scaleX(-1); } 75% { transform: scaleX(0); } 100% { transform: scaleX(1); } }
.contagem .ge-far .clarao { fill: #FFF6D5; opacity: 0; transform-box: fill-box; transform-origin: center; animation: ct-ge-clarao 1s linear both; }
@keyframes ct-ge-clarao { 0%, 15%, 38%, 100% { opacity: 0; transform: scale(.4); } 25% { opacity: .95; transform: scale(1.6); } }
.contagem .ge-far .navio { transition: transform 1s ease-in-out; }
.contagem .ge-far .balanco { animation: ct-ge-balanco 1.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes ct-ge-balanco { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
.contagem .ge-far .casco { fill: #1b1d22; } .contagem .ge-far .ponte { fill: #2a2730; } .contagem .ge-far .janela { fill: #FFD100; }
.contagem .ge-far .vapor { fill: #A0A4AB; opacity: 0; transform-box: fill-box; transform-origin: center; }
.contagem.fim .ge-far .vapor { animation: ct-ge-fumo 1.4s ease-out var(--d) both; }

/* 10 · Biomas do Brasil: os seis biomas e o Sistema Costeiro-Marinho (IBGE, 2019), um por segundo; no zero, todos juntos. */
.contagem .ge-bio .janela { position: relative; width: calc(46 * var(--u)); max-width: 100%; aspect-ratio: 2 / 1; overflow: hidden; border-radius: var(--u);
  box-shadow: 0 0 0 calc(.3 * var(--u)) #00A84F, 0 var(--u) calc(3 * var(--u)) #000a; background: #000; }
.contagem .ge-bio .vista { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity .45s, clip-path .6s ease-in-out; }
.contagem .ge-bio .vista.atual { opacity: 1; }
.contagem.fim .ge-bio .vista { opacity: 1; clip-path: inset(0 calc(100% - (var(--k) + 1) * 100% / 7) 0 calc(var(--k) * 100% / 7)); }
.contagem .ge-bio .nome { position: absolute; left: calc(1.4 * var(--u)); bottom: calc(1.1 * var(--u)); font: 900 calc(3.4 * var(--u))/1 var(--fonte, sans-serif); color: #fff;
  text-shadow: 0 0 calc(1.2 * var(--u)) #000, 0 0 calc(.4 * var(--u)) #000; }
.contagem .ge-bio .nome small { display: block; font: 700 calc(1.2 * var(--u))/1.4 var(--fonte, sans-serif); letter-spacing: .1em; text-transform: uppercase; color: #FFD100; }
.contagem .ge-bio .nome.troca { animation: ct-ge-nome .45s ease-out both; }
@keyframes ct-ge-nome { from { opacity: 0; transform: translateY(40%); } }
.contagem .ge-bio .num { font-size: calc(9 * var(--u)); }
.contagem .ge-bio .agua-anim { animation: ct-ge-vaga 3s linear infinite; }
.contagem .ge-bio .ave { animation: ct-ge-ave 3s linear infinite; }
@keyframes ct-ge-ave { from { transform: translateX(-30px); } to { transform: translateX(230px); } }
.contagem .ge-bio .bico { animation: ct-ge-bico .3s steps(2) infinite; }
@keyframes ct-ge-bico { 50% { transform: translateY(-.6px); } }

/* Ciências (2026-11-26): oito cenas, uma sorteada a cada contagem, sem olhar o subtema: o átomo (acima) e sete com som
   próprio (arena-suspense.js): foguete, eclipse, colisor de partículas, lousa, registrador binário, indicador de pH e
   monitor cardíaco. As fontes Caveat (o giz da lousa) e VT323 (o terminal) são carregadas por instalarCss(). */
.contagem .ci svg { display: block; overflow: visible; height: auto; max-width: 100%; }
.contagem .ci .grito { font: 900 calc(3.2 * var(--u))/1 var(--fonte, sans-serif); color: #FFD100; letter-spacing: .06em; text-transform: uppercase;
                       opacity: 0; text-shadow: 0 0 calc(1.5 * var(--u)) #000; }
.contagem.fim .ci .grito { animation: ct-grito .6s cubic-bezier(.2, 1.6, .4, 1) both; }
/* Ciências: o número padrão das cenas, com o brilho magenta do tema; dentro de um SVG, em unidades do desenho. */
.contagem .ci .num { font-size: calc(10 * var(--u)); text-shadow: 0 0 calc(2 * var(--u)) #E4007C, 0 0 var(--u) #000; animation: ct-pulso 1s ease-out both; }
.contagem .ci text.num { fill: #fff; text-anchor: middle; dominant-baseline: central; text-shadow: none; paint-order: stroke; stroke: #000;
                         stroke-width: 2px; stroke-linejoin: round; transform-box: fill-box; transform-origin: center; }

/* 1 · Foguete: o relógio da torre conta T−7; o braço de acesso recolhe, os motores acendem no 6 e o vapor sobe; nos três
   últimos o foguete treme, ainda preso; no zero, decola. */
.contagem .ci-fog .relogio { display: flex; align-items: baseline; gap: calc(.5 * var(--u)); background: #0c0d10; border-radius: var(--u);
  padding: calc(.9 * var(--u)) calc(1.8 * var(--u)) calc(.5 * var(--u)); box-shadow: 0 0 0 calc(.25 * var(--u)) #2A2D33; }
.contagem .ci-fog .relogio .t { font: 600 calc(4.6 * var(--u))/1 var(--mono, monospace); color: #A0A4AB; }
.contagem .ci-fog .num { font: 600 calc(8 * var(--u))/1 var(--mono, monospace); }
.contagem .ci-fog svg { width: calc(44 * var(--u)); }
.contagem .ci-fog .estrela { fill: #F4F4F2; animation: ct-en-piscar 2.6s ease-in-out infinite; }
.contagem .ci-fog .brilho { opacity: calc(var(--chama, 0) * .55); transition: opacity .6s; }
.contagem .ci-fog .torre { fill: none; stroke: #5a5f69; stroke-width: .9; }
.contagem .ci-fog .braco { fill: #A0A4AB; transform-origin: 72px 39.5px; transition: transform 1s ease-in-out; }
.contagem .ci-fog .braco.recolhido { transform: rotate(-118deg); }
.contagem .ci-fog .chama { transform-origin: 100px 97px; transform: scaleY(var(--chama, 0)); transition: transform .6s ease-out; }
.contagem .ci-fog .labareda { transform-origin: 100px 97px; animation: ct-ci-labareda .09s steps(2) infinite; }
@keyframes ct-ci-labareda { 50% { transform: scale(.88, 1.1); } }
.contagem.ultimos .ci-fog .tremor { animation: ct-ci-tremor .09s linear infinite; }
@keyframes ct-ci-tremor { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(-.6px, .3px); } 75% { transform: translate(.6px, -.3px); } }
.contagem.fim .ci-fog .foguete { animation: ct-ci-decola 1.9s cubic-bezier(.55, 0, .85, .45) .1s both; }
@keyframes ct-ci-decola { to { transform: translateY(-150px); } }
.contagem .ci-fog .nuvem { fill: #d9dbe0; opacity: 0; transform: scale(.3); transform-box: fill-box; transform-origin: center;
  transition: opacity .7s, transform 1s ease-out; }
.contagem .ci-fog .nuvem.cheia { opacity: .9; transform: scale(1); }
.contagem.fim .ci-fog .nuvem { opacity: .95; transform: scale(1.8); transition-duration: .5s, 1.6s; }

/* 2 · Eclipse total: a Lua entra pela direita levando o número e cobre o Sol; o céu escurece; faixas de sombra no 2,
   contas de Baily no 1; no zero, o anel de diamante e a coroa. */
.contagem .ci-ecl svg { width: calc(40 * var(--u)); }
.contagem .ci-ecl .ceu { transition: fill 1s; }
.contagem .ci-ecl .estrela { fill: #fff; opacity: 0; transition: opacity 1s; }
.contagem .ci-ecl .escuro .estrela.cedo, .contagem.fim .ci-ecl .estrela { opacity: .85; }
.contagem .ci-ecl .halo { transition: opacity 1s; }
.contagem .ci-ecl .sol { fill: #FFE9A8; }
.contagem .ci-ecl .lua { transition: transform 1s cubic-bezier(.3, .7, .4, 1); }
.contagem .ci-ecl .disco { fill: #030406; }
.contagem .ci-ecl text.num { font-size: 26px; stroke-width: 0; }
.contagem .ci-ecl .contas circle { fill: #fff; filter: drop-shadow(0 0 1.5px #fff); }
.contagem .ci-ecl .contas { opacity: 0; transition: opacity .3s; }
.contagem .ci-ecl .com-contas .contas { opacity: 1; animation: ct-en-piscar .5s ease-in-out infinite; }
.contagem .ci-ecl .coroa, .contagem .ci-ecl .diamante { opacity: 0; }
.contagem.fim .ci-ecl .coroa { animation: ct-ci-coroa 1.6s ease-out .35s both; }
@keyframes ct-ci-coroa { from { opacity: 0; transform: scale(.85); } to { opacity: 1; transform: none; } }
.contagem .ci-ecl .coroa { transform-origin: 80px 52px; }
.contagem.fim .ci-ecl .diamante { animation: ct-ci-diamante 2s ease-out both; }
@keyframes ct-ci-diamante { 0% { opacity: 0; } 12% { opacity: 1; } 40% { opacity: 1; } 100% { opacity: .25; } }
.contagem .ci-ecl .morros { fill: #04060a; }
.contagem .ci-ecl .faixas { fill: none; stroke: #fff; stroke-opacity: .16; stroke-width: 1.1; opacity: 0; transition: opacity .4s; }
.contagem .ci-ecl .sombras .faixas { opacity: 1; animation: ct-ci-faixas .5s ease-in-out infinite alternate; }
@keyframes ct-ci-faixas { to { transform: translate(5px, 1px); } }

/* 3 · Colisor de partículas: dois feixes em sentidos contrários aceleram no anel; no zero, colidem no detector. */
.contagem .ci-col svg { width: calc(40 * var(--u)); }
.contagem .ci-col .fundo { fill: #05060a; }
.contagem .ci-col .tunel { fill: none; stroke: #1c1e24; stroke-width: 8; }
.contagem .ci-col .imas { fill: none; stroke: #E4007C; stroke-width: 8; stroke-dasharray: 3 12.7; opacity: .28; }
.contagem .ci-col .trilho { fill: none; stroke: #2A2D33; stroke-width: .8; }
.contagem .ci-col .gira { transform-origin: 80px 52px; animation: ct-ci-gira var(--volta, 2s) linear infinite; }
@keyframes ct-ci-gira { to { transform: rotate(360deg); } }
.contagem .ci-col .rastro-feixe { fill: none; stroke-width: 2.2; stroke-linecap: round; opacity: .55; }
.contagem.fim .ci-col .feixes { opacity: 0; transition: opacity .1s; }
.contagem .ci-col .detector { fill: #101114; stroke: #A0A4AB; stroke-width: .9; }
.contagem .ci-col .det-linha { stroke: #A0A4AB; stroke-width: .5; opacity: .6; }
.contagem .ci-col .rotulo { font: 700 4.4px var(--mono, monospace); fill: #A0A4AB; text-anchor: middle; letter-spacing: .1em; }
.contagem .ci-col text.num { font-size: 26px; }
.contagem .ci-col .tev { font: 600 5.2px var(--mono, monospace); fill: #ff8cc6; text-anchor: middle; }
.contagem.fim .ci-col .tev { fill: #FFD100; }
.contagem .ci-col .particula { fill: none; stroke-width: 1.1; stroke-dasharray: 1 1; stroke-dashoffset: 1; opacity: 0; }
.contagem.fim .ci-col .particula { animation: ct-ci-particula .8s cubic-bezier(.2, .7, .3, 1) var(--d) both; }
@keyframes ct-ci-particula { from { stroke-dashoffset: 1; opacity: 1; } to { stroke-dashoffset: 0; opacity: 1; } }
.contagem .ci-col .clarao { fill: #FFD100; opacity: 0; transform-box: fill-box; transform-origin: center; }
.contagem.fim .ci-col .clarao { animation: ct-ci-clarao .9s ease-out both; }
@keyframes ct-ci-clarao { from { opacity: .95; transform: scale(.2); } to { opacity: 0; transform: scale(2.6); } }

/* 4 · Lousa: o giz escreve uma conta por segundo, cada vez mais difícil, que dá o número; no zero, a identidade de Euler. */
.contagem .ci-lou .lousa { width: calc(46 * var(--u)); max-width: 100%; background: #6b4a2b; padding: calc(1.1 * var(--u)) calc(1.1 * var(--u)) 0;
  border-radius: calc(.6 * var(--u)); box-shadow: inset 0 0 0 calc(.2 * var(--u)) #4d351f, 0 var(--u) calc(3 * var(--u)) #000a; }
.contagem .ci-lou .quadro { position: relative; aspect-ratio: 16 / 9; overflow: hidden; display: grid; place-content: center; justify-items: center;
  gap: calc(.4 * var(--u)); background: radial-gradient(ellipse at 40% 30%, #2c4036, #1b2a23 75%); }
.contagem .ci-lou .mancha { position: absolute; width: 34%; height: 20%; border-radius: 50%; background: #ffffff12; filter: blur(calc(.5 * var(--u)));
  opacity: 0; transition: opacity .5s; }
.contagem .ci-lou .mancha.vista { opacity: 1; }
.contagem .ci-lou .conta, .contagem .ci-lou .resultado { position: relative; font-family: "Caveat", "Segoe Print", cursive; font-weight: 700;
  white-space: nowrap; }
.contagem .ci-lou .conta { font-size: calc(6.4 * var(--u)); line-height: 1.15; color: #F4F4F2; opacity: .93; }
.contagem .ci-lou .conta.escreve { animation: ct-ci-escrever .6s steps(10, end) both; }
@keyframes ct-ci-escrever { from { clip-path: inset(-20% 100% -20% 0); } to { clip-path: inset(-20% -5% -20% 0); } }
.contagem .ci-lou .conta sup, .contagem .ci-lou .conta sub { font-size: .6em; line-height: 0; }
.contagem .ci-lou .pi, .contagem .ci-lou .rad { display: inline-block; }
.contagem .ci-lou .pi { width: .6em; height: .6em; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; vertical-align: -.02em; }
.contagem .ci-lou .raiz { display: inline-flex; align-items: flex-start; }
.contagem .ci-lou .rad { width: .48em; height: 1.08em; fill: none; stroke: currentColor; stroke-width: 1.3; stroke-linecap: round; stroke-linejoin: round; }
.contagem .ci-lou .sob { border-top: .055em solid currentColor; padding: .04em .1em 0; margin-top: .07em; line-height: 1; }
.contagem .ci-lou .piso { display: inline-flex; align-items: center; gap: .06em; }
.contagem .ci-lou .piso::before, .contagem .ci-lou .piso::after { content: ""; width: .14em; height: .85em; border-bottom: .055em solid currentColor; }
.contagem .ci-lou .piso::before { border-left: .055em solid currentColor; }
.contagem .ci-lou .piso::after { border-right: .055em solid currentColor; }
.contagem .ci-lou .resultado { display: flex; align-items: baseline; gap: calc(1.4 * var(--u)); font-size: calc(12 * var(--u)); line-height: .9; color: #ff8cc6; }
.contagem .ci-lou .num { font: inherit; color: #ff8cc6; text-shadow: 0 0 calc(.8 * var(--u)) #ff8cc655;
  animation: ct-ci-escrever .35s steps(5, end) .55s both; }
.contagem.fim .ci-lou .conta::after { content: ""; position: absolute; left: -4%; right: -4%; bottom: -.06em; height: .14em;
  border-block: .045em solid currentColor; animation: ct-ci-escrever .45s steps(6, end) .15s both; }
.contagem .ci-lou .grito { position: absolute; right: 4%; bottom: 3%; font: 700 calc(4.6 * var(--u))/1 "Caveat", "Segoe Print", cursive;
  color: #FFE9A8; text-transform: none; letter-spacing: .02em; }
.contagem.fim .ci-lou .grito { animation: ct-ci-escrever .5s steps(6, end) .6s both; opacity: 1; }
.contagem .ci-lou .calha { position: relative; height: calc(1.2 * var(--u)); margin: calc(.3 * var(--u)) calc(-1.1 * var(--u)) 0; background: #4d351f;
  border-radius: 0 0 calc(.6 * var(--u)) calc(.6 * var(--u)); }
.contagem .ci-lou .calha i { position: absolute; right: 20%; top: calc(-.5 * var(--u)); width: calc(3.2 * var(--u)); height: calc(.8 * var(--u));
  background: #F4F4F2; border-radius: calc(.2 * var(--u)); }

/* 5 · Registrador binário: três LEDs (4, 2 e 1) mostram o número em binário, de 111 a 000; no zero, o terminal responde. */
.contagem .ci-bin .painel { width: calc(44 * var(--u)); max-width: 100%; display: grid; gap: calc(1.4 * var(--u)); padding: calc(1.4 * var(--u)) calc(2.2 * var(--u)) calc(1.8 * var(--u));
  background: linear-gradient(#25282f, #191b20); border-radius: var(--u);
  box-shadow: 0 0 0 calc(.25 * var(--u)) #2A2D33, inset 0 calc(.2 * var(--u)) 0 #ffffff10, 0 var(--u) calc(3 * var(--u)) #000a; }
.contagem .ci-bin .cabeca { display: grid; grid-template-columns: 1fr auto; align-items: center; min-height: calc(3.4 * var(--u)); }
.contagem .ci-bin .rotulo, .contagem .ci-bin .terminal { grid-area: 1 / 1; justify-self: start; }
.contagem .ci-bin .rotulo { font: 600 calc(1.4 * var(--u))/1 var(--mono, monospace); letter-spacing: .14em; text-transform: uppercase; color: #A0A4AB; }
.contagem.fim .ci-bin .rotulo { opacity: 0; }
.contagem .ci-bin .terminal { font: 400 calc(3 * var(--u))/1 "VT323", var(--mono, monospace); color: #3DDC84; background: #031a0b;
  padding: calc(.3 * var(--u)) calc(1 * var(--u)) calc(.1 * var(--u)); border-radius: calc(.3 * var(--u)); text-shadow: 0 0 calc(.6 * var(--u)) #3DDC8499;
  clip-path: inset(0 100% 0 0); }
.contagem.fim .ci-bin .terminal { animation: ct-ci-digitar .5s steps(9, end) .55s both; }
@keyframes ct-ci-digitar { to { clip-path: inset(0 0 0 0); } }
.contagem .ci-bin .terminal i { font-style: normal; animation: ct-en-piscar .8s steps(1) infinite; }
.contagem .ci-bin .clk { grid-area: 1 / 2; display: flex; align-items: center; gap: calc(.6 * var(--u)); font: 600 calc(1.2 * var(--u))/1 var(--mono, monospace);
  letter-spacing: .12em; color: #A0A4AB; }
.contagem .ci-bin .clk i { width: calc(1.1 * var(--u)); aspect-ratio: 1; border-radius: 50%; background: #3DDC84; box-shadow: 0 0 calc(.6 * var(--u)) #3DDC84;
  animation: ct-ci-clk 1s steps(1) infinite; }
@keyframes ct-ci-clk { 0% { opacity: 1; } 25% { opacity: .15; } }
.contagem .ci-bin .corpo { display: flex; align-items: center; justify-content: space-between; gap: calc(2 * var(--u)); }
.contagem .ci-bin .bits { display: flex; gap: calc(2.2 * var(--u)); }
.contagem .ci-bin .bit { display: grid; justify-items: center; gap: calc(.7 * var(--u)); }
.contagem .ci-bin .led { width: calc(5.4 * var(--u)); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #5a1d22, #2a0b0e 70%);
  box-shadow: inset 0 0 0 calc(.25 * var(--u)) #4a1a20; transition: background .1s, box-shadow .1s; }
.contagem .ci-bin .on .led { background: radial-gradient(circle at 35% 35%, #ffd6d6, #ff2d3d 45%, #b3001a);
  box-shadow: 0 0 calc(2 * var(--u)) #ff2d3d, inset 0 0 0 calc(.25 * var(--u)) #ff6b75; }
.contagem .ci-bin .virou .led { animation: ct-ci-virou .3s ease-out; }
@keyframes ct-ci-virou { from { transform: scale(1.18); } }
.contagem .ci-bin .bit b { font: 600 calc(1.8 * var(--u))/1 var(--mono, monospace); color: #A0A4AB; }
.contagem .ci-bin .chave { position: relative; width: calc(1.8 * var(--u)); height: calc(3 * var(--u)); border-radius: calc(.4 * var(--u)); background: #0f1013;
  box-shadow: inset 0 0 0 calc(.15 * var(--u)) #2A2D33; }
.contagem .ci-bin .chave::after { content: ""; position: absolute; left: 22%; right: 22%; height: 45%; bottom: 6%; border-radius: calc(.2 * var(--u));
  background: #A0A4AB; transition: bottom .12s; }
.contagem .ci-bin .on .chave::after { bottom: 49%; }
.contagem .ci-bin .mostrador { display: grid; justify-items: center; gap: calc(.6 * var(--u)); }
.contagem .ci-bin .visor { display: grid; place-items: center; background: #140404; border-radius: calc(.5 * var(--u));
  padding: calc(.8 * var(--u)) calc(1.8 * var(--u)) calc(.4 * var(--u)); box-shadow: inset 0 0 0 calc(.2 * var(--u)) #2a0b0e; }
.contagem .ci-bin .visor::before, .contagem .ci-bin .visor .num { grid-area: 1 / 1; }
.contagem .ci-bin .visor::before { content: "8"; font: 600 calc(9 * var(--u))/1 var(--mono, monospace); color: #ff3b3b14; }
.contagem .ci-bin .num { font: 600 calc(9 * var(--u))/1 var(--mono, monospace); color: #ff3b3b; text-shadow: 0 0 calc(1.2 * var(--u)) #ff3b3b99; }
.contagem .ci-bin .binario { font: 600 calc(1.5 * var(--u))/1 var(--mono, monospace); letter-spacing: .12em; color: #A0A4AB; }

/* 6 · Indicador de pH: uma gota de ácido por segundo; o pH cai de 7 a 0 e a cor do indicador universal anda pela escala. */
.contagem .ci-ph .linha { display: flex; align-items: center; gap: calc(2.4 * var(--u)); }
.contagem .ci-ph svg { width: calc(21 * var(--u)); }
.contagem .ci-ph .suporte { fill: #2A2D33; }
.contagem .ci-ph .vidro { fill: #cfe3ff14; stroke: #A0A4AB; stroke-width: .6; }
.contagem .ci-ph .acido { fill: #dde8f5; fill-opacity: .35; transition: y .4s, height .4s; }
.contagem .ci-ph .torneira { fill: #A0A4AB; }
.contagem .ci-ph .gota { fill: #dde8f5; animation: ct-ci-gota .45s cubic-bezier(.5, 0, 1, .5) both; }
@keyframes ct-ci-gota { 0% { transform: translateY(0); opacity: 1; } 92% { opacity: 1; } 100% { transform: translateY(var(--queda)); opacity: 0; } }
.contagem .ci-ph .liquido { transition: fill .6s, transform .4s; }
.contagem .ci-ph .copo { fill: none; stroke: #A0A4AB; stroke-width: 1.3; stroke-linejoin: round; }
.contagem .ci-ph .grad { stroke: #A0A4AB; stroke-width: .5; }
.contagem .ci-ph .reflexo { stroke: #fff; stroke-width: 1.4; stroke-linecap: round; opacity: .14; }
.contagem .ci-ph .anel { fill: none; stroke: #fff; stroke-width: .6; opacity: 0; transform-box: fill-box; transform-origin: center;
  animation: ct-ci-anel .6s ease-out .42s both; }
@keyframes ct-ci-anel { from { opacity: .7; transform: scale(.2); } to { opacity: 0; transform: scale(1.4); } }
.contagem .ci-ph .bolha { fill: none; stroke: #fff; stroke-opacity: .75; stroke-width: .5; opacity: 0; }
.contagem .ci-ph .ferve .bolha.cedo, .contagem.fim .ci-ph .bolha { animation: ct-ci-bolha 1s linear var(--d) infinite; }
.contagem.fim .ci-ph .bolha { animation-duration: .55s; }
@keyframes ct-ci-bolha { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-16px); } }
.contagem .ci-ph .vapor { fill: none; stroke: #d9dbe0; stroke-width: 2.4; stroke-linecap: round; opacity: 0; }
.contagem.fim .ci-ph .vapor { animation: ct-ci-vapor 1.5s ease-out var(--d) infinite; }
@keyframes ct-ci-vapor { from { opacity: .6; transform: translateY(6px); } to { opacity: 0; transform: translateY(-12px); } }
.contagem .ci-ph .medidor { display: grid; gap: calc(.8 * var(--u)); width: calc(22 * var(--u)); padding: calc(1.2 * var(--u)) calc(1.6 * var(--u));
  background: #101114; border-radius: var(--u); box-shadow: 0 0 0 calc(.25 * var(--u)) #2A2D33; }
.contagem .ci-ph .cab-ph { display: flex; justify-content: space-between; align-items: baseline; font: 700 calc(1.6 * var(--u))/1 var(--fonte, sans-serif);
  letter-spacing: .12em; color: #A0A4AB; }
.contagem .ci-ph .estado { font-size: calc(1.3 * var(--u)); text-transform: uppercase; color: var(--cor-ph, #3DB54A); transition: color .6s; }
.contagem .ci-ph .num { font-size: calc(11 * var(--u)); justify-self: center; }
.contagem .ci-ph .escala { position: relative; display: grid; grid-template-columns: repeat(15, 1fr); height: calc(1.6 * var(--u)); }
.contagem .ci-ph .escala span:first-child { border-radius: calc(.3 * var(--u)) 0 0 calc(.3 * var(--u)); }
.contagem .ci-ph .escala span:nth-child(15) { border-radius: 0 calc(.3 * var(--u)) calc(.3 * var(--u)) 0; }
.contagem .ci-ph .seta { position: absolute; top: calc(-1.3 * var(--u)); width: 0; height: 0; border: calc(.7 * var(--u)) solid transparent;
  border-top-color: #fff; translate: -50% 0; transition: left .5s cubic-bezier(.3, 1.4, .5, 1); }
.contagem .ci-ph .marcas { display: flex; justify-content: space-between; font: 600 calc(1.2 * var(--u))/1 var(--mono, monospace); color: #A0A4AB; }

/* 7 · Monitor cardíaco: o traço do eletrocardiograma corre a tela uma vez na contagem, uma batida por segundo; nos três
   últimos, o coração dispara; no zero, a batida mais forte e a tela pisca. */
.contagem .ci-cor .monitor { width: calc(48 * var(--u)); max-width: 100%; padding: calc(1 * var(--u)); background: #16181d; border-radius: calc(1.2 * var(--u));
  box-shadow: 0 0 0 calc(.25 * var(--u)) #2A2D33, 0 var(--u) calc(3 * var(--u)) #000a; }
.contagem .ci-cor .tela { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; background: #020806; border-radius: calc(.4 * var(--u));
  overflow: hidden; }
.contagem .ci-cor .ecg { width: 100%; }
.contagem .ci-cor .grade { stroke: #0b2a17; stroke-width: .5; }
.contagem .ci-cor .traco { fill: none; stroke: #3DDC84; stroke-width: 1.3; stroke-linejoin: round; filter: drop-shadow(0 0 1px #3DDC84); }
.contagem .ci-cor .traco.velho { opacity: .45; filter: none; }
.contagem .ci-cor .cursor { fill: #3DDC84; opacity: .18; }
.contagem .ci-cor .sinais { display: grid; justify-items: end; align-content: center; gap: calc(.3 * var(--u)); padding: calc(.8 * var(--u)) calc(1.4 * var(--u));
  border-left: calc(.15 * var(--u)) solid #0f3a20; min-width: calc(13 * var(--u)); }
.contagem .ci-cor .fc { display: flex; align-items: center; gap: calc(.8 * var(--u)); font: 700 calc(1.4 * var(--u))/1 var(--fonte, sans-serif); letter-spacing: .12em; color: #3DDC84; }
.contagem .ci-cor .coracao { width: calc(2 * var(--u)); height: calc(2 * var(--u)); fill: #E4007C; }
.contagem .ci-cor .coracao.bate { animation: ct-ci-bate var(--p, 1s) ease-out .25s var(--n, 1); }
@keyframes ct-ci-bate { 0% { transform: scale(1.4); } 45%, 100% { transform: scale(1); } }
.contagem .ci-cor .bpm { font: 600 calc(3.4 * var(--u))/1 var(--mono, monospace); color: #3DDC84; }
.contagem .ci-cor .bpm small { font-size: .4em; margin-left: .3em; }
.contagem .ci-cor .num { font-size: calc(11 * var(--u)); }
.contagem .ci-cor .flash { position: absolute; inset: 0; background: #E4007C; opacity: 0; pointer-events: none; }
.contagem.fim .ci-cor .flash { animation: ct-ci-flash 1.1s ease-out .25s both; }
@keyframes ct-ci-flash { 0% { opacity: .55; } 100% { opacity: .12; } }

@media (prefers-reduced-motion: reduce) {
  .contagem *, .contagem *::before, .contagem *::after { animation: none !important; }
  .contagem .nat .caule, .contagem .arte .num { stroke-dashoffset: 0; }
  .contagem .arte .num { fill-opacity: 1; }
}`;

// As fontes das cenas de Entretenimento (quadrinhos, claquete, fliperama e nave, mangá), de Geografia (idiomas) e de
// Ciências (lousa e registrador binário), além
// da Overpass das páginas; as japonesas e a chinesa vêm só com os caracteres usados.
const FONTES = [
  "https://fonts.googleapis.com/css2?family=Bangers&family=Permanent+Marker&family=Press+Start+2P&display=swap",
  "https://fonts.googleapis.com/css2?family=Dela+Gothic+One&display=swap&text=0123456789%E4%B8%83%E5%85%AD%E4%BA%94%E5%9B%9B%E4%B8%89%E4%BA%8C%E4%B8%80%E9%9B%B6%E3%83%89%E3%83%B3%21",
  // Geografia, cena dos idiomas: o russo, o árabe e o hindi; o japonês e o chinês só com os caracteres usados.
  "https://fonts.googleapis.com/css2?family=Noto+Sans:wght@700&family=Noto+Sans+Arabic:wght@700&family=Noto+Sans+Devanagari:wght@700&display=swap",
  "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&family=Noto+Sans+SC:wght@700&display=swap&text=%E3%81%93%E3%82%93%E3%81%AB%E3%81%A1%E3%81%AF%E4%BD%A0%E5%A5%BD",
  // Ciências: o giz da lousa e o terminal do registrador binário.
  "https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=VT323&display=swap",
  // Cotidiano: a máquina de escrever e o bolo de aniversário (o VT323 da linha de cima serve ao micro-ondas e ao caixa).
  "https://fonts.googleapis.com/css2?family=Courier+Prime:wght@700&family=Pacifico&display=swap",
];
function instalarCss() {
  if (document.getElementById("css-contagem")) return;
  const s = document.createElement("style");
  s.id = "css-contagem";
  s.textContent = CSS + CSS_COTIDIANO + CSS_NATUREZA + CSS_ARTES + CSS_HISTORIA;
  document.head.append(s);
  for (const href of FONTES) {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = href;
    document.head.append(l);
  }
}

const ROMANOS = ["N", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];  // o zero é N, de nulla (monges medievais)
const romano = s => ROMANOS[s] ?? String(s);
const f = n => n.toFixed(1);

// Gerador pseudoaleatório (mulberry32), como em linear.js: sorteia a cena de História a partir da chave.
function aleatorio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- História: cinco cenas. "decorrido" acerta as animações longas para quem vê a contagem começar no meio.
function piramide(decorrido) {
  const meia = y => 64 * (y - 18) / 82, cx = 70;  // inclinação da Grande Pirâmide (cerca de 52°)
  const camadas = Array.from({ length: 7 }, (_, k) => {
    const yb = 100 - 10 * k, yt = yb - 10;
    return `<polygon class="camada ${k % 2 ? "b" : "a"}" style="animation-delay:calc(var(--atraso, 0s) + ${k}s)"
      points="${f(cx - meia(yb))},${yb} ${f(cx + meia(yb))},${yb} ${f(cx + meia(yt))},${yt} ${f(cx - meia(yt))},${yt}"/>`;
  }).join("");
  return `<svg viewBox="0 0 140 112" aria-hidden="true"><rect class="chao" x="0" y="100" width="140" height="12" rx="2"/>
    <circle r="6" fill="#FFD100" opacity=".9"><animateMotion dur="7s" begin="${f(-decorrido)}s" fill="freeze" path="M8 70 Q70 -30 132 70"/></circle>
    ${camadas}<polygon class="topo" points="${f(cx - meia(30))},30 ${f(cx + meia(30))},30 ${cx},18"/></svg>`;
}
function coliseu(s) {
  const arcos = (y, h, w, cls, acesos) => Array.from({ length: 7 }, (_, k) => {
    const x = 26 + k * (148 / 7) + (148 / 7 - w) / 2;
    return `<path class="${cls}${k < acesos ? " acesa" : ""}" data-k="${k}" d="M${f(x)} ${y} v${-h + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 v${h - w / 2} z"/>`;
  }).join("");
  return `<svg viewBox="0 0 200 118" aria-hidden="true"><defs><clipPath id="ct-ruina">
      <path d="M18 14 H120 L126 22 H140 L146 30 H156 L160 44 H170 L174 58 H182 L182 116 H18 Z"/></clipPath></defs>
    <rect x="0" y="112" width="200" height="6" rx="2" fill="#1c1e23"/>
    <g clip-path="url(#ct-ruina)">
      <rect class="pedra" x="20" y="14" width="160" height="98"/>
      <rect class="friso" x="20" y="28" width="160" height="2"/><rect class="friso" x="20" y="52" width="160" height="2"/>
      <rect class="friso" x="20" y="80" width="160" height="2"/>
      ${Array.from({ length: 10 }, (_, k) => `<rect class="vao" x="${f(30 + k * 15.4)}" y="18" width="5" height="6" rx="1"/>`).join("")}
      ${arcos(50, 18, 11, "vao", 0)}${arcos(78, 22, 12, "vao", 0)}${arcos(110, 26, 13, "arco", s)}
    </g></svg>`;
}
const HORAS = [7, 6, 5, 4, 3, 2, 1];
const anguloSol = h => 165 - (7 - h) * 25;  // graus: VII à esquerda, I à direita, longe da base
function relogioDeSol(s, decorrido) {
  const rad = a => a * Math.PI / 180;
  const horas = HORAS.map(h => {
    const a = rad(anguloSol(h));
    return `<line class="raio" x1="0" y1="0" x2="${f(44 * Math.cos(a))}" y2="${f(-44 * Math.sin(a))}"/>
      <text class="hora${h === s ? " agora" : ""}" data-h="${h}" x="${f(36 * Math.cos(a))}" y="${f(-36 * Math.sin(a))}">${ROMANOS[h]}</text>`;
  }).join("");
  // O sol vai da direita (leste) para a esquerda e a sombra aponta sempre para o lado oposto, da esquerda para a direita.
  return `<svg viewBox="-52 -62 104 70" aria-hidden="true">
    <circle class="astro" r="5"><animateMotion dur="7s" begin="${f(-decorrido)}s" fill="freeze" path="M44 -50 Q0 -78 -44 -50"/></circle>
    <path class="mostrador" d="M-46 0 A46 46 0 0 1 46 0 Z"/>${horas}
    <path class="sombra" d="M0 -2 L42 0 L0 2 Z" style="transform: rotate(${-anguloSol(Math.max(1, Math.min(7, s)))}deg)"/>
    <path class="gnomon" d="M-3 0 L0 -12 L3 0 Z"/><rect x="-50" y="0" width="100" height="5" rx="1.5" fill="#3a3f4b"/></svg>`;
}
const TORRES = [[22, 74], [52, 56], [82, 68], [112, 48], [142, 62], [172, 44], [200, 58]];
function muralha(s) {
  const pts = TORRES.map(([x, y]) => `${x},${y}`).join(" "), topo = TORRES.map(([x, y]) => `${x},${y - 4.5}`).join(" ");
  const torres = TORRES.map(([x, y], k) => `<g transform="translate(${x} ${y})">
    <rect class="torre" x="-7" y="-15" width="14" height="17"/>
    ${[-7, -3.2, .8, 4.6].map(dx => `<rect class="torre" x="${dx}" y="-18" width="2.4" height="3.2"/>`).join("")}
    <rect class="janela" x="-1.6" y="-10" width="3.2" height="5" rx="1.6"/>
    <g class="farol${k < 8 - s ? " acesa" : ""}" data-k="${k}">
      <circle class="fumaca" cx="0" cy="-26" r="2.4" style="animation-delay:${f(-k * .3)}s"/>
      <circle class="fumaca" cx="1.2" cy="-26" r="2" style="animation-delay:${f(-k * .3 - .8)}s"/>
      <path class="chama" d="M0 -18 c-3 -3 -2.4 -6.5 0 -9.5 c2.4 3 3 6.5 0 9.5z"/></g></g>`).join("");
  return `<svg viewBox="0 0 222 112" aria-hidden="true">
    <path class="serra" d="M0 112 L0 70 L18 58 L40 66 L62 40 L84 58 L104 34 L128 52 L150 36 L170 30 L190 46 L222 34 L222 112 Z"/>
    <polyline class="muro" points="${pts}"/><polyline class="ameias" points="${topo}"/>${torres}
    <path class="serra2" d="M0 112 L0 96 L30 88 L56 94 L86 86 L118 94 L146 84 L176 90 L204 82 L222 88 L222 112 Z"/></svg>`;
}
const SIMBOLOS = [
  ["Cristianismo", `<path d="M-1.3 -6.5 h2.6 v3.6 h3.2 v2.6 h-3.2 v6.8 h-2.6 v-6.8 h-3.2 v-2.6 h3.2 z"/>`],
  ["Islamismo", `<path d="M1.2 -5.3 A5.5 5.5 0 1 0 1.2 5.3 A4.3 4.3 0 1 1 1.2 -5.3 Z"/><path d="M3.6 -2 L4.2 -.6 L5.7 -.6 L4.5 .3 L5 1.8 L3.6 .9 L2.2 1.8 L2.7 .3 L1.5 -.6 L3 -.6 Z"/>`],
  ["Judaísmo", `<path class="tra" stroke-width="1.1" stroke-linejoin="round" d="M0 -6 L5.2 3 L-5.2 3 Z M0 6 L5.2 -3 L-5.2 -3 Z"/>`],
  ["Budismo", `<circle class="tra" r="5" stroke-width="1.1"/><circle r="1.4"/>` + Array.from({ length: 8 }, (_, k) => {
    const a = k * Math.PI / 4;
    return `<line class="tra" stroke-width=".8" x1="${f(1.4 * Math.cos(a))}" y1="${f(1.4 * Math.sin(a))}" x2="${f(6.4 * Math.cos(a))}" y2="${f(6.4 * Math.sin(a))}"/>`;
  }).join("")],
  ["Hinduísmo", `<text class="om" x="0" y=".5">ॐ</text>`],
  // Yin-yang: o ponto claro fica na metade escura (embaixo) e o escuro na clara (em cima).
  ["Taoísmo", `<circle class="tra" r="5.5" stroke-width=".8"/><path d="M0 -5.5 A5.5 5.5 0 0 1 0 5.5 A2.75 2.75 0 0 1 0 0 A2.75 2.75 0 0 0 0 -5.5 Z"/><circle cx="0" cy="-2.75" r=".9"/><circle class="furo" cx="0" cy="2.75" r=".9"/>`],
  ["Xintoísmo", `<path d="M-6.8 -5.2 Q0 -6.8 6.8 -5.2 L6.4 -3.8 Q0 -5.3 -6.4 -3.8 Z"/><rect x="-5.2" y="-2.6" width="10.4" height="1.2"/><rect x="-4.4" y="-4" width="1.4" height="10"/><rect x="3" y="-4" width="1.4" height="10"/>`],
];
function religioes(s) {
  const discos = SIMBOLOS.map(([nome, d], k) => {
    const a = -Math.PI / 2 + k * 2 * Math.PI / 7;
    return `<g transform="translate(${f(38 * Math.cos(a))} ${f(38 * Math.sin(a))})"><g class="item${k < 8 - s ? " acesa" : ""}" data-k="${k}">
      <g class="contra"><circle class="disco" r="9.5"/><g class="simbolo" transform="scale(1.05)">${d}</g><title>${nome}</title></g></g></g>`;
  }).join("");
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle class="aro" r="38"/><g class="giro">${discos}</g></svg>`;
}
const acender = (caixa, sel, n) => caixa.querySelectorAll(sel).forEach(g => g.classList.toggle("acesa", +g.dataset.k < n));
const badgeH = `<span class="badge" style="background:#2F5BEA;color:#fff">História</span>`;
const rotH = `<div class="rot">Próxima pergunta em</div>`;
const HISTORIA = [
  { html: (s, d) => `<div class="cena hist hp">${badgeH}<div class="linha">${piramide(d)}<div class="numbox">${rotH}<div class="num">${romano(s)}</div></div></div></div>`,
    texto: romano },
  { html: s => `<div class="cena hist hc">${badgeH}${rotH}<div class="num">${romano(s)}</div>${coliseu(s)}</div>`,
    texto: romano, depois: (caixa, s) => acender(caixa, ".arco", s) },
  { html: (s, d) => `<div class="cena hist hs">${badgeH}<div class="linha">${relogioDeSol(s, d)}<div class="romano">${rotH}<div class="num">${romano(s)}</div></div></div></div>`,
    texto: romano,
    depois: (caixa, s) => {
      caixa.querySelector(".sombra").style.transform = `rotate(${-anguloSol(Math.max(1, Math.min(7, s)))}deg)`;
      caixa.querySelectorAll(".hora").forEach(t => t.classList.toggle("agora", +t.dataset.h === s));
    } },
  { html: s => `<div class="cena hist hm">${badgeH}${rotH}<div class="num">${romano(s)}</div>${muralha(s)}</div>`,
    texto: romano, depois: (caixa, s) => acender(caixa, ".farol", 8 - s) },
  { html: s => `<div class="cena hist hr">${badgeH}${rotH}<div class="roda">${religioes(s)}<div class="num">${romano(s)}</div></div></div>`,
    texto: romano, depois: (caixa, s) => acender(caixa, ".item", 8 - s) },
];
const badge = t => `<span class="badge" style="background:${CORES[t][0]};color:${CORES[t][1]}">${t}</span>`;
const rot = `<div class="rot">Próxima pergunta em</div>`;
const folhas = [98, 88, 77, 66, 54, 43].map((y, k) => k % 2
  ? `<path class="folha dir" style="animation-delay:calc(var(--atraso, 0s) + ${k + .5}s)" d="M51 ${y} c6 -10 20 -11 25 -3 c-8 7 -19 9 -25 3z"/>`
  : `<path class="folha esq" style="animation-delay:calc(var(--atraso, 0s) + ${k + .5}s)" d="M49 ${y} c-6 -10 -20 -11 -25 -3 c8 7 19 9 25 3z"/>`).join("");
const petalas = Array.from({ length: 6 }, (_, k) => {
  const a = k * Math.PI / 3;
  return `<circle cx="${(50 + 7 * Math.cos(a)).toFixed(1)}" cy="${(13 + 7 * Math.sin(a)).toFixed(1)}" r="5" fill="#F4F4F2"/>`;
}).join("");
const marcasRelogio = Array.from({ length: 12 }, (_, k) => {
  const a = k * Math.PI / 6, r1 = k % 3 ? 33 : 30;
  return `<line class="marca" x1="${(r1 * Math.sin(a)).toFixed(1)}" y1="${(-r1 * Math.cos(a)).toFixed(1)}" x2="${(35 * Math.sin(a)).toFixed(1)}" y2="${(-35 * Math.cos(a)).toFixed(1)}"/>`;
}).join("");
const orbita = (graus, dur) => `<g transform="rotate(${graus})"><ellipse class="orbita" rx="52" ry="17"/>
  <circle class="eletron" r="3.6"><animateMotion dur="${dur}s" repeatCount="indefinite" path="M52 0 A52 17 0 1 1 -52 0 A52 17 0 1 1 52 0"/></circle></g>`;

// ---- Esportes: cinco cenas (futebol, vôlei, basquete, tênis e automobilismo), sorteadas sem olhar o subtema.
const badgeE = `<span class="badge" style="background:#00A3E0;color:#000">Esportes</span>`;
const rotE = `<div class="rot">Próxima pergunta em</div>`;
// A bola de futebol tradicional (de 32 gomos): o pentágono preto no meio, as costuras e os pentágonos da borda, cortados
// pelo contorno.
const pent = (cx, cy, r, giro) => Array.from({ length: 5 }, (_, k) => {
  const a = (giro + k * 72 - 90) * Math.PI / 180;
  return `${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`;
}).join(" ");
const bolaFutebol = `<defs><clipPath id="ct-fut-bola"><circle r="5.4"/></clipPath></defs><g class="giro-bola">
  <circle class="couro" r="5.4"/><g clip-path="url(#ct-fut-bola)"><polygon class="gomo" points="${pent(0, 0, 1.9, 0)}"/>
  ${Array.from({ length: 5 }, (_, k) => {
    const a = (k * 72 - 90) * Math.PI / 180, b = (k * 72 + 90) * Math.PI / 180;
    return `<line class="costura" x1="${f(1.9 * Math.cos(a))}" y1="${f(1.9 * Math.sin(a))}" x2="${f(4.2 * Math.cos(a))}" y2="${f(4.2 * Math.sin(a))}"/>
      <polygon class="gomo" points="${pent(5.6 * Math.cos(b), 5.6 * Math.sin(b), 2.1, k * 72 + 180)}"/>`;
  }).join("")}</g><circle r="5.4" fill="none" stroke="#000" stroke-width=".7"/></g>`;
const JOG = [[34, 60], [64, 30], [92, 86], [122, 44], [150, 80], [178, 38], [204, 66]];
const GOL = [236, 60];
const posBola = s => s > 0 ? JOG[Math.max(0, 7 - s)] ?? JOG[0] : GOL;
function futebol(s) {
  const listras = Array.from({ length: 6 }, (_, k) => `<rect class="listra" x="${k * 40}" y="6" width="20" height="108"/>`).join("");
  const [x, y] = posBola(s);
  return `<svg viewBox="0 0 248 120" aria-hidden="true"><defs><pattern id="ct-fut-rede" width="4" height="4" patternUnits="userSpaceOnUse">
      <path d="M0 0 L4 4 M4 0 L0 4" stroke="#ffffff88" stroke-width=".5"/></pattern></defs>
    <rect class="grama" x="0" y="6" width="240" height="108" rx="3"/>${listras}
    <rect class="cal" x="6" y="10" width="228" height="100"/><line class="cal" x1="120" y1="10" x2="120" y2="110"/>
    <circle class="cal" cx="120" cy="60" r="16"/><rect class="cal" x="196" y="32" width="38" height="56"/><rect class="cal" x="220" y="46" width="14" height="28"/>
    <rect class="rede" x="234" y="48" width="10" height="24"/>
    <polyline class="trajeto" points="${[...JOG, GOL].map(p => p.join(",")).join(" ")}"/>
    ${JOG.map(([a, b]) => `<circle class="jog" cx="${a}" cy="${b}" r="4.2"/>`).join("")}
    <g class="bola" style="transform: translate(${x}px, ${y}px)">${bolaFutebol}</g></svg>`;
}
const volei = () => `<svg viewBox="0 0 200 112" aria-hidden="true"><defs><pattern id="ct-vol-rede" width="4" height="4" patternUnits="userSpaceOnUse">
    <path d="M0 0 H4 M0 0 V4" stroke="#ffffff99" stroke-width=".5" fill="none"/></pattern></defs>
  <rect class="areia" x="0" y="94" width="200" height="18" rx="2"/>
  <line class="poste" x1="100" y1="44" x2="100" y2="96"/><rect class="rede" x="98" y="44" width="4" height="22"/>
  <ellipse class="sombra" cx="45" cy="97" rx="7" ry="2"/>
  <g class="vaivem"><g class="alto"><g transform="translate(45 84)"><circle r="7" fill="#F4F4F2"/>
    <path d="M-7 0 Q0 -3 7 0 M-3 -6 Q2 0 -3 6 M3 -6 Q-1 0 4 6" stroke="#00A3E0" stroke-width="1.6" fill="none"/>
    <path d="M-6 -3 Q0 -1 6 -3" stroke="#FFD100" stroke-width="1.4" fill="none"/></g></g></g></svg>`;
const doisDigitos = s => String(s).padStart(2, "0");
const basquete = s => `<svg viewBox="0 0 160 150" aria-hidden="true">
  <rect class="caixa" x="52" y="2" width="56" height="30" rx="3"/><text class="num" x="80" y="17.5">${doisDigitos(s)}</text>
  <rect class="tabela" x="34" y="36" width="92" height="56" rx="2"/><rect class="luz" x="34" y="36" width="92" height="4" rx="2"/>
  <rect class="tabela" x="64" y="58" width="32" height="24"/>
  <path class="rede" d="M66 90 L71 108 M72 90 L75 108 M80 90 L80 108 M88 90 L85 108 M94 90 L89 108 M71 108 L89 108 M68 98 L92 98"/>
  <ellipse class="aro" cx="80" cy="90" rx="15" ry="3.2"/>
  <line x1="0" y1="148" x2="160" y2="148" stroke="#F7941D" stroke-width="2"/>
  <g class="bola"><g transform="translate(118 118)"><circle r="9"/><path d="M-9 0 H9 M0 -9 V9 M-6.5 -6.2 Q-2 0 -6.5 6.2 M6.5 -6.2 Q2 0 6.5 6.2"/></g></g></svg>`;
const QUIQUES = [[168, 32], [54, 88], [182, 84], [40, 36], [174, 60], [58, 62], [166, 42], [50, 74]];
const quique = s => QUIQUES[Math.max(0, Math.min(7, 7 - s))];
function tenis(s) {
  const [x, y] = quique(s);
  return `<svg viewBox="0 0 220 120" aria-hidden="true"><rect class="fora" x="0" y="0" width="220" height="120" rx="3"/>
    <rect class="saibro" x="14" y="12" width="192" height="96"/>
    <rect class="lin" x="18" y="16" width="184" height="88"/><line class="lin" x1="18" y1="27" x2="202" y2="27"/><line class="lin" x1="18" y1="93" x2="202" y2="93"/>
    <line class="lin" x1="62" y1="27" x2="62" y2="93"/><line class="lin" x1="158" y1="27" x2="158" y2="93"/><line class="lin" x1="62" y1="60" x2="158" y2="60"/>
    ${QUIQUES.map(([a, b], k) => `<ellipse class="marca${k <= 7 - s ? " feita" : ""}" data-k="${k}" cx="${a}" cy="${b}" rx="2.6" ry="1.6"/>`).join("")}
    <line class="rede" x1="110" y1="8" x2="110" y2="112"/>
    <g class="bola" style="transform: translate(${x}px, ${y}px)"><circle r="3"/></g></svg>`;
}
// Automobilismo: uma luz vermelha a mais por segundo (cinco no máximo); no zero, todas verdes e o carro arranca.
const classeLuz = (s, k) => s === 0 ? " verde" : k < Math.min(5, 8 - s) ? " acesa" : "";
function automobilismo(s) {
  const luzes = Array.from({ length: 5 }, (_, k) => {
    const x = 30 + k * 26;
    return `<rect class="portico" x="${x - 9}" y="10" width="18" height="40" rx="3"/>
      <circle class="luz${classeLuz(s, k)}" data-k="${k}" cx="${x}" cy="21" r="6"/>
      <circle class="luz${classeLuz(s, k)}" data-k="${k}" cx="${x}" cy="39" r="6"/>`;
  }).join("");
  return `<svg viewBox="0 0 164 104" aria-hidden="true"><rect class="portico" x="12" y="4" width="140" height="8" rx="2"/>${luzes}
    <rect class="pista" x="0" y="66" width="164" height="36" rx="2"/><line class="faixa-pista" x1="0" y1="84" x2="164" y2="84"/>
    <g class="carro"><g transform="translate(14 76)">
      <path d="M0 6 L6 2 H18 L24 -2 H34 L38 2 H52 L58 6 Z" fill="#00A3E0"/><path d="M24 -2 L28 -6 H32 L34 -2 Z" fill="#111"/>
      <rect x="52" y="0" width="7" height="2" fill="#00A3E0"/><rect x="-2" y="-2" width="5" height="6" fill="#00A3E0"/>
      <circle cx="10" cy="7" r="4" fill="#111" stroke="#555"/><circle cx="46" cy="7" r="4" fill="#111" stroke="#555"/></g></g></svg>`;
}
const ESPORTES = [
  { html: s => `<div class="cena esp ef">${badgeE}${rotE}<div class="num">${s}</div>${futebol(s)}<div class="grito">Gol!</div></div>`,
    depois: (caixa, s) => { const [x, y] = posBola(s); caixa.querySelector(".bola").style.transform = `translate(${x}px, ${y}px)`; } },
  { html: s => `<div class="cena esp ev">${badgeE}${rotE}<div class="num">${s}</div>${volei()}</div>` },
  { html: s => `<div class="cena esp eb">${badgeE}${rotE}${basquete(s)}</div>`, texto: doisDigitos },
  { html: s => `<div class="cena esp et">${badgeE}${rotE}<div class="num">${s}</div>${tenis(s)}</div>`,
    depois: (caixa, s) => {
      const [x, y] = quique(s), b = caixa.querySelector(".bola");
      b.style.transform = `translate(${x}px, ${y}px)`;
      const c = b.firstElementChild; c.replaceWith(c.cloneNode());  // recomeça o voo (a bola sobe e desce)
      caixa.querySelectorAll(".marca").forEach(m => m.classList.toggle("feita", +m.dataset.k <= 7 - s));
    } },
  { html: s => `<div class="cena esp ea">${badgeE}${rotE}${automobilismo(s)}<div class="num">${s}</div></div>`,
    depois: (caixa, s) => caixa.querySelectorAll(".luz").forEach(l => l.setAttribute("class", "luz" + classeLuz(s, +l.dataset.k))) },
];

// ---- Entretenimento (2026-11-26): o começo do filme e dez cenas com som próprio (arena-suspense.js, "Entretenimento|1" a
// "|10"), sorteadas como as de História. depois(caixa, s) não depende do segundo anterior: um celular que pula segundos
// fica certo. Os sons que acompanham cada cena estão em SONS_CENAS, com a mesma ordem.
const f1 = n => (Math.round(n * 10) / 10).toString();
const reinicia = el => { if (el) el.replaceWith(el.cloneNode(true)); };  // recomeça as animações de um elemento
const repetir = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.getBoundingClientRect(); el.classList.add(cls); };
// Pixel art: cada letra é uma cor (ou [cor, classe]); "." é vazio; os pixels iguais em fileira viram um retângulo só.
function pixels(linhas, cores) {
  let r = "";
  linhas.forEach((l, y) => {
    for (let x = 0; x < l.length;) {
      const ch = l[x];
      if (ch === ".") { x++; continue; }
      let w = 1; while (l[x + w] === ch) w++;
      const [cor, cls] = [].concat(cores[ch]);
      r += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${cor}"${cls ? ` class="${cls}"` : ""}/>`;
      x += w;
    }
  });
  return r;
}
const badgeEn = `<span class="badge" style="background:#8E4FC9;color:#fff">Entretenimento</span>`;
const filme = {
  html: s => `<div class="cena ent">${badgeEn}<div class="pelicula"><div class="furos"></div><div class="quadro">
    <div class="varredura"></div><div class="anel a1"></div><div class="anel a2"></div><div class="cruz"></div><div class="riscos"></div>
    <div class="num">${s}</div></div><div class="furos"></div></div>${rot}</div>` };

// 1. Claquete: a haste bate a cada segundo; o número é a tomada, escrito a giz.
const hoje = new Date(), DATA = `${doisDigitos(hoje.getDate())}/${doisDigitos(hoje.getMonth() + 1)}/${String(hoje.getFullYear()).slice(2)}`;
const claquete = {
  html: s => `<div class="cena en en-claq">${badgeEn}${rot}<div class="claq">
      <div class="bracos"><div class="braco fixo"></div><div class="braco movel"></div></div>
      <div class="lousa">
        <div class="campo"><span>Produção</span><b>Mestre2 · Arena</b></div>
        <div class="trio"><div class="campo"><span>Rolo</span><b>E-1</b></div><div class="campo"><span>Cena</span><b>12</b></div>
          <div class="campo tomada"><span>Tomada</span><b class="num">${s}</b></div></div>
        <div class="duo"><div class="campo"><span>Direção</span><b>Você</b></div><div class="campo"><span>Data</span><b>${DATA}</b></div></div>
      </div></div><div class="grito">Ação!</div></div>`,
  depois: c => reinicia(c.querySelector(".movel")) };

// 2. Pipoca: 1 grão estoura no 7, 2 no 6… 7 no 1 (28 no monte); no zero, transborda.
const GRAO = `<circle r="4.2"/><circle cx="3.1" cy="-2.2" r="3.3"/><circle cx="-3.2" cy="-1.6" r="3.2"/><circle cx=".4" cy="2.9" r="3"/><circle class="miolo" cx="-.5" cy="-.3" r="1.2"/>`;
const PIP = (() => {
  const r = aleatorio(11), graos = [];
  for (const [n, y, m] of [[9, 61, 29], [7, 53, 24], [6, 45, 18], [4, 37, 12], [2, 30, 5]])
    for (let i = 0; i < n; i++) graos.push({ x: 60 - m + 2 * m * i / (n - 1) + r() * 3 - 1.5, y: y + r() * 3 - 1.5, g: Math.round(r() * 360) });
  const sobra = Array.from({ length: 12 }, (_, k) => {
    const lado = k % 2 ? 1 : -1;
    return { x: 60 + lado * (36 + r() * 20), y: 121 + r() * 4, mx: 60 + lado * (12 + r() * 22), my: -6 - r() * 18, g: Math.round(r() * 360) };
  });
  return { graos, sobra };
})();
const ACUM = s => (8 - s) * (9 - s) / 2;  // grãos estourados até o fim do segundo s: 1, 3, 6… 28
// Os grãos que estouram no segundo s; cada um pula no instante do seu estouro no som (j × 0,8 s / n).
const lotePipoca = s => s > 0 ? [ACUM(s + 1), ACUM(s)] : [28, 28];
const graosPipoca = s => {
  const [de, ate] = lotePipoca(s);
  return PIP.graos.map((p, k) => {
    const pula = k >= de && k < ate, d = pula ? (k - de) * .8 / (ate - de) : 0;
    return `<g class="grao${k < ate ? " visto" : ""}${pula ? " pula" : ""}" data-k="${k}" style="--x:${f1(p.x)}px;--y:${f1(p.y)}px;--g:${p.g}deg;--d:${d.toFixed(2)}s">${GRAO}</g>`;
  }).join("");
};
const bordaBalde = y => [30 + 7 * (y - 67) / 59, 90 - 7 * (y - 67) / 59];
const balde = (() => {
  const listras = Array.from({ length: 6 }, (_, i) => `<polygon class="${i % 2 ? "branca" : "verm"}" points="${30 + 10 * i},67 ${40 + 10 * i},67 ${f1(37 + 46 / 6 * (i + 1))},126 ${f1(37 + 46 / 6 * i)},126"/>`).join("");
  const [a1, b1] = bordaBalde(80), [a2, b2] = bordaBalde(112);
  return `${listras}<path class="aro" d="M27 59 H93 L92 67 H28 Z"/><text class="marca" x="60" y="64.6">PIPOCA</text>
    <polygon class="faixa" points="${f1(a1)},80 ${f1(b1)},80 ${f1(b2)},112 ${f1(a2)},112"/>`;
})();
const pipoca = {
  html: s => `<div class="cena en en-pip">${badgeEn}${rot}<svg viewBox="0 0 120 132" aria-hidden="true">
      <ellipse class="sombra" cx="60" cy="127" rx="40" ry="3"/><g class="monte">${graosPipoca(s)}</g>${balde}
      <text class="num" x="60" y="96.5">${s}</text>
      ${PIP.sobra.map((p, k) => `<g class="grao sobra" style="--x:${f1(p.x)}px;--y:${f1(p.y)}px;--mx:${f1(p.mx)}px;--my:${f1(p.my)}px;--g:${p.g}deg;--d:${(k * .05).toFixed(2)}s">${GRAO}</g>`).join("")}
    </svg></div>`,
  depois: (c, s) => {
    if (s === 0) return;
    const [de, ate] = lotePipoca(s);
    c.querySelectorAll(".monte .grao").forEach(g => {
      const k = +g.dataset.k;
      if (k >= de && k < ate) { g.style.setProperty("--d", `${((k - de) * .8 / (ate - de)).toFixed(2)}s`); g.classList.add("visto"); repetir(g, "pula"); }
      else g.classList.toggle("visto", k < ate);
    });
  } };

// 3. TV de tubo: o botão gira e a TV troca de canal a cada segundo; no zero, no ar. (Os canais também estão em
// arena-suspense.js, que toca o som de cada um.)
const CANAL_TV = { 7: "barras", 6: "chuvisco", 5: "teste", 4: "noticias", 3: "rolando", 2: "chuvisco", 1: "barras", 0: "noar" };
const tv = {
  html: s => `<div class="cena en en-tv">${badgeEn}${rot}<div class="tv">
      <div class="antena"><i class="vara e"></i><i class="vara d"></i><i class="cupula"></i></div>
      <div class="movel"><div class="moldura"><div class="tela-tv" data-canal="${CANAL_TV[s]}">
          <div class="canal c-barras"></div><div class="canal c-teste"></div><div class="canal c-rolando"></div>
          <div class="canal c-noticias"><span class="aovivo">AO VIVO</span><div class="letreiro"><span>ÚLTIMAS · A PRÓXIMA PERGUNTA JÁ VAI COMEÇAR · FIQUE LIGADO ·</span></div></div>
          <div class="canal c-noar"></div><div class="chuvisco"></div><div class="estalo"></div>
          <div class="osd">${s ? `CANAL ${doisDigitos(s)}` : "NO AR"}</div><div class="num">${s}</div><div class="vidro"></div>
        </div></div>
        <div class="painel"><i class="botao" style="--giro:${(7 - s) * 40}deg"></i><i class="botao b2"></i><i class="grade-som"></i></div></div>
      <div class="pes"><i></i><i></i></div></div><div class="grito">No ar!</div></div>`,
  depois: (c, s) => {
    c.querySelector(".tela-tv").dataset.canal = CANAL_TV[s];
    c.querySelector(".osd").textContent = s ? `CANAL ${doisDigitos(s)}` : "NO AR";
    c.querySelector(".botao").style.setProperty("--giro", `${(7 - s) * 40}deg`);
    reinicia(c.querySelector(".estalo")); reinicia(c.querySelector(".antena"));
  } };

// 4. Toca-discos: o braço chega à borda do disco no 1 e desce no zero; nos três últimos, o disco é arranhado.
const anguloBraco = s => s ? (7 - s) * 4 : 30;
const vinil = {
  html: s => `<div class="cena en en-vin">${badgeEn}${rot}<div class="linha"><svg viewBox="0 0 150 112" aria-hidden="true">
      <rect class="base" x="2" y="2" width="146" height="108" rx="7"/><circle class="prato" cx="58" cy="56" r="48"/>
      <g transform="translate(58 56)"><g class="gira"><circle class="estrobo" r="46.5"/><g class="arranha">
        <circle class="disco" r="44"/>${[40, 37, 34, 31, 28, 25, 22, 19].map(r => `<circle class="sulco" r="${r}"/>`).join("")}
        <circle class="selo" r="15"/><text class="selo-txt" y="-7.5">LADO A</text><text class="selo-txt" y="8">33⅓ RPM</text>
        <circle class="eixo" r="1.6"/></g></g>
        <path class="brilho" d="M0 0 L-30 -32 A44 44 0 0 1 -8 -43 Z"/><path class="brilho" d="M0 0 L30 32 A44 44 0 0 1 8 43 Z"/></g>
      <rect class="trilho" x="136" y="52" width="4" height="40" rx="2"/><rect class="pitch" x="133" y="68" width="10" height="5" rx="1"/>
      <rect class="start" x="16" y="95" width="18" height="8" rx="1.5"/><circle class="led" cx="10" cy="99" r="2.2"/>
      <g transform="translate(128 20)"><g class="braco" style="transform: rotate(${anguloBraco(s)}deg)">
        <rect class="contrapeso" x="-4" y="-17" width="8" height="9" rx="1.5"/><path class="haste" d="M0 0 L-1 50 L-6 70"/>
        <rect class="capsula" x="-10" y="68" width="8" height="6" rx="1" transform="rotate(18 -6 71)"/>
        <circle class="pivo" r="7"/><circle r="2.5" fill="#d9d6df"/></g></g>
    </svg><div class="num">${s}</div></div></div>`,
  depois: (c, s) => { c.querySelector(".braco").style.transform = `rotate(${anguloBraco(s)}deg)`; if (s <= 3) reinicia(c.querySelector(".arranha")); } };

// 5. Violão: afinando, uma corda solta por segundo; harmônicos no 1; o acorde de bossa no zero.
const CORDAS_Y = [38, 44, 50, 56, 62, 68];  // da 6ª corda (Mi grave), no alto, à 1ª (Mi agudo)
const NOTA_VIO = { 7: ["Mi", "6ª corda"], 6: ["Lá", "5ª corda"], 5: ["Ré", "4ª corda"], 4: ["Sol", "3ª corda"], 3: ["Si", "2ª corda"],
                   2: ["Mi", "1ª corda"], 1: ["Mi", "harmônicos"], 0: ["C7M(9)", "bossa nova"] };
const violaoSvg = s => {
  const veios = [14, 22, 29, 83, 90, 96].map((y, k) => `<path class="veio" d="M0 ${y} C50 ${y + (k % 2 ? 1.5 : -1.5)} 100 ${y + (k % 2 ? -1 : 1)} 160 ${y}"/>`).join("");
  const cordas = CORDAS_Y.map((y, i) => `<g class="corda${i < 3 ? " bordao" : ""}" data-k="${i}">
      <path class="vib" d="M0 ${y} Q40 ${y - 5} 138 ${y} Q40 ${y + 5} 0 ${y} Z"/>
      <line class="fio" x1="0" y1="${y}" x2="138.6" y2="${y}" style="stroke-width:${[1.5, 1.3, 1.1, .9, .8, .7][i]}"/></g>`).join("");
  return `<svg viewBox="0 0 160 104" aria-hidden="true">
    <path class="tampo" d="M0 4 H124 C148 4 160 26 160 52 C160 78 148 100 124 100 H0 Z"/>${veios}
    <path class="filete" d="M0 4 H124 C148 4 160 26 160 52 C160 78 148 100 124 100 H0"/><path class="filete2" d="M0 6.6 H124 C145 6.6 157.4 27 157.4 52 C157.4 77 145 97.4 124 97.4 H0"/>
    <circle class="anel" cx="74" cy="52" r="30.4" stroke-width=".6"/><circle class="mosaico-a" cx="74" cy="52" r="27.6"/><circle class="mosaico-b" cx="74" cy="52" r="27.6"/>
    <circle class="anel" cx="74" cy="52" r="25.4" stroke-width="1"/><circle class="boca" cx="74" cy="52" r="23.4"/>
    <text class="num" x="74" y="53">${s}</text>
    <rect class="escala" x="0" y="30" width="50" height="46" rx="1"/><line class="traste" x1="10" y1="30" x2="10" y2="76"/><line class="traste" x1="32" y1="30" x2="32" y2="76"/>
    <rect class="cavalete" x="134" y="28" width="16" height="50" rx="3"/><rect class="rastilho" x="137.6" y="31" width="1.8" height="44" rx=".9"/>
    ${cordas}</svg>`;
};
const tocarCordas = (c, s) => {
  const quais = s >= 2 ? [7 - s] : s === 1 ? [0, 5] : [0, 1, 2, 3, 4, 5];
  for (const i of quais) {
    const g = c.querySelector(`.corda[data-k="${i}"]`), novo = g.cloneNode(true);
    novo.classList.add("toca"); novo.classList.toggle("harm", s === 1);
    novo.style.setProperty("--d", s === 0 ? `${i * .025}s` : "0s");
    g.replaceWith(novo);
  }
};
const violao = {
  html: s => `<div class="cena en en-vio">${badgeEn}${rot}${violaoSvg(s)}
      <div class="afinador"><div class="mostrador"><i class="agulha"></i></div><b class="nota">${NOTA_VIO[s][0]}</b><span class="qual">${NOTA_VIO[s][1]}</span></div></div>`,
  depois: (c, s) => { tocarCordas(c, s); c.querySelector(".nota").textContent = NOTA_VIO[s][0]; c.querySelector(".qual").textContent = NOTA_VIO[s][1];
                      reinicia(c.querySelector(".agulha")); } };

// 6. Quadrinhos: um balão de explosão e uma onomatopeia por segundo; no zero, KABUM!
const ONOMA = { 7: "POW!", 6: "BAM!", 5: "ZÁS!", 4: "TUM!", 3: "PLAFT!", 2: "CRÁS!", 1: "VUPT!", 0: "KABUM!" };
const COR_HQ = { 7: "#FFFFFF", 6: "#00A3E0", 5: "#FFFFFF", 4: "#E4007C", 3: "#FFFFFF", 2: "#00A3E0", 1: "#FFFFFF", 0: "#E8412C" };
const POS_HQ = { 7: "right:5%;top:8%;--rot:-10deg", 6: "left:5%;bottom:8%;--rot:8deg", 5: "right:5%;bottom:8%;--rot:-7deg",
                 4: "right:6%;top:9%;--rot:9deg", 3: "left:5%;bottom:8%;--rot:-9deg", 2: "right:5%;bottom:8%;--rot:7deg",
                 1: "right:6%;top:9%;--rot:-8deg", 0: "left:0;right:0;bottom:5%;text-align:center;--rot:-4deg;font-size:calc(7 * var(--u))" };
function estrela(semente, pontas = 16) {  // o balão de explosão, com as pontas irregulares
  const r = aleatorio(semente * 7919 + 3), pts = [];
  for (let k = 0; k < pontas * 2; k++) {
    const a = k / (pontas * 2) * Math.PI * 2 + r() * .12, raio = k % 2 ? 26 + r() * 8 : 40 + r() * 9;
    pts.push(`${f1(raio * Math.cos(a))},${f1(raio * Math.sin(a))}`);
  }
  return pts.join(" ");
}
const quadrinhos = {
  html: s => `<div class="cena en en-hq">${badgeEn}${rot}<div class="painel-hq">
      <div class="retic"></div><div class="raios" style="transform: rotate(${(7 - s) * 9}deg)"></div>
      <div class="legenda">Enquanto isso…</div>
      <svg class="estouro pop" viewBox="-50 -50 100 100" style="--cor:${COR_HQ[s]}" aria-hidden="true"><polygon class="som" points="${estrela(s + 1)}"/><polygon class="est" points="${estrela(s + 1)}"/></svg>
      <div class="num">${s}</div><div class="onoma pop" style="${POS_HQ[s]}">${ONOMA[s]}</div></div></div>`,
  depois: (c, s) => {
    const est = c.querySelector(".estouro");
    est.style.setProperty("--cor", COR_HQ[s]); est.querySelectorAll("polygon").forEach(p => p.setAttribute("points", estrela(s + 1)));
    repetir(est, "pop");
    const o = c.querySelector(".onoma"); o.textContent = ONOMA[s]; o.setAttribute("style", POS_HQ[s]); repetir(o, "pop");
    c.querySelector(".raios").style.transform = `rotate(${(7 - s) * 9}deg)`;
    if (s > 0) repetir(c.querySelector(".painel-hq"), "treme");
  } };

// 7. Mangá: linhas de ação vibrando, o número em close e o numeral japonês no carimbo; no 3, 2, 1 os olhos se estreitam.
const KANJI = ["零", "一", "二", "三", "四", "五", "六", "七"];
function linhasFoco(semente, n = 84) {  // linhas de concentração: triângulos finos da borda do quadro até perto do centro
  const r = aleatorio(semente); let d = "";
  for (let k = 0; k < n; k++) {
    const a = (k + r() * .8) / n * Math.PI * 2, larg = .006 + r() * .014, ri = .9 + r() * .45;
    d += `M${f1(Math.cos(a) * 36 * ri)} ${f1(Math.sin(a) * 23 * ri)}L${f1(Math.cos(a - larg) * 120)} ${f1(Math.sin(a - larg) * 120)}L${f1(Math.cos(a + larg) * 120)} ${f1(Math.sin(a + larg) * 120)}Z`;
  }
  return d;
}
const OLHO = `<g class="olho-in"><path d="M-17 -1 Q-4 -13 16 -6 Q9 10 -12 8 Q-16 5 -17 -1 Z" fill="#fff"/>
    <g clip-path="url(#ct-en-olho)"><ellipse cx="1" cy="0" rx="7.5" ry="9.5" fill="#3d1f66"/><ellipse cx="1" cy="1.5" rx="5.5" ry="7" fill="#8E4FC9"/>
      <ellipse cx="1" cy="0" rx="2.8" ry="4.2" fill="#111"/><path d="M-18 -14 H18 V-5 Q0 -9 -18 1 Z" fill="#0003"/>
      <circle cx="-2.5" cy="-3.5" r="2.4" fill="#fff"/><circle cx="3.5" cy="3.5" r="1.1" fill="#fff"/></g>
    <path d="M-18 0 Q-4 -14 17 -6.5" fill="none" stroke="#111" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M-17 -1 L-22 -4.5" stroke="#111" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M-12 8 Q2 10.5 13 3" fill="none" stroke="#111" stroke-width="1" stroke-linecap="round"/></g>
  <path class="sobrancelha" d="M-20 -15 Q-3 -20 16 -12" fill="none" stroke="#111" stroke-width="2.6" stroke-linecap="round"/>`;
const OLHOS = `<defs><clipPath id="ct-en-olho"><path d="M-17 -1 Q-4 -13 16 -6 Q9 10 -12 8 Q-16 5 -17 -1 Z"/></clipPath></defs>
  <g transform="translate(50 23)">${OLHO}</g><g transform="translate(110 23) scale(-1 1)">${OLHO}</g>`;
const manga = {
  html: s => `<div class="cena en en-manga">${badgeEn}${rot}<div class="pagina">
      <div class="quadro tira"><svg viewBox="0 0 160 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${OLHOS}</svg></div>
      <div class="quadro principal"><div class="tom"></div>
        <svg class="focos" viewBox="-80 -50 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path class="foco a" d="${linhasFoco(s * 7 + 1)}"/><path class="foco b" d="${linhasFoco(s * 7 + 4)}"/></svg>
        <div class="num">${s}</div><div class="sfx">ドン!</div><div class="hanko carimba">${KANJI[s]}</div></div></div></div>`,
  depois: (c, s) => {
    c.querySelector(".foco.a").setAttribute("d", linhasFoco(s * 7 + 1)); c.querySelector(".foco.b").setAttribute("d", linhasFoco(s * 7 + 4));
    const h = c.querySelector(".hanko"); h.textContent = KANJI[s]; repetir(h, "carimba");
  } };

// 8. Cartas: uma carta dada por segundo, do 7 de copas ao Ás de espadas; no zero, o curinga.
const NAIPES = {
  copas: { cor: "#D7263D", d: `<path d="M0 4.6 C-2.2 2.6 -5 .6 -5 -1.9 C-5 -3.7 -3.7 -4.9 -2.4 -4.9 C-1.3 -4.9 -.4 -4.2 0 -3.2 C.4 -4.2 1.3 -4.9 2.4 -4.9 C3.7 -4.9 5 -3.7 5 -1.9 C5 .6 2.2 2.6 0 4.6 Z"/>` },
  ouros: { cor: "#D7263D", d: `<path d="M0 -5 L3.7 0 L0 5 L-3.7 0 Z"/>` },
  espadas: { cor: "#141218", d: `<path d="M0 -5 C-2.2 -2.9 -5 -1 -5 1.4 C-5 3.1 -3.7 4.1 -2.4 4.1 C-1.5 4.1 -.8 3.7 -.4 3 C-.5 3.9 -1 4.6 -1.8 5.1 L1.8 5.1 C1 4.6 .5 3.9 .4 3 C.8 3.7 1.5 4.1 2.4 4.1 C3.7 4.1 5 3.1 5 1.4 C5 -1 2.2 -2.9 0 -5 Z"/>` },
  paus: { cor: "#141218", d: `<circle cx="0" cy="-2.4" r="2.4"/><circle cx="-2.6" cy="1.2" r="2.4"/><circle cx="2.6" cy="1.2" r="2.4"/><circle cx="0" cy=".6" r="1.3"/><path d="M-.5 1 L-1.7 5.1 H1.7 L.5 1 Z"/>` },
};
const PIPS = {  // a posição dos naipes no meio de cada carta, como nos baralhos de verdade ([x, y, de cabeça para baixo])
  1: [[0, 0]], 2: [[0, -12], [0, 12, 1]], 3: [[0, -12], [0, 0], [0, 12, 1]],
  4: [[-6.5, -12], [6.5, -12], [-6.5, 12, 1], [6.5, 12, 1]], 5: [[-6.5, -12], [6.5, -12], [0, 0], [-6.5, 12, 1], [6.5, 12, 1]],
  6: [[-6.5, -12], [6.5, -12], [-6.5, 0], [6.5, 0], [-6.5, 12, 1], [6.5, 12, 1]],
  7: [[-6.5, -12], [6.5, -12], [0, -6], [-6.5, 0], [6.5, 0], [-6.5, 12, 1], [6.5, 12, 1]],
};
const MAO = [[7, "copas"], [6, "paus"], [5, "ouros"], [4, "espadas"], [3, "copas"], [2, "paus"], [1, "espadas"]];
function carta(v, naipe) {
  const N = NAIPES[naipe], r = v === 1 ? "A" : String(v);
  const pips = PIPS[v].map(([x, y, inv]) => `<g transform="translate(${x} ${y}) scale(${v === 1 ? 1.5 : .52})${inv ? " rotate(180)" : ""}">${N.d}</g>`).join("");
  const canto = `<text class="rank" x="-11.6" y="-14.4">${r}</text><g transform="translate(-11.6 -8.8) scale(.3)">${N.d}</g>`;
  return `<rect class="face" x="-15" y="-21" width="30" height="42" rx="2.6"/><g fill="${N.cor}">${pips}${canto}<g transform="rotate(180)">${canto}</g></g>`;
}
const estrela5 = (r1, r2) => Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? r2 : r1;
  return `${k ? "L" : "M"}${f1(r * Math.cos(a))} ${f1(r * Math.sin(a) - 2)}`; }).join("") + "Z";
const CURINGA = `<rect class="face" x="-15" y="-21" width="30" height="42" rx="2.6"/><rect x="-12" y="-18" width="24" height="36" rx="1.6" fill="none" stroke="#8E4FC9" stroke-width=".8"/>
  <path d="${estrela5(8.5, 3.5)}" fill="#8E4FC9"/><text class="cur" x="0" y="13">CURINGA</text>`;
const VERSO = `<rect class="face" x="-15" y="-21" width="30" height="42" rx="2.6"/><rect x="-12.5" y="-18.5" width="25" height="37" rx="1.4" fill="#8E4FC9"/>
  <path d="M-12.5 -18.5 L12.5 18.5 M12.5 -18.5 L-12.5 18.5 M0 -18.5 L12.5 0 L0 18.5 L-12.5 0 Z" stroke="#ffffff55" stroke-width=".6" fill="none"/>`;
const POS_CARTA = k => [78 + k * 20, 62 + Math.pow(k - 3, 2) * .8, (k - 3) * 5];
const cartasDadas = s => s > 0 ? 8 - s : 7;
const cartas = {
  html: s => { const n = cartasDadas(s);
    return `<div class="cena en en-cartas">${badgeEn}${rot}<div class="num">${s}</div><svg viewBox="0 0 220 112" aria-hidden="true">
      <rect class="borda-mesa" x="2" y="4" width="216" height="104" rx="14"/><rect class="feltro" x="7" y="9" width="206" height="94" rx="10"/>
      <rect class="risco" x="16" y="18" width="188" height="76" rx="8"/>
      <g class="monte">${[[1.4, -1.4], [.7, -.7], [0, 0]].map(([dx, dy]) => `<g transform="translate(${f1(32 + dx)} ${f1(58 + dy)})">${VERSO}</g>`).join("")}</g>
      ${MAO.map(([v, np], k) => { const [x, y, g] = POS_CARTA(k);
        return `<g class="carta${k < n ? " dada" : ""}${k === n - 1 && s > 0 ? " nova" : ""}" data-k="${k}" style="--x:${x}px;--y:${f1(y)}px;--g:${g}deg">${carta(v, np)}</g>`; }).join("")}
      <g class="curinga">${CURINGA}</g></svg></div>`; },
  depois: (c, s) => { const n = cartasDadas(s);
    c.querySelectorAll(".carta").forEach(g => { const k = +g.dataset.k; g.classList.toggle("dada", k < n); g.classList.remove("nova");
                                                if (k === n - 1 && s > 0) repetir(g, "nova"); }); } };

// 9. Fliperama: a tela de "Continuar?", com o robozinho tonto; no zero, entra a ficha e é START.
const COR_ROBO = { Y: "#FFD100", G: "#A0A4AB", C: "#00E5FF", M: "#2a2730", P: "#8E4FC9", W: "#F4F4F2", L: "#6b6f78" };
const ROBO_FELIZ = [".....YY.....", "......G.....", "..GGGGGGGG..", "..GCCGGCCG..", "G.GCCGGCCG.G", "G.GGGGGGGG.G", "G.GGMMMMGG.G",
                    "GG.GGGGGG.GG", "..PPPPPPPP..", "..PPWPPWPP..", "..PPPPPPPP..", "...LL..LL...", "...LL..LL...", "..LLL..LLL.."];
const ROBO_KO = [".....YY.....", "......G.....", "..GGGGGGGG..", "..GMMGGMMG..", "..GGGGGGGG..", "..GGGGGGGG..", "..GGGMMGGG..",
                 "...GGGGGG...", "G.PPPPPPPP.G", "G.PPWPPWPP.G", "G.PPPPPPPP.G", "...LL..LL...", "...LL..LL...", "..LLL..LLL.."];
const TONTO = [0, 1, 2].map(k => `<g><animateMotion dur="1.1s" begin="${f1(-k * .37)}s" repeatCount="indefinite" path="M-4.5 0 A4.5 1.4 0 1 1 4.5 0 A4.5 1.4 0 1 1 -4.5 0"/>
  <rect x="-.5" y="-1.5" width="1" height="3" fill="#FFD100"/><rect x="-1.5" y="-.5" width="3" height="1" fill="#FFD100"/></g>`).join("");
const fliperama = {
  html: s => `<div class="cena en en-arc">${badgeEn}${rot}<div class="crt">
      <div class="placar"><span>1P <b>007300</b></span><span class="hi">RECORDE <b>078500</b></span></div>
      <div class="pergunta">CONTINUAR?</div><div class="start">START!</div>
      <div class="num">${s}</div>
      <svg class="robo" viewBox="-2 -5 16 19" aria-hidden="true"><g class="ko">${pixels(ROBO_KO, COR_ROBO)}<g transform="translate(6 -2.5)">${TONTO}</g></g>
        <g class="feliz">${pixels(ROBO_FELIZ, COR_ROBO)}</g></svg>
      <div class="ficha"><span class="insira">INSIRA FICHA</span><span class="cred0">CRÉDITOS 00</span><span class="cred1">CRÉDITOS 01</span></div>
      <div class="scan"></div></div></div>` };

// 10. Nave: a nave derruba um disco voador por segundo, do meio para as pontas; no zero, salta para a próxima fase.
const COR_DISCO = { C: "#00E5FF", L: "#B8A9D9", Y: ["#FFD100", "luz"] };
const DISCO = ["....CCC....", "..LLLLLLL..", ".LYLLYLLYL.", "LLLLLLLLLLL", "..LL...LL.."];
const COR_NAVE = { W: "#F4F4F2", C: "#00A3E0", P: "#8E4FC9", F: ["#F7941D", "chama"] };
const NAVE = [".....W.....", ".....W.....", "....WWW....", "....WCW....", "...WWCWW...", "...WWWWW...", "..WWPWPWW..", ".WWWWWWWWW.",
              "WWPWWWWWPWW", "W..WW.WW..W", "...FF.FF..."];
const ORDEM = [3, 2, 4, 1, 5, 0, 6];
const posDisco = k => [20 + k * 20, 26 + Math.abs(k - 3) * 6];
const alvoNave = s => s > 0 ? posDisco(ORDEM[7 - s]) : [80, 0];
const ESTRELAS = (() => { const r = aleatorio(5), lentas = [], rapidas = [];
  for (let k = 0; k < 22; k++) lentas.push([f1(4 + r() * 152), f1(r() * 112)]);
  for (let k = 0; k < 10; k++) rapidas.push([f1(4 + r() * 152), f1(r() * 112)]);
  const camada = (lista, w, h, cor) => [0, -112].map(dy => lista.map(([x, y]) => `<rect x="${x}" y="${f1(+y + dy)}" width="${w}" height="${h}" fill="${cor}"/>`).join("")).join("");
  return `<g class="estrelas lentas">${camada(lentas, .8, .8, "#6b6f78")}</g><g class="estrelas rapidas">${camada(rapidas, 1, 2, "#F4F4F2")}</g>`; })();
const tiro = s => {  // o laser sai aos 0,3 s e o disco explode aos 0,45 s, como no som
  if (s === 0) return "";
  const [tx, ty] = alvoNave(s), cores = ["#FFD100", "#F7941D", "#fff", "#E8412C"];
  const faiscas = Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4 + .3, r = 7 + (k % 3) * 2;
    return `<rect class="faisca" x="${f1(tx - .8)}" y="${f1(ty - .8)}" width="1.6" height="1.6" fill="${cores[k % 4]}" style="--dx:${f1(Math.cos(a) * r)}px;--dy:${f1(Math.sin(a) * r)}px"/>`; }).join("");
  return `<rect class="laser" x="${f1(tx - .7)}" y="${ty + 3}" width="1.4" height="${86 - ty}"/><circle class="clarao" cx="${tx}" cy="${ty}" r="4"/>${faiscas}`;
};
const pontos = s => `PONTOS ${String((7 - s) * 100).padStart(6, "0")}`;
const nave = {
  html: s => { const [nx] = alvoNave(s);
    return `<div class="cena en en-nave">${badgeEn}${rot}<div class="num">${s}</div><svg viewBox="0 0 160 112" aria-hidden="true">
      <defs><clipPath id="ct-en-espaco"><rect width="160" height="112" rx="4"/></clipPath></defs>
      <rect class="espaco" width="160" height="112" rx="4"/><g clip-path="url(#ct-en-espaco)">${ESTRELAS}
      <text class="hud" x="6" y="9">${pontos(s)}</text>
      ${Array.from({ length: 7 }, (_, k) => { const [x, y] = posDisco(k), o = ORDEM.indexOf(k);
        return `<g class="disco${o < 7 - s ? " abatido" : ""}${s > 0 && o === 7 - s ? " alvo" : ""}" data-k="${k}" transform="translate(${x} ${y})">
          <g class="flutua" style="animation-delay:${f1(-k * .2)}s"><g transform="translate(-5.5 -2.5)">${pixels(DISCO, COR_DISCO)}</g></g></g>`; }).join("")}
      <g class="tiros">${tiro(s)}</g>
      <g class="sobe"><g class="nave" style="transform: translateX(${nx}px)"><g transform="translate(-5.5 89)">${pixels(NAVE, COR_NAVE)}</g></g></g></g>
    </svg><div class="grito">Próxima fase!</div></div>`; },
  depois: (c, s) => {
    c.querySelectorAll(".disco").forEach(d => { const o = ORDEM.indexOf(+d.dataset.k);
      d.classList.toggle("abatido", o < 7 - s); d.classList.toggle("alvo", s > 0 && o === 7 - s); });
    c.querySelector(".nave").style.transform = `translateX(${alvoNave(s)[0]}px)`;
    c.querySelector(".tiros").innerHTML = tiro(s);
    c.querySelector(".hud").textContent = pontos(s);
  } };
const ENTRETENIMENTO = [filme, claquete, pipoca, tv, vinil, violao, quadrinhos, manga, cartas, fliperama, nave];

// ---- Geografia (2026-11-26): o globo e dez cenas com som próprio (arena-suspense.js, "Geografia|1" a "|10"),
// sorteadas como as de História. depois(caixa, s) não depende do segundo anterior.
const badgeGeo = `<span class="badge" style="background:#00A84F;color:#000">Geografia</span>`;

// ---- 1. Painel do aeroporto
const VOOS = [["LISBOA", "A12"], ["TÓQUIO", "B03"], ["CAIRO", "C21"], ["OTTAWA", "A08"], ["CANBERRA", "D15"], ["NAIRÓBI", "B06"],
              ["BOGOTÁ", "C19"], ["OSLO", "A02"], ["HANÓI", "D11"], ["LIMA", "B17"]];
const LARG = [10, 3, 10];  // destino, portão, situação (letras de cada coluna)
// As quatro linhas do painel no segundo s: o voo de cima embarca; no zero, embarca a pergunta.
function linhasPainel(s) {
  const i = 7 - s;
  return [0, 1, 2, 3].map(r => {
    const [dest, portao] = s === 0 && r === 0 ? ["PERGUNTA", "M02"] : VOOS[Math.min(VOOS.length - 1, s === 0 ? i + r - 1 : i + r)];
    return [dest, portao, r === 0 ? "EMBARQUE" : r === 1 ? "CONFIRMADO" : "NO HORÁRIO"];
  });
}
const celulas = (txt, n) => [...txt.padEnd(n, " ").slice(0, n)].map(c => `<i class="cel">${c === " " ? "&nbsp;" : c}</i>`).join("");
const AVIAO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>`;
const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function virar(cel, final, atraso) {
  const alvo = final === " " ? " " : final, passos = 2 + Math.floor(Math.random() * 4);
  const bater = ch => { cel.textContent = ch; cel.classList.toggle("va"); cel.classList.toggle("vb", !cel.classList.contains("va")); };
  for (let k = 0; k < passos; k++) setTimeout(() => bater(LETRAS[Math.floor(Math.random() * LETRAS.length)]), atraso + k * 45);
  setTimeout(() => bater(alvo === " " ? " " : alvo), atraso + passos * 45);
}
const aeroporto = {
  html: s => `<div class="cena ge ge-aero">${badgeGeo}${rot}<div class="painel">
      <div class="topo-painel">${AVIAO}<b>PARTIDAS</b><small>Embarque<br>em</small><div class="placa"><div class="num">${s}</div></div></div>
      <div class="cab"><span>DESTINO</span><span>PORTÃO</span><span>SITUAÇÃO</span></div>
      ${linhasPainel(s).map((l, r) => `<div class="linha-voo${r === 0 ? " embarque" : ""}">${l.map((t, c) => `<span class="campo${c === 2 ? " situacao" : ""}">${celulas(t, LARG[c])}</span>`).join("")}</div>`).join("")}
    </div></div>`,
  depois: (c, s) => {
    linhasPainel(s).forEach((l, r) => {
      const campos = c.querySelectorAll(".linha-voo")[r].querySelectorAll(".campo");
      l.forEach((t, col) => [...t.padEnd(LARG[col], " ")].forEach((ch, j) => {
        const cel = campos[col].children[j], atual = cel.textContent === " " ? " " : cel.textContent;
        if (atual !== ch) virar(cel, ch, (col * 6 + j) * 9);
      }));
    });
  },
};

// ---- 2. Bússola
const ANG_BUS = { 7: 90, 6: 225, 5: 405, 4: 270, 3: 135, 2: 315, 1: 180, 0: 360 };  // sempre pelo caminho mais curto
const RUMO = { 7: "Leste", 6: "Sudoeste", 5: "Nordeste", 4: "Oeste", 3: "Sudeste", 2: "Noroeste", 1: "Sul", 0: "Norte!" };
const rumo = s => `${RUMO[s]} <small>${ANG_BUS[s] % 360}°</small>`;
const bussolaSvg = s => {
  const marcas = Array.from({ length: 36 }, (_, k) => { const a = k * Math.PI / 18, r1 = k % 9 === 0 ? 41 : k % 3 === 0 ? 43 : 45;
    return `<line class="marca${k % 3 === 0 ? " forte" : ""}" x1="${f1(r1 * Math.sin(a))}" y1="${f1(-r1 * Math.cos(a))}" x2="${f1(47 * Math.sin(a))}" y2="${f1(-47 * Math.cos(a))}"/>`; }).join("");
  const letras = [["N", 0, " n"], ["L", 90, ""], ["S", 180, ""], ["O", 270, ""], ["NE", 45, " p"], ["SE", 135, " p"], ["SO", 225, " p"], ["NO", 315, " p"]]
    .map(([t, a, c]) => { const r = c ? 30 : 35, rad = a * Math.PI / 180;
      return `<text class="letra${c}" x="${f1(r * Math.sin(rad))}" y="${f1(-r * Math.cos(rad))}">${t}</text>`; }).join("");
  const ponta = (a, r, cls) => { const rad = a * Math.PI / 180, w = r > 20 ? 5 : 3.4, e = (a - 90) * Math.PI / 180, d = (a + 90) * Math.PI / 180;
    const p = [r * Math.sin(rad), -r * Math.cos(rad)], l = [w * Math.sin(e), -w * Math.cos(e)], q = [w * Math.sin(d), -w * Math.cos(d)];
    return `<path class="rosa-a" d="M0 0 L${f1(p[0])} ${f1(p[1])} L${f1(l[0])} ${f1(l[1])} Z"/><path class="rosa-b" d="M0 0 L${f1(p[0])} ${f1(p[1])} L${f1(q[0])} ${f1(q[1])} Z"/>`; };
  const rosa = [45, 135, 225, 315].map(a => ponta(a, 18)).join("") + [0, 90, 180, 270].map(a => ponta(a, 26)).join("");
  return `<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle class="aro1" r="57"/><circle class="aro2" r="53"/><circle class="face" r="48"/>
    ${marcas}${rosa}${letras}
    <g class="agulha" style="transform: rotate(${ANG_BUS[s]}deg)"><path class="norte" d="M0 -40 L4.6 0 L-4.6 0 Z"/><path class="sul" d="M0 40 L4.6 0 L-4.6 0 Z"/></g>
    <circle class="pino" r="3.4"/><ellipse class="vidro" cx="-14" cy="-22" rx="22" ry="11" transform="rotate(-30 -14 -22)"/></svg>`;
};
const bussola = {
  html: s => `<div class="cena ge ge-bus">${badgeGeo}${rot}<div class="linha">${bussolaSvg(s)}<div class="numbox"><div class="num">${s}</div><div class="rumo">${rumo(s)}</div></div></div></div>`,
  depois: (c, s) => { c.querySelector(".agulha").style.transform = `rotate(${ANG_BUS[s]}deg)`; c.querySelector(".rumo").innerHTML = rumo(s); },
};

// ---- 3. Monumentos à noite
const MON = [["Torre Eiffel", "Paris"], ["Big Ben", "Londres"], ["Torre de Pisa", "Pisa"], ["Taj Mahal", "Agra"], ["Cristo Redentor", "Rio de Janeiro"],
             ["Ópera de Sydney", "Sydney"], ["Pirâmides de Gizé", "Gizé"]];
const facho = x => `<polygon class="facho" points="${x - 3},104 ${x + 3},104 ${x + 15},26 ${x - 15},26"/>`;
const MONUMENTOS = [
  `${facho(18)}<path class="sil" fill-rule="evenodd" d="M8 102 L14.5 72 L16.5 52 L17.5 30 L18 21 L18.5 30 L19.5 52 L21.5 72 L28 102 Z M12 102 Q18 89 24 102 Z"/><rect class="sil" x="12.6" y="71" width="10.8" height="1.6"/><rect class="sil" x="15.4" y="51" width="5.2" height="1.4"/>`,
  `${facho(44)}<rect class="sil" x="39.5" y="50" width="9" height="52"/><rect class="sil" x="38.5" y="44" width="11" height="12"/><polygon class="sil" points="38.5,44 44,26 49.5,44"/><circle class="det relogio" cx="44" cy="50" r="3.2"/>`,
  `${facho(68)}<g transform="rotate(5 68 102)"><rect class="sil" x="62" y="52" width="12" height="50" rx="1.5"/><rect class="sil" x="64" y="45" width="8" height="8" rx="1"/>${[60, 68, 76, 84, 92].map(y => `<rect class="det" x="62" y="${y}" width="12" height=".9"/>`).join("")}</g>`,
  `${facho(100)}<rect class="sil" x="84" y="92" width="32" height="10"/><rect class="sil" x="89" y="71" width="22" height="22"/><path class="det" d="M96 92 V82 Q100 76 104 82 V92 Z"/>
     <path class="sil" d="M91 72 C91 60 97 54 100 48 C103 54 109 60 109 72 Z"/><rect class="sil" x="99.5" y="42" width="1" height="7"/>
     <path class="sil" d="M86 72 C86 67 88.5 65 89.5 63 C90.5 65 93 67 93 72 Z"/><path class="sil" d="M107 72 C107 67 109.5 65 110.5 63 C111.5 65 114 67 114 72 Z"/>
     <rect class="sil" x="80" y="62" width="2.6" height="40"/><rect class="sil" x="117.4" y="62" width="2.6" height="40"/><circle class="sil" cx="81.3" cy="61" r="1.8"/><circle class="sil" cx="118.7" cy="61" r="1.8"/>`,
  `${facho(140)}<path class="morro" d="M120 102 Q130 82 140 77 Q150 82 160 102 Z"/><rect class="sil" x="137.8" y="73.6" width="4.4" height="3.6"/>
     <path class="sil" d="M137.3 74 L138.4 56.5 L141.6 56.5 L142.7 74 Z"/><path class="sil" d="M129.5 56.4 Q140 54 150.5 56.4 L150.5 58.3 Q140 56.4 129.5 58.3 Z"/><circle class="sil" cx="140" cy="53" r="1.9"/>`,
  `${facho(177)}<rect class="sil" x="161" y="96" width="34" height="6"/><path class="sil" d="M164 96 Q166 80 176 73 Q172 84 172 96 Z"/><path class="sil" d="M171 96 Q174 78 187 71 Q181 84 180 96 Z"/><path class="sil" d="M179 96 Q183 82 194 79 Q189 88 188 96 Z"/>`,
  `${facho(211)}<path class="sil" d="M188 102 L196 90 L204 102 Z"/><path class="sil" d="M198 102 L211 82 L224 102 Z"/><path class="det" d="M211 82 L224 102 L216 102 Z"/>`,
];
const FOGOS = [[46, 30, "#FFD100"], [112, 22, "#E8412C"], [178, 32, "#00A84F"], [84, 42, "#3fa9f5"]].map(([x, y, cor], b) =>
  Array.from({ length: 14 }, (_, k) => { const a = k * Math.PI / 7, r = 13 + (k % 2) * 4;
    return `<circle class="faisca" cx="${x}" cy="${y}" r="1.1" fill="${cor}" style="--dx:${f1(Math.cos(a) * r)}px;--dy:${f1(Math.sin(a) * r)}px;--d:${(.15 + b * .28).toFixed(2)}s"/>`; }).join("")).join("");
const ESTRELAS_NOITE = Array.from({ length: 26 }, (_, k) => { const r = aleatorio(k + 40);
  return `<circle class="estrela" cx="${f1(r() * 226)}" cy="${f1(r() * 60)}" r="${f1(.3 + r() * .5)}" style="animation-delay:${f1(-r() * 2.4)}s"/>`; }).join("");
const ondeMon = s => s > 0 ? `<b>${MON[7 - s][1]}</b> · ${MON[7 - s][0]}` : "<b>Fogos!</b> · sete cidades, sete monumentos";
const monumentos = {
  html: s => `<div class="cena ge ge-mon">${badgeGeo}${rot}<div class="num">${s}</div><svg viewBox="0 0 228 112" aria-hidden="true">
      <defs><linearGradient id="ct-ge-noite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d22"/><stop offset="1" stop-color="#1d2b55"/></linearGradient>
        <linearGradient id="ct-ge-holofote" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F2C46B" stop-opacity=".42"/><stop offset="1" stop-color="#F2C46B" stop-opacity="0"/></linearGradient></defs>
      <rect width="228" height="112" rx="4" fill="url(#ct-ge-noite)"/>${ESTRELAS_NOITE}
      <circle cx="206" cy="16" r="6" fill="#F1E6D0"/><circle cx="209" cy="14" r="5.4" fill="#0b1430"/>
      ${MONUMENTOS.map((m, k) => `<g class="mon${k < 8 - s - (s ? 0 : 1) ? " acesa" : ""}${k === 5 ? " branca" : ""}" data-k="${k}">${m}</g>`).join("")}
      <rect class="chao" x="0" y="102" width="228" height="10" rx="2"/>${FOGOS}</svg><div class="onde">${ondeMon(s)}</div></div>`,
  depois: (c, s) => { c.querySelectorAll(".mon").forEach(g => g.classList.toggle("acesa", +g.dataset.k < (s ? 8 - s : 7))); c.querySelector(".onde").innerHTML = ondeMon(s); },
};

// ---- 4. Bandeiras
const BANDEIRAS = {
  japao: (w, h) => `<rect width="${w}" height="${h}" fill="#fff"/><circle cx="${w / 2}" cy="${h / 2}" r="${f1(h * .3)}" fill="#BC002D"/>`,
  nigeria: (w, h) => `<rect width="${w}" height="${h}" fill="#fff"/><rect width="${f1(w / 3)}" height="${h}" fill="#008751"/><rect x="${f1(w * 2 / 3)}" width="${f1(w / 3)}" height="${h}" fill="#008751"/>`,
  italia: (w, h) => `<rect width="${w}" height="${h}" fill="#fff"/><rect width="${f1(w / 3)}" height="${h}" fill="#009246"/><rect x="${f1(w * 2 / 3)}" width="${f1(w / 3)}" height="${h}" fill="#CE2B37"/>`,
  colombia: (w, h) => `<rect width="${w}" height="${h / 2}" fill="#FCD116"/><rect y="${h / 2}" width="${w}" height="${h / 4}" fill="#003893"/><rect y="${h * .75}" width="${w}" height="${h / 4}" fill="#CE1126"/>`,
  alemanha: (w, h) => `<rect width="${w}" height="${f1(h / 3)}" fill="#000"/><rect y="${f1(h / 3)}" width="${w}" height="${f1(h / 3)}" fill="#DD0000"/><rect y="${f1(h * 2 / 3)}" width="${w}" height="${f1(h / 3)}" fill="#FFCE00"/>`,
  franca: (w, h) => `<rect width="${w}" height="${h}" fill="#fff"/><rect width="${f1(w / 3)}" height="${h}" fill="#002395"/><rect x="${f1(w * 2 / 3)}" width="${f1(w / 3)}" height="${h}" fill="#ED2939"/>`,
  // O Brasil, simplificado: losango a 1,7 módulo das bordas, círculo de raio 3,5 módulos, faixa branca em arco e algumas estrelas.
  brasil: (w, h) => { const m = w / 20;
    return `<defs><clipPath id="ct-ge-esfera"><circle cx="${f1(10 * m)}" cy="${f1(7 * m)}" r="${f1(3.5 * m)}"/></clipPath></defs>
      <rect width="${w}" height="${h}" fill="#009C3B"/><polygon points="${f1(1.7 * m)},${f1(7 * m)} ${f1(10 * m)},${f1(1.7 * m)} ${f1(18.3 * m)},${f1(7 * m)} ${f1(10 * m)},${f1(12.3 * m)}" fill="#FFDF00"/>
      <circle cx="${f1(10 * m)}" cy="${f1(7 * m)}" r="${f1(3.5 * m)}" fill="#002776"/>
      <g clip-path="url(#ct-ge-esfera)"><circle cx="${f1(11.9 * m)}" cy="${f1(16.35 * m)}" r="${f1(10.05 * m)}" fill="none" stroke="#fff" stroke-width="${f1(.55 * m)}"/>
      ${[[9, 8.6], [10.4, 9.2], [11.6, 8.4], [8.2, 9.6], [10, 10.1], [12.2, 9.5], [9.6, 9.6]].map(([x, y]) => `<circle cx="${f1(x * m)}" cy="${f1(y * m)}" r="${f1(.16 * m)}" fill="#fff"/>`).join("")}</g>`; },
};
const MASTROS = [["japao", "Japão"], ["nigeria", "Nigéria"], ["italia", "Itália"], ["brasil", "Brasil"], ["colombia", "Colômbia"], ["alemanha", "Alemanha"], ["franca", "França"]];
const ORDEM_BAND = [0, 6, 1, 5, 2, 4, 3];  // de fora para dentro; o Brasil, no meio, no 1
const hasteadas = s => s > 0 ? ORDEM_BAND.slice(0, 8 - s) : ORDEM_BAND;
const CONFETE = Array.from({ length: 26 }, (_, k) => { const r = aleatorio(k + 7);
  return `<rect class="confete" x="${f1(20 + r() * 184)}" y="${f1(-4 - r() * 10)}" width="2" height="1.2" fill="${["#009C3B", "#FFDF00", "#002776", "#fff"][k % 4]}" style="--dx:${f1(r() * 30 - 15)}px;--d:${f1(r() * .5)}s"/>`; }).join("");
const bandeiras = {
  html: s => { const h = hasteadas(s);
    return `<div class="cena ge ge-band">${badgeGeo}${rot}<div class="num">${s}</div><svg viewBox="0 0 224 102" aria-hidden="true">
      <rect class="chao" x="0" y="88" width="224" height="3" rx="1.5"/>
      ${MASTROS.map(([id, nome], k) => { const x = 16 + k * 32, br = id === "brasil", topo = br ? 8 : 30, [w, hh] = br ? [30, 21] : [26, 17.3];
        return `<g class="mastro${br ? " brasil" : ""}${h.includes(k) ? " hasteada" : ""}" data-k="${k}"><line class="haste" x1="${x}" y1="${topo}" x2="${x}" y2="89"/>
          <circle class="ponta" cx="${x}" cy="${topo - 1.5}" r="1.6"/><g class="sobe"><g transform="translate(${x + .6} ${topo + 1})"><g class="tremula">${BANDEIRAS[id](w, hh)}</g></g></g>
          <text class="pais" x="${x}" y="98.5">${nome}</text></g>`; }).join("")}${CONFETE}</svg></div>`; },
  depois: (c, s) => { const h = hasteadas(s); c.querySelectorAll(".mastro").forEach(g => g.classList.toggle("hasteada", h.includes(+g.dataset.k))); },
};

// ---- 5. Idiomas
const OLAS = { 7: ["こんにちは", "japonês", "oiia", 250, -.15], 6: ["Jambo", "suaíli", "ao", 140, .1], 5: ["مرحبا", "árabe", "aaa", 175, .05],
               4: ["Привет", "russo", "ie", 130, -.1], 3: ["नमस्ते", "hindi", "aae", 215, .12], 2: ["你好", "mandarim", "ia", 255, -.25],
               1: ["Bonjour", "francês", "ou", 165, .2], 0: ["Olá!", "português", "oa", 205, .35] };
const LINGUA = { 7: "ja", 6: "sw", 5: "ar", 4: "ru", 3: "hi", 2: "zh", 1: "fr", 0: "pt" };  // para a fonte certa de cada escrita
const POS_IDI = Array.from({ length: 7 }, (_, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 7; return [50 + 39 * Math.cos(a), 50 + 38 * Math.sin(a)]; });
const idiomas = {
  html: s => `<div class="cena ge ge-idi">${badgeGeo}${rot}<div class="roda">
      <div class="globinho"><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle class="mar" r="46"/><ellipse class="mer" rx="20" ry="46"/><ellipse class="mer" rx="38" ry="46"/>
        <line class="mer" x1="-46" x2="46" y1="0" y2="0"/><line class="mer" x1="-40" x2="40" y1="-22" y2="-22"/><line class="mer" x1="-40" x2="40" y1="22" y2="22"/></svg>
        <div class="num">${s}</div></div>
      ${POS_IDI.map(([x, y], k) => { const [txt, lingua] = OLAS[7 - k];
        return `<div class="balao${k < 8 - s && s > 0 || s === 0 ? " dito" : ""}${s > 0 && k === 7 - s ? " agora" : ""}" data-k="${k}" lang="${LINGUA[7 - k]}"${LINGUA[7 - k] === "ar" ? ' dir="rtl"' : ""} style="left:${f1(x)}%;top:${f1(y)}%;--d:${(k * .07).toFixed(2)}s"><b>${txt}</b><small lang="pt" dir="ltr">${lingua}</small></div>`; }).join("")}
    </div><div class="grito">Olá!</div></div>`,
  depois: (c, s) => c.querySelectorAll(".balao").forEach(b => { const k = +b.dataset.k;
    b.classList.toggle("dito", s === 0 || k < 8 - s); b.classList.toggle("agora", s > 0 && k === 7 - s); }),
};

// ---- 6. Vulcão
const FUMOS = Array.from({ length: 6 }, (_, k) => `<circle class="fumo" cx="${96 + (k % 3) * 4}" cy="33" r="5" style="--d:${f1(-k * .43)}s;--dx:${f1((k % 2 ? 1 : -1) * (4 + k * 2))}px"/>`).join("");
const BOMBAS = Array.from({ length: 16 }, (_, k) => { const r = aleatorio(k + 3), lado = k % 2 ? 1 : -1;
  return `<circle class="bomba" cx="100" cy="36" r="${f1(1.2 + r() * 1.4)}" fill="${["#FFB347", "#FF6A00", "#FFD100"][k % 3]}" style="--dx:${f1(lado * (10 + r() * 60))}px;--up:${f1(26 + r() * 30)}px;--d:${f1(r() * .35)}s"/>`; }).join("");
const vulcao = {
  html: s => `<div class="cena ge ge-vul">${badgeGeo}${rot}<div class="num">${s}</div><svg viewBox="0 0 200 116" aria-hidden="true" style="--brasa:${f1(.15 + (7 - s) * .12)}">
      <defs><linearGradient id="ct-ge-crepusculo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1020"/><stop offset="1" stop-color="#4a1f18"/></linearGradient>
        <radialGradient id="ct-ge-brasa"><stop offset="0" stop-color="#FF6A00" stop-opacity=".9"/><stop offset="1" stop-color="#FF6A00" stop-opacity="0"/></radialGradient></defs>
      <rect width="200" height="116" rx="4" fill="url(#ct-ge-crepusculo)"/><circle class="brasa" cx="100" cy="36" r="44" fill="url(#ct-ge-brasa)"/>
      <path class="serra" d="M0 116 L0 84 L26 70 L48 82 L70 66 L130 66 L150 76 L174 64 L200 78 L200 116 Z"/>
      <path class="cone" d="M18 116 L80 42 Q86 35 92 37 L108 37 Q114 35 120 42 L182 116 Z"/>
      <path class="estrato" d="M58 76 Q100 70 142 76 M44 94 Q100 86 156 94"/>
      ${["M92 38 Q84 56 78 70 Q72 86 62 104", "M104 38 Q108 58 116 74 Q124 90 134 108", "M99 38 Q98 60 102 80 Q104 92 100 106"].map(d =>
        `<path class="corrida" pathLength="1" d="${d}" style="stroke-dashoffset:${f1(s / 7)}"/>`).join("")}
      <path class="jorro" d="M92 37 Q96 6 100 2 Q104 6 108 37 Z"/>
      <ellipse class="cratera" cx="100" cy="37.5" rx="9" ry="2.4"/>${FUMOS}${BOMBAS}</svg><div class="grito">Erupção!</div></div>`,
  depois: (c, s) => { c.querySelectorAll(".corrida").forEach(p => p.style.strokeDashoffset = f1(s / 7));
                      c.querySelector("svg").style.setProperty("--brasa", f1(.15 + (7 - s) * .12)); },
};

// ---- 7. Everest
const ROTA = [[52, 104], [70, 92], [88, 80], [104, 66], [118, 51], [126, 37], [133, 23], [138, 14]];
const ALT = [["Acampamento-base", "5.364 m"], ["Acampamento 1", "6.065 m"], ["Acampamento 2", "6.400 m"], ["Acampamento 3", "7.162 m"],
             ["Acampamento 4", "7.906 m"], ["A Varanda", "8.400 m"], ["Cume Sul", "8.749 m"], ["Cume do Everest", "8.849 m"]];
const FLOCOS = Array.from({ length: 14 }, (_, k) => { const r = aleatorio(k + 70);
  return `<circle class="floco" cx="${f1(60 + r() * 140)}" cy="${f1(6 + r() * 70)}" r="${f1(.5 + r() * .6)}" style="--d:${f1(-r() * 1.1)}s"/>`; }).join("");
const ALPINISTA = `<g class="passo"><path d="M-.6 0 L0 -3 L.8 0" fill="none" stroke="#1b1d22" stroke-width=".7" stroke-linecap="round"/>
  <rect x="-1.2" y="-6.2" width="2.4" height="3.4" rx=".8" fill="#E8412C"/><rect x="-2.3" y="-6" width="1.3" height="2.6" rx=".4" fill="#FFD100"/>
  <circle cx=".1" cy="-7.2" r="1.1" fill="#F1E6D0"/><path d="M1 -5.4 L2.6 -3.4" stroke="#A0A4AB" stroke-width=".5"/></g>`;
const everest = {
  html: s => { const [x, y] = ROTA[7 - s];
    return `<div class="cena ge ge-eve">${badgeGeo}${rot}<div class="num">${s}</div><svg viewBox="0 0 200 116" aria-hidden="true">
      <defs><linearGradient id="ct-ge-altitude" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d3b66"/><stop offset="1" stop-color="#8ec5e8"/></linearGradient>
        <clipPath id="ct-ge-quadro-eve"><rect width="200" height="116" rx="4"/></clipPath></defs>
      <rect width="200" height="116" rx="4" fill="url(#ct-ge-altitude)"/>
      <path class="longe" d="M0 116 L0 64 L24 48 L40 58 L62 36 L84 54 L100 44 L112 56 L130 62 L160 40 L180 50 L200 42 L200 116 Z"/>
      <path class="neve" d="M56 42 L62 36 L68 42 L64 41 L62 44 L59 41 Z M154 45 L160 40 L166 45 L162 44 L160 47 Z"/>
      <path class="rocha" d="M28 116 L92 58 L106 66 L138 14 L168 54 L200 70 L200 116 Z"/>
      <path class="neve" d="M116 48 L138 14 L158 40 L150 38 L144 46 L137 37 L130 46 L123 41 Z"/><path class="sombra-neve" d="M138 14 L158 40 L150 38 L144 46 L140 30 Z"/>
      <polyline class="rota" points="${ROTA.map(p => p.join(",")).join(" ")}"/>
      ${ROTA.slice(0, 5).map(([a, b]) => `<path class="tenda" d="M${a - 3} ${b} L${a} ${b - 3.5} L${a + 3} ${b} Z"/>`).join("")}
      ${ROTA.slice(5, 7).map(([a, b]) => `<circle class="marco" cx="${a}" cy="${b}" r="1"/>`).join("")}
      <g transform="translate(138 14)"><g class="bandeira"><line x1="0" y1="0" x2="0" y2="-9" stroke="#F4F4F2" stroke-width=".6"/><path d="M0 -9 L7 -7 L0 -5 Z" fill="#00A84F"/></g></g>
      <g class="alpinista" style="transform: translate(${x}px, ${y}px)">${ALPINISTA}</g><g clip-path="url(#ct-ge-quadro-eve)">${FLOCOS}</g></svg>
      <div class="altitude"><span>${ALT[7 - s][0]}</span><b>${ALT[7 - s][1]}</b></div></div>`; },
  depois: (c, s) => { const [x, y] = ROTA[7 - s]; c.querySelector(".alpinista").style.transform = `translate(${x}px, ${y}px)`;
                      c.querySelector(".altitude").innerHTML = `<span>${ALT[7 - s][0]}</span><b>${ALT[7 - s][1]}</b>`; },
};

// ---- 8. Rio São Francisco
const PARADAS = [[36, 104, "Serra da Canastra (MG)", "nascente"], [44, 82, "Pirapora (MG)", ""], [62, 62, "Bom Jesus da Lapa (BA)", ""],
                 [88, 36, "Juazeiro (BA) e Petrolina (PE)", ""], [122, 40, "Paulo Afonso (BA)", ""], [140, 52, "Piranhas (AL)", ""],
                 [156, 64, "Penedo (AL)", ""], [170, 74, "Foz, no Atlântico", "entre Alagoas e Sergipe"]];
const CURVAS = [[30, 96, 40, 92], [48, 72, 54, 70], [70, 50, 78, 40], [100, 28, 110, 36], [130, 44, 134, 46], [148, 54, 150, 60], [162, 68, 166, 70]];
const trecho = k => { const [x0, y0] = PARADAS[k], [x1, y1] = PARADAS[k + 1], [a, b, c, d] = CURVAS[k]; return `M${x0} ${y0} C${a} ${b} ${c} ${d} ${x1} ${y1}`; };
const pontoRio = s => { const [, , nome, extra] = PARADAS[7 - s]; return `<span>${nome}</span>${extra ? `<small>${extra}</small>` : ""}`; };
const rio = {
  html: s => `<div class="cena ge ge-rio">${badgeGeo}${rot}<div class="num">${s}</div><svg viewBox="0 0 200 116" aria-hidden="true">
      <rect class="terra" width="200" height="116" rx="4"/><path class="seco" d="M34 20 C58 4 118 4 150 14 C164 28 158 44 140 48 C116 54 88 60 66 72 C50 60 36 42 34 20 Z"/><text class="sertao" x="104" y="18">Sertão</text>
      <path class="mar" d="M168 0 L200 0 L200 116 L150 116 Q160 96 170 76 Q178 60 176 44 Q180 20 168 0 Z"/>
      <g class="ondinha">${[20, 40, 60, 80, 100].map(y => `<path class="onda" d="M182 ${y} q3 -2 6 0 t6 0"/>`).join("")}</g>
      <path class="serra" d="M22 112 L30 100 L36 106 L42 98 L50 112 Z"/>
      ${PARADAS.slice(0, 7).map((_, k) => `<path class="leito" d="${trecho(k)}"/>`).join("")}
      ${PARADAS.slice(0, 7).map((_, k) => `<path class="seg${classeTrecho(k, s)}" data-k="${k}" pathLength="1" d="${trecho(k)}"/>`).join("")}
      ${PARADAS.map(([x, y, nome], k) => `<circle class="cidade${k <= 7 - s ? " vista" : ""}" data-k="${k}" cx="${x}" cy="${y}" r="${k === 7 ? 2.4 : 1.8}"/>
        <text class="rotulo${k <= 7 - s ? " visto" : ""}" data-k="${k}" x="${x + (k === 7 ? -6 : 3)}" y="${y - 3}" ${k === 7 ? 'text-anchor="end"' : ""}>${nome.replace(/ \(.*/, "")}</text>`).join("")}
      ${[0, 1, 2].map(k => `<circle class="anel" cx="170" cy="74" r="5" style="--d:${k * .4}s"/>`).join("")}
    </svg><div class="ponto">${pontoRio(s)}</div><div class="grito">Foz!</div></div>`,
  depois: (c, s) => {
    c.querySelectorAll(".seg").forEach(p => { const k = +p.dataset.k; p.classList.remove("corre"); p.classList.toggle("cheio", s === 0 || k < 7 - s);
      if (s > 0 && k === 7 - s) { void p.getBoundingClientRect(); p.classList.add("corre"); } });
    c.querySelectorAll(".cidade, .rotulo").forEach(e => e.classList.toggle(e.tagName === "text" ? "visto" : "vista", +e.dataset.k <= 7 - s));
    c.querySelector(".ponto").innerHTML = pontoRio(s);
  },
};
// No segundo s corre o trecho 7 - s (da parada de agora até a seguinte); os anteriores ficam cheios.
function classeTrecho(k, s) { return s === 0 || k < 7 - s ? " cheio" : k === 7 - s ? " corre" : ""; }

// ---- 9. Farol
const ONDAS = (y, cls) => `<path class="vaga ${cls}" d="M-40 ${y} ${Array.from({ length: 15 }, () => "q5 -2.2 10 0 t10 0").join(" ")}"/>`;
const navioX = s => 186 - (7 - s) * 7;
const farol = {
  html: s => `<div class="cena ge ge-far">${badgeGeo}${rot}<div class="num">${s}</div><svg viewBox="0 0 200 116" aria-hidden="true">
      <defs><linearGradient id="ct-ge-mar-noite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06122a"/><stop offset="1" stop-color="#173f66"/></linearGradient>
        <linearGradient id="ct-ge-luz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF6D5" stop-opacity=".75"/><stop offset="1" stop-color="#FFF6D5" stop-opacity="0"/></linearGradient>
        <clipPath id="ct-ge-torre"><path d="M42 86 L45 36 L55 36 L58 86 Z"/></clipPath>
        <clipPath id="ct-ge-quadro-far"><rect width="200" height="116" rx="4"/></clipPath></defs>
      <rect width="200" height="116" rx="4" fill="url(#ct-ge-mar-noite)"/><g clip-path="url(#ct-ge-quadro-far)">
      ${Array.from({ length: 16 }, (_, k) => { const r = aleatorio(k + 90); return `<circle class="astro" cx="${f1(r() * 200)}" cy="${f1(r() * 50)}" r="${f1(.3 + r() * .4)}" style="animation-delay:${f1(-r() * 3)}s"/>`; }).join("")}
      <g transform="translate(50 30)"><g class="facho"><path d="M0 -2.5 L170 -18 L170 18 L0 2.5 Z" fill="url(#ct-ge-luz)"/></g><circle class="clarao" r="7"/></g>
      <rect class="agua" y="80" width="200" height="36"/>
      <g class="navio" style="transform: translateX(${navioX(s)}px)"><g class="balanco"><path class="casco" d="M-10 84 L10 84 L7 89 L-7 89 Z"/><rect class="ponte" x="-4" y="79" width="7" height="5"/>
        <rect class="janela" x="-2.6" y="80.4" width="1.4" height="1.2"/><rect class="janela" x="0" y="80.4" width="1.4" height="1.2"/><rect class="ponte" x="3.6" y="77" width="1.6" height="7"/>
        ${[0, 1, 2].map(k => `<circle class="vapor" cx="4.4" cy="75" r="1.6" style="--d:${k * .15}s;--dx:${-3 - k * 2}px"/>`).join("")}</g></g>
      <path class="rocha" d="M20 116 L26 92 L38 84 L62 84 L74 94 L82 116 Z"/>
      <g clip-path="url(#ct-ge-torre)">${[36, 46, 56, 66, 76].map((y, k) => `<rect class="${k % 2 ? "faixa-b" : "faixa-v"}" x="40" y="${y}" width="20" height="10"/>`).join("")}</g>
      <rect class="galeria" x="42" y="34" width="16" height="2.4" rx=".6"/><rect class="lanterna" x="45.5" y="26.5" width="9" height="7.5" rx="1"/>
      <path class="teto" d="M44 27 L50 20 L56 27 Z"/><rect class="galeria" x="48.4" y="78" width="3.2" height="8" rx="1.4"/>
      ${ONDAS(90, "v1")}${ONDAS(100, "v2")}${ONDAS(110, "v1")}</g></svg></div>`,
  depois: (c, s) => { reinicia(c.querySelector(".facho")); reinicia(c.querySelector(".clarao")); c.querySelector(".navio").style.transform = `translateX(${navioX(s)}px)`; },
};

// ---- 10. Biomas do Brasil
const VISTAS = [
  ["Amazônia", "bioma 1 de 6", `<rect width="200" height="100" fill="#a9d8c8"/><path d="M0 70 L200 70 L200 100 L0 100 Z" fill="#a87b44"/><path d="M0 84 Q60 78 100 84 T200 82 L200 100 L0 100 Z" fill="#2a1f14"/>
     ${Array.from({ length: 16 }, (_, k) => `<circle cx="${k * 13 + 4}" cy="${56 + (k % 3) * 3}" r="${12 + (k % 4) * 2}" fill="#1f6b3a"/>`).join("")}
     ${Array.from({ length: 13 }, (_, k) => `<circle cx="${k * 16 + 8}" cy="${64 + (k % 2) * 3}" r="${9 + (k % 3) * 2}" fill="#2f8f4e"/>`).join("")}
     <path d="M126.5 62 L128.2 25 L130.8 25 L133.5 62 Z" fill="#5b4632"/><ellipse cx="117" cy="26" rx="12" ry="5" fill="#246f3e"/><ellipse cx="141" cy="25" rx="13" ry="5.4" fill="#2a7a44"/><ellipse cx="129" cy="21" rx="14" ry="5" fill="#1f6b3a"/>
     <g class="ave"><path d="M20 30 l6 -3 l-2 3 l6 1 l-8 1 z" fill="#E8412C"/></g>`],
  ["Cerrado", "bioma 2 de 6", `<rect width="200" height="100" fill="#8cc8f0"/><path d="M0 64 Q100 58 200 64 L200 100 L0 100 Z" fill="#c9b25a"/>
     ${[[30, 70], [90, 66], [150, 72]].map(([x, y]) => `<path d="M${x} ${y} l2 -10 l-3 -6 l4 -6" fill="none" stroke="#5b3a22" stroke-width="2"/><ellipse cx="${x + 3}" cy="${y - 23}" rx="13" ry="6" fill="#6f8f3a"/>`).join("")}
     <path d="M112 80 Q116 58 122 80 Z" fill="#b5653a"/><path d="M62 82 Q64 68 68 82 Z" fill="#b5653a"/>
     ${Array.from({ length: 12 }, (_, k) => `<path d="M${k * 17 + 6} 90 l2 -6 l2 6" fill="none" stroke="#7a8f2a" stroke-width="1"/>`).join("")}`],
  ["Caatinga", "bioma 3 de 6", `<rect width="200" height="100" fill="#f3dca6"/><circle cx="160" cy="22" r="11" fill="#FFB347"/><path d="M0 70 Q100 64 200 70 L200 100 L0 100 Z" fill="#c79a5a"/>
     <path d="M20 86 l14 -3 l8 4 M120 92 l10 -4 l12 2" fill="none" stroke="#a87b44" stroke-width=".8"/>
     ${[[50, 76, 30], [140, 78, 22]].map(([x, y, h]) => `<rect x="${x - 2.5}" y="${y - h}" width="5" height="${h}" rx="2.5" fill="#3f7d4a"/><path d="M${x - 2.5} ${y - h * .45} h-5 v-${h * .3}" fill="none" stroke="#3f7d4a" stroke-width="4" stroke-linecap="round"/><path d="M${x + 2.5} ${y - h * .6} h5 v-${h * .25}" fill="none" stroke="#3f7d4a" stroke-width="4" stroke-linecap="round"/>`).join("")}
     ${[[96, 74], [176, 72], [18, 72]].map(([x, y]) => `<path d="M${x} ${y} l-4 -10 m4 10 l3 -12 m-3 12 l7 -8 m-9 -1 l-3 -4 m8 -6 l2 -4" fill="none" stroke="#7a6a5a" stroke-width="1"/>`).join("")}`],
  ["Pantanal", "bioma 4 de 6", `<rect width="200" height="100" fill="#f6c48a"/><circle cx="40" cy="40" r="9" fill="#FFD100" opacity=".85"/><rect y="62" width="200" height="38" fill="#4f8fb0"/>
     <g class="agua-anim">${[70, 80, 90].map(y => `<path d="M-20 ${y} q10 -2 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#7fb4cf" stroke-width=".8"/>`).join("")}</g>
     <path d="M0 62 Q30 56 60 62 Z M120 62 Q160 54 200 62 Z" fill="#6a9a3a"/>${[150, 170, 186].map(x => `<rect x="${x}" y="42" width="1.4" height="16" fill="#5b4632"/><circle cx="${x + .7}" cy="42" r="4" fill="#4a7a2a"/>`).join("")}
     <g transform="translate(96 46)"><path d="M0 28 L-2 12 M4 28 L3 12" stroke="#1b1d22" stroke-width="1"/><ellipse cx="1" cy="10" rx="7" ry="4.6" fill="#fff"/><path d="M5 8 Q8 0 6 -6" fill="none" stroke="#1b1d22" stroke-width="2.4"/>
       <rect x="4.6" y="2" width="3" height="2.4" fill="#E8412C"/><circle cx="6" cy="-7" r="2" fill="#1b1d22"/><g class="bico"><path d="M7 -7 L17 -4 L7 -6 Z" fill="#1b1d22"/></g></g>`],
  ["Mata Atlântica", "bioma 5 de 6", `<rect width="200" height="100" fill="#bfe0d4"/><path d="M0 100 L0 40 Q30 18 60 36 Q90 10 120 34 Q150 20 200 38 L200 100 Z" fill="#2f7d4a"/>
     <path d="M0 100 L0 62 Q40 46 80 60 Q120 44 160 58 Q184 50 200 56 L200 100 Z" fill="#1f5e36"/><path d="M98 34 Q99 60 100 86" fill="none" stroke="#e8f4f8" stroke-width="2.2"/>
     <rect x="0" y="48" width="200" height="6" fill="#fff" opacity=".25"/>
     <g transform="translate(150 60)"><rect x="-1" y="0" width="2" height="30" fill="#5b4632"/>${[[-14, 6], [14, 6], [-10, 0], [10, 0], [-6, -5], [6, -5]].map(([dx, dy]) => `<path d="M0 ${dy + 10} Q${dx * .6} ${dy + 6} ${dx} ${dy}" fill="none" stroke="#1d4a2a" stroke-width="1.6"/><ellipse cx="${dx}" cy="${dy - 1}" rx="4" ry="1.8" fill="#1d4a2a"/>`).join("")}</g>`],
  ["Pampa", "bioma 6 de 6", `<rect width="200" height="100" fill="#a9d6f5"/><path d="M0 70 Q50 60 100 68 T200 66 L200 100 L0 100 Z" fill="#7fb34a"/><path d="M0 84 Q60 76 120 84 T200 82 L200 100 L0 100 Z" fill="#6aa33a"/>
     ${Array.from({ length: 9 }, (_, k) => `<rect x="${10 + k * 22}" y="78" width="1.4" height="10" fill="#6b4a2a"/>`).join("")}<path d="M10 81 H186 M10 85 H186" stroke="#6b4a2a" stroke-width=".4"/>
     <rect x="138" y="52" width="2.4" height="18" fill="#5b4632"/><ellipse cx="139" cy="50" rx="14" ry="8" fill="#4f7d2a"/>
     <g transform="translate(70 66)"><ellipse cx="0" cy="0" rx="7" ry="3.6" fill="#3a2a1a"/><rect x="5" y="-4" width="4" height="3" rx="1" fill="#3a2a1a"/>${[-5, -2, 2, 5].map(x => `<rect x="${x}" y="2" width="1" height="4" fill="#3a2a1a"/>`).join("")}</g>`],
  ["Costeiro-Marinho", "sistema costeiro-marinho", `<rect width="200" height="100" fill="#8fd0f5"/><circle cx="170" cy="20" r="10" fill="#FFD100"/><rect y="50" width="200" height="50" fill="#1d78b5"/>
     <g class="agua-anim">${[56, 64, 72].map(y => `<path d="M-20 ${y} q10 -2 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#5fb0e0" stroke-width=".9"/>`).join("")}</g>
     <path d="M0 100 L0 76 Q60 70 120 82 Q160 88 200 84 L200 100 Z" fill="#f2d8a0"/>
     <path d="M40 92 Q44 60 52 44" fill="none" stroke="#6b4a2a" stroke-width="2.4"/>${[[-14, 4], [12, 6], [-10, -4], [10, -6], [0, -8]].map(([dx, dy]) => `<path d="M52 44 q${dx / 2} ${dy - 4} ${dx} ${dy}" fill="none" stroke="#2f8f4e" stroke-width="2.4" stroke-linecap="round"/>`).join("")}`],
];
const nomeBioma = s => s > 0 ? `${VISTAS[7 - s][0]}<small>${VISTAS[7 - s][1]}</small>` : `Brasil<small>6 biomas e o sistema costeiro-marinho</small>`;
const biomas = {
  html: s => `<div class="cena ge ge-bio">${badgeGeo}${rot}<div class="num">${s}</div><div class="janela">
      ${VISTAS.map(([, , d], k) => `<svg class="vista${s > 0 && k === 7 - s ? " atual" : ""}" data-k="${k}" style="--k:${k}" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${d}</svg>`).join("")}
      <div class="nome troca">${nomeBioma(s)}</div></div></div>`,
  depois: (c, s) => { c.querySelectorAll(".vista").forEach(v => v.classList.toggle("atual", s > 0 && +v.dataset.k === 7 - s));
                      const n = c.querySelector(".nome"); n.innerHTML = nomeBioma(s); repetir(n, "troca"); },
};

const GEOGRAFIA = [aeroporto, bussola, monumentos, bandeiras, idiomas, vulcao, everest, rio, farol, biomas];

// ---- Ciências (2026-11-26): o átomo e sete cenas com som próprio (arena-suspense.js, "Ciências|1" a "|7"), sorteadas
// como as de História. depois(caixa, s) não depende do segundo anterior.
const badgeCi = `<span class="badge" style="background:#E4007C;color:#fff">Ciências</span>`;
const atomo = {
  html: s => `<div class="cena cien">${badge("Ciências")}${rot}<div class="atomo"><svg viewBox="-60 -60 120 120" aria-hidden="true">
    ${orbita(0, 1.6)}${orbita(60, 2)}${orbita(120, 2.5)}<circle class="nucleo" r="19"/></svg>
    <div class="num">${s}</div></div></div>` };

// ---- 1. Foguete
const CHAMA = [2.2, .95, .85, .72, .6, .48, .36, 0];  // o tamanho da chama em cada segundo (índice: s)
const nuvensFog = s => s === 7 ? 0 : s === 0 ? 12 : Math.min(12, (7 - s) * 2);
const ESTRELAS_FOG = Array.from({ length: 22 }, (_, k) => { const r = aleatorio(k + 120);
  return `<circle class="estrela" cx="${f1(r() * 200)}" cy="${f1(r() * 70)}" r="${f1(.3 + r() * .5)}" style="animation-delay:${f1(-r() * 2.6)}s"/>`; }).join("");
const TORRE_FOG = `<rect x="62" y="18" width="10" height="86"/>` + Array.from({ length: 10 }, (_, i) => { const y = 18 + i * 8.6;
  return `<path d="M62 ${f1(y)} L72 ${f1(y + 8.6)} M72 ${f1(y)} L62 ${f1(y + 8.6)}"/>`; }).join("");
const nuvens = s => Array.from({ length: 12 }, (_, k) => { const lado = k % 2 ? 1 : -1, j = Math.floor(k / 2);
  return `<circle class="nuvem${k < nuvensFog(s) ? " cheia" : ""}" data-k="${k}" cx="${f1(100 + lado * (13 + j * 9))}" cy="${f1(101 - j * .8)}" r="${f1(6.5 + j * 1.3)}"/>`; }).join("");
const foguete = {
  html: s => `<div class="cena ci ci-fog">${badgeCi}${rot}<div class="relogio"><span class="t">T−</span><div class="num">${s}</div></div>
    <svg viewBox="0 0 200 116" aria-hidden="true" style="--chama:${CHAMA[s]}">
      <defs><linearGradient id="ct-ci-ceu-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03050c"/><stop offset="1" stop-color="#1a2240"/></linearGradient>
        <radialGradient id="ct-ci-fogo"><stop offset="0" stop-color="#FFB347" stop-opacity=".9"/><stop offset="1" stop-color="#FF6A00" stop-opacity="0"/></radialGradient>
        <clipPath id="ct-ci-quadro-fog"><rect width="200" height="116" rx="4"/></clipPath></defs>
      <rect width="200" height="116" rx="4" fill="url(#ct-ci-ceu-fog)"/><g clip-path="url(#ct-ci-quadro-fog)">${ESTRELAS_FOG}
      <ellipse class="brilho" cx="100" cy="104" rx="70" ry="22" fill="url(#ct-ci-fogo)"/>
      <rect x="0" y="104" width="200" height="12" fill="#101114"/><rect x="78" y="100" width="44" height="4" fill="#2A2D33"/>
      <g class="torre">${TORRE_FOG}</g><rect class="braco${s < 7 ? " recolhido" : ""}" x="72" y="38" width="20" height="3" rx=".6"/>
      <g class="foguete"><g class="tremor">
        <g class="chama"><g class="labareda"><path d="M94.5 97 Q100 128 105.5 97 Z" fill="#F7941D"/><path d="M97 97 Q100 116 103 97 Z" fill="#FFE9A8"/></g></g>
        <path d="M92 78 L83 96 L92 92 Z M108 78 L117 96 L108 92 Z" fill="#A0A4AB"/>
        <rect x="92" y="30" width="16" height="64" rx="2" fill="#F4F4F2"/><path d="M92 31 Q100 4 108 31 Z" fill="#F4F4F2"/>
        <rect x="92" y="46" width="16" height="3" fill="#141218"/><rect x="92" y="78" width="16" height="5" fill="#E4007C"/>
        <circle cx="100" cy="38" r="2.2" fill="#2A2D33"/><rect x="95" y="94" width="10" height="4" fill="#5a5f69"/></g></g>
      ${nuvens(s)}</g></svg><div class="grito">Decolagem!</div></div>`,
  depois: (c, s) => { c.querySelector("svg").style.setProperty("--chama", CHAMA[s]); c.querySelector(".braco").classList.toggle("recolhido", s < 7);
                      c.querySelectorAll(".nuvem").forEach(n => n.classList.toggle("cheia", +n.dataset.k < nuvensFog(s))); },
};

// ---- 2. Eclipse total
const OFF_ECL = [0, 1.3, 10, 19, 28, 37, 46, 56];  // quanto a Lua ainda está à direita do Sol (índice: s)
const CEU_ECL = ["#02030a", "#060b1c", "#0a1430", "#0e1d44", "#122758", "#16316b", "#1a3b7d", "#1e4890"];
const ESTRELAS_ECL = Array.from({ length: 24 }, (_, k) => { const r = aleatorio(k + 150);
  return `<circle class="estrela${k < 8 ? " cedo" : ""}" cx="${f1(r() * 160)}" cy="${f1(r() * 90)}" r="${f1(.35 + r() * .55)}"/>`; }).join("");
const COROA_ECL = Array.from({ length: 10 }, (_, k) => { const r = aleatorio(k + 170), a = k / 10 * Math.PI * 2 + r() * .4, L = 40 + r() * 22;
  const p = (ang, d) => `${f1(80 + Math.cos(ang) * d)} ${f1(52 + Math.sin(ang) * d)}`;
  return `<path d="M${p(a, 28)} Q${p(a + .08, L * .8)} ${p(a + .12, L)}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.6" stroke-linecap="round"/>`; }).join("");
const CONTAS_ECL = [160, 171, 183, 194].map(g => { const a = g * Math.PI / 180;
  return `<circle cx="${f1(80 + Math.cos(a) * 28.2)}" cy="${f1(52 + Math.sin(a) * 28.2)}" r="1.1"/>`; }).join("");
const DIAMANTE = (() => { const a = 205 * Math.PI / 180, x = 80 + Math.cos(a) * 28.4, y = 52 + Math.sin(a) * 28.4;
  return `<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="#fff" opacity=".35"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="#fff"/>
    <path d="M${f1(x - 14)} ${f1(y)} H${f1(x + 14)} M${f1(x)} ${f1(y - 14)} V${f1(y + 14)}" stroke="#fff" stroke-width=".6"/>`; })();
const FAIXAS_ECL = [104, 107, 110, 113].map((y, k) => `<path d="M${-10 + k * 3} ${y} ${Array.from({ length: 9 }, () => "q10 -1.6 20 0").join(" ")}"/>`).join("");
const classesEcl = s => [s <= 1 ? "escuro" : "", s === 1 ? "com-contas" : "", s === 1 || s === 2 ? "sombras" : ""].join(" ").trim();
const halo = s => f1(.1 + s * .12);  // o brilho em volta do Sol, que some com a Lua chegando
const eclipse = {
  html: s => `<div class="cena ci ci-ecl">${badgeCi}${rot}<svg class="${classesEcl(s)}" viewBox="0 0 160 116" aria-hidden="true">
      <defs><radialGradient id="ct-ci-coroa"><stop offset=".5" stop-color="#fff"/><stop offset=".56" stop-color="#fff" stop-opacity=".9"/>
          <stop offset=".72" stop-color="#dfe8ff" stop-opacity=".3"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></radialGradient>
        <radialGradient id="ct-ci-brilho-sol"><stop offset=".62" stop-color="#FFE9A8" stop-opacity=".7"/><stop offset="1" stop-color="#FFD100" stop-opacity="0"/></radialGradient>
        <clipPath id="ct-ci-quadro-ecl"><rect width="160" height="116" rx="4"/></clipPath></defs>
      <g clip-path="url(#ct-ci-quadro-ecl)"><rect class="ceu" width="160" height="116" style="fill:${CEU_ECL[s]}"/>${ESTRELAS_ECL}
      <g class="coroa"><circle cx="80" cy="52" r="56" fill="url(#ct-ci-coroa)"/>${COROA_ECL}</g>
      <circle class="halo" cx="80" cy="52" r="44" fill="url(#ct-ci-brilho-sol)" style="opacity:${halo(s)}"/><circle class="sol" cx="80" cy="52" r="28"/>
      <g class="lua" style="transform: translateX(${OFF_ECL[s]}px)"><circle class="disco" cx="80" cy="52" r="28.6"/><text class="num" x="80" y="53">${s}</text></g>
      <g class="contas">${CONTAS_ECL}</g><g class="diamante">${DIAMANTE}</g>
      <path class="morros" d="M0 100 Q30 90 60 98 T120 95 T160 98 V116 H0 Z"/><g class="faixas">${FAIXAS_ECL}</g></g></svg></div>`,
  depois: (c, s) => { c.querySelector("svg").setAttribute("class", classesEcl(s)); c.querySelector(".ceu").style.fill = CEU_ECL[s];
                      c.querySelector(".halo").style.opacity = halo(s); c.querySelector(".lua").style.transform = `translateX(${OFF_ECL[s]}px)`; },
};

// ---- 3. Colisor de partículas
const RASTRO = [0, 250, 175, 115, 75, 48, 28, 14], VOLTA = [1, .35, .5, .7, 1, 1.3, 1.8, 2.4];  // índice: s
const TEV = ["13,6 TeV na colisão", "6,8 TeV por feixe", "5,6 TeV por feixe", "4,4 TeV por feixe", "3,2 TeV por feixe", "2,1 TeV por feixe",
             "1,2 TeV por feixe", "0,45 TeV por feixe"];  // a energia do LHC: injeção a 0,45 TeV, 6,8 TeV por feixe na colisão
const feixe = (s, cor, espelho) => { const r = RASTRO[s], a = r / 40;
  return `<g${espelho ? ' transform="translate(160 0) scale(-1 1)"' : ""}><g class="gira"><circle class="rastro-feixe" cx="80" cy="52" r="40" stroke="${cor}" stroke-dasharray="${r} 999"/>
    <circle cx="${f1(80 + 40 * Math.cos(a))}" cy="${f1(52 + 40 * Math.sin(a))}" r="2.4" fill="${cor}"/></g></g>`; };
const feixes = s => feixe(s, "#E4007C") + feixe(s, "#F4F4F2", true);
const PARTICULAS = Array.from({ length: 22 }, (_, k) => { const r = aleatorio(k + 200), a = r() * Math.PI * 2, L = 18 + r() * 46, cv = (r() - .5) * 40;
  const x2 = 80 + Math.cos(a) * L, y2 = 92 + Math.sin(a) * L * .85, cx = 80 + Math.cos(a) * L / 2 - Math.sin(a) * cv, cy = 92 + Math.sin(a) * L * .42 + Math.cos(a) * cv;
  return `<path class="particula" pathLength="1" d="M80 92 Q${f1(cx)} ${f1(cy)} ${f1(x2)} ${f1(y2)}" stroke="${["#FFD100", "#E4007C", "#3DDC84", "#4FC3F7", "#F4F4F2"][k % 5]}" style="--d:${f1(r() * .25)}s"/>`; }).join("");
const colisor = {
  html: s => `<div class="cena ci ci-col">${badgeCi}${rot}<svg viewBox="0 0 160 116" aria-hidden="true" style="--volta:${VOLTA[s]}s">
      <defs><clipPath id="ct-ci-quadro-col"><rect width="160" height="116" rx="4"/></clipPath></defs>
      <rect class="fundo" width="160" height="116" rx="4"/><g clip-path="url(#ct-ci-quadro-col)">
      <circle class="tunel" cx="80" cy="52" r="40"/><circle class="imas" cx="80" cy="52" r="40"/><circle class="trilho" cx="80" cy="52" r="40"/>
      <g class="feixes">${feixes(s)}</g>
      <rect class="detector" x="70" y="84" width="20" height="16" rx="2"/><path class="det-linha" d="M70 88 H90 M70 96 H90 M75 84 V100 M85 84 V100"/>
      ${PARTICULAS}<circle class="clarao" cx="80" cy="92" r="10"/><text class="rotulo" x="80" y="108">DETECTOR</text>
      <text class="num" x="80" y="47">${s}</text><text class="tev" x="80" y="66">${TEV[s]}</text></g></svg><div class="grito">Colisão!</div></div>`,
  depois: (c, s) => { c.querySelector("svg").style.setProperty("--volta", `${VOLTA[s]}s`); c.querySelector(".feixes").innerHTML = feixes(s);
                      c.querySelector(".tev").textContent = TEV[s]; },
};

// ---- 4. Lousa: uma conta por segundo, cada vez mais difícil, que dá o número. π, raiz e piso desenhados (a Caveat não os tem).
const PI_GIZ = `<svg class="pi" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 4.4 Q7 2.4 13 3.4 M4.6 3.8 Q4.8 9 2.6 13 M9.8 3.6 Q9.4 9.6 11.8 12.6"/></svg>`;
const CONTAS = {
  7: "2³ – 1", 6: "3!",
  5: `<span class="raiz"><svg class="rad" viewBox="0 0 10 22" aria-hidden="true"><path d="M.6 13 L3 11.6 L5.6 21 L9.6 1"/></svg><span class="sob">25</span></span>`,
  4: "log<sub>2</sub> 16", 3: `<span class="piso">${PI_GIZ}</span>`, 2: "1 + ½ + ¼ + …", 1: "sen²x + cos²x",
  0: `e<sup>i${PI_GIZ}</sup> + 1`,
};
const MANCHAS = [[8, 14], [56, 10], [30, 62], [62, 58], [4, 44], [44, 34], [70, 30]];
const lousa = {
  html: s => `<div class="cena ci ci-lou">${badgeCi}${rot}<div class="lousa"><div class="quadro">
      ${MANCHAS.map(([x, y], k) => `<i class="mancha${k < 7 - s ? " vista" : ""}" data-k="${k}" style="left:${x}%;top:${y}%"></i>`).join("")}
      <div class="conta escreve">${CONTAS[s]}</div><div class="resultado"><span>=</span><span class="num">${s}</span></div>
      <div class="grito">C.Q.D.</div></div><div class="calha"><i></i></div></div></div>`,
  depois: (c, s) => { const conta = c.querySelector(".conta"); conta.innerHTML = CONTAS[s]; repetir(conta, "escreve");
                      c.querySelectorAll(".mancha").forEach(m => m.classList.toggle("vista", +m.dataset.k < 7 - s)); },
};

// ---- 5. Registrador binário
const tresBits = s => s.toString(2).padStart(3, "0");
const binario = {
  html: s => `<div class="cena ci ci-bin">${badgeCi}${rot}<div class="painel">
      <div class="cabeca"><span class="rotulo">Registrador · 3 bits</span><span class="terminal">&gt; PRONTO<i>_</i></span><span class="clk"><i></i>CLK</span></div>
      <div class="corpo"><div class="bits">${[4, 2, 1].map(b => `<div class="bit${s & b ? " on" : ""}" data-b="${b}"><i class="led"></i><b>${b}</b><i class="chave"></i></div>`).join("")}</div>
        <div class="mostrador"><div class="visor"><div class="num">${s}</div></div><span class="binario">${tresBits(s)} em binário</span></div></div>
    </div></div>`,
  depois: (c, s) => {
    c.querySelectorAll(".bit").forEach(b => { const on = !!(s & +b.dataset.b);
      if (b.classList.contains("on") !== on) { b.classList.toggle("on", on); repetir(b, "virou"); } });
    c.querySelector(".binario").textContent = `${tresBits(s)} em binário`;
  },
};

// ---- 6. Indicador de pH: as cores do indicador universal, de 0 a 14.
const COR_PH = ["#C8102E", "#E5322D", "#F2602B", "#F7941D", "#FDB515", "#FFE11A", "#B5D334", "#3DB54A", "#1FA38F", "#1A7FC1", "#2F5BEA", "#4B3FB5",
                "#6A2C9E", "#7B2382", "#5A1A5E"];
const nivelPh = s => 84 - (7 - s) * 1.3;  // a superfície do líquido sobe um pouco a cada gota
const estadoPh = s => s === 7 ? "neutro" : s >= 3 ? "ácido" : "ácido forte";
const setaPh = s => `${f1((s + .5) / 15 * 100)}%`;
const BOLHAS_PH = Array.from({ length: 18 }, (_, k) => { const r = aleatorio(k + 230);
  return `<circle class="bolha${k < 9 ? " cedo" : ""}" cx="${f1(28 + r() * 44)}" cy="${f1(92 + r() * 16)}" r="${f1(.7 + r() * 1.3)}" style="--d:${f1(-r())}s"/>`; }).join("");
const VAPOR_PH = [36, 50, 64].map((x, k) => `<path class="vapor" style="--d:${f1(-k * .5)}s" d="M${x} 60 q-4 -7 0 -14 q4 -7 0 -14"/>`).join("");
const ph = {
  html: s => `<div class="cena ci ci-ph">${badgeCi}${rot}<div class="linha"><svg class="${s <= 3 ? "ferve" : ""}" viewBox="0 0 100 116" aria-hidden="true">
      <defs><clipPath id="ct-ci-copo"><path d="M23 61 V108 Q23 111 26 111 H74 Q77 111 77 108 V61 Z"/></clipPath></defs>
      <rect class="suporte" x="6" y="111" width="56" height="4" rx="1"/><rect class="suporte" x="10" y="2" width="3" height="110"/><rect class="suporte" x="10" y="14" width="38" height="3"/>
      <rect class="vidro" x="46" y="0" width="8" height="46" rx="1"/><rect class="acido" x="47" y="${4 + (7 - s) * 2}" width="6" height="${41 - (7 - s) * 2}"/>
      ${[8, 16, 24, 32, 40].map(y => `<line class="grad" x1="46" x2="49" y1="${y}" y2="${y}"/>`).join("")}
      <rect class="torneira" x="42" y="46" width="16" height="3" rx="1"/><path class="torneira" d="M48.6 49 L51.4 49 L50.4 57 L49.6 57 Z"/>
      <path class="gota" style="--queda:${f1(nivelPh(s) - 61)}px" d="M50 58 q-2.2 3.2 0 5 q2.2 -1.8 0 -5Z"/>
      <g clip-path="url(#ct-ci-copo)"><rect class="liquido" x="20" y="0" width="60" height="60" style="fill:${COR_PH[s]};transform:translateY(${f1(nivelPh(s))}px)"/>
        <ellipse class="anel" cx="50" cy="${f1(nivelPh(s))}" rx="9" ry="1.6"/>${BOLHAS_PH}</g>
      <path class="copo" d="M20 61 H23 V108 Q23 112 27 112 H73 Q77 112 77 108 V61 H80"/>
      ${[72, 82, 92, 102].map(y => `<line class="grad" x1="71" x2="77" y1="${y}" y2="${y}"/>`).join("")}
      <line class="reflexo" x1="27" y1="66" x2="27" y2="104"/>${VAPOR_PH}</svg>
    <div class="medidor" style="--cor-ph:${COR_PH[s]}"><div class="cab-ph"><span>pH</span><span class="estado">${estadoPh(s)}</span></div>
      <div class="num">${s}</div>
      <div class="escala">${COR_PH.map(cor => `<span style="background:${cor}"></span>`).join("")}<i class="seta" style="left:${setaPh(s)}"></i></div>
      <div class="marcas"><span>0</span><span>7</span><span>14</span></div></div></div></div>`,
  depois: (c, s) => {
    const svg = c.querySelector("svg"), liq = c.querySelector(".liquido"), y = f1(nivelPh(s));
    svg.setAttribute("class", s <= 3 ? "ferve" : "");
    liq.style.fill = COR_PH[s]; liq.style.transform = `translateY(${y}px)`;
    const acido = c.querySelector(".acido"); acido.setAttribute("y", 4 + (7 - s) * 2); acido.setAttribute("height", 41 - (7 - s) * 2);
    if (s > 0) { const g = c.querySelector(".gota"); g.style.setProperty("--queda", `${f1(nivelPh(s) - 61)}px`); reinicia(g);
                 const a = c.querySelector(".anel"); a.setAttribute("cy", y); reinicia(a); }
    const m = c.querySelector(".medidor"); m.style.setProperty("--cor-ph", COR_PH[s]);
    m.querySelector(".estado").textContent = estadoPh(s); m.querySelector(".seta").style.left = setaPh(s);
  },
};

// ---- 7. Monitor cardíaco: o traço corre a tela uma vez na contagem (20 unidades por segundo, 7,8 s); a batida de cada
// segundo cai 0,25 s depois da troca do número, quando o som toca (arena-suspense.js), e dobra nos três últimos.
const BPM = { 7: 60, 6: 61, 5: 63, 4: 66, 3: 118, 2: 122, 1: 126, 0: 130 };
const ECG_W = 156, ECG_T = 7.8, ECG_Y = 44;
function tracoEcg(batidas) {  // [[segundos, altura do pico, largura]]
  let d = `M0 ${ECG_Y}`;
  for (const [t, A, k] of batidas) { const x = t * 20;
    for (const [dx, dy] of [[-6, 0], [-4.5, -3], [-3, 0], [-1, 0], [-.4, 3], [.8, -A], [2, 8], [3, 0], [6, 0], [8, -6], [10.5, 0]])
      d += ` L${f1(x + dx * k)} ${f1(ECG_Y + dy)}`; }
  return d + ` L${ECG_W + 10} ${ECG_Y}`;
}
const TRACO_NOVO = tracoEcg([7, 6, 5, 4, 3, 2, 1].flatMap(s => { const t = 7 - s + .25; return s <= 3 ? [[t, 26, .6], [t + .5, 26, .6]] : [[t, 24, 1]]; })
  .concat([[7.25, 40, .8]]));
const TRACO_VELHO = tracoEcg(Array.from({ length: 8 }, (_, k) => [.7 + k, 22, 1]));
const GRADE_ECG = [...Array.from({ length: 15 }, (_, k) => `M${(k + 1) * 10} 0 V80`), ...Array.from({ length: 7 }, (_, k) => `M0 ${(k + 1) * 10} H${ECG_W}`)].join(" ");
const ritmo = s => s <= 3 && s > 0 ? "--p:.5s;--n:2" : "--p:1s;--n:1";
const monitor = {
  html: (s, decorrido = 0) => { const b = `begin="${(-decorrido).toFixed(2)}s" dur="${ECG_T}s" fill="freeze"`;
    return `<div class="cena ci ci-cor">${badgeCi}${rot}<div class="monitor"><div class="tela">
      <svg class="ecg" viewBox="0 0 156 80" aria-hidden="true"><defs>
        <clipPath id="ct-ci-ecg-novo"><rect x="0" y="0" width="0" height="80"><animate attributeName="width" from="0" to="${ECG_W}" ${b}/></rect></clipPath>
        <clipPath id="ct-ci-ecg-velho"><rect x="5" y="0" width="170" height="80"><animate attributeName="x" from="5" to="${ECG_W + 5}" ${b}/></rect></clipPath></defs>
        <path class="grade" d="${GRADE_ECG}"/><path class="traco velho" clip-path="url(#ct-ci-ecg-velho)" d="${TRACO_VELHO}"/>
        <path class="traco" clip-path="url(#ct-ci-ecg-novo)" d="${TRACO_NOVO}"/>
        <rect class="cursor" x="-3" y="0" width="3" height="80"><animate attributeName="x" from="-3" to="${ECG_W - 3}" ${b}/></rect></svg>
      <div class="sinais"><div class="fc"><span>FC</span><svg class="coracao bate" style="${ritmo(s)}" viewBox="-8 -8 16 14" aria-hidden="true"><path d="M0 5 C-8 -1 -5 -8 0 -4 C5 -8 8 -1 0 5Z"/></svg></div>
        <div class="bpm">${BPM[s]}<small>bpm</small></div><div class="num">${s}</div></div><div class="flash"></div></div></div></div>`; },
  depois: (c, s) => { c.querySelector(".bpm").innerHTML = `${BPM[s]}<small>bpm</small>`;
                      const h = c.querySelector(".coracao"); h.setAttribute("style", ritmo(s)); repetir(h, "bate"); },
};

const CIENCIAS = [foguete, eclipse, colisor, lousa, binario, ph, monitor];

// ---- Cotidiano (2026-11-27): o despertador (acima, em ESTILOS) e nove cenas com som próprio (arena-suspense.js,
// "Cotidiano|1" a "|9"), sorteadas como as de História. Vieram do protótipo em prototipos/contagem_cotidiano/ (cenas.js),
// num bloco à parte, com nomes só dele (badge e rot daqui são os de Cotidiano) e o CSS em CSS_COTIDIANO (prefixo co-).
const { CENAS: COTIDIANO, CSS: CSS_COTIDIANO } = (() => {
const f1 = n => (Math.round(n * 10) / 10).toString();
const reinicia = el => { if (el) el.replaceWith(el.cloneNode(true)); };  // recomeça as animações de um elemento
function aleatorio(semente) {  // mulberry32, como em arena-contagem.js
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const badge = `<span class="badge" style="background:#E8412C;color:#000">Cotidiano</span>`;
const rot = `<div class="rot">Próxima pergunta em</div>`;

// ---------------------------------------------------------------- 1. Micro-ondas
// A caneca gira no prato com a luz acesa e o visor conta 0:07; nos três últimos, o leite sobe e espuma. No zero, o visor
// pisca 0:00 e a porta abre.
const microondas = {
  html: s => `<div class="cena co co-mic">${badge}${rot}<svg viewBox="0 0 220 132" aria-hidden="true">
    <defs>
      <linearGradient id="co-mic-inox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e8ec"/><stop offset=".5" stop-color="#c2c6cd"/><stop offset="1" stop-color="#8b9099"/></linearGradient>
      <radialGradient id="co-mic-luz" cx="45%" cy="28%" r="85%"><stop offset="0" stop-color="#fff2c8"/><stop offset=".45" stop-color="#f0b24a"/><stop offset="1" stop-color="#5a3010"/></radialGradient>
      <pattern id="co-mic-furos" width="2.6" height="2.6" patternUnits="userSpaceOnUse"><path fill-rule="evenodd" fill="#000" fill-opacity=".5" d="M0 0H2.6V2.6H0Z M1.3 .4A.9 .9 0 1 0 1.301 .4Z"/></pattern>
      <linearGradient id="co-mic-some" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".2" stop-color="#fff"/></linearGradient>
      <mask id="co-mic-mascara" maskUnits="userSpaceOnUse" x="-40" y="-10" width="280" height="160"><rect x="-40" y="-10" width="270" height="160" fill="url(#co-mic-some)"/></mask>
      <clipPath id="co-mic-boca"><rect x="-22" y="14" width="118" height="98"/></clipPath>
    </defs>
    <g mask="url(#co-mic-mascara)">
      <rect x="-40" y="4" width="256" height="118" rx="8" fill="url(#co-mic-inox)"/>
      <g clip-path="url(#co-mic-boca)">
        <rect class="cavidade" x="-22" y="14" width="118" height="98"/>
        <rect class="luz" x="-22" y="14" width="118" height="98" fill="url(#co-mic-luz)"/>
        <ellipse class="prato" cx="36" cy="101" rx="46" ry="6.5"/>
        <g transform="translate(36 99)"><g class="caneca">
          <animateMotion dur="6s" repeatCount="indefinite" path="M21 0 A21 3.2 0 1 1 -21 0 A21 3.2 0 1 1 21 0"/>
          <path class="fumo" d="M-4 -27 q-3 -5 0 -10 q3 -5 0 -10"/><path class="fumo f2" d="M3 -27 q3 -5 0 -10 q-3 -5 0 -10"/>
          <path class="alca" d="M9.5 -18 q8 0 8 7 q0 7 -8 7"/>
          <path class="xicara" d="M-10.5 -23 H10.5 V-3.5 Q10.5 1 6 1 H-6 Q-10.5 1 -10.5 -3.5 Z"/>
          <ellipse class="leite" cx="0" cy="-23" rx="10.5" ry="2.4"/>
          <ellipse class="espuma" cx="0" cy="-23" rx="11" ry="3"/>
        </g></g>
      </g>
      <g class="porta">
        <path class="moldura" fill-rule="evenodd" d="M-40 10 H100 V116 H-40 Z M-18 22 H88 V104 H-18 Z"/>
        <rect x="-18" y="22" width="106" height="82" fill="url(#co-mic-furos)"/>
        <path class="reflexo" d="M22 22 H40 L2 104 H-16 Z"/>
        <rect class="puxador" x="91" y="36" width="4.5" height="54" rx="2.2"/>
      </g>
    </g>
    <rect class="painel" x="104" y="10" width="108" height="106" rx="3"/>
    <rect class="visor" x="110" y="16" width="96" height="42" rx="2"/>
    <text class="rotulo" x="114" y="23.5">COZINHAR · ALTA</text>
    <text class="visor-txt" x="179" y="50" text-anchor="end">0:0</text>
    <text class="num" x="189" y="50" text-anchor="middle">${s}</text>
    ${[["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"], ["PARAR", "0", "INICIAR"]].map((linha, r) => linha.map((t, c) =>
      `<rect class="tecla" x="${112 + c * 32}" y="${66 + r * 12}" width="28" height="9" rx="1.6"/><text class="tecla-txt${t === "INICIAR" ? " verde" : t === "PARAR" ? " verm" : ""}" x="${126 + c * 32}" y="${72.4 + r * 12}">${t}</text>`).join("")).join("")}
  </svg></div>`,
  depois: (c, s) => { if (s === 0) c.querySelector("svg")?.pauseAnimations?.(); },
};

// ---------------------------------------------------------------- 2. Elevador
// O indicador de andar desce de 7 a 1, em matriz de pontos, com a seta rolando; nos três últimos, a lanterna do andar
// pisca. No zero, T de térreo, as portas abrem e a luz da cabine cai no chão.
const MATRIZ = {
  0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."], 1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  2: [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"], 3: ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
  4: ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."], 5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  6: ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."], 7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
};
const SETA = ["..#..", "..#..", "#.#.#", ".###.", "..#.."];
const pontos = (linhas, x0, y0, p, r, todos = false) => linhas.flatMap((l, y) => [...l].map((ch, x) =>
  ch === "#" || todos ? `<circle cx="${f1(x0 + x * p)}" cy="${f1(y0 + y * p)}" r="${r}"/>` : "")).join("");
const andar = s => pontos(MATRIZ[s || "T"], 104, 17, 5.6, 2.1);
const elevador = {
  texto: s => s || "T",
  html: s => `<div class="cena co co-ele">${badge}${rot}<svg viewBox="0 0 200 158" aria-hidden="true">
    <defs>
      <linearGradient id="co-ele-aco" x1="0" x2="1"><stop offset="0" stop-color="#8d939c"/><stop offset=".35" stop-color="#c9ced6"/><stop offset=".6" stop-color="#a3a9b2"/><stop offset="1" stop-color="#7c828b"/></linearGradient>
      <linearGradient id="co-ele-cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d6"/><stop offset=".7" stop-color="#d9b37a"/><stop offset="1" stop-color="#8a6a44"/></linearGradient>
      <linearGradient id="co-ele-parede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26282e"/><stop offset="1" stop-color="#16171b"/></linearGradient>
      <clipPath id="co-ele-vao"><rect x="52" y="70" width="96" height="76"/></clipPath>
      <clipPath id="co-ele-janela"><rect x="62" y="20" width="22" height="26"/></clipPath>
    </defs>
    <rect x="0" y="0" width="200" height="146" rx="5" fill="url(#co-ele-parede)"/>
    <rect class="chao" x="0" y="146" width="200" height="12"/>
    <polygon class="luz-chao" points="52,146 148,146 176,158 24,158"/>
    <rect class="moldura" x="48" y="6" width="104" height="54" rx="5"/><rect class="ind" x="53" y="11" width="94" height="44" rx="3"/>
    <g class="apagado">${pontos(MATRIZ.T, 104, 17, 5.6, 2.1, true)}${pontos(SETA, 64, 24, 4.4, 1.6, true)}</g>
    <g clip-path="url(#co-ele-janela)"><g class="seta">${pontos(SETA, 64, 24, 4.4, 1.6)}</g></g>
    <g class="num">${andar(s)}</g>
    <rect class="portal" x="46" y="66" width="108" height="80" rx="2"/>
    <g clip-path="url(#co-ele-vao)">
      <rect x="52" y="70" width="96" height="76" fill="url(#co-ele-cab)"/>
      <rect class="espelho" x="66" y="80" width="68" height="42" rx="1.5"/><line class="corrimao" x1="54" x2="146" y1="114" y2="114"/>
      <rect class="teto" x="52" y="70" width="96" height="3.5"/><rect class="piso" x="52" y="136" width="96" height="10"/>
      <g class="planta"><rect x="132" y="126" width="9" height="10" rx="1"/><path d="M136.5 126 q-6 -8 -2 -14 M136.5 126 q2 -10 6 -12 M136.5 126 q-1 -6 -6 -8"/></g>
      <g class="porta e"><rect x="52" y="70" width="48" height="76" fill="url(#co-ele-aco)"/>${[60, 70, 80, 90].map(x => `<line class="risca" x1="${x}" x2="${x}" y1="70" y2="146"/>`).join("")}</g>
      <g class="porta d"><rect x="100" y="70" width="48" height="76" fill="url(#co-ele-aco)"/>${[110, 120, 130, 140].map(x => `<line class="risca" x1="${x}" x2="${x}" y1="70" y2="146"/>`).join("")}</g>
    </g>
    <path class="lanterna" d="M158 70 H170 L164 79 Z"/>
    <rect class="botoeira" x="159" y="94" width="10" height="26" rx="2"/><circle class="botao" cx="164" cy="107" r="3.1"/>
  </svg></div>`,
  depois: (c, s) => { c.querySelector(".num").innerHTML = andar(s); },
};

// ---------------------------------------------------------------- 3. Semáforo de pedestres
// A rua vista da calçada, de trás de quem espera para atravessar. A faixa tem as listras no sentido dos carros, em
// perspectiva, e uma linha de retenção antes de cada lado; do outro lado da rua ficam o semáforo dos carros e o de
// pedestres (virado para quem espera), com o bonequinho vermelho e o relógio de sete segmentos. Passa um carro por
// segundo, alternando as faixas (a de cá vai para a direita, a de lá vem para a esquerda, mão dupla como aqui). No 3 o
// sinal dos carros fica amarelo e quem espera chega à beira da calçada; no 1 fica vermelho e o carro da vez freia antes da
// faixa. No zero, o bonequinho verde, o relógio verde e a pessoa atravessa, diminuindo com a distância.
const SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc" };
const segmentos = (() => {
  const x0 = 186, y0 = 10, w = 18, h = 40, t = 4.4, g = 1.2;
  const hor = (cx, cy, L) => [[cx - L / 2, cy], [cx - L / 2 + t / 2, cy - t / 2], [cx + L / 2 - t / 2, cy - t / 2], [cx + L / 2, cy], [cx + L / 2 - t / 2, cy + t / 2], [cx - L / 2 + t / 2, cy + t / 2]];
  const ver = (cx, cy, L) => hor(cy, cx, L).map(([a, b]) => [b, a]);
  const P = { a: hor(x0 + w / 2, y0, w - 2 * g), g: hor(x0 + w / 2, y0 + h / 2, w - 2 * g), d: hor(x0 + w / 2, y0 + h, w - 2 * g),
              f: ver(x0, y0 + h / 4, h / 2 - 2 * g), b: ver(x0 + w, y0 + h / 4, h / 2 - 2 * g), e: ver(x0, y0 + 3 * h / 4, h / 2 - 2 * g), c: ver(x0 + w, y0 + 3 * h / 4, h / 2 - 2 * g) };
  return Object.fromEntries(Object.entries(P).map(([k, p]) => [k, `<polygon points="${p.map(([x, y]) => `${f1(x)},${f1(y)}`).join(" ")}"/>`]));
})();
const digito7 = s => [...SEG[s]].map(k => segmentos[k]).join("");
// O carro, virado para a direita: porta-malas curto atrás (x = 0), capô comprido na frente (x = 48), rodas em 11 e 38.
const CORES_CARRO = ["#E8412C", "#2F5BEA", "#FFD100", "#e9e9e6", "#00A84F", "#8E4FC9", "#00A3E0"];
const carro = cor => `<polygon class="facho" points="47.5,6.6 88,-1 88,16"/>
  <path fill="${cor}" d="M1.2 11.4 Q0 11.4 0 10 L.4 6.6 Q.9 4 3.8 3.6 L10.2 3 L15.6 -3.6 Q16.8 -5 18.8 -5 L28 -5 Q30 -5 31.4 -3.7 L36.8 2 L44.6 3.3 Q48 4 48 7.4 L48 10 Q48 11.4 46.6 11.4 Z"/>
  <path class="vidro" d="M12.6 2 L16.9 -3.5 L22.3 -3.5 L22.3 2 Z M23.7 2 L23.7 -3.5 L29.6 -3.5 L34.4 2 Z"/>
  <line class="friso" x1="10.6" x2="44" y1="5.6" y2="5.6"/><rect class="macaneta" x="25" y="4" width="2.6" height=".9" rx=".4"/>
  <circle class="roda" cx="11" cy="11.4" r="3.8"/><circle class="calota" cx="11" cy="11.4" r="1.5"/>
  <circle class="roda" cx="38" cy="11.4" r="3.8"/><circle class="calota" cx="38" cy="11.4" r="1.5"/>
  <rect class="lanterna" x=".2" y="5" width="1.6" height="2.4" rx=".4"/><rect class="farol" x="46.6" y="5.2" width="1.6" height="2.4" rx=".4"/>`;
// Quem passa no segundo s: vai (faixa de cá, para a direita), vem (faixa de lá, para a esquerda), para (freia antes da
// faixa, no 1) ou parado (no zero, o mesmo carro do 1).
const classeCarro = s => s === 0 ? "parado" : s === 1 ? "para" : s % 2 ? "vai" : "vem";
const corCarro = s => CORES_CARRO[Math.max(1, s) % 7];
const luzCarros = s => s >= 4 ? "verde" : s >= 2 ? "amarelo" : "vermelho";
// A faixa em perspectiva: as bordas se abrem para perto (de 58–122 no lado de lá a 44–136 no de cá).
const xe = y => 58 - (y - 70) * .35, xd = y => 122 + (y - 70) * .35;
const FAIXA = [[71.5, 74.5], [77.5, 81], [84.5, 88.8], [92.5, 97.6], [101.8, 108]].map(([a, b]) =>
  `<polygon class="zebra" points="${f1(xe(a))},${a} ${f1(xd(a))},${a} ${f1(xd(b))},${b} ${f1(xe(b))},${b}"/>`).join("");
const PREDIOS = (() => {
  const r = aleatorio(7); let x = -2, h = "";
  while (x < 222) {
    const w = 14 + Math.floor(r() * 12), alt = 22 + Math.floor(r() * 34), topo = 62 - alt;
    h += `<rect class="predio" x="${x}" y="${topo}" width="${w}" height="${alt}"/>`;
    for (let yy = topo + 4; yy < 58; yy += 6) for (let xx = x + 3; xx < x + w - 3; xx += 5)
      if (r() < .32) h += `<rect class="janela" x="${xx}" y="${yy}" width="2.4" height="3"/>`;
    x += w + 1;
  }
  return h;
})();
const BONECO_PARADO = `<circle cx="161" cy="15.5" r="3.1"/><path d="M156 19.5 H166 V29.5 H164.2 V37 H161.8 V30 H160.2 V37 H157.8 V29.5 H156 Z"/>`;
const BONECO_ANDA = [
  `<circle cx="162" cy="47" r="3.1"/><path d="M160 51 L164 51 L166 58 L170 61 L169 62.5 L164.6 60 L164 57 L163 62 L166 68 L164 69 L160.4 63 L158 69 L155.6 68.4 L158.6 61 L159.4 55 L156.6 58.5 L155 57.6 Z"/>`,
  `<circle cx="161" cy="47" r="3.1"/><path d="M159 51 L163 51 L164.6 57 L166.6 60 L165.2 61 L162.8 58.4 L163.4 62.5 L163.6 69 L161 69 L160.8 63 L159.6 69 L157 69 L158.4 61.4 L158.6 55 L156.2 58.6 L154.8 57.8 Z"/>`,
];
// Quem atravessa, de costas, de mochila (os pés em 0, 0; uns 29 de altura).
const PEDESTRE = `<g class="corpo">
    <g class="perna e"><rect x="-3.4" y="-12.5" width="2.9" height="11.6" rx="1.2"/><ellipse class="sapato" cx="-2" cy="-.8" rx="2" ry="1.1"/></g>
    <g class="perna d"><rect x=".5" y="-12.5" width="2.9" height="11.6" rx="1.2"/><ellipse class="sapato" cx="2" cy="-.8" rx="2" ry="1.1"/></g>
    <g class="braco e"><rect x="-6.4" y="-21.4" width="2.3" height="9.4" rx="1.1"/><circle class="mao" cx="-5.25" cy="-11.8" r="1.25"/></g>
    <g class="braco d"><rect x="4.1" y="-21.4" width="2.3" height="9.4" rx="1.1"/><circle class="mao" cx="5.25" cy="-11.8" r="1.25"/></g>
    <path class="camisa" d="M-4.7 -20.2 Q-4.7 -22.4 -2.6 -22.4 H2.6 Q4.7 -22.4 4.7 -20.2 V-11.6 H-4.7 Z"/>
    <path class="alca" d="M-2.5 -20.6 V-22.4 M2.5 -20.6 V-22.4"/><rect class="mochila" x="-3.3" y="-20.8" width="6.6" height="8" rx="1.7"/>
    <rect class="pescoco" x="-1" y="-24.4" width="2" height="2.4"/><circle class="cabelo" cx="0" cy="-26.6" r="3.2"/>
  </g>`;
const semaforo = {
  html: s => `<div class="cena co co-sem">${badge}${rot}<svg viewBox="0 0 220 140" aria-hidden="true">
    <defs><linearGradient id="co-sem-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0e1c"/><stop offset="1" stop-color="#1b2236"/></linearGradient>
      <clipPath id="co-sem-rua"><rect x="0" y="0" width="220" height="140" rx="5"/></clipPath></defs>
    <g clip-path="url(#co-sem-rua)">
      <rect width="220" height="64" fill="url(#co-sem-ceu)"/>${PREDIOS}
      <rect class="calcada" x="0" y="62" width="220" height="8"/><rect class="meio-fio" x="0" y="69" width="220" height="1.2"/>
      <rect class="asfalto" x="0" y="70" width="220" height="40"/>
      ${FAIXA}
      <path class="retencao" d="M${f1(xe(90.6) - 7)} 90.6 L${f1(xe(109.4) - 7)} 109.4 M${f1(xd(70.6) + 7)} 70.6 L${f1(xd(89.4) + 7)} 89.4"/>
      ${[-2, 18].map(x => `<rect class="faixa" x="${x}" y="89.4" width="12" height="1.4"/>`).join("")}${[150, 170, 190, 210].map(x => `<rect class="faixa" x="${x}" y="89.4" width="12" height="1.4"/>`).join("")}
      <g class="sinal-carros" data-luz="${luzCarros(s)}"><rect class="poste" x="23" y="44" width="2.6" height="24"/>
        <rect class="gabinete" x="17.6" y="25" width="13.4" height="22" rx="2.4"/>
        <circle class="lampada vermelho" cx="24.3" cy="30.4" r="2.7"/><circle class="lampada amarelo" cx="24.3" cy="36" r="2.7"/><circle class="lampada verde" cx="24.3" cy="41.6" r="2.7"/></g>
      <rect class="poste" x="176.5" y="57" width="3.6" height="11"/><rect class="base-poste" x="174.5" y="66.4" width="7.6" height="2.2" rx=".8"/>
      <g class="carro ${classeCarro(s)}">${carro(corCarro(s))}</g>
      <rect class="calcada perto" x="0" y="110" width="220" height="30"/><rect class="meio-fio" x="0" y="110" width="220" height="2.4"/>
      <path class="junta" d="M0 124 H220 M30 112 L22 140 M78 112 L74 140 M142 112 L146 140 M190 112 L198 140"/>
      <g class="pessoa">${PEDESTRE}</g>
    </g>
    <rect class="gabinete" x="146" y="4" width="66" height="54" rx="4"/>
    <rect class="celula" x="150" y="8" width="28" height="23" rx="2"/><rect class="celula" x="150" y="33" width="28" height="23" rx="2"/>
    <rect class="celula" x="182" y="8" width="26" height="46" rx="2"/>
    <g class="vermelho" transform="translate(164 19.6) scale(.78) translate(-161 -26.2)">${BONECO_PARADO}</g>
    <g class="verde" transform="translate(164 44.4) scale(.78) translate(-162 -57.5)"><g class="passo a">${BONECO_ANDA[0]}</g><g class="passo b">${BONECO_ANDA[1]}</g></g>
    <g class="seg-apagado">${digito7(0)}${segmentos.g}</g>
    <g class="num seg">${digito7(s)}</g>
  </svg></div>`,
  depois: (c, s) => {
    c.querySelector(".num").innerHTML = digito7(s);
    c.querySelector(".sinal-carros").dataset.luz = luzCarros(s);
    if (s > 0) { const g = c.querySelector(".carro"); g.setAttribute("class", `carro ${classeCarro(s)}`); g.innerHTML = carro(corCarro(s)); reinicia(g); }
  },
};

// ---------------------------------------------------------------- 4. Panela de pressão
// O pino balança e solta vapor, cada vez mais rápido; a válvula vermelha de segurança, como nas panelas daqui. Nos três
// últimos, a panela treme e o pino gira. No zero, o fogo apaga e sai a nuvem de vapor: feijão pronto.
const CHAMAS = Array.from({ length: 11 }, (_, i) => {
  const a = Math.PI - i * Math.PI / 10;
  return `<g transform="translate(${f1(100 + 40 * Math.cos(a))} ${f1(132 + 4.5 * Math.sin(a))})"><path class="chama-g" style="--k:${i}" d="M0 0 C-2.6 -2.2 -1.8 -7 0 -11 C1.8 -7 2.6 -2.2 0 0Z"/></g>`;
}).join("");
const panela = {
  html: s => `<div class="cena co co-pan">${badge}${rot}<svg viewBox="0 0 200 150" aria-hidden="true">
    <defs>
      <linearGradient id="co-pan-corpo" x1="0" x2="1"><stop offset="0" stop-color="#727881"/><stop offset=".3" stop-color="#e4e7eb"/><stop offset=".55" stop-color="#b6bbc3"/><stop offset="1" stop-color="#626870"/></linearGradient>
      <linearGradient id="co-pan-tampa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset="1" stop-color="#9aa0a8"/></linearGradient>
      <linearGradient id="co-pan-fogo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1f6fff"/><stop offset=".7" stop-color="#5cc8ff"/><stop offset="1" stop-color="#d6f3ff" stop-opacity=".6"/></linearGradient>
    </defs>
    <rect class="fogao" x="0" y="134" width="200" height="16" rx="2"/>
    <ellipse class="queimador" cx="100" cy="133" rx="44" ry="5"/>
    <g class="fogo">${CHAMAS}</g>
    <path class="trempe" d="M44 119 H156 M52 119 V134 M148 119 V134"/>
    <g class="panela">
      <rect class="cabo" x="22" y="68" width="22" height="7" rx="3"/>
      <rect class="cabo" x="154" y="63" width="40" height="7" rx="3"/>
      <path d="M42 60 H158 V110 Q158 118 150 118 H50 Q42 118 42 110 Z" fill="url(#co-pan-corpo)"/>
      <path d="M40 57 Q100 36 160 57 Z" fill="url(#co-pan-tampa)"/><rect class="aro" x="37" y="55.5" width="126" height="6" rx="2"/>
      <rect class="cabo" x="154" y="54" width="42" height="7" rx="3"/>
      <circle class="seguranca" cx="125" cy="48.5" r="2.6"/>
      <rect class="haste" x="97" y="40" width="6" height="8" rx="1"/>
      <g class="pino"><rect x="-3.6" y="-9" width="7.2" height="9" rx="1.6"/><circle cx="0" cy="-9.5" r="4.2"/></g>
      <text class="num" x="100" y="109" text-anchor="middle">${s}</text>
    </g>
    <g class="vapor">${Array.from({ length: 6 }, (_, k) => `<circle class="baforada" style="--k:${k}" cx="100" cy="28" r="3"/>`).join("")}</g>
    <g class="nuvem">${[[100, 30, 14], [80, 36, 11], [122, 35, 12], [90, 18, 11], [112, 16, 10], [68, 26, 8], [134, 24, 9]].map(([x, y, r], k) =>
      `<circle style="--k:${k}" cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>
    <text class="grito" x="6" y="14">Feijão pronto!</text>
  </svg></div>`,
};

// ---------------------------------------------------------------- 5. Caixa do supermercado
// Sete compras na esteira; uma passa pelo leitor a cada segundo (o bipe) e cai na sacola. O visor mostra quantas faltam e o
// total, em reais. No zero, o total final, o cupom saindo e a gaveta abrindo.
const PRODUTOS = [
  { preco: 4.99, svg: `<path d="M-7 -20 L0 -27 L7 -20 Z" fill="#d7dee9"/><rect x="-7" y="-20" width="14" height="20" fill="#f4f7fb"/><rect x="-7" y="-12" width="14" height="6" fill="#2F5BEA"/><rect x="-1" y="-26" width="2" height="2.6" fill="#2F5BEA"/>` },
  { preco: 7.49, svg: `<rect x="-11" y="-13" width="22" height="13" rx="5" fill="#e0ae6c"/><rect x="-11" y="-13" width="22" height="6" rx="3" fill="#fff" fill-opacity=".22"/><rect x="-5" y="-10" width="10" height="4.4" rx="1" fill="#E8412C"/><path d="M11 -7.5 l4 -3 v6 z" fill="#f4f4f2" fill-opacity=".7"/>` },
  { preco: 5.90, svg: `<g fill="#FFD100" stroke="#b38f00" stroke-width=".5"><path d="M-11 -9 Q0 2 11 -12 Q1 -4 -11 -12 Z"/><path d="M-11 -5 Q0 4 11 -8 Q1 0 -11 -8 Z"/><path d="M-11 -1 Q0 6 11 -4 Q1 3 -11 -4 Z"/></g><path d="M11 -12 l2 -2 M11 -8 l2 -2 M11 -4 l2 -2" stroke="#5a3b16" stroke-width="1.4"/>` },
  { preco: 22.90, svg: `<rect x="-8" y="-23" width="16" height="23" rx="1.6" fill="#f3f0e8"/><rect x="-8" y="-16" width="16" height="7" fill="#E8412C"/><text x="0" y="-3.4" font-size="4.2" text-anchor="middle" fill="#3a3a3a" font-weight="800">5 kg</text>` },
  { preco: 13.50, svg: `<rect x="-12" y="-7" width="24" height="7" rx="1" fill="#b9b2a5"/>${[-8, -2.7, 2.7, 8].map(x => `<circle cx="${x}" cy="-7" r="2.7" fill="#cfc8bb"/>`).join("")}` },
  { preco: 18.90, svg: `<rect x="-6.5" y="-19" width="13" height="19" rx="1" fill="#4a2a17"/><rect x="-6.5" y="-13" width="13" height="5" fill="#c9a14a"/><circle cx="0" cy="-4" r="1.6" fill="#c9a14a"/>` },
  { preco: 8.99, svg: `<path d="M-5 0 V-17 Q-5 -20 -2.5 -22 V-26 H2.5 V-22 Q5 -20 5 -17 V0 Z" fill="#00A84F" fill-opacity=".9"/><rect x="-3" y="-28" width="6" height="2.6" rx=".6" fill="#E8412C"/><rect x="-5" y="-14" width="10" height="5" fill="#FFD100"/>` },
];
const reais = v => "R$ " + v.toFixed(2).replace(".", ",");
const totalAte = n => PRODUTOS.slice(0, n).reduce((a, p) => a + p.preco, 0);
const SLOT = j => 126 - 18 * j;  // posição na esteira; o primeiro da fila fica em 126, junto do leitor
// Na contagem s, o item 7 − s passa pelo leitor; os de depois ficam na fila; os de antes já estão na sacola.
function estadoItem(k, s) {
  if (s === 0 || k < 7 - s) return { cls: "item ensacado", x: 202 };
  if (k === 7 - s) return { cls: "item passa", x: SLOT(0) };
  return { cls: "item", x: SLOT(k - (7 - s) - 1) };
}
const itens = s => PRODUTOS.map((p, k) => { const e = estadoItem(k, s);
  return `<g class="${e.cls}" data-k="${k}" style="transform: translate(${e.x}px, 90px)">${p.svg}</g>`; }).join("");
const supermercado = {
  html: s => `<div class="cena co co-sup">${badge}${rot}<svg viewBox="0 0 220 140" aria-hidden="true">
    <defs><clipPath id="co-sup-esteira"><rect x="0" y="90" width="142" height="9"/></clipPath>
      <clipPath id="co-sup-cupom"><rect x="186" y="40" width="26" height="61"/></clipPath></defs>
    <rect class="visor" x="128" y="2" width="88" height="58" rx="3"/>
    <text class="num" x="149" y="48" text-anchor="middle">${s}</text>
    <text class="mini" x="172" y="15">FALTAM</text><text class="mini" x="172" y="23">ITENS</text>
    <line class="divisa" x1="170" x2="212" y1="30" y2="30"/>
    <text class="mini" x="172" y="40">TOTAL</text><text class="preco" x="212" y="53" text-anchor="end">${reais(totalAte(7 - s))}</text>
    <rect class="haste" x="176" y="60" width="3" height="30"/>
    <path class="sacola" d="M188 100 L186 70 Q186 66 190 66 H212 Q216 66 216 70 L214 100 Z M192 66 Q192 56 201 56 Q210 56 210 66"/>
    <g class="itens">${itens(s)}</g>
    <rect class="esteira" x="0" y="90" width="142" height="9" rx="2"/>
    <g clip-path="url(#co-sup-esteira)"><g class="frisos">${Array.from({ length: 20 }, (_, k) => `<rect x="${k * 8 - 8}" y="90" width="1.2" height="9"/>`).join("")}</g></g>
    <rect class="vidro" x="146" y="90" width="36" height="8" rx="1.5"/>
    <path class="laser" d="M149 94 L179 91.5 M149 91.5 L179 96.5 M150 96 L178 93"/>
    <rect class="flash" x="146" y="82" width="36" height="16" rx="2"/>
    <rect class="balcao" x="0" y="99" width="220" height="41" rx="2"/><rect class="listra" x="0" y="104" width="220" height="3"/>
    <rect class="fenda" x="187" y="100" width="24" height="2.4"/>
    <g clip-path="url(#co-sup-cupom)"><g class="cupom"><rect x="190" y="101" width="18" height="40" fill="#f6f4ee"/>
      ${[0, 1, 2, 3, 4, 5].map(k => `<rect x="192" y="${106 + k * 5}" width="${[12, 9, 13, 8, 11, 14][k]}" height="1.2" fill="#8a8a8a"/>`).join("")}</g></g>
    <g class="gaveta"><rect x="150" y="122" width="62" height="14" rx="1.5"/><rect class="puxador" x="174" y="128" width="14" height="2.4" rx="1"/>
      ${[[158, 121], [164, 120.5], [170, 121], [196, 120.6], [202, 121]].map(([x, y]) => `<circle class="moeda" cx="${x}" cy="${y}" r="2.4"/>`).join("")}</g>
  </svg></div>`,
  depois: (c, s) => {
    c.querySelectorAll(".item").forEach(g => {
      const e = estadoItem(+g.dataset.k, s);
      g.setAttribute("class", e.cls); g.style.transform = `translate(${e.x}px, 90px)`;
      if (e.cls === "item passa") reinicia(g);
    });
    c.querySelector(".preco").textContent = reais(totalAte(7 - s));
    reinicia(c.querySelector(".flash"));
  },
};

// ---------------------------------------------------------------- 6. Máquina de escrever
// Uma expressão popular por segundo, com o número em vermelho (a fita de duas cores): pintar o sete, seis por meia dúzia…
// O carro anda a cada letra, a campainha toca e o carro volta; o papel sobe uma linha. No zero, "zero à esquerda".
const EXPR = { 7: ["pintar o ", "sete", ""], 6: ["", "seis", " por meia dúzia"], 5: ["o ", "quinto", " dos infernos"],
               4: ["ficar de ", "quatro", ""], 3: ["", "três", " é demais"], 2: ["", "dois", " dedos de prosa"],
               1: ["", "uma", " mão lava a outra"], 0: ["", "zero", " à esquerda"] };
const CW = 4.2, PT = 90, LH = 11, BASE = 83, T0 = .08, TIPO = .6;  // largura da letra, ponto de batida, entrelinha, linha da batida
const letras = s => { const [a, b, c] = EXPR[s]; return [...a].map(ch => [ch, 0]).concat([...b].map(ch => [ch, 1]), [...c].map(ch => [ch, 0])); };
// O carro: vai para a primeira letra, anda uma letra a cada batida, espera a campainha e volta (gerado para cada linha).
const CSS_CARRO = [7, 6, 5, 4, 3, 2, 1, 0].map(s => {
  const n = letras(s).length, dt = TIPO / n, pct = t => f1(t * 100) + "%", off = k => f1(n * CW / 2 - (k + .5) * CW);
  let k = `@keyframes co-esc-carro-${s} { 0% { transform: translateX(0); animation-timing-function: ease-out; } ${pct(T0 - .02)} { transform: translateX(${off(0)}px); animation-timing-function: steps(1, end); }`;
  for (let i = 1; i <= n; i++) k += ` ${pct(T0 + i * dt - .001)} { transform: translateX(${off(i)}px); animation-timing-function: steps(1, end); }`;
  return k + ` 76% { transform: translateX(${off(n)}px); animation-timing-function: ease-in-out; } 93%, 100% { transform: translateX(0); } }`;
}).join("\n");
const linha = (s, anima) => {
  const L = letras(s), n = L.length, x0 = PT - n * CW / 2, r = aleatorio(100 + s), dt = TIPO / n;
  return `<g class="linha-txt">${L.map(([ch, verm], k) => ch === " " ? "" :
    `<text x="${f1(x0 + k * CW)}" y="${BASE + (7 - s) * LH}" class="${verm ? "verm" : ""}" style="opacity:${(.8 + r() * .2).toFixed(2)}${anima ? `;animation-delay:${(T0 + k * dt).toFixed(3)}s` : ""}">${ch}</text>`).join("")}</g>`;
};
const TECLAS = ["QWERTYUIOP´", "ASDFGHJKLÇ", "ZXCVBNM,."];
const teclado = TECLAS.map((row, r) => [...row].map((ch, k) => {
  const x = 90 + (k - (row.length - 1) / 2) * 10.4, y = 116 + r * 11;
  return `<circle class="tecla" cx="${f1(x)}" cy="${y}" r="4"/><text class="letra" x="${f1(x)}" y="${y + 1.3}">${ch}</text>`;
}).join("")).join("");
const escrever = {
  html: s => {
    const n = letras(s).length;
    return `<div class="cena co co-esc">${badge}${rot}<div class="linha"><svg viewBox="0 0 180 150" aria-hidden="true">
    <defs><linearGradient id="co-esc-some" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".22" stop-color="#fff"/></linearGradient>
      <mask id="co-esc-janela" maskUnits="userSpaceOnUse" x="-80" y="0" width="340" height="96"><rect x="-80" y="0" width="340" height="96" fill="url(#co-esc-some)"/></mask>
      <linearGradient id="co-esc-corpo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c5248"/><stop offset="1" stop-color="#1e2a25"/></linearGradient></defs>
    <rect class="deck" x="30" y="95" width="120" height="10" rx="2"/>
    <g class="carro" style="animation-name: co-esc-carro-${s}">
      <g mask="url(#co-esc-janela)"><g class="papel" style="transform: translateY(${-(7 - s) * LH}px)">
        <rect class="folha" x="34" y="-40" width="112" height="240"/>
        ${[7, 6, 5, 4, 3, 2, 1, 0].filter(k => k > s).map(k => linha(k, false)).join("")}
        <g class="atual">${linha(s, true)}</g>
      </g></g>
      <rect class="rolo" x="24" y="86" width="132" height="12" rx="6"/><line class="brilho" x1="28" x2="152" y1="88.6" y2="88.6"/>
      <line class="prendedor" x1="30" x2="150" y1="87.2" y2="87.2"/><circle class="roldana" cx="68" cy="87.2" r="2.2"/><circle class="roldana" cx="112" cy="87.2" r="2.2"/>
      <circle class="botao-rolo" cx="17" cy="92" r="7"/><circle class="botao-rolo" cx="163" cy="92" r="7"/>
      <path class="alavanca" d="M26 84 L10 70 L3 70"/><circle class="ponta" cx="3" cy="70" r="2.3"/>
    </g>
    <rect class="fita" x="85" y="96" width="10" height="2.2" fill="#151515"/><rect class="fita" x="85" y="98.2" width="10" height="2.2" fill="#c8261b"/>
    <line class="haste" x1="${PT}" y1="111" x2="${PT}" y2="97" style="animation-duration:${(TIPO / n).toFixed(3)}s;animation-iteration-count:${n}"/>
    <path d="M10 150 L27 106 Q30 100 38 100 H142 Q150 100 153 106 L170 150 Z" fill="url(#co-esc-corpo)"/>
    <path class="cesta" d="M62 104 A28 7 0 0 0 118 104 Z"/>
    <circle class="carretel" cx="44" cy="101" r="5"/><circle class="carretel" cx="136" cy="101" r="5"/>
    ${teclado}<rect class="espaco" x="62" y="144.5" width="56" height="3.6" rx="1.8"/>
  </svg><div class="numbox"><div class="num">${s}</div></div></div></div>`;
  },
  depois: (c, s) => {
    c.querySelector(".papel").style.transform = `translateY(${-(7 - s) * LH}px)`;
    const atual = c.querySelector(".atual");
    atual.insertAdjacentHTML("beforebegin", atual.innerHTML.replace(/;animation-delay:[\d.]+s/g, ""));  // a linha de antes fica, já escrita
    atual.innerHTML = linha(s, true);
    const carro = c.querySelector(".carro"); carro.style.animationName = `co-esc-carro-${s}`; reinicia(carro);
    const n = letras(s).length, h = c.querySelector(".haste");
    h.style.animationDuration = `${(TIPO / n).toFixed(3)}s`; h.style.animationIterationCount = n; reinicia(h);
  },
};

// ---------------------------------------------------------------- 7. Festa junina
// Um cordão de bandeirinhas por segundo, saindo do mastro; a fogueira cresce e solta fagulhas. No zero, os rojões e o
// "Viva São João!", com as bandeirinhas balançando.
const CORES_FJ = ["#E8412C", "#FFD100", "#2F5BEA", "#00A84F", "#F7941D", "#E4007C", "#f4f4f2"];
const CORDOES = [[[-8, 4], [228, 4], 15], [[110, 12], [-8, 30], 9], [[110, 12], [228, 30], 9], [[110, 12], [-8, 50], 10], [[110, 12], [228, 50], 10],
                 [[110, 12], [-8, 70], 11], [[110, 12], [228, 70], 11]];
const cordoes = CORDOES.map(([[x0, y0], [x1, y1], sag], i) => {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag, len = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(len / 10);
  const B = t => [(1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1];
  let h = `<path class="fio" d="M${x0} ${y0} Q${f1(cx)} ${f1(cy)} ${x1} ${y1}"/>`;
  for (let k = 1; k < n; k++) {
    const [x, y] = B(k / n);
    if (x < 1 || x > 219) continue;
    h += `<g transform="translate(${f1(x)} ${f1(y)})"><path class="bandeira" style="--d:${(k * .04).toFixed(2)}s;--b:${((k * 7 + i * 3) % 10 / 10).toFixed(1)}" fill="${CORES_FJ[(k + i * 2) % 7]}" d="M-3.2 0 H3.2 V7.4 L0 5.2 L-3.2 7.4 Z"/></g>`;
  }
  return `<g class="cordao" data-k="${i}">${h}</g>`;
});
const ESTRELAS_FJ = (() => { const r = aleatorio(31); return Array.from({ length: 26 }, () =>
  `<circle cx="${f1(r() * 220)}" cy="${f1(r() * 80)}" r="${f1(.35 + r() * .55)}"/>`).join(""); })();
const FOGO_FJ = { 7: .55, 6: .62, 5: .7, 4: .78, 3: .88, 2: .96, 1: 1.05, 0: 1.28 };
const rojao = (x, y, cor, d) => `<g transform="translate(${x} ${y})"><g class="rojao" style="--d:${d}s">${Array.from({ length: 14 }, (_, k) => {
  const a = k * Math.PI / 7, c = Math.cos(a), sn = Math.sin(a);
  return `<line x1="${f1(c * 3)}" y1="${f1(sn * 3)}" x2="${f1(c * 15)}" y2="${f1(sn * 15)}" stroke="${cor}"/><circle cx="${f1(c * 17)}" cy="${f1(sn * 17)}" r="1.2" fill="${cor}"/>`;
}).join("")}</g></g>`;
const marcarCordoes = (c, s) => c.querySelectorAll(".cordao").forEach(g => g.classList.toggle("vista", +g.dataset.k < 8 - s));
const junina = {
  html: s => `<div class="cena co co-fj">${badge}${rot}<svg viewBox="0 0 220 140" aria-hidden="true">
    <defs><linearGradient id="co-fj-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090d2a"/><stop offset="1" stop-color="#2c1446"/></linearGradient>
      <radialGradient id="co-fj-brasa"><stop offset="0" stop-color="#ff9a2e" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>
      <clipPath id="co-fj-quadro"><rect width="220" height="140" rx="5"/></clipPath></defs>
    <g clip-path="url(#co-fj-quadro)">
      <rect width="220" height="140" fill="url(#co-fj-ceu)"/><g class="estrelas">${ESTRELAS_FJ}</g>
      <rect class="chao" x="0" y="126" width="220" height="14"/>
      <rect class="mastro" x="108" y="10" width="4" height="120"/>
      ${cordoes.map((h, i) => i < 8 - s ? h.replace('class="cordao"', 'class="cordao vista"') : h).join("")}
      <g class="fogos">${rojao(46, 30, "#FFD100", .8)}${rojao(176, 22, "#ff6b5a", .95)}${rojao(140, 50, "#7fd3ff", 1.1)}${rojao(70, 56, "#f4f4f2", 1.25)}</g>
      <ellipse cx="60" cy="122" rx="40" ry="26" fill="url(#co-fj-brasa)"/>
      <g class="fagulhas">${Array.from({ length: 10 }, (_, k) => `<circle style="--k:${k};--x:${(k % 5 - 2) * 4}px" cx="60" cy="108" r=".9"/>`).join("")}</g>
      <g class="fogueira" style="transform: scale(${FOGO_FJ[s]})">
        <path class="chama c1" d="M60 132 C40 128 44 108 52 100 C52 108 56 110 58 104 C58 94 64 86 70 82 C68 92 76 98 76 108 C80 104 80 100 80 98 C88 110 82 130 60 132Z"/>
        <path class="chama c2" d="M60 132 C48 129 50 116 55 110 C56 115 59 116 60 110 C61 104 64 98 67 96 C66 104 72 108 71 116 C74 114 74 112 75 110 C78 120 72 131 60 132Z"/>
        <path class="chama c3" d="M60 132 C54 130 54 122 57 118 C58 121 60 122 61 118 C62 114 64 112 65 110 C65 116 68 119 67 123 C69 126 66 131 60 132Z"/>
      </g>
      <path class="lenha" d="M36 134 L76 120 M84 134 L44 120 M42 135 H80"/>
      <rect class="poste-placa" x="176" y="124" width="4" height="16"/>
      <rect class="placa" x="144" y="74" width="68" height="58" rx="2.5"/>
      <path class="veio" d="M148 84 q20 -3 30 0 t30 -1 M148 102 q18 2 32 -1 t28 1 M148 122 q22 -2 30 1 t30 -1"/>
      <circle class="prego" cx="149" cy="78.5" r="1.1"/><circle class="prego" cx="207" cy="78.5" r="1.1"/>
      <text class="titulo" x="178" y="87">ARRAIÁ</text>
      <text class="num" x="178" y="126" text-anchor="middle">${s}</text>
      <text class="grito" x="110" y="64" text-anchor="middle">VIVA SÃO JOÃO!</text>
    </g>
  </svg></div>`,
  depois: (c, s) => { marcarCordoes(c, s); c.querySelector(".fogueira").style.transform = `scale(${FOGO_FJ[s]})`; },
};

// ---------------------------------------------------------------- 8. Bolo de aniversário
// Uma vela acende por segundo enquanto toca o "Parabéns" (um compasso por segundo). No zero, o sopro: as velas apagam,
// sobe a fumaça e caem os confetes.
const VELAS = [[100, 89], [88, 78], [112, 78], [76, 89], [124, 89], [64, 80], [136, 80]];  // na ordem em que acendem
const CONFETE = (() => { const r = aleatorio(9), cores = ["#E8412C", "#FFD100", "#2F5BEA", "#00A84F", "#E4007C", "#00A3E0", "#f4f4f2"];
  return Array.from({ length: 34 }, (_, k) => { const a = -Math.PI / 2 + (r() - .5) * 2.6, v = 30 + r() * 55;
    return `<rect class="confete" style="--dx:${f1(Math.cos(a) * v)}px;--dy:${f1(Math.sin(a) * v)}px;--r:${Math.round(r() * 720 - 360)}deg;--d:${(r() * .12).toFixed(2)}s" x="-1.4" y="-.8" width="2.8" height="1.6" fill="${cores[k % 7]}"/>`; }).join(""); })();
const vela = ([x, y], k, acesa) => `<g class="vela${acesa ? " acesa" : ""}" data-k="${k}" transform="translate(${x} ${y})">
  <rect x="-2.2" y="-16" width="4.4" height="16" rx=".8" fill="url(#co-bolo-listra)"/><line class="pavio" x1="0" x2="0" y1="-16" y2="-18.6"/>
  <g class="chama"><circle class="halo" cy="-23" r="6.5"/><path class="fora" d="M0 -18.5 C-3 -21 -2.4 -26 0 -29.5 C2.4 -26 3 -21 0 -18.5Z"/><path class="dentro" d="M0 -18.8 C-1.5 -20.4 -1.2 -23 0 -25 C1.2 -23 1.5 -20.4 0 -18.8Z"/></g>
  <path class="fumaca" d="M0 -19 q-3 -5 0 -10 q3 -5 0 -10"/></g>`;
const bolo = {
  html: s => `<div class="cena co co-bolo">${badge}${rot}<svg viewBox="0 0 200 150" aria-hidden="true">
    <defs><pattern id="co-bolo-listra" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="4" height="4" fill="#fff8f0"/><rect width="1.7" height="4" fill="#E8412C"/></pattern>
      <linearGradient id="co-bolo-lado" x1="0" x2="1"><stop offset="0" stop-color="#3f2013"/><stop offset=".35" stop-color="#6e3b22"/><stop offset="1" stop-color="#3a1c10"/></linearGradient></defs>
    <g class="balao" style="--d:0s"><path class="cordinha" d="M24 52 q-3 14 2 28"/><ellipse cx="24" cy="38" rx="11" ry="13" fill="#E8412C"/><ellipse cx="20" cy="33" rx="3" ry="4" fill="#fff" opacity=".35"/></g>
    <g class="balao" style="--d:-1.1s"><path class="cordinha" d="M178 46 q4 14 -1 30"/><ellipse cx="178" cy="33" rx="10" ry="12" fill="#FFD100"/><ellipse cx="174.5" cy="28.5" rx="2.6" ry="3.6" fill="#fff" opacity=".35"/></g>
    <g class="balao" style="--d:-2s"><path class="cordinha" d="M192 70 q3 12 -2 22"/><ellipse cx="192" cy="60" rx="7.5" ry="9" fill="#2F5BEA"/></g>
    <ellipse class="prato" cx="100" cy="131" rx="80" ry="8.5"/>
    <path d="M36 80 V122 Q100 138 164 122 V80 Z" fill="url(#co-bolo-lado)"/>
    <ellipse class="cobertura" cx="100" cy="80" rx="64" ry="12"/>
    <path class="cobertura" d="M36 80 Q36 94 42 92 Q46 90 47 84 Q50 96 56 95 Q61 94 60 86 Q66 100 73 97 Q78 95 77 87 Q83 100 90 98 Q95 96 94 88 Q100 101 107 98 Q112 96 111 88 Q117 100 124 97 Q129 95 128 87 Q134 98 140 95 Q145 93 144 85 Q149 95 155 93 Q160 91 158 84 Q162 90 164 88 V80 Z"/>
    ${Array.from({ length: 22 }, (_, k) => `<circle class="perola" cx="${f1(40 + k * 5.7)}" cy="${f1(122 + 6.5 * Math.sin(Math.PI * k / 21))}" r="2.1"/>`).join("")}
    ${(() => { const r = aleatorio(4), c = ["#FFD100", "#00A3E0", "#f4f4f2", "#00A84F"]; return Array.from({ length: 26 }, (_, k) => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()); return `<rect x="${f1(100 + Math.cos(a) * 56 * d)}" y="${f1(80 + Math.sin(a) * 9 * d)}" width="2.4" height=".9" rx=".4" fill="${c[k % 4]}" transform="rotate(${Math.round(r() * 180)} ${f1(100 + Math.cos(a) * 56 * d)} ${f1(80 + Math.sin(a) * 9 * d)})"/>`; }).join(""); })()}
    ${VELAS.map((p, k) => [p, k]).sort((a, b) => a[0][1] - b[0][1]).map(([p, k]) => vela(p, k, s > 0 && k < 8 - s)).join("")}
    <text class="num" x="100" y="121" text-anchor="middle">${s}</text>
    <g transform="translate(100 74)">${CONFETE}</g>
    <text class="grito" x="100" y="20" text-anchor="middle">PARABÉNS!</text>
  </svg></div>`,
  depois: (c, s) => c.querySelectorAll(".vela").forEach(v => {
    const acesa = s > 0 && +v.dataset.k < 8 - s;
    if (acesa && !v.classList.contains("acesa")) { v.classList.add("acesa", "nova"); setTimeout(() => v.classList.remove("nova"), 600); }
    else if (!acesa) v.classList.remove("acesa");
  }),
};

// ---------------------------------------------------------------- 9. Máquina de costura
// A agulha costura um pano de chita; o volante gira e a costura sai da agulha para a esquerda. Nos três últimos, o pé
// afunda no pedal: tudo mais rápido. No zero, a máquina para e a tesoura corta a linha.
const FLORES_CHITA = (() => { const r = aleatorio(21), cores = ["#FFD100", "#f4f4f2", "#00A3E0", "#F7941D"]; let h = "";
  for (let x = 4; x < 260; x += 12) { const y = 104 + (x / 12 % 2 ? 4 : 0), c = cores[Math.floor(x / 12) % 4];
    h += `<g transform="translate(${x} ${y})"><path d="M-3 2 q-2 -1 -3 1 M3 -2 q2 1 3 -1" stroke="#00A84F" stroke-width="1.1" fill="none"/>${[0, 72, 144, 216, 288].map(a =>
      `<circle cx="${f1(1.7 * Math.cos(a * Math.PI / 180))}" cy="${f1(1.7 * Math.sin(a * Math.PI / 180))}" r="1.3" fill="${c}"/>`).join("")}<circle r=".9" fill="#5a1a10"/></g>`;
    if (r() < .8) h += `<circle cx="${x + 6}" cy="${y + (y > 106 ? -5 : 5)}" r=".7" fill="#FFD100"/>`; }
  return h; })();
const costura = {
  html: s => `<div class="cena co co-cos">${badge}${rot}<svg viewBox="0 0 220 140" aria-hidden="true">
    <defs><linearGradient id="co-cos-corpo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34343a"/><stop offset=".25" stop-color="#1b1b1f"/><stop offset="1" stop-color="#0e0e10"/></linearGradient>
      <clipPath id="co-cos-pano"><rect x="10" y="98" width="200" height="20"/></clipPath>
      <clipPath id="co-cos-feito"><rect x="10" y="98" width="46" height="20"/></clipPath></defs>
    <rect class="mesa" x="0" y="118" width="220" height="7" rx="1.5"/>
    <path class="linha-cos" d="M120 17 C108 16 64 14 46 30 L44 36 L56 46 L56 100"/>
    <path d="M40 30 Q40 26 46 26 H184 Q198 26 198 40 V104 H160 V58 H76 V96 Q76 100 72 100 H44 Q40 100 40 96 Z" fill="url(#co-cos-corpo)"/>
    <rect class="frente" x="40" y="34" width="12" height="50" rx="3"/>
    <path class="decalque" d="M86 46 q6 -12 15 -4 q6 6 13 -2 q7 -8 14 0 q6 6 13 -2 M100 34 q4 -4 9 0 M128 50 q4 4 9 0 M188 50 q-8 10 0 22 q8 12 0 26 M178 46 q-4 4 0 9"/>
    <circle class="decalque-p" cx="96" cy="50" r="1.4"/><circle class="decalque-p" cx="150" cy="40" r="1.4"/>
    <g class="carretel"><rect x="114" y="10" width="12" height="15" rx="1" fill="#E8412C"/><rect x="112" y="9" width="16" height="2.4" rx="1" fill="#c9a14a"/><rect x="112" y="24" width="16" height="2.4" rx="1" fill="#c9a14a"/></g>
    <g class="volante-base" transform="translate(200 52)"><circle r="17"/><g class="volante">${[0, 60, 120, 180, 240, 300].map(a => `<line x1="0" y1="0" x2="${f1(13 * Math.cos(a * Math.PI / 180))}" y2="${f1(13 * Math.sin(a * Math.PI / 180))}"/>`).join("")}<circle r="3"/></g></g>
    <rect class="base" x="14" y="104" width="192" height="14" rx="3"/><line class="filete" x1="18" x2="202" y1="108" y2="108"/>
    <rect class="chapa" x="40" y="102.4" width="30" height="2.6" rx=".8"/>
    <g clip-path="url(#co-cos-pano)"><g class="pano"><rect x="0" y="99" width="270" height="17" fill="#c8151e"/>${FLORES_CHITA}</g></g>
    <g clip-path="url(#co-cos-feito)"><g class="pano"><line class="pesponto" x1="0" x2="270" y1="102" y2="102"/></g></g>
    <path class="calcador" d="M50 99.6 H62 L63 101 H49 Z"/><rect class="barra" x="58.6" y="84" width="3" height="16"/>
    <g class="agulha"><rect x="53.6" y="78" width="4.8" height="16" rx="1"/><line x1="56" x2="56" y1="94" y2="103"/></g>
    <text class="num" x="118" y="96" text-anchor="middle">${s}</text>
    <g class="tesoura" transform="translate(26 96)"><g class="lamina a"><path d="M0 0 L22 -2.2 L22 -.6 Z"/><circle cx="-4.6" cy="2.4" r="3.4"/></g>
      <g class="lamina b"><path d="M0 0 L22 2.2 L22 .6 Z"/><circle cx="-4.6" cy="-2.4" r="3.4"/></g><circle class="eixo" r="1.1"/></g>
  </svg></div>`,
};

const CSS = `
/* ---- Cotidiano: as dez cenas (prefixo co-). */
.contagem .co svg { display: block; overflow: visible; width: calc(50 * var(--u)); max-width: 92vw; height: auto; }
.contagem .co .num { font-weight: 900; fill: #fff; transform-box: fill-box; transform-origin: center; animation: ct-pulso 1s ease-out both; }
.contagem .co .grito { font: 900 14px var(--fonte, sans-serif); fill: #FFD100; letter-spacing: .03em; paint-order: stroke; stroke: #000; stroke-width: 3px;
                       stroke-linejoin: round; opacity: 0; }
.contagem.fim .co .grito { animation: co-grito .5s cubic-bezier(.2, 1.6, .4, 1) .15s both; transform-box: fill-box; transform-origin: center; }
@keyframes co-grito { from { opacity: 0; transform: scale(.3); } to { opacity: 1; transform: none; } }
@keyframes co-treme { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(-.7px, .3px); } 75% { transform: translate(.7px, -.3px); } }
@keyframes co-pisca { 0%, 49% { opacity: 1; } 50%, 100% { opacity: .15; } }

/* 1. Micro-ondas */
.contagem .co-mic .cavidade { fill: #1d1309; }
.contagem .co-mic .luz { transition: opacity .4s; }
.contagem .co-mic .prato { fill: #f3efe6; fill-opacity: .55; }
.contagem .co-mic .xicara { fill: #E8412C; } .contagem .co-mic .alca { fill: none; stroke: #E8412C; stroke-width: 3; }
.contagem .co-mic .leite { fill: #f4ead8; }
.contagem .co-mic .espuma { fill: #fffaf0; transform-box: fill-box; transform-origin: 50% 100%; transform: scale(.5, 0); transition: transform .6s; }
.contagem.ultimos .co-mic .espuma { animation: co-mic-ferve .3s ease-in-out infinite alternate; }
.contagem.fim .co-mic .espuma { animation: none; transform: scale(1.12, 2.4); }
@keyframes co-mic-ferve { from { transform: scale(.95, 1.2); } to { transform: scale(1.08, 2.1); } }
.contagem .co-mic .fumo { fill: none; stroke: #fff; stroke-width: 1.6; stroke-linecap: round; opacity: 0; animation: co-mic-fumo 1.6s ease-out infinite; }
.contagem .co-mic .fumo.f2 { animation-delay: -.8s; }
@keyframes co-mic-fumo { from { transform: translateY(4px); opacity: .45; } to { transform: translateY(-6px); opacity: 0; } }
.contagem.ultimos .co-mic .fumo, .contagem.fim .co-mic .fumo { animation-duration: .9s; stroke-width: 2.2; }
.contagem .co-mic .porta { transform-box: view-box; transform-origin: -40px 63px; transition: transform .55s cubic-bezier(.3, .8, .3, 1) .95s; }
.contagem.fim .co-mic .porta { transform: scaleX(.06); }
.contagem .co-mic .moldura { fill: #202227; } .contagem .co-mic .reflexo { fill: #fff; opacity: .07; }
.contagem .co-mic .puxador { fill: #d9dce1; }
.contagem .co-mic .painel { fill: #16181c; }
.contagem .co-mic .visor { fill: #06150d; stroke: #23302a; }
.contagem .co-mic .rotulo { font: 700 5px var(--mono, monospace); fill: #3DDC84; opacity: .75; letter-spacing: .06em; }
.contagem .co-mic .visor-txt, .contagem .co-mic .num { font-family: "VT323", ui-monospace, monospace; font-weight: 400; font-size: 42px; fill: #8dffb2;
                                                      filter: drop-shadow(0 0 2px #3DDC84); }
.contagem.fim .co-mic .visor-txt, .contagem.fim .co-mic .num { animation: co-pisca .5s steps(1) infinite; }
.contagem .co-mic .tecla { fill: #2a2d33; }
.contagem .co-mic .tecla-txt { font: 800 5.2px var(--fonte, sans-serif); fill: #A0A4AB; text-anchor: middle; }
.contagem .co-mic .tecla-txt.verde { fill: #3DDC84; font-size: 4.2px; } .contagem .co-mic .tecla-txt.verm { fill: #ff6b5a; font-size: 4.2px; }

/* 2. Elevador */
.contagem .co-ele .chao { fill: #2a2c31; }
.contagem .co-ele .luz-chao { fill: #ffe2a8; opacity: 0; transition: opacity .6s .3s; }
.contagem.fim .co-ele .luz-chao { opacity: .35; }
.contagem .co-ele .moldura, .contagem .co-ele .portal, .contagem .co-ele .botoeira { fill: #9aa0aa; }
.contagem .co-ele .ind { fill: #080707; }
.contagem .co-ele .apagado { fill: #2a0e0c; }
.contagem .co-ele .num, .contagem .co-ele .seta { fill: #ff4436; filter: drop-shadow(0 0 1.6px #ff2a1a); }
.contagem .co-ele .seta { animation: co-ele-seta .5s linear infinite; }
@keyframes co-ele-seta { from { transform: translateY(-13px); } to { transform: translateY(13px); } }
.contagem.fim .co-ele .seta { visibility: hidden; }
.contagem .co-ele .espelho { fill: #fff4dc; opacity: .45; } .contagem .co-ele .corrimao { stroke: #c9ced6; stroke-width: 2; }
.contagem .co-ele .teto { fill: #fffbea; } .contagem .co-ele .piso { fill: #7a6248; }
.contagem .co-ele .planta rect { fill: #5a3b22; } .contagem .co-ele .planta path { fill: none; stroke: #2f8a3e; stroke-width: 2.4; stroke-linecap: round; }
.contagem .co-ele .risca { stroke: #fff; stroke-opacity: .08; stroke-width: .6; }
.contagem .co-ele .porta { transition: transform .9s cubic-bezier(.45, 0, .25, 1) .25s; }
.contagem.fim .co-ele .porta.e { transform: translateX(-46px); } .contagem.fim .co-ele .porta.d { transform: translateX(46px); }
.contagem .co-ele .lanterna { fill: #3a2a10; }
.contagem.ultimos .co-ele .lanterna { fill: #FFB347; animation: co-pisca .5s steps(1) infinite; filter: drop-shadow(0 0 2px #FFB347); }
.contagem.fim .co-ele .lanterna { animation: none; }
.contagem .co-ele .botao { fill: #222; stroke: #FFB347; stroke-width: 1.4; filter: drop-shadow(0 0 1.5px #FFB347); }
.contagem.fim .co-ele .botao { stroke: #555; filter: none; }

/* 3. Semáforo de pedestres */
.contagem .co-sem .predio { fill: #0f131d; } .contagem .co-sem .janela { fill: #ffd77a; opacity: .55; }
.contagem .co-sem .calcada { fill: #2b2e35; } .contagem .co-sem .calcada.perto { fill: #32353c; } .contagem .co-sem .meio-fio { fill: #4a4e57; }
.contagem .co-sem .junta { fill: none; stroke: #282b31; stroke-width: .8; }
.contagem .co-sem .asfalto { fill: #141518; } .contagem .co-sem .zebra { fill: #dcdcd8; opacity: .82; }
.contagem .co-sem .retencao { fill: none; stroke: #dcdcd8; stroke-width: 1.8; opacity: .82; } .contagem .co-sem .faixa { fill: #FFD100; opacity: .6; }
.contagem .co-sem .vidro { fill: #9fb8d6; opacity: .55; } .contagem .co-sem .friso { stroke: #000; stroke-opacity: .25; stroke-width: .6; }
.contagem .co-sem .macaneta { fill: #000; opacity: .35; }
.contagem .co-sem .roda { fill: #0a0a0a; stroke: #3a3a3a; stroke-width: .8; } .contagem .co-sem .calota { fill: #8a8f99; }
.contagem .co-sem .farol { fill: #fff6c8; } .contagem .co-sem .lanterna { fill: #a3241a; } .contagem .co-sem .facho { fill: #fff2b0; opacity: .14; }
.contagem .co-sem .carro.vai { animation: co-sem-vai .95s linear both; }
.contagem .co-sem .carro.vem { animation: co-sem-vem .95s linear both; }
.contagem .co-sem .carro.para { animation: co-sem-para .95s cubic-bezier(.15, .7, .3, 1) both; }
.contagem .co-sem .carro.parado { transform: translate(-12px, 91px); }
.contagem .co-sem .carro.para .lanterna, .contagem .co-sem .carro.parado .lanterna { fill: #ff2a1a; filter: drop-shadow(0 0 1.6px #ff2a1a); }
@keyframes co-sem-vai { from { transform: translate(-90px, 91px); } to { transform: translate(240px, 91px); } }
@keyframes co-sem-vem { from { transform: translate(300px, 74.6px) scale(-.82, .82); } to { transform: translate(-20px, 74.6px) scale(-.82, .82); } }
@keyframes co-sem-para { from { transform: translate(-90px, 91px); } to { transform: translate(-12px, 91px); } }
.contagem .co-sem .poste { fill: #3a3d44; } .contagem .co-sem .base-poste { fill: #4a4e57; }
.contagem .co-sem .gabinete { fill: #0b0c0e; stroke: #3a3d44; stroke-width: 1.6; }
.contagem .co-sem .lampada { fill: #1c1c1e; }
.contagem .co-sem [data-luz="verde"] .lampada.verde { fill: #3DDC84; filter: drop-shadow(0 0 1.6px #3DDC84); }
.contagem .co-sem [data-luz="amarelo"] .lampada.amarelo { fill: #FFB000; filter: drop-shadow(0 0 1.6px #FFB000); }
.contagem .co-sem [data-luz="vermelho"] .lampada.vermelho { fill: #ff3b2f; filter: drop-shadow(0 0 1.6px #ff2a1a); }
.contagem .co-sem .celula { fill: #050505; }
.contagem .co-sem .vermelho { fill: #ff3b2f; filter: drop-shadow(0 0 2px #ff2a1a); }
.contagem.fim .co-sem .vermelho { fill: #3a1210; filter: none; }
.contagem .co-sem .verde { fill: #10291a; }
.contagem .co-sem .passo.b { display: none; }
.contagem.fim .co-sem .verde { fill: #3DDC84; filter: drop-shadow(0 0 2px #3DDC84); }
.contagem.fim .co-sem .passo.a { animation: co-sem-passo .5s steps(1) infinite; }
.contagem.fim .co-sem .passo.b { display: inline; animation: co-sem-passo .5s steps(1) infinite reverse; }
@keyframes co-sem-passo { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.contagem .co-sem .seg-apagado { fill: #2a1008; }
.contagem .co-sem .seg { fill: #ff5a1f; filter: drop-shadow(0 0 2px #ff3a00); }
.contagem.fim .co-sem .seg { fill: #3DDC84; filter: drop-shadow(0 0 2px #3DDC84); }
/* Quem atravessa: espera na calçada balançando de leve; nos três últimos, dá dois passos até a beira; no zero, atravessa
   a faixa até a calçada de lá em 2,8 s (seis passadas), diminuindo com a distância. Vista de costas, a perna que sobe
   parece mais curta, e o braço do outro lado também. */
.contagem .co-sem .pessoa .perna rect { fill: #2b3a55; } .contagem .co-sem .pessoa .sapato { fill: #151515; }
.contagem .co-sem .pessoa .braco rect, .contagem .co-sem .pessoa .camisa { fill: #00A3E0; }
.contagem .co-sem .pessoa .mao, .contagem .co-sem .pessoa .pescoco { fill: #b97a4e; } .contagem .co-sem .pessoa .cabelo { fill: #2a1a10; }
.contagem .co-sem .pessoa .mochila { fill: #E8412C; } .contagem .co-sem .pessoa .alca { fill: none; stroke: #9e2a1a; stroke-width: .9; }
.contagem .co-sem .pessoa { transform: translate(90px, 133px) scale(1.2); transition: transform .9s ease-in-out; }
.contagem.ultimos .co-sem .pessoa { transform: translate(90px, 127px) scale(1.16); }
.contagem.fim .co-sem .pessoa { animation: co-sem-atravessa 2.8s cubic-bezier(.3, .45, .6, 1) .35s both; }
@keyframes co-sem-atravessa { from { transform: translate(90px, 127px) scale(1.16); } to { transform: translate(87px, 66.5px) scale(.66); } }
.contagem .co-sem .pessoa .corpo { transform-box: view-box; transform-origin: 0 0; animation: co-sem-espera 2.6s ease-in-out infinite alternate; }
@keyframes co-sem-espera { from { transform: rotate(-1.4deg); } to { transform: rotate(1.4deg); } }
.contagem.ultimos .co-sem .pessoa .corpo { animation: co-sem-sobe .225s ease-in-out 4 alternate; }
.contagem.fim .co-sem .pessoa .corpo { animation: co-sem-sobe-2 .25s ease-in-out .35s 12 alternate; }
@keyframes co-sem-sobe { from { transform: translateY(0); } to { transform: translateY(-.9px); } }
@keyframes co-sem-sobe-2 { from { transform: translateY(0); } to { transform: translateY(-.9px); } }
.contagem .co-sem .pessoa .perna { --k: .74; transform-box: view-box; transform-origin: 0 -12.5px; }
.contagem .co-sem .pessoa .braco { --k: .84; transform-box: view-box; }
.contagem .co-sem .pessoa .braco.e { transform-origin: -5.2px -21px; } .contagem .co-sem .pessoa .braco.d { transform-origin: 5.2px -21px; }
.contagem.ultimos .co-sem .pessoa .perna.e, .contagem.ultimos .co-sem .pessoa .braco.d { animation: co-sem-pe-1 .45s ease-in-out 2; }
.contagem.ultimos .co-sem .pessoa .perna.d, .contagem.ultimos .co-sem .pessoa .braco.e { animation: co-sem-pe-2 .45s ease-in-out 2; }
.contagem.fim .co-sem .pessoa .perna.e, .contagem.fim .co-sem .pessoa .braco.d { animation: co-sem-anda-1 .5s linear .35s 6 both; }
.contagem.fim .co-sem .pessoa .perna.d, .contagem.fim .co-sem .pessoa .braco.e { animation: co-sem-anda-2 .5s linear .35s 6 both; }
@keyframes co-sem-pe-1 { 0%, 50%, 100% { transform: scaleY(1); } 25% { transform: scaleY(var(--k)); } }
@keyframes co-sem-pe-2 { 0%, 50%, 100% { transform: scaleY(1); } 75% { transform: scaleY(var(--k)); } }
@keyframes co-sem-anda-1 { 0%, 50%, 100% { transform: scaleY(1); } 25% { transform: scaleY(var(--k)); } }
@keyframes co-sem-anda-2 { 0%, 50%, 100% { transform: scaleY(1); } 75% { transform: scaleY(var(--k)); } }

/* 4. Panela de pressão */
.contagem .co-pan .fogao { fill: #17181c; } .contagem .co-pan .queimador { fill: #34363c; }
.contagem .co-pan .trempe { fill: none; stroke: #2e3036; stroke-width: 3; stroke-linecap: round; }
.contagem .co-pan .chama-g { fill: url(#co-pan-fogo); transform-box: fill-box; transform-origin: 50% 100%;
                             animation: co-pan-chama .22s ease-in-out infinite alternate; animation-delay: calc(var(--k) * -.07s); }
@keyframes co-pan-chama { from { transform: scale(.85, .78); } to { transform: scale(1.05, 1.12); } }
.contagem .co-pan .fogo { transition: opacity .25s; }
.contagem.fim .co-pan .fogo { opacity: 0; }
.contagem .co-pan .cabo { fill: #1b1b1d; } .contagem .co-pan .aro { fill: #a7acb4; } .contagem .co-pan .haste { fill: #8e939c; }
.contagem .co-pan .seguranca { fill: #E8412C; }
.contagem .co-pan .pino { fill: #6f747d; transform-box: view-box; transform-origin: 0 0; transform: translate(100px, 40px);
                          animation: co-pan-pino .9s ease-in-out infinite alternate; }
@keyframes co-pan-pino { from { transform: translate(100px, 40px) rotate(-13deg); } to { transform: translate(100px, 40px) rotate(13deg); } }
.contagem.ultimos .co-pan .pino { animation-duration: .16s; }
.contagem.fim .co-pan .pino { animation: none; }
.contagem.ultimos .co-pan .panela { animation: co-treme .12s linear infinite; }
.contagem .co-pan .num { font-size: 52px; fill: #2b2f36; stroke: #f2f4f7; stroke-width: 1.1px; paint-order: stroke; }
.contagem .co-pan .baforada { --vel: 1.3s; fill: #e9ecf0; opacity: 0; animation: co-pan-vapor var(--vel) ease-out infinite; animation-delay: calc(var(--vel) * var(--k) / -6); }
.contagem.ultimos .co-pan .baforada { --vel: .55s; }
.contagem.fim .co-pan .baforada { animation: none; }
@keyframes co-pan-vapor { from { transform: translate(0, 0) scale(.6); opacity: .8; } to { transform: translate(-6px, -24px) scale(3.2); opacity: 0; } }
.contagem .co-pan .baforada { transform-box: fill-box; transform-origin: center; }
.contagem .co-pan .nuvem circle { fill: #eef0f3; opacity: 0; transform-box: fill-box; transform-origin: center; }
.contagem.fim .co-pan .nuvem circle { animation: co-pan-nuvem 1.4s ease-out both; animation-delay: calc(var(--k) * .05s); }
@keyframes co-pan-nuvem { 0% { transform: scale(.1) translateY(20px); opacity: .95; } 60% { opacity: .9; } 100% { transform: scale(1.12) translateY(-2px); opacity: .55; } }

/* 5. Caixa do supermercado */
.contagem .co-sup .visor { fill: #041217; stroke: #2a3d44; stroke-width: 1.5; }
.contagem .co-sup .num { font-family: "VT323", ui-monospace, monospace; font-weight: 400; font-size: 58px; fill: #7ff0ff; filter: drop-shadow(0 0 2px #00c8ff); }
.contagem .co-sup .mini { font: 700 6px var(--mono, monospace); fill: #7ff0ff; opacity: .7; letter-spacing: .08em; }
.contagem .co-sup .preco { font-family: "VT323", ui-monospace, monospace; font-size: 11px; fill: #7ff0ff; }
.contagem .co-sup .divisa { stroke: #7ff0ff; stroke-opacity: .25; }
.contagem .co-sup .haste { fill: #3a3d44; }
.contagem .co-sup .sacola { fill: #f4f4f2; fill-opacity: .16; stroke: #f4f4f2; stroke-opacity: .5; stroke-width: 1; }
.contagem .co-sup .esteira { fill: #141518; } .contagem .co-sup .frisos rect { fill: #2c2e33; }
.contagem .co-sup .frisos { animation: co-sup-esteira .45s linear infinite; }
@keyframes co-sup-esteira { to { transform: translateX(8px); } }
.contagem.fim .co-sup .frisos { animation: none; }
.contagem .co-sup .vidro { fill: #1b2a30; stroke: #3a4c54; }
.contagem .co-sup .laser { stroke: #ff2d3d; stroke-width: .7; opacity: .75; fill: none; }
.contagem .co-sup .flash { fill: #ff2d3d; opacity: 0; animation: co-sup-flash .3s ease-out .42s both; }
@keyframes co-sup-flash { from { opacity: .5; } to { opacity: 0; } }
.contagem.fim .co-sup .flash { animation: none; }
.contagem .co-sup .item { transition: transform .5s cubic-bezier(.3, .7, .3, 1); }
.contagem .co-sup .item.ensacado { opacity: 0; transition: none; }
.contagem .co-sup .item.passa { animation: co-sup-passa .95s ease-in-out both; transition: none; }
@keyframes co-sup-passa { 0% { transform: translate(126px, 90px); } 42%, 58% { transform: translate(164px, 90px); }
                          100% { transform: translate(202px, 82px) scale(.6); opacity: 0; } }
.contagem .co-sup .balcao { fill: #23262c; } .contagem .co-sup .listra { fill: #E8412C; } .contagem .co-sup .fenda { fill: #0b0b0c; }
.contagem .co-sup .cupom { transform: translateY(0); }
.contagem.fim .co-sup .cupom { animation: co-sup-cupom 1.1s steps(9) .25s both; }
@keyframes co-sup-cupom { from { transform: translateY(0); } to { transform: translateY(-38px); } }
.contagem .co-sup .gaveta rect { fill: #2f3238; } .contagem .co-sup .gaveta .puxador { fill: #6b6f78; }
.contagem .co-sup .moeda { fill: #FFD100; stroke: #b38f00; stroke-width: .5; opacity: 0; }
.contagem.fim .co-sup .gaveta { transform: translateY(4px); transition: transform .3s cubic-bezier(.2, 1.4, .4, 1) .7s; }
.contagem.fim .co-sup .moeda { opacity: 1; transition: opacity .1s .7s; }

/* 6. Máquina de escrever */
.contagem .co-esc .linha { display: flex; align-items: center; gap: calc(2.4 * var(--u)); }
.contagem .co-esc svg { width: calc(38 * var(--u)); max-width: 70vw; }
.contagem .co-esc .numbox .num { font-family: "Courier Prime", "Courier New", monospace; font-weight: 700; font-size: calc(15 * var(--u)); color: #E8412C;
                                 line-height: .8; text-shadow: 0 0 calc(1.5 * var(--u)) #000; animation: ct-pulso 1s ease-out both; }
.contagem .co-esc .deck { fill: #26332d; }
.contagem .co-esc .carro { animation: .98s linear both; }
.contagem .co-esc .papel { transition: transform .16s ease-out; }
.contagem .co-esc .folha { fill: #f3ecd8; }
.contagem .co-esc text { font-family: "Courier Prime", "Courier New", monospace; font-weight: 700; font-size: 7px; fill: #1d1b18; }
.contagem .co-esc text.verm { fill: #c8261b; }
.contagem .co-esc .atual text { animation: co-esc-letra .04s ease-out both; }
@keyframes co-esc-letra { from { opacity: 0; } }
.contagem .co-esc .rolo { fill: #141414; } .contagem .co-esc .brilho { stroke: #4a4a4a; stroke-width: .8; }
.contagem .co-esc .prendedor { stroke: #c9ccd3; stroke-width: 1.2; } .contagem .co-esc .roldana { fill: #2b2b2b; stroke: #c9ccd3; stroke-width: .5; }
.contagem .co-esc .botao-rolo { fill: #222; stroke: #555; stroke-width: 1.2; }
.contagem .co-esc .alavanca { fill: none; stroke: #c9ccd3; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; } .contagem .co-esc .ponta { fill: #c9ccd3; }
.contagem .co-esc .haste { stroke: #9aa0aa; stroke-width: 1.4; stroke-linecap: round; opacity: 0; transform-box: view-box; transform-origin: 90px 111px;
                           animation: co-esc-haste .06s ease-out .08s both; }
@keyframes co-esc-haste { 0% { opacity: 0; transform: scaleY(.3); } 40% { opacity: 1; transform: scaleY(1); } 100% { opacity: 0; transform: scaleY(.3); } }
.contagem .co-esc .cesta { fill: #0d0f0e; } .contagem .co-esc .carretel { fill: #151515; stroke: #6b6f78; stroke-width: .8; }
.contagem .co-esc .tecla { fill: #efe9db; stroke: #151515; stroke-width: 1.1; }
.contagem .co-esc .letra { font: 800 3.4px var(--fonte, sans-serif); fill: #222; text-anchor: middle; }
.contagem .co-esc .espaco { fill: #d9d3c3; }
${CSS_CARRO}

/* 7. Festa junina */
.contagem .co-fj .estrelas { fill: #fff; opacity: .7; }
.contagem .co-fj .chao { fill: #1a120c; } .contagem .co-fj .mastro { fill: #6b4423; }
.contagem .co-fj .fio { fill: none; stroke: #e8dcc0; stroke-width: .5; opacity: .7; }
.contagem .co-fj .cordao { visibility: hidden; }
.contagem .co-fj .cordao.vista { visibility: visible; }
.contagem .co-fj .cordao.vista .bandeira { animation: co-fj-cai .45s cubic-bezier(.2, 1.5, .4, 1) var(--d) both, co-fj-balanca 1.4s ease-in-out calc(var(--b) * -1.4s) infinite alternate; }
.contagem .co-fj .bandeira { transform-box: fill-box; transform-origin: 50% 0; }
@keyframes co-fj-cai { from { opacity: 0; translate: 0 -6px; } to { opacity: 1; translate: 0 0; } }
@keyframes co-fj-balanca { from { rotate: -6deg; } to { rotate: 6deg; } }
.contagem.fim .co-fj .cordao.vista .bandeira { animation-duration: .45s, .35s; }
.contagem .co-fj .fogueira { transform-box: view-box; transform-origin: 60px 132px; transition: transform .6s cubic-bezier(.3, 1.4, .5, 1); }
.contagem .co-fj .chama { transform-box: fill-box; transform-origin: 50% 100%; animation: co-fj-chama .3s ease-in-out infinite alternate; }
.contagem .co-fj .c1 { fill: #E8412C; } .contagem .co-fj .c2 { fill: #F7941D; animation-delay: -.12s; } .contagem .co-fj .c3 { fill: #FFE28a; animation-delay: -.2s; }
@keyframes co-fj-chama { from { transform: scale(.94, .9) skewX(-2deg); } to { transform: scale(1.04, 1.08) skewX(2deg); } }
.contagem .co-fj .lenha { fill: none; stroke: #5a3018; stroke-width: 5; stroke-linecap: round; }
.contagem .co-fj .fagulhas circle { fill: #FFD100; opacity: 0; animation: co-fj-fagulha 1.3s ease-out infinite; animation-delay: calc(var(--k) * -.13s); }
.contagem.ultimos .co-fj .fagulhas circle, .contagem.fim .co-fj .fagulhas circle { animation-duration: .8s; }
@keyframes co-fj-fagulha { from { transform: translate(0, 0); opacity: 1; } to { transform: translate(var(--x), -46px); opacity: 0; } }
.contagem .co-fj .placa { fill: #c98a4b; stroke: #8a5526; stroke-width: 1.2; } .contagem .co-fj .poste-placa { fill: #6b4423; }
.contagem .co-fj .veio { fill: none; stroke: #a86c35; stroke-width: .7; opacity: .7; } .contagem .co-fj .prego { fill: #4a3320; }
.contagem .co-fj .titulo { font: 900 9px var(--fonte, sans-serif); fill: #3a1f0a; text-anchor: middle; letter-spacing: .14em; }
.contagem .co-fj .num { font-size: 46px; fill: #3a1f0a; }
.contagem .co-fj .grito { font-size: 15px; }
.contagem .co-fj .fogos { display: none; }
.contagem.fim .co-fj .fogos { display: inline; }
.contagem .co .rojao { stroke-width: 1.1; stroke-linecap: round; opacity: 0; transform-box: fill-box; transform-origin: center; }
.contagem.fim .co .rojao { animation: co-rojao 1.2s ease-out var(--d) both; }
@keyframes co-rojao { 0% { opacity: 1; scale: .1; } 60% { opacity: 1; } 100% { opacity: 0; scale: 1.15; } }

/* 8. Bolo de aniversário */
.contagem .co-bolo .cordinha { fill: none; stroke: #8b93a7; stroke-width: .7; }
.contagem .co-bolo .balao { transform-box: fill-box; transform-origin: 50% 100%; animation: co-bolo-balao 2.6s ease-in-out var(--d) infinite alternate; }
@keyframes co-bolo-balao { from { translate: 0 -2px; rotate: -2deg; } to { translate: 0 2px; rotate: 2deg; } }
.contagem .co-bolo .prato { fill: #e7e3da; }
.contagem .co-bolo .cobertura { fill: #f7a8c4; } .contagem .co-bolo .perola { fill: #fff3f8; }
.contagem .co-bolo .pavio { stroke: #333; stroke-width: .8; }
.contagem .co-bolo .chama { transform-box: fill-box; transform-origin: 50% 100%; transform: scale(0); opacity: 0; transition: transform .2s, opacity .2s; }
.contagem .co-bolo .acesa .chama { transform: none; opacity: 1; animation: co-bolo-chama .18s ease-in-out infinite alternate; }
.contagem .co-bolo .acesa.nova .chama { animation: co-bolo-acende .45s cubic-bezier(.2, 1.8, .4, 1) both; }
@keyframes co-bolo-chama { from { transform: scale(.92, .88) skewX(-3deg); } to { transform: scale(1.04, 1.1) skewX(3deg); } }
@keyframes co-bolo-acende { from { transform: scale(0); } 50% { transform: scale(1.5); } to { transform: none; } }
.contagem .co-bolo .fora { fill: #F7941D; } .contagem .co-bolo .dentro { fill: #FFE9A8; } .contagem .co-bolo .halo { fill: #FFD100; opacity: .22; }
.contagem .co-bolo .fumaca { fill: none; stroke: #c9ccd3; stroke-width: 1.3; stroke-linecap: round; opacity: 0; }
.contagem.fim .co-bolo .fumaca { animation: co-bolo-fumaca 1.6s ease-out .62s both; }
@keyframes co-bolo-fumaca { from { opacity: .8; transform: translateY(2px); } to { opacity: 0; transform: translateY(-12px); } }
.contagem.fim .co-bolo .chama { transition: transform .18s ease-in .55s, opacity .25s .55s; transform: scale(.2, .1) skewX(30deg); }
.contagem .co-bolo .num { font-family: "Pacifico", cursive; font-weight: 400; font-size: 44px; fill: #fff; stroke: #e1709a; stroke-width: 2px; paint-order: stroke; }
.contagem .co-bolo .confete { display: none; }
.contagem.fim .co-bolo .confete { display: inline; animation: co-bolo-confete 1.8s cubic-bezier(.2, .7, .4, 1) calc(.8s + var(--d)) both; }
@keyframes co-bolo-confete { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 45% { transform: translate(calc(var(--dx) * .8), var(--dy)) rotate(calc(var(--r) * .5)); }
                             100% { transform: translate(var(--dx), calc(var(--dy) + 70px)) rotate(var(--r)); opacity: 0; } }
.contagem .co-bolo .grito { font-size: 17px; } .contagem.fim .co-bolo .grito { animation-delay: .8s; }

/* 9. Máquina de costura */
.contagem .co-cos .mesa { fill: #6b4a2b; }
.contagem .co-cos .linha-cos { fill: none; stroke: #E8412C; stroke-width: .8; }
.contagem .co-cos .frente { fill: #8a8f99; opacity: .55; }
.contagem .co-cos .decalque { fill: none; stroke: #c9a14a; stroke-width: 1.2; stroke-linecap: round; } .contagem .co-cos .decalque-p { fill: #c9a14a; }
.contagem .co-cos .volante-base circle:first-child { fill: #1c1c20; stroke: #8a8f99; stroke-width: 2; }
.contagem .co-cos .volante { --giro: 1.1s; animation: co-cos-gira var(--giro) linear infinite; }
.contagem .co-cos .volante line { stroke: #8a8f99; stroke-width: 1.6; } .contagem .co-cos .volante circle { fill: #8a8f99; }
@keyframes co-cos-gira { to { transform: rotate(360deg); } }
.contagem .co-cos .base { fill: #141416; } .contagem .co-cos .filete { stroke: #c9a14a; stroke-width: .7; } .contagem .co-cos .chapa { fill: #c9ccd3; }
.contagem .co-cos .pano { --pano: 2s; animation: co-cos-pano var(--pano) linear infinite; }
@keyframes co-cos-pano { to { transform: translateX(-24px); } }
.contagem .co-cos .pesponto { stroke: #FFD100; stroke-width: 1; stroke-dasharray: 3 2; }
.contagem .co-cos .calcador, .contagem .co-cos .barra { fill: #c9ccd3; }
.contagem .co-cos .agulha { --agulha: .17s; fill: #d9dce1; stroke: #d9dce1; stroke-width: 1; animation: co-cos-agulha var(--agulha) ease-in-out infinite alternate; }
.contagem .co-cos .agulha rect { stroke: none; }
@keyframes co-cos-agulha { from { transform: translateY(-3px); } to { transform: translateY(3.5px); } }
.contagem.ultimos .co-cos .volante { --giro: .45s; } .contagem.ultimos .co-cos .pano { --pano: .8s; } .contagem.ultimos .co-cos .agulha { --agulha: .07s; }
.contagem.fim .co-cos .volante, .contagem.fim .co-cos .pano, .contagem.fim .co-cos .agulha { animation-play-state: paused; }
.contagem .co-cos .num { font-size: 46px; fill: #e9c46a; filter: drop-shadow(0 0 3px #000); }
.contagem .co-cos .tesoura { display: none; }
.contagem.fim .co-cos .tesoura { display: inline; fill: #d9dce1; }
.contagem .co-cos .tesoura circle:not(.eixo) { fill: none; stroke: #E8412C; stroke-width: 1.6; }
.contagem .co-cos .tesoura .eixo { fill: #555; }
.contagem .co-cos .lamina { transform-box: view-box; transform-origin: 0 0; }
.contagem.fim .co-cos .lamina.a { animation: co-cos-corta-a .6s cubic-bezier(.5, 0, .2, 1) .3s both; }
.contagem.fim .co-cos .lamina.b { animation: co-cos-corta-b .6s cubic-bezier(.5, 0, .2, 1) .3s both; }
@keyframes co-cos-corta-a { 0% { transform: rotate(-22deg); } 70%, 100% { transform: rotate(0); } }
@keyframes co-cos-corta-b { 0% { transform: rotate(22deg); } 70%, 100% { transform: rotate(0); } }

@media (prefers-reduced-motion: reduce) {
  .contagem .co *, .contagem .co *::before { animation-duration: .01s !important; animation-iteration-count: 1 !important; transition: none !important; }
}`;

return { CSS, CENAS: [
    { nome: "Micro-ondas", sub: "Objetos do Dia a Dia", ...microondas },
    { nome: "Elevador", sub: "Transportes", ...elevador },
    { nome: "Semáforo de pedestres", sub: "Transportes", ...semaforo },
    { nome: "Panela de pressão", sub: "Culinária e Bebidas", ...panela },
    { nome: "Caixa do supermercado", sub: "Marcas e Produtos", ...supermercado },
    { nome: "Máquina de escrever", sub: "Língua Portuguesa e Expressões", ...escrever },
    { nome: "Festa junina", sub: "Folclore e Tradições Brasileiras", ...junina },
    { nome: "Bolo de aniversário", sub: "Costumes pelo Mundo", ...bolo },
    { nome: "Máquina de costura", sub: "Moda e Vestuário", ...costura },
] };
})();

// ---- Natureza (2026-11-27): o broto (abaixo, em ESTILOS) e dez cenas com som próprio (arena-suspense.js, "Natureza|1" a
// "|10"), sorteadas como as de História. Vieram do protótipo em prototipos/contagem_natureza/ (cenas.js), num bloco à
// parte, com nomes só dele (badge e rot daqui são os de Natureza) e o CSS em CSS_NATUREZA (prefixo na-). Cada svg leva o
// segundo em data-s, e o CSS desenha o estado a partir dele.
const { CENAS: NATUREZA, CSS: CSS_NATUREZA } = (() => {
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
const badge = `<span class="badge" style="background:#8CC63F;color:#000">Natureza</span>`;
const rot = `<div class="rot">Próxima pergunta em</div>`;
// O fundo das cenas some nas bordas (uma máscara de gradiente radial), para a cena não parecer uma caixa no preto.
const vinheta = (id, x, y, w, h) => { const borda = (eixo, b) => `<linearGradient id="${id}-${eixo}" x1="0" y1="0" x2="${eixo === "h" ? 1 : 0}" y2="${eixo === "h" ? 0 : 1}">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${b}" stop-color="#fff"/><stop offset="${1 - b}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const area = `maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"`, ret = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  return `${borda("h", .16)}${borda("v", .17)}<mask id="${id}-m" ${area}><rect ${ret} fill="url(#${id}-v)"/></mask>
    <mask id="${id}" ${area}><rect ${ret} fill="url(#${id}-h)" mask="url(#${id}-m)"/></mask>`; };
// Grava o segundo no svg da cena (o CSS desenha o estado a partir dele) e devolve o svg.
const marcar = (c, s) => { const svg = c.querySelector(".na svg"); if (svg) svg.dataset.s = s; return svg; };
// Atraso que acerta as animações de 1 s com o relógio da contagem, para quem entra no meio de um segundo.
const fracao = d => `--f:${(-(d % 1)).toFixed(2)}s`;
const estrelas = (semente, n, h, x0 = 0, w = 220) => { const r = aleatorio(semente); return Array.from({ length: n }, () =>
  `<circle cx="${f1(x0 + r() * w)}" cy="${f1(r() * h)}" r="${(.25 + r() * .5).toFixed(2)}" opacity="${(.35 + r() * .6).toFixed(2)}"/>`).join(""); };

// ---------------------------------------------------------------- 1. Morcego
// À noite, o morcego caça uma mariposa no escuro, pelo eco: a cada chamada sai uma onda dele, e a mariposa devolve o eco.
// Ele chega mais perto a cada segundo; nos três últimos, as chamadas ficam cada vez mais rápidas (o "zumbido de captura").
// No zero, pegou. O número está na lua.
const POS_MOR = { 7: [22, 60], 6: [38, 62], 5: [54, 64], 4: [70, 66], 3: [88, 70], 2: [106, 74], 1: [124, 78], 0: [154, 86] };
const LEG_MOR = { 7: "procurando · 10 chamadas por segundo", 6: "procurando · 10 chamadas por segundo", 5: "procurando · 12 chamadas por segundo",
  4: "achou! · 20 chamadas por segundo", 3: "chegando perto · 50 por segundo", 2: "ataque · 100 por segundo",
  1: "zumbido de captura · 200 por segundo", 0: "pegou a mariposa" };
const tMor = s => `translate(${POS_MOR[s][0]}px,${POS_MOR[s][1]}px)`;
const copa = (semente, y, amp, passo) => { const r = aleatorio(semente); let d = `M-12 140 L-12 ${y}`;
  for (let x = -12; x < 232; x += passo) d += ` Q${f1(x + passo / 2)} ${f1(y - amp * (.6 + r() * .8))} ${f1(x + passo)} ${f1(y - r() * amp * .25)}`;
  return d + " L232 140 Z"; };
const ASA_MOR = "M1 -1 L-2 -12 L-11 -17 Q-10 -12 -14 -9 Q-10 -8 -10 -4.5 Q-7 -5 -5 -1 Z";
const ondas = (cls, d) => [0, 1, 2].map(k => `<path class="${cls}" style="--k:${k}" d="${d}"/>`).join("");
const morcego = {
  html: s => `<div class="cena na na-mor">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("na-mor-v", -12, -6, 244, 146)}
      <linearGradient id="na-mor-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040a1c"/><stop offset=".72" stop-color="#16264a"/><stop offset="1" stop-color="#24375f"/></linearGradient>
      <radialGradient id="na-mor-lua" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#fffdf2"/><stop offset=".7" stop-color="#efe5c2"/><stop offset="1" stop-color="#d6c99a"/></radialGradient>
      <radialGradient id="na-mor-halo"><stop offset=".55" stop-color="#fff3c8" stop-opacity=".3"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient></defs>
    <g mask="url(#na-mor-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#na-mor-ceu)"/>
      <g fill="#fff">${estrelas(3, 34, 92)}</g>
      <path d="${copa(5, 106, 12, 14)}" fill="#0f1b36"/>
      <path d="${copa(8, 117, 10, 11)}" fill="#04060c"/>
    </g>
    <circle cx="184" cy="32" r="34" fill="url(#na-mor-halo)"/>
    <circle cx="184" cy="32" r="22" fill="url(#na-mor-lua)"/>
    <g fill="#000" opacity=".07"><circle cx="175" cy="24" r="4"/><circle cx="192" cy="41" r="5"/><circle cx="194" cy="23" r="2.5"/></g>
    <text class="num" x="184" y="33" text-anchor="middle" dominant-baseline="central">${s}</text>
    <g transform="translate(172 86)"><g class="mariposa">
      <animateMotion dur="2.6s" repeatCount="indefinite" path="M0 0 C7 -9 15 3 6 8 C-3 13 -12 -5 0 0"/>
      <g class="ecos">${ondas("eco", "M-3.2 -3.8 A5 5 0 0 0 -3.2 3.8")}</g>
      <g transform="scale(2)"><g class="asas-m"><path d="M0 -.5 L-5.5 -6 L-7 -1.5 Z"/><path d="M0 -.5 L5.5 -6 L7 -1.5 Z"/></g>
        <ellipse rx=".9" ry="2.6" fill="#b9a77c"/></g>
    </g></g>
    <g class="morcego" style="transform:${tMor(s)}">
      <g class="ondas" transform="translate(17.4 -2)">${ondas("onda", "M3.2 -3.8 A5 5 0 0 1 3.2 3.8")}</g>
      <g transform="scale(2)"><g class="voo">
        <g transform="translate(-2.2 -1)"><path class="asa longe" d="${ASA_MOR}"/></g>
        <ellipse class="corpo" cx="-1" cy="0" rx="6.2" ry="2.9"/>
        <circle class="corpo" cx="4.8" cy="-1.4" r="2.7"/>
        <path class="corpo" d="M3.3 -3.2 L3.5 -7.4 L5.3 -3.8 Z M5.2 -3.6 L6.7 -7.1 L7.1 -2.8 Z M6.8 -1.7 L8.6 -.7 L6.9 .3 Z M-6 1 L-9.5 3.4 L-7 1.6 Z"/>
        <circle cx="5.7" cy="-2" r=".55" fill="#c9d4f5"/>
        <path class="asa" d="${ASA_MOR}"/>
      </g></g>
    </g>
    <text class="leg" x="110" y="128" text-anchor="middle">${LEG_MOR[s]}</text>
    <text class="grito" x="112" y="40" text-anchor="middle">NHAC!</text>
  </svg></div>`,
  depois: (c, s) => { marcar(c, s); c.querySelector(".na-mor .morcego").style.transform = tMor(s); c.querySelector(".na-mor .leg").textContent = LEG_MOR[s]; },
};

// ---------------------------------------------------------------- 2. João-de-barro
// No alto do mourão da cerca, o joão-de-barro levanta o forno: a cada segundo ele vai do arame ao ninho com uma bolota de
// barro no bico e assenta uma camada (escura de molhada, que seca devagar). No zero, a casa fica pronta, com a porta de
// lado, e o casal canta em dueto em cima dela. O número está na plaquinha do mourão.
const DOMO = { cx: 77, cy: 62, rx: 30, ry: 42 }, CAMADA = 6, POLEIRO = [150, 86], ESC_AVE = 1.35;
const bordaDomo = y => DOMO.cx + DOMO.rx * Math.sqrt(Math.max(0, 1 - ((DOMO.cy - y) / DOMO.ry) ** 2));
// Onde a ave pousa para pôr a camada k (na beira direita do que já está feito), relativo ao poleiro e na escala da ave.
const alvoJoao = k => { const y = DOMO.cy - CAMADA * (k + 1);
  return `--hx:${f1((bordaDomo(y) + 1.5 - POLEIRO[0]) / ESC_AVE)}px;--hy:${f1((y + .5 - POLEIRO[1]) / ESC_AVE)}px`; };
const CAMADAS = (() => { const r = aleatorio(17); return Array.from({ length: 7 }, (_, k) => {
  const y = DOMO.cy - CAMADA * (k + 1); let pintas = "", palha = "";
  for (let j = 0; j < 10; j++) pintas += `<ellipse cx="${f1(47 + r() * 60)}" cy="${f1(y + 1 + r() * 4.5)}" rx="${f1(1 + r() * 1.8)}" ry="${f1(.6 + r() * .6)}"/>`;
  for (let j = 0; j < 4; j++) { const x = 50 + r() * 54, yy = y + 1.5 + r() * 3.5; palha += `<path d="M${f1(x)} ${f1(yy)} l${f1(2.5 + r() * 3)} ${f1(r() * 1.6 - .8)}"/>`; }
  return `<g class="camada" data-k="${k}"><rect x="44" y="${y}" width="66" height="${CAMADA + .8}"/><path class="junta" d="M44 ${y + .3} H110"/><g class="pintas">${pintas}</g><g class="palha">${palha}</g></g>`; }).join(""); })();
const AVE = `<g class="pose">
  <path class="cauda" d="M6 -6.5 L14.5 -3.2 L13.6 -1.2 L5.5 -4 Z"/>
  <ellipse class="dorso" cx="1" cy="-7" rx="7" ry="4.6"/>
  <path class="peito" d="M-5.6 -7.2 Q-3 -2.4 3.2 -3.1 Q-.6 -4.6 -5.6 -7.2 Z"/>
  <path class="asa-a" d="M-2.5 -9.4 Q4 -11.6 9.5 -6.2 Q3 -5.2 -2.5 -7.4 Z"/>
  <circle class="cabeca" cx="-5" cy="-11.2" r="3.7"/>
  <path class="garganta" d="M-8.4 -10.2 Q-7 -7.4 -3.6 -8.2 Q-6 -8.8 -8.4 -10.2 Z"/>
  <path class="bico" d="M-8.3 -11.7 L-13.2 -10.7 L-8.3 -10.1 Z"/>
  <path class="sobrancelha" d="M-8 -13 Q-6 -14 -3.6 -13.2"/>
  <circle cx="-6.1" cy="-11.9" r=".75" fill="#140c06"/>
  <path d="M-1 -3 L-1.6 0 M2 -3 L2.4 0" stroke="#5d4a3a" stroke-width=".8" fill="none"/>
  <circle class="lama" cx="-13.8" cy="-10.5" r="1.9"/>
</g>`;
const NOTAS_JOAO = [[-6, .1], [7, .45], [-2, .8], [9, 1.15], [-9, 1.5], [3, 1.85]].map(([dx, d]) =>
  `<g class="nota" style="--dx:${dx}px;--d:${d}s"><ellipse cx="0" cy="0" rx="2" ry="1.5" transform="rotate(-20)"/><path d="M1.8 -.4 V-8 Q4.4 -6.4 5 -3.6" fill="none"/></g>`).join("");
const KF_ASA_JOAO = (() => { const p = []; let cima = true;
  for (const [a, b] of [[10, 33], [55, 82]]) for (let t = a; t <= b; t += 3, cima = !cima) p.push(`${t}% { transform: rotate(${cima ? -62 : 6}deg); }`);
  return `@keyframes na-joao-asa { 0%, 8%, 35%, 52%, 85%, 100% { transform: none; } ${p.join(" ")} }`; })();
const joao = {
  html: (s, d) => `<div class="cena na na-joao">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" style="${fracao(d)}" aria-hidden="true">
    <defs>${vinheta("na-joao-v", -12, -6, 244, 146)}
      <linearGradient id="na-joao-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5f97"/><stop offset=".55" stop-color="#8db4d3"/><stop offset="1" stop-color="#f1c98a"/></linearGradient>
      <radialGradient id="na-joao-sol"><stop offset=".35" stop-color="#fff6d6"/><stop offset=".5" stop-color="#ffe9a6" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a6" stop-opacity="0"/></radialGradient>
      <clipPath id="na-joao-domo"><path d="M47 62 A30 42 0 0 1 107 62 Z"/></clipPath></defs>
    <g mask="url(#na-joao-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#na-joao-ceu)"/>
      <circle cx="192" cy="24" r="22" fill="url(#na-joao-sol)"/>
      <path d="M-12 112 Q20 104 52 108 T120 106 T186 104 T232 108 L232 140 L-12 140 Z" fill="#6f8f4e" opacity=".55"/>
      <path d="M-12 120 Q40 115 110 119 T232 117 L232 140 L-12 140 Z" fill="#46672a"/>
      <g class="arame"><path d="M-12 86 H232 M-12 106 H232"/>${[86, 106].map(y => Array.from({ length: 15 }, (_, k) => { const x = 4 + k * 16; return `<path d="M${x - 1.3} ${y - 1.3} l2.6 2.6 m0 -2.6 l-2.6 2.6"/>`; }).join("")).join("")}</g>
      <rect x="203" y="74" width="8" height="70" fill="#6b4e33"/>
    </g>
    <rect x="69" y="60" width="16" height="80" fill="#7a5a3a"/>
    <path d="M73 66 V132 M80 70 V128" stroke="#5e432a" stroke-width=".6"/>
    <rect x="61" y="72" width="34" height="31" rx="2" fill="#f3ecd8" stroke="#2b1d10" stroke-width="1.3"/>
    <text class="nro" x="64.5" y="80.5">Nº</text>
    <text class="num" x="79" y="99.5" text-anchor="middle">${s}</text>
    <g clip-path="url(#na-joao-domo)">${CAMADAS}</g>
    <path class="porta" d="M90 62 V49.5 Q90 43.5 95.5 43.5 Q101 43.5 101 49.5 V62 Z"/>
    <g transform="translate(${POLEIRO[0]} ${POLEIRO[1]}) scale(${ESC_AVE})"><g class="ave a" style="${alvoJoao(Math.min(6, 7 - s))}">${AVE}</g></g>
    <g transform="translate(65 23.5) scale(${-ESC_AVE} ${ESC_AVE})"><g class="ave b">${AVE}</g></g>
    <g transform="translate(77 12)">${NOTAS_JOAO}</g>
    <text class="grito" x="164" y="62" text-anchor="middle">CASA PRONTA!</text>
  </svg></div>`,
  depois: (c, s) => {
    const svg = marcar(c, s);
    svg.querySelectorAll(".camada").forEach(g => { const k = +g.dataset.k; g.classList.toggle("feita", s === 0 || k < 7 - s); g.classList.toggle("nova", s > 0 && (k === 7 - s || k === 8 - s)); });
    if (s > 0) svg.querySelector(".ave.a").setAttribute("style", alvoJoao(7 - s));
  },
};
// As camadas já feitas e a da vez, no html (depois() faz o mesmo a cada segundo).
const htmlJoao = joao.html;
joao.html = (s, d) => htmlJoao(s, d).replace(/class="camada" data-k="(\d)"/g, (m, k) =>
  `class="camada${s === 0 || +k < 7 - s ? " feita" : ""}${s > 0 && +k === 7 - s ? " nova" : ""}" data-k="${k}"`);

// ---------------------------------------------------------------- 3. Tartarugas-marinhas
// Noite de lua na praia. A cada segundo, um filhote sai do ninho na areia e corre para o mar, o lado mais claro do
// horizonte; os primeiros chegam à água no 2 e no 1. No zero, uma onda sobe a praia e leva os outros, e lá no mar
// aparecem as cabecinhas nadando.
const NINHO = [36, 110];
const praia = t => { const u = 1 - t; return [u * u * u * -10 + 3 * u * u * t * 70 + 3 * u * t * t * 140 + t * t * t * 230,
                                              u * u * u * 78 + 3 * u * u * t * 80 + 3 * u * t * t * 88 + t * t * t * 100]; };
const beira = x => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (praia(m)[0] < x) lo = m; else hi = m; } return praia(lo)[1]; };
const CORRIDA = 5;  // segundos do ninho até a água
const FILHOTES = [148, 138, 158, 128, 166, 120, 152].map(x => { const y = beira(x) + 2.2;
  return { x, y, a: Math.atan2(y - NINHO[1], x - NINHO[0]) * 180 / Math.PI }; });
const FILHOTE = `<g class="corpo">
  <path class="nad f" d="M1.6 -2.4 L4.6 -6.6 L6.2 -5.8 L3.6 -1.6 Z"/><path class="nad f b" d="M1.6 2.4 L4.6 6.6 L6.2 5.8 L3.6 1.6 Z"/>
  <path class="nad t" d="M-3 -2 L-5.6 -4 L-4 -1.2 Z"/><path class="nad t b" d="M-3 2 L-5.6 4 L-4 1.2 Z"/>
  <ellipse class="casco" cx="0" cy="0" rx="4.3" ry="3.3"/><path class="placas" d="M-2.6 0 H2.6 M0 -3 V3 M-2 -2 L2 2 M-2 2 L2 -2"/>
  <circle class="cabeca" cx="5.6" cy="0" r="1.7"/></g>`;
const BRILHO_MAR = (() => { const r = aleatorio(23); let h = "";
  for (let y = 54; y < 86; y += 2.4) { const w = 2 + (y - 54) * .28, x = 186 + (r() - .5) * (4 + (y - 54) * .5);
    h += `<path d="M${f1(x - w / 2)} ${f1(y)} h${f1(w)}" style="--d:${(-r() * 1.6).toFixed(2)}s"/>`; } return h; })();
// A onda do zero: a frente ondulada que a espuma desenha na areia (de x = 232 a -12) e a água atrás dela.
const FRENTE = (() => { const base = [[232, 112], [180, 119], [120, 123], [80, 119], [56, 112], [40, 100], [20, 90], [-12, 82]], pts = [];
  for (let x = 232; x >= -12; x -= 4) { let k = 0; while (base[k + 1][0] > x) k++; const [x0, y0] = base[k], [x1, y1] = base[k + 1];
    pts.push([x, y0 + (y1 - y0) * (x0 - x) / (x0 - x1) + .8 * Math.sin(x * .37) + .5 * Math.sin(x * 1.3)]); }
  return pts.map(([x, y]) => `${x} ${f1(y)}`).join(" L"); })();
const NADADORES = (() => { const r = aleatorio(29); return Array.from({ length: 7 }, (_, k) => {
  const x = 126 + r() * 86, y = 57 + r() * 18; return `<g transform="translate(${f1(x)} ${f1(y)})"><g class="nadador" style="--d:${(1 + k * .12).toFixed(2)}s">
    <ellipse rx="2.2" ry="1.2" fill="#0a1220"/><circle cx="2.4" cy="-.3" r=".9" fill="#0a1220"/><path d="M-3.6 .8 H4" stroke="#bcd3f0" stroke-width=".4" opacity=".7"/></g></g>`; }).join(""); })();
const tartarugas = {
  html: (s, d) => `<div class="cena na na-tar">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("na-tar-v", -12, -6, 244, 146)}
      <linearGradient id="na-tar-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03061a"/><stop offset="1" stop-color="#17244f"/></linearGradient>
      <linearGradient id="na-tar-mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14305e"/><stop offset="1" stop-color="#0b1d3d"/></linearGradient>
      <linearGradient id="na-tar-areia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f6450"/><stop offset="1" stop-color="#4a4234"/></linearGradient>
      <clipPath id="na-tar-praia"><path d="M-12 77 C70 80 140 88 232 100 L232 140 L-12 140 Z"/></clipPath>
      <radialGradient id="na-tar-halo"><stop offset=".3" stop-color="#fff8dc" stop-opacity=".45"/><stop offset="1" stop-color="#fff8dc" stop-opacity="0"/></radialGradient></defs>
    <g mask="url(#na-tar-v)">
      <rect x="-12" y="-6" width="244" height="58" fill="url(#na-tar-ceu)"/>
      <g fill="#fff">${estrelas(13, 30, 46)}</g>
      <circle cx="186" cy="22" r="20" fill="url(#na-tar-halo)"/><circle cx="186" cy="22" r="8.5" fill="#f8f1d6"/>
      <rect x="-12" y="50" width="244" height="60" fill="url(#na-tar-mar)"/>
      <g class="brilho">${BRILHO_MAR}</g>
      <path class="marola" d="M90 66 q6 -1.6 12 0 M130 72 q7 -1.8 14 0 M40 62 q5 -1.2 10 0 M160 80 q6 -1.6 12 0"/>
      <path d="M-12 77 C70 80 140 88 232 100 L232 140 L-12 140 Z" fill="url(#na-tar-areia)"/>
      <path class="molhada" d="M-12 77 C70 80 140 88 232 100"/>
      <path class="espuma" d="M-12 77 C70 80 140 88 232 100"/>
    </g>
    <text class="num" x="44" y="34" text-anchor="middle" dominant-baseline="central">${s}</text>
    <g class="ninho"><ellipse cx="${NINHO[0]}" cy="${NINHO[1] + 1}" rx="12" ry="4.5" fill="#857860"/><ellipse cx="${NINHO[0]}" cy="${NINHO[1] + 1.4}" rx="7.5" ry="2.8" fill="#2d271d"/>
      <path d="M29 109 q1.5 -2 3 0 M41 109.6 q1.4 -1.8 2.8 0 M35 113.4 q1.2 -1.6 2.4 0" stroke="#e9e2cf" stroke-width=".8" fill="none"/></g>
    ${FILHOTES.map((p, k) => `<ellipse class="respingo" cx="${f1(p.x + 2)}" cy="${f1(p.y)}" rx="4" ry="1.4" style="--d:${(k - d).toFixed(2)}s"/>
      <g class="filhote" style="--d:${(k - d).toFixed(2)}s;--x1:${f1(p.x)}px;--y1:${f1(p.y)}px"><g class="mergulho" style="--d:${(k - d).toFixed(2)}s">
        <g transform="rotate(${f1(p.a)}) scale(1.6)"><g class="sai">${FILHOTE}</g></g></g></g>`).join("")}
    <g clip-path="url(#na-tar-praia)"><g class="onda-z"><path class="agua-z" d="M-12 40 L232 40 L${FRENTE} Z"/><path class="espuma-z" d="M${FRENTE}"/></g></g>
    <g class="nadadores">${NADADORES}</g>
    <text class="grito" x="112" y="34" text-anchor="middle">PARA O MAR!</text>
  </svg></div>`,
  depois: (c, s) => marcar(c, s),
};

// ---------------------------------------------------------------- 4. Baleia-jubarte
// Metade embaixo d'água, metade no céu da manhã. A jubarte sobe do fundo cantando, dez metros por segundo, e o
// profundímetro da esquerda acompanha: 70 m no 7, 10 m no 1. No zero, ela salta para fora d'água e cai de volta.
const POS_JUB = { 7: [98, 124, -16], 6: [108, 115, -18], 5: [118, 106, -19], 4: [128, 97, -20], 3: [138, 88, -21], 2: [148, 80, -22], 1: [156, 73, -24], 0: [156, 73, -24] };
const tJub = s => { const [x, y, a] = POS_JUB[s]; return `translate(${x}px,${y}px) rotate(${a}deg) scale(.8)`; };
const SUP = 52, yProf = m => SUP + 4 + m * 70 / 70;  // a régua: 0 m logo abaixo da superfície, 70 m embaixo
const tProf = s => `translateY(${f1(yProf(s * 10))}px)`;
const legJub = s => s ? `${s * 10} metros` : "superfície!";
const GOTAS = (cx, n, semente) => { const r = aleatorio(semente); return Array.from({ length: n }, () => { const a = -Math.PI / 2 + (r() - .5) * 2.2, v = 10 + r() * 22;
  return `<circle class="gota" r="${(.7 + r() * 1.1).toFixed(2)}" style="--dx:${f1(Math.cos(a) * v)}px;--dy:${f1(Math.sin(a) * v)}px;--t:${(.7 + r() * .5).toFixed(2)}s" cx="${f1(cx + (r() - .5) * 14)}" cy="${SUP}"/>`; }).join(""); };
const BALEIA = `<g class="corpo-jub">
  <g class="cauda-jub"><path d="M-36 0 C-40 -2 -44 -8 -51 -11 C-48 -6 -47 -3 -44 0 C-47 3 -48 6 -51 11 C-44 8 -40 2 -36 0 Z" fill="#26323f"/></g>
  <path d="M40 0 C38 -3 30 -5 22 -6.5 C14 -8 6 -9.5 -2 -9 L-9 -9 L-12 -12 L-14 -8.5 C-22 -7 -30 -4 -37 -1.5 L-37 1.5 C-28 4 -18 7 -6 9 C6 10.5 20 10 30 7 C35 5.5 39 3 40 0 Z" fill="#2e3c4c"/>
  <path d="M39 2.2 C31 6.6 19 9.4 4 9.9 C-6 9.7 -14 8.3 -20 6.8 C-10 7.4 6 7.4 18 6.2 C28 5.2 34 3.6 39 2.2 Z" fill="#c9d4dc"/>
  <path d="M36 3.6 L10 8.4 M34 4.6 L12 9.2 M31 5.8 L14 9.6" stroke="#8b9eac" stroke-width=".4"/>
  <g fill="#435468"><circle cx="34" cy="-3.4" r=".9"/><circle cx="30" cy="-4.4" r=".9"/><circle cx="26" cy="-5.2" r=".9"/><circle cx="31.5" cy="-1.6" r=".7"/></g>
  <circle cx="24" cy="1.2" r=".9" fill="#0b1118"/>
  <path d="M20 5 C14 10 4 17 -7 21.5 C-5 20 -3.2 18.6 -1.5 17 C-.5 16.6 .4 15.6 1.6 14.6 C3 14.2 4 13 5.6 11.8 C8 10.4 13 8 17 6 Z" fill="#e7eef2" stroke="#4d5d6c" stroke-width=".4"/>
</g>`;
const ANEIS_JUB = [0, 1, 2].map(k => `<circle class="anel" r="5" style="--k:${k}"/>`).join("");
const BOLHAS_JUB = [[0, 1.2], [1.6, .9], [-1.2, 1.4], [.6, .8]].map(([dx, r], k) => `<circle class="bolha" cx="${dx}" r="${r}" style="--k:${k}"/>`).join("");
const RAIOS = [[58, 14], [96, 10], [142, 16], [186, 12]].map(([x, w], k) => `<path class="raio" style="--k:${k}" d="M${x} ${SUP} L${x + w} ${SUP} L${x + w - 26} 140 L${x - 34} 140 Z"/>`).join("");
const jubarte = {
  html: s => `<div class="cena na na-jub">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("na-jub-v", -12, -6, 244, 146)}
      <linearGradient id="na-jub-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23416f"/><stop offset=".6" stop-color="#9a8fa8"/><stop offset="1" stop-color="#f5b46a"/></linearGradient>
      <linearGradient id="na-jub-mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a86ae"/><stop offset=".45" stop-color="#0d3c60"/><stop offset="1" stop-color="#041628"/></linearGradient></defs>
    <g mask="url(#na-jub-v)">
      <rect x="-12" y="-6" width="244" height="${SUP + 6}" fill="url(#na-jub-ceu)"/>
      <circle cx="32" cy="${SUP}" r="10" fill="#ffd89a"/><circle cx="32" cy="${SUP}" r="20" fill="#ffd89a" opacity=".18"/>
      <rect x="-12" y="${SUP}" width="244" height="${140 - SUP}" fill="url(#na-jub-mar)"/>
      <g class="raios">${RAIOS}</g>
      <g class="superficie"><path d="M-24 ${SUP} ${Array.from({ length: 22 }, () => "q3 -1.8 6 0 t6 0").join(" ")}"/></g>
    </g>
    <g class="regua"><path d="M14 ${yProf(0)} V${yProf(70)}"/>${[0, 10, 20, 30, 40, 50, 60, 70].map(m => `<path d="M14 ${yProf(m)} h4"/><text x="20" y="${yProf(m) + 1.8}">${m}</text>`).join("")}<text x="7" y="${yProf(0) - 3}" class="un">m</text></g>
    <path class="indicador" d="M6.5 -2.6 L12.5 0 L6.5 2.6 Z" style="transform:${tProf(s)}"/>
    <text class="num" x="54" y="${SUP + 42}" text-anchor="middle">${s}</text>
    <text class="leg" x="54" y="${SUP + 55}" text-anchor="middle">${legJub(s)}</text>
    <g class="baleia" style="transform:${tJub(s)}">
      <g transform="translate(37 0)">${ANEIS_JUB}</g>
      <g transform="translate(18 -8)">${BOLHAS_JUB}</g>
      ${BALEIA}
    </g>
    <g class="respingo-a">${GOTAS(182, 16, 41)}</g><g class="respingo-b">${GOTAS(206, 18, 43)}</g>
  </svg></div>`,
  depois: (c, s) => { marcar(c, s); if (s > 0) c.querySelector(".na-jub .baleia").style.transform = tJub(s);
    c.querySelector(".na-jub .indicador").style.transform = tProf(s); c.querySelector(".na-jub .leg").textContent = legJub(s); },
};

// ---------------------------------------------------------------- 5. Metamorfose
// A lagarta da borboleta-azul come a folha, uma mordida por segundo (7, 6, 5); no 4, pendura-se no galho em J; no 3 vira
// crisálida, que se mexe nos três últimos e no 1 já deixa ver o azul das asas. No zero, a borboleta sai e abre as asas.
const MORDIDAS = [[82, 45, 4.5], [85.5, 57, 6], [84.2, 70.5, 6.4], [78.6, 85, 6]];  // a primeira já estava lá
const CABECA_LAG = { 7: [78.6, 57.6], 6: [77.4, 70.8], 5: [72.4, 85.2] };
const tLag = s => { const [x, y] = CABECA_LAG[Math.max(5, Math.min(7, s))]; return `translate(${x}px,${y}px)`; };
const LAGARTA = (() => { let h = "";
  for (let i = 7; i >= 1; i--) { const r = 3.1 - Math.max(0, i - 4) * .25, x = -3.2 * i, y = -1.9 * i;
    h += `<circle class="seg" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}"/>`;
    if (i === 2 || i === 5) h += `<ellipse class="mancha" cx="${f1(x + .3)}" cy="${f1(y - 1.1)}" rx="2.3" ry="1.4" transform="rotate(30 ${f1(x)} ${f1(y)})"/>`;
    if (i === 1 || i === 4 || i === 7) h += `<path class="pelos" d="M${f1(x - 1)} ${f1(y - 2.6)} l-1.6 -3 M${f1(x)} ${f1(y - 3)} l0 -3.4 M${f1(x + 1)} ${f1(y - 2.6)} l1.6 -3"/>`; }
  return h + `<g class="mastiga"><circle class="cab" cx="0" cy="0" r="2.8"/><circle cx="1.1" cy="-.7" r=".55" fill="#000"/></g>`; })();
const ASA_SUP = "M1 -2 C8 -18 26 -24 31 -17 C33 -11 26 -2 2 1 Z", ASA_INF = "M2 1 C14 0 26 6 24 16 C20 24 8 20 2 5 Z";
const PINTAS_BOR = [[27, -16], [29.6, -12], [24, -6], [20.8, 14.6], [16, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join("");
const ladoBor = `<path class="sup" fill="url(#na-bor-azul)" d="${ASA_SUP}"/><path class="inf" fill="url(#na-bor-azul)" d="${ASA_INF}"/><g class="pintas-b">${PINTAS_BOR}</g>`;
const legBor = s => s >= 5 ? "lagarta" : s === 4 ? "pré-pupa" : s ? "crisálida" : "borboleta!";
const borboleta = {
  html: s => `<div class="cena na na-bor">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("na-bor-v", -12, -6, 244, 146)}
      <radialGradient id="na-bor-fundo" cx=".45" cy=".45"><stop offset="0" stop-color="#1d4a22"/><stop offset="1" stop-color="#07160a"/></radialGradient>
      <linearGradient id="na-bor-azul" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#1640d8"/><stop offset=".55" stop-color="#2f8cff"/><stop offset="1" stop-color="#7fe0ff"/></linearGradient>
      <linearGradient id="na-bor-folha" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fbf45"/><stop offset="1" stop-color="#3f7d27"/></linearGradient>
      <mask id="na-bor-mordidas" maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="132"><rect width="220" height="132" fill="#fff"/>
        ${MORDIDAS.map(([x, y, r], k) => `<circle class="mordida${k === 0 || 8 - k >= s ? " comida" : ""}" data-k="${k}" cx="${x}" cy="${y}" r="${r}" fill="#000"/>`).join("")}</mask></defs>
    <g mask="url(#na-bor-v)"><rect x="-12" y="-6" width="244" height="146" fill="url(#na-bor-fundo)"/>
      <g fill="#123a18" opacity=".8"><path d="M170 132 C160 104 176 88 196 80 C200 100 192 120 170 132 Z"/><path d="M8 20 C20 30 22 50 14 62 C2 50 0 34 8 20 Z"/><path d="M120 140 C118 120 128 108 144 104 C146 120 138 134 120 140 Z"/></g></g>
    <path class="galho" d="M-12 24 C40 18 90 27 140 20 C170 16 200 22 232 18"/>
    <path class="galho fino" d="M60 23 Q63 26 66 31"/>
    <g mask="url(#na-bor-mordidas)"><path class="folha" fill="url(#na-bor-folha)" d="M66 30 C92 44 90 84 50 112 C38 84 44 46 66 30 Z"/>
      <path class="nervura" d="M66 30 C64 60 58 86 50 112 M64 48 L76 44 M62 62 L80 58 M60 76 L78 74 M56 90 L70 90 M63 50 L52 46 M61 66 L46 64 M58 82 L45 82"/></g>
    <g class="lagarta" style="transform:${tLag(s)}">${LAGARTA}</g>
    <path class="fio" d="M150 21 V24"/>
    <g class="jota"><path d="M150 23 L150 40 Q150 47.5 143 46"/><circle cx="143" cy="46" r="2.8" fill="#3b1a0e"/><ellipse cx="150" cy="30" rx="2.2" ry="1.3" fill="#c8d64a"/><ellipse cx="150" cy="39" rx="2.2" ry="1.3" fill="#c8d64a"/></g>
    <g class="crisalida"><path class="casca" d="M150 22 C156 27 159 37 157 47 C155 55 151 59 150 61 C149 59 145 55 143 47 C141 37 144 27 150 22 Z"/>
      <path class="dentro" d="M150 30 C154.5 35 155.5 43 153.6 50 C152 54 150.6 56 150 57 C149.4 56 148 54 146.4 50 C144.5 43 145.5 35 150 30 Z"/>
      <g fill="#ecc84a"><circle cx="147" cy="31" r=".8"/><circle cx="153" cy="31" r=".8"/><circle cx="150" cy="27.5" r=".7"/></g><path d="M150 20 V23" stroke="#222" stroke-width="1.2"/></g>
    <g transform="translate(148 68) scale(1.25)"><g class="borb">
      <g class="lado d">${ladoBor}</g><g transform="scale(-1 1)"><g class="lado e">${ladoBor}</g></g>
      <ellipse rx="1.6" ry="9" fill="#262021"/><circle cy="-9.5" r="1.8" fill="#262021"/>
      <path d="M-.6 -11 Q-4 -18 -6 -20 M.6 -11 Q4 -18 6 -20" stroke="#262021" stroke-width=".6" fill="none"/></g></g>
    <text class="num" x="198" y="92" text-anchor="middle">${s}</text>
    <text class="leg" x="198" y="106" text-anchor="middle">${legBor(s)}</text>
  </svg></div>`,
  depois: (c, s) => { const svg = marcar(c, s); svg.querySelector(".lagarta").style.transform = tLag(s); svg.querySelector(".leg").textContent = legBor(s);
    svg.querySelectorAll(".mordida").forEach(m => m.classList.toggle("comida", +m.dataset.k === 0 || 8 - +m.dataset.k >= s)); },
};

// ---------------------------------------------------------------- 6. Flor-de-coco
// No pé de uma palmeira de babaçu, à noite, brota um cogumelo por segundo, e cada um acende verde: é a flor-de-coco, um
// fungo que brilha no escuro. Nos três últimos, eles pulsam. No zero, brilham todos de uma vez e soltam esporos.
const COGUMELOS = [[58, 117, 1.1], [104, 114, 1], [82, 95, .75], [38, 122, .8], [128, 120, 1.15], [92, 73, .62], [114, 125, .85]];
const COGU = `<path class="pe" d="M-1.6 0 L-2.3 8.5 L2.3 8.5 L1.6 0 Z"/>
  <path class="chapeu" fill="url(#na-fun-chapeu)" d="M-10.5 -8.6 Q0 -4.6 10.5 -8.6 Q8.6 -1.6 1.6 0 L-1.6 0 Q-8.6 -1.6 -10.5 -8.6 Z"/>
  <path class="lamelas" d="M0 -.4 L-8.6 -6.4 M0 -.4 L-4.4 -4.6 M0 -.4 L4.4 -4.6 M0 -.4 L8.6 -6.4"/>
  <ellipse class="boca" cx="0" cy="-8" rx="10.4" ry="2.1"/>`;
const ESPOROS = (() => { const r = aleatorio(61); let h = "";
  COGUMELOS.forEach(([x, y, e]) => { for (let j = 0; j < 6; j++) h += `<circle class="esporo" cx="${f1(x + (r() - .5) * 16 * e)}" cy="${f1(y - 16 * e)}" r="${(.5 + r() * .6).toFixed(2)}" style="--dx:${f1((r() - .5) * 26)}px;--dy:${f1(-22 - r() * 34)}px;--d:${(.15 + r() * .9).toFixed(2)}s;--t:${(1.6 + r()).toFixed(2)}s"/>`; });
  return h; })();
const CICATRIZES = (() => { let h = ""; for (let y = -6; y < 112; y += 7) for (let x = 66; x < 102; x += 8) { const o = ((y + 6) / 7) % 2 ? 4 : 0;
  h += `<path d="M${x + o - 3} ${y + 3} L${x + o} ${y} L${x + o + 3} ${y + 3}"/>`; } return h; })();
const fungos = {
  html: s => `<div class="cena na na-fun">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("na-fun-v", -12, -6, 244, 146)}
      <radialGradient id="na-fun-luz"><stop offset="0" stop-color="#8cff6a" stop-opacity=".55"/><stop offset="1" stop-color="#8cff6a" stop-opacity="0"/></radialGradient>
      <linearGradient id="na-fun-chapeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6ffd2"/><stop offset="1" stop-color="#76e85a"/></linearGradient>
      <linearGradient id="na-fun-tronco" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#140d08"/><stop offset=".45" stop-color="#2a1d12"/><stop offset="1" stop-color="#0f0a06"/></linearGradient></defs>
    <g mask="url(#na-fun-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="#030a06"/>
      <g fill="#fff" opacity=".7">${estrelas(67, 14, 40, 120, 100)}</g>
      <path d="M150 -6 C160 20 150 60 170 90 L232 70 L232 -6 Z M-12 30 C10 40 20 70 6 100 L-12 100 Z" fill="#06150c"/>
      <path d="M62 -8 L62 100 C60 108 52 114 44 118 L118 118 C108 114 100 108 100 100 L100 -8 Z" fill="url(#na-fun-tronco)"/>
      <g class="cicatriz">${CICATRIZES}</g>
      <path d="M-12 116 Q40 110 110 114 T232 112 L232 140 L-12 140 Z" fill="#0a0704"/>
      <path class="palha" d="M10 118 Q30 108 52 116 M126 118 Q150 106 178 114 M150 112 l8 -6 M160 114 l7 -7 M170 114 l6 -6 M20 116 l-6 -5 M30 114 l-5 -6"/>
    </g>
    ${COGUMELOS.map(([x, y, e], k) => `<ellipse class="luz-chao" data-k="${k}" cx="${x}" cy="${f1(y - 4 * e)}" rx="${f1(24 * e)}" ry="${f1(14 * e)}" fill="url(#na-fun-luz)"/>`).join("")}
    ${COGUMELOS.map(([x, y, e], k) => `<g transform="translate(${x} ${f1(y - 8.5 * e)}) scale(${e})"><g class="cogumelo${k < 8 - s || s === 0 ? " aceso" : ""}${s > 0 && k === 7 - s ? " novo" : ""}" data-k="${k}">${COGU}</g></g>`).join("")}
    <g class="esporos">${ESPOROS}</g>
    <text class="num" x="172" y="66" text-anchor="middle">${s}</text>
    <text class="leg" x="172" y="82" text-anchor="middle">flor-de-coco</text>
    <text class="leg sci" x="172" y="91" text-anchor="middle">Neonothopanus gardneri</text>
  </svg></div>`,
  depois: (c, s) => { const svg = marcar(c, s); svg.querySelectorAll(".cogumelo").forEach(g => { const k = +g.dataset.k, aceso = s === 0 || k < 8 - s;
    g.classList.toggle("aceso", aceso); g.classList.toggle("novo", s > 0 && k === 7 - s); }); },
};

// ---------------------------------------------------------------- 7. Escavação
// Na rocha, com a quadrícula de barbante dos paleontólogos, o pincel descobre um pedaço do esqueleto por segundo: cauda,
// patas de trás, bacia, costelas, patas da frente, pescoço e, no 1, o crânio. No zero, aparece o bicho inteiro em volta
// dos ossos: um titanossauro, como os achados no Brasil. O número está na plaquinha da quadra.
const bez2 = (p0, p1, p2, t) => [(1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
const vertebras = (p0, p1, p2, n, w0, w1, h0, h1, espinho = 0) => Array.from({ length: n }, (_, i) => {
  const t = (i + .5) / n, [x, y] = bez2(p0, p1, p2, t), [xa, ya] = bez2(p0, p1, p2, t + .01), ang = Math.atan2(ya - y, xa - x) * 180 / Math.PI,
        w = w0 + (w1 - w0) * t, h = h0 + (h1 - h0) * t;
  return `<g transform="rotate(${f1(ang)} ${f1(x)} ${f1(y)})"><rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2.4)}"/>${espinho ? `<path class="tira" d="M${f1(x)} ${f1(y - h / 2)} v${-espinho}"/>` : ""}</g>`; }).join("");
const COSTELAS = Array.from({ length: 8 }, (_, i) => { const t = (i + .5) / 9, [x, y] = bez2([84, 50], [104, 46], [126, 58], t), L = 22 - Math.abs(i - 3) * 1.6;
  return `<path class="tira" d="M${f1(x)} ${f1(y + 2)} Q${f1(x + 4)} ${f1(y + L * .55)} ${f1(x - 1)} ${f1(y + L)}"/>`; }).join("");
const OSSOS = [
  `<g class="massa">${vertebras([130, 62], [176, 60], [210, 96], 20, 4.4, 2.4, 4.6, 1.5, 2)}</g>`,
  `<g class="longe"><path class="tira g" d="M133 66 L131 92 M131 92 L135 112"/></g><path class="tira g" d="M126 66 L122 92 M122 92 L127 112"/><path class="tira" d="M127 112 L134 114 M127 112 L131 115.5 M127 112 L136 112.4"/>`,
  `<path class="massa" d="M110 57 Q126 45 142 57 Q132 63 126 63 Q118 63 110 57 Z"/><path class="tira m" d="M122 62 L112 78 M130 62 L140 75"/><circle cx="126" cy="64" r="2.4" class="furo"/>`,
  `<g class="massa">${vertebras([84, 50], [104, 46], [126, 58], 9, 3.8, 3.8, 4.6, 4.2, 4.5)}</g>${COSTELAS}`,
  `<g class="longe"><path class="tira g" d="M96 63 L93 88 M93 88 L95 110"/></g><path class="massa" d="M84 49 Q96 52 93 66 Q84 62 84 49 Z"/><path class="tira g" d="M89 64 L85 88 M85 88 L87 110"/><path class="tira" d="M87 110 L92 112 M87 110 L91 113.6"/>`,
  `<g class="massa">${vertebras([84, 50], [56, 46], [32, 24], 12, 4.2, 3.6, 4.2, 3, 1.5)}</g>`,
  `<path class="massa" d="M34 22 Q31 15.6 22.6 15.6 Q14 15.6 12 21 Q12 25.2 18 26 Q26 27 34 25 Z"/><circle class="furo" cx="23.4" cy="19.4" r="2.1"/><circle class="furo" cx="15.6" cy="18.6" r="1"/><path class="tira" d="M13.4 23.4 Q22 25.8 31 24.6" style="stroke-width:.6"/><path class="dentes" d="M15 23.6 v1.6 M17.4 24 v1.6 M19.8 24.3 v1.6 M22.2 24.5 v1.6"/>`,
];
const PINCEL = { 7: [172, 70], 6: [124, 98], 5: [128, 58], 4: [104, 68], 3: [88, 92], 2: [54, 40], 1: [24, 22], 0: [200, 124] };
const tPin = s => `translate(${PINCEL[s][0]}px,${PINCEL[s][1]}px)`;
const ESTRATOS = [["#7c5232", -6], ["#946541", 22], ["#6d4628", 46], ["#a0754a", 70], ["#7a5030", 96], ["#8a5e3a", 118]];
const fossil = {
  html: s => `<div class="cena na na-fos">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("na-fos-v", -12, -6, 244, 146)}</defs>
    <g mask="url(#na-fos-v)">
      ${ESTRATOS.map(([cor, y], k) => `<path d="M-12 ${y} Q40 ${y - 3 + (k % 2) * 5} 110 ${y + 2} T232 ${y - 1} L232 140 L-12 140 Z" fill="${cor}"/>`).join("")}
      <g class="pedrinhas">${(() => { const r = aleatorio(83); return Array.from({ length: 40 }, () => `<circle cx="${f1(r() * 220)}" cy="${f1(r() * 132)}" r="${(.4 + r() * 1.1).toFixed(2)}"/>`).join(""); })()}</g>
      <g class="grade">${[20, 60, 100, 140, 180].map(x => `<path d="M${x} -6 V140"/>`).join("")}${[30, 70, 110].map(y => `<path d="M-12 ${y} H232"/>`).join("")}</g>
    </g>
    <g class="bicho"><ellipse cx="108" cy="62" rx="32" ry="15"/><path d="M98 56 Q62 46 27 20"/><ellipse cx="22" cy="21" rx="11" ry="6"/><path d="M130 62 Q176 60 211 97" style="stroke-width:7"/>
      <path d="M89 64 L87 113 M96 64 L95 113 M126 64 L126 114 M133 64 L134 114"/></g>
    ${OSSOS.map((o, k) => `<g class="osso${k < 7 - s || s === 0 ? " visto" : ""}${s > 0 && k === 7 - s ? " agora" : ""}" data-k="${k}">${o}</g>`).join("")}
    <g class="pincel" style="transform:${tPin(s)}"><g transform="rotate(-25)"><g class="varre">
      <rect x="-1.4" y="-27" width="2.8" height="19" rx="1.2" fill="#b5651d"/><rect x="-2.3" y="-9" width="4.6" height="3.6" fill="#c9ccd3"/><path d="M-2.5 -5.6 L2.5 -5.6 L3.4 0 L-3.4 0 Z" fill="#2a1d12"/></g></g>
      <g class="po">${[[-4, -2], [3, -3], [-2, 2], [5, 1], [0, -5]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="1.1" style="--k:${k}"/>`).join("")}</g></g>
    <g transform="rotate(-4 196 26)"><path d="M196 42 V62" stroke="#8a6a45" stroke-width="1.8"/><rect x="179" y="8" width="34" height="34" rx="2" fill="#f4f1e6" stroke="#2a1d12" stroke-width="1"/>
      <text class="quadra" x="196" y="15.2" text-anchor="middle">QUADRA</text><text class="num" x="196" y="38" text-anchor="middle">${s}</text></g>
    <text class="grito" x="70" y="128" text-anchor="middle">TITANOSSAURO!</text>
  </svg></div>`,
  depois: (c, s) => { const svg = marcar(c, s); svg.querySelector(".pincel").style.transform = tPin(s);
    svg.querySelectorAll(".osso").forEach(g => { const k = +g.dataset.k; g.classList.toggle("visto", s === 0 || k < 7 - s); g.classList.toggle("agora", s > 0 && k === 7 - s); }); },
};

// ---------------------------------------------------------------- 8. Fogo
// Numa caverna escura, duas mãos batem pirita no sílex, uma vez por segundo, e as faíscas caem na palha seca. No 4 a palha
// começa a fumegar; nos três últimos a brasa cresce e clareia a caverna. No zero, o fogo pega e ilumina as pinturas na
// parede. O número está pintado na rocha, com ocre.
const FAISCAS = (() => { const r = aleatorio(97); return Array.from({ length: 14 }, () => { const dx = -18 + r() * 30, dy = -4 + r() * 22;
  return `<path class="faisca" d="M0 0 l${f1(-dx * .08)} ${f1(-dy * .08)}" style="--dx:${f1(dx)}px;--dy:${f1(dy)}px;--q:${f1(4 + r() * 6)}px"/>`; }).join(""); })();
const PALHA = (() => { const r = aleatorio(101); let h = ""; for (let k = 0; k < 26; k++) { const a = Math.PI * (.05 + r() * .9), L = 6 + r() * 9, x = 110 + (r() - .5) * 18;
  h += `<path d="M${f1(x)} ${f1(110 + r() * 2)} q${f1(Math.cos(a) * L * .5)} ${f1(-Math.sin(a) * L * .4 - 2)} ${f1(Math.cos(a) * L)} ${f1(-Math.sin(a) * L * .5)}" stroke="${["#a88a4e", "#8a6d3c", "#c2a464"][k % 3]}"/>`; } return h; })();
const PINTURAS = `<g class="pinturas">
  <path d="M152 44 Q160 38.5 172 42 Q177 46 172 50 Q160 52 152 50 Z M153 45 L146 35.5 L141.5 34.5 L142.6 37.4 L147 38.6 Z"/>
  <path class="traco" d="M145 35 L142 29 M145 35 L148 29 M142 29 L139 27 M142 31 L139.6 30.4 M148 29 L150.6 26.6 M155 50 L153 62 M160 51 L161 62 M168 50 L166 62 M172 49 L175 61 M172 44 L178 40"/>
  <g transform="translate(184 64)"><circle cx="0" cy="-15" r="2"/><path class="traco" d="M0 -13 L0 -4 M0 -11 L-4 -15 M0 -11 L4 -16 M0 -4 L-3 3 M0 -4 L3 3"/></g>
  <g transform="translate(196 66)"><circle cx="0" cy="-15" r="2"/><path class="traco" d="M0 -13 L0 -4 M0 -11 L-5 -13 M0 -11 L4 -15 M0 -4 L-4 3 M0 -4 L2 3"/><path class="traco" d="M4 -15 L12 -22"/></g>
  <path d="M30 86 q4 -2 8 0 q-1 4 -4 4 q-3 0 -4 -4 Z M30 86 L28 82 M33 85.5 L33 81 M36 85.6 L37 81.4 M38 86 L40 83"/>
</g>`;
const CHAMAS = `<path class="ch fora" d="M0 0 C-10 -2 -11 -14 -4 -22 C-5 -14 0 -16 0 -28 C6 -20 12 -12 8 -4 C7 -1 4 0 0 0 Z"/>
  <path class="ch meio" d="M0 0 C-6 -1 -7 -9 -2 -15 C-2 -10 2 -12 2 -19 C6 -12 8 -6 5 -2 C4 0 2 0 0 0 Z"/>
  <path class="ch miolo" d="M0 0 C-3 -1 -3.5 -5 -1 -9 C0 -6 2 -7 2 -10 C4 -6 4 -2 2 -.6 Z"/>`;
const fogo = {
  html: (s, d) => `<div class="cena na na-fogo">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" style="${fracao(d)}" aria-hidden="true">
    <defs>${vinheta("na-fogo-v", -12, -6, 244, 146)}
      <radialGradient id="na-fogo-parede" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#3a2416"/><stop offset="1" stop-color="#120a06"/></radialGradient>
      <radialGradient id="na-fogo-luz" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(110 104) scale(130)"><stop offset="0" stop-color="#ffb347" stop-opacity=".85"/><stop offset=".35" stop-color="#ff7a1a" stop-opacity=".35"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
      <radialGradient id="na-fogo-brasa"><stop offset="0" stop-color="#fff2a8"/><stop offset=".4" stop-color="#ff8a1a"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient>
      <filter id="na-fogo-tinta" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="2"/></filter></defs>
    <g mask="url(#na-fogo-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#na-fogo-parede)"/>
      <g fill="#4a3020" opacity=".5"><path d="M10 10 Q30 0 50 14 Q40 26 18 24 Z"/><path d="M120 6 Q150 -2 170 12 Q150 20 126 16 Z"/><path d="M190 90 Q214 80 228 96 Q210 104 194 100 Z"/><path d="M60 70 Q80 64 96 74 Q80 82 64 78 Z"/></g>
      <g filter="url(#na-fogo-tinta)">${PINTURAS}</g>
      <path d="M-12 112 Q50 104 110 110 T232 106 L232 140 L-12 140 Z" fill="#160d07"/>
      <rect class="luz" x="-12" y="-6" width="244" height="146" fill="url(#na-fogo-luz)"/>
      <g class="braco esq"><path d="M20 150 Q56 122 88 104" stroke="#4a2c1c" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="92" cy="100" r="7.5" fill="#4a2c1c"/>
        <path d="M92 93 L100 88 L107 90 L104 96 L95 97 Z" fill="#c8ccd0"/><path d="M100 88 L107 90 L104 96 Z" fill="#8c9298"/></g>
      <g class="braco dir"><g class="bate"><path d="M204 150 Q170 118 138 90" stroke="#4a2c1c" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="134" cy="86" r="7.5" fill="#4a2c1c"/>
        <path d="M121 79 L128 75.5 L133 80 L128 85.5 L121 83.5 Z" fill="#c9a24a"/><path d="M128 75.5 L133 80 L128 85.5 Z" fill="#8f7230"/></g></g>
    </g>
    <text class="num" x="54" y="58" text-anchor="middle" filter="url(#na-fogo-tinta)">${s}</text>
    <g class="palha-ninho" fill="none" stroke-width="1" stroke-linecap="round">${PALHA}</g>
    <circle class="brasa" cx="110" cy="107" r="6" fill="url(#na-fogo-brasa)"/>
    <g class="fumaca" transform="translate(110 102)">${[[-3, 0], [2, .7], [0, 1.4]].map(([x, dd]) => `<path d="M${x} 0 q-3 -6 0 -12 q3 -6 0 -12" style="--d:${dd}s"/>`).join("")}</g>
    <g class="faiscas" transform="translate(105 90)">${FAISCAS}</g>
    <g transform="translate(110 108)"><g class="fogueira">${CHAMAS}</g></g>
    <text class="grito" x="110" y="24" text-anchor="middle">FOGO!</text>
  </svg></div>`,
  depois: (c, s) => marcar(c, s),
};

// ---------------------------------------------------------------- 9. Desova dos corais
// Recife à noite, poucos dias depois da lua cheia. A cada segundo, uma colônia de coral fica pronta: aparecem nas bocas dos
// pólipos as bolinhas cor-de-rosa (os pacotes de óvulos e espermatozoides). Nos três últimos, elas pulsam. No zero, todas
// soltam ao mesmo tempo, e a água se enche de bolinhas subindo, como neve ao contrário (dentro da vinheta da água, sem
// passar por cima do título).
const COLONIAS = (() => {
  const domo = (cx, cy, rx, ry, n) => Array.from({ length: n }, (_, i) => { const a = Math.PI * (.12 + .76 * i / (n - 1)); return [cx - rx * .92 * Math.cos(a), cy - ry * .92 * Math.sin(a)]; });
  return [
    { k: 0, forma: `<path class="cerebro" d="M16 114 A20 17 0 0 1 56 114 Z"/><path class="sulco" d="M22 110 q4 -6 8 -2 t8 -2 t8 0 t6 4 M26 104 q4 -5 8 -1 t8 -2 t6 2 M32 99 q4 -3 8 0"/>`, p: domo(36, 114, 20, 17, 10) },
    { k: 3, forma: `<path class="galhos" d="M74 116 V100 M74 104 L64 90 L60 80 M74 102 L84 88 L90 78 M64 90 L70 82 M84 88 L80 78 M74 100 L75 84"/>`, p: [[60, 80], [90, 78], [70, 82], [80, 78], [75, 84], [64, 90], [84, 88]] },
    { k: 1, forma: `<rect class="mesa-pe" x="115" y="96" width="6" height="22"/><ellipse class="mesa" cx="118" cy="94" rx="25" ry="4.6"/>`, p: Array.from({ length: 11 }, (_, i) => [97 + i * 4.2, 91.2 + Math.abs(i - 5) * .25]) },
    { k: 5, forma: `<path class="cerebro b" d="M144 116 A13 12 0 0 1 170 116 Z"/><path class="sulco" d="M148 112 q4 -4 8 0 t8 0 M152 106 q4 -3 8 0"/>`, p: domo(157, 116, 13, 12, 7) },
    { k: 2, forma: `<path class="galhos b" d="M192 118 V104 M192 108 L184 96 M192 106 L201 94 M184 96 L181 88 M184 96 L189 89 M201 94 L198 86 M201 94 L206 87 M192 104 L192 92"/>`, p: [[181, 88], [189, 89], [198, 86], [206, 87], [192, 92], [184, 96], [201, 94]] },
    { k: 6, forma: `<path class="pilar" d="M94 120 V104 a3 3 0 0 1 6 0 V120 M101 120 V98 a3 3 0 0 1 6 0 V120 M108 120 V108 a3 3 0 0 1 6 0 V120"/>`, p: [[97, 102], [104, 96], [111, 106], [97, 110], [104, 104], [111, 113]] },
    { k: 4, forma: `<path class="cerebro c" d="M196 122 A16 13 0 0 1 228 122 Z"/>`, p: domo(212, 122, 16, 13, 7) },
  ];
})();
const OVULOS = (() => { const r = aleatorio(113); let h = "";
  COLONIAS.forEach(c => c.p.forEach(([x, y]) => { for (let j = 0; j < 2; j++) h += `<circle class="ovulo" cx="${f1(x)}" cy="${f1(y)}" r="${(.8 + r() * .7).toFixed(2)}" style="--dx:${f1((r() - .5) * 34)}px;--dy:${f1(-50 - r() * 70)}px;--d:${(r() * .5).toFixed(2)}s;--t:${(2.2 + r() * 1.2).toFixed(2)}s"/>`; }));
  return h; })();
const PEIXES = [[-30, 40, 14, 0], [-30, 64, 18, -7]].map(([x, y, t, d]) => `<g transform="translate(${x} ${y})"><g class="peixe" style="--t:${t}s;--d:${d}s"><path d="M0 0 C4 -3 10 -3 13 0 C10 3 4 3 0 0 Z M0 0 L-4 -3 L-4 3 Z"/></g></g>`).join("");
const corais = {
  html: s => `<div class="cena na na-cor">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs>${vinheta("na-cor-v", -12, -6, 244, 146)}
      <linearGradient id="na-cor-agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2a4a"/><stop offset="1" stop-color="#020b18"/></linearGradient>
      <radialGradient id="na-cor-lua" cx=".7" cy="0" r=".6"><stop offset="0" stop-color="#cfe6ff" stop-opacity=".45"/><stop offset="1" stop-color="#cfe6ff" stop-opacity="0"/></radialGradient></defs>
    <g mask="url(#na-cor-v)">
      <rect x="-12" y="-6" width="244" height="146" fill="url(#na-cor-agua)"/>
      <rect x="-12" y="-6" width="244" height="146" fill="url(#na-cor-lua)"/>
      <g class="raios-l">${[[140, 0], [166, 1], [190, 2]].map(([x, k]) => `<path style="--k:${k}" d="M${x} -6 L${x + 10} -6 L${x - 20} 120 L${x - 38} 120 Z"/>`).join("")}</g>
      <g class="plancton">${(() => { const r = aleatorio(127); return Array.from({ length: 24 }, () => `<circle cx="${f1(r() * 220)}" cy="${f1(r() * 100)}" r="${(.3 + r() * .4).toFixed(2)}" style="--d:${(-r() * 6).toFixed(1)}s"/>`).join(""); })()}</g>
      ${PEIXES}
      <path d="M-12 116 Q30 110 70 118 T150 116 T232 120 L232 140 L-12 140 Z" fill="#0d1820"/>
    </g>
    ${COLONIAS.map(c => `<g class="colonia${c.k < 8 - s || s === 0 ? " pronta" : ""}${s > 0 && c.k === 7 - s ? " nova" : ""}" data-k="${c.k}">${c.forma}<g class="pacotes">${c.p.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.5"/>`).join("")}</g></g>`).join("")}
    <g class="ovulos" mask="url(#na-cor-v)">${OVULOS}</g>
    <text class="num" x="40" y="52" text-anchor="middle">${s}</text>
  </svg></div>`,
  depois: (c, s) => { const svg = marcar(c, s); svg.querySelectorAll(".colonia").forEach(g => { const k = +g.dataset.k, pronta = s === 0 || k < 8 - s;
    g.classList.toggle("pronta", pronta); g.classList.toggle("nova", s > 0 && k === 7 - s); }); },
};

// ---------------------------------------------------------------- 10. Geodo de ametista
// O geodo cortado ao meio: no 7, só a bolha de gás que ficou na lava; no 6, 5 e 4, a água com sílica deixa as camadas de
// ágata na parede; no 3, 2 e 1, os cristais de quartzo crescem para dentro e ficam roxos (é o ferro). No zero, a luz
// passa pela pedra e os cristais brilham. O número fica no oco do meio.
const GEO = { cx: 110, cy: 61, R: 54, sx: 1.25 };
const raioGeo = a => GEO.R * (1 + .07 * Math.sin(3 * a + .6) + .05 * Math.sin(5 * a + 2.1) + .025 * Math.sin(9 * a));
const pontoGeo = (a, f) => [GEO.cx + Math.cos(a) * raioGeo(a) * f * GEO.sx, GEO.cy + Math.sin(a) * raioGeo(a) * f];
const contorno = (f, n = 90, rugoso = 0, semente = 1) => { const r = aleatorio(semente);
  return "M" + Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, j = 1 + (r() - .5) * rugoso; const [x, y] = pontoGeo(a, f * j); return `${f1(x)} ${f1(y)}`; }).join(" L") + " Z"; };
const CAMADAS_GEO = [[.9, "agata1"], [.85, "agata2"], [.8, "agata3"]];  // de fora para dentro: aparecem no 6, 5 e 4
const BORDA_CRISTAIS = .75, N_CRISTAIS = 44;
const CRISTAIS = (() => { const r = aleatorio(131); let h = "";
  for (let i = 0; i < N_CRISTAIS * 2; i++) {
    const atras = i < N_CRISTAIS, j = atras ? i + .5 : i - N_CRISTAIS;  // primeiro a fileira de trás, curta, entre os da frente
    const a = (j + r() * .45) / N_CRISTAIS * Math.PI * 2, [bx, by] = pontoGeo(a, BORDA_CRISTAIS + .02), ux = GEO.cx - bx, uy = GEO.cy - by, dist = Math.hypot(ux, uy);
    const ang = Math.atan2(ux / dist, -uy / dist) * 180 / Math.PI, L = Math.max(6, (dist - 19) * (atras ? .3 + r() * .3 : .5 + r() * .5)), w = atras ? 4 + r() * 3 : 5 + r() * 4;
    const forma = (l, cor) => `<path class="${cor} e" fill="url(#na-geo-${cor === "quartzo" ? "qtz" : "ame"})" d="M${f1(-w / 2)} 0 L${f1(-w / 2)} ${f1(-l * .58)} L0 ${f1(-l)} L0 0 Z"/><path class="${cor} d" d="M0 0 L0 ${f1(-l)} L${f1(w / 2)} ${f1(-l * .58)} L${f1(w / 2)} 0 Z"/>`;
    h += `<g transform="translate(${f1(bx)} ${f1(by)}) rotate(${f1(ang + (r() - .5) * 14)})"${atras ? ' opacity=".75"' : ""}><g class="cristal">${forma(L, "quartzo")}<g class="roxo">${forma(L, "ametista")}</g></g></g>`;
  } return h; })();
const BRILHOS = [[92, 38], [136, 48], [84, 80], [130, 88], [112, 30], [150, 68]].map(([x, y], k) =>
  `<g transform="translate(${x} ${y})"><path class="brilho-c" style="--d:${(.35 + k * .17).toFixed(2)}s" d="M0 -4 L.9 -.9 L4 0 L.9 .9 L0 4 L-.9 .9 L-4 0 L-.9 -.9 Z"/></g>`).join("");
const LEG_GEO = { 7: "a lava esfria e prende uma bolha de gás", 6: "a água com sílica entra pela rocha", 5: "camada sobre camada: é a ágata",
  4: "mais ágata, por milhões de anos", 3: "cristais de quartzo crescem para dentro", 2: "um pouco de ferro deixa o quartzo roxo", 1: "quase pronto…", 0: "ametista!" };
const geodo = {
  html: s => `<div class="cena na na-geo">${badge}${rot}<svg viewBox="0 0 220 132" data-s="${s}" aria-hidden="true">
    <defs><radialGradient id="na-geo-basalto" cx=".4" cy=".35"><stop offset="0" stop-color="#5b554e"/><stop offset="1" stop-color="#2f2b27"/></radialGradient>
      <linearGradient id="na-geo-ame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3d1a66"/><stop offset=".6" stop-color="#7d3fc4"/><stop offset="1" stop-color="#d9b8ff"/></linearGradient>
      <linearGradient id="na-geo-qtz" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8f8a9c"/><stop offset="1" stop-color="#f1eff6"/></linearGradient>
      <linearGradient id="na-geo-luz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <clipPath id="na-geo-corte"><path d="${contorno(.9)}"/></clipPath></defs>
    <path d="${contorno(1, 120, .05, 7)}" fill="#1b1815" transform="translate(0 5)"/>
    <path d="${contorno(1, 120, .05, 7)}" fill="url(#na-geo-basalto)" stroke="#1d1a17" stroke-width="1.2"/>
    <g fill="#77706a" opacity=".5">${(() => { const r = aleatorio(137); return Array.from({ length: 40 }, () => { const a = r() * Math.PI * 2, [x, y] = pontoGeo(a, .92 + r() * .07);
      return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${(.4 + r() * .8).toFixed(2)}"/>`; }).join(""); })()}</g>
    ${CAMADAS_GEO.map(([f, cls], k) => `<path class="camada-g ${cls}" data-k="${k}" d="${contorno(f)}"/><path class="faixa" data-k="${k}" d="${contorno(f - .02)}"/>`).join("")}
    <path class="oco" d="${contorno(BORDA_CRISTAIS)}"/>
    <g class="cristais">${CRISTAIS}</g>
    <g clip-path="url(#na-geo-corte)"><rect class="reflexo" x="0" y="0" width="40" height="140" fill="url(#na-geo-luz)" transform="skewX(-20)"/></g>
    <g class="brilhos">${BRILHOS}</g>
    <text class="num" x="${GEO.cx}" y="${GEO.cy + 1}" text-anchor="middle" dominant-baseline="central">${s}</text>
    <text class="leg" x="${GEO.cx}" y="131" text-anchor="middle">${LEG_GEO[s]}</text>
  </svg></div>`,
  depois: (c, s) => { marcar(c, s); c.querySelector(".na-geo .leg").textContent = LEG_GEO[s]; },
};


const CSS = `
/* ---- Natureza: as dez cenas (prefixo na-). O estado de cada segundo sai do data-s do svg. */
.contagem .na svg { display: block; overflow: visible; width: calc(50 * var(--u)); max-width: 92vw; height: auto; }
.contagem .na .num { font-weight: 900; fill: #fff; transform-box: fill-box; transform-origin: center; animation: ct-pulso 1s ease-out both; }
.contagem .na .leg { font: 700 6.4px var(--fonte, sans-serif); letter-spacing: .03em; fill: #e8f3dc; }
.contagem .na .grito { font: 900 13px var(--fonte, sans-serif); fill: #FFD100; letter-spacing: .03em; paint-order: stroke; stroke: #000; stroke-width: 3px;
                       stroke-linejoin: round; opacity: 0; }
.contagem.fim .na .grito { animation: na-grito .5s cubic-bezier(.2, 1.6, .4, 1) .25s both; transform-box: fill-box; transform-origin: center; }
@keyframes na-grito { from { opacity: 0; transform: scale(.3); } to { opacity: 1; transform: none; } }
@keyframes na-some { to { opacity: 0; } }

/* 1. Morcego */
.contagem .na-mor { --per: 1s; }
.contagem.ultimos .na-mor { --per: .42s; }
.contagem .na-mor svg[data-s="1"] { --per: .26s; }
.contagem .na-mor .num { font-size: 30px; fill: #1c2442; }
.contagem .na-mor .morcego { transition: transform .95s cubic-bezier(.45, .05, .55, .95); }
.contagem.fim .na-mor .morcego { transition-duration: .35s; transition-timing-function: cubic-bezier(.5, 0, .8, .6); }
.contagem .na-mor .voo { animation: na-mor-boia 1.1s ease-in-out infinite alternate; filter: drop-shadow(0 0 1px #a9bdf5); }
@keyframes na-mor-boia { from { transform: translateY(-1.5px); } to { transform: translateY(1.5px); } }
.contagem.fim .na-mor .voo { animation: na-mor-nhac .45s cubic-bezier(.3, 1.6, .5, 1) .3s both; }
@keyframes na-mor-nhac { 0% { transform: none; } 40% { transform: scale(1.18) rotate(-6deg); } 100% { transform: none; } }
.contagem .na-mor .corpo, .contagem .na-mor .asa { fill: #120d16; }
.contagem .na-mor .asa { transform-origin: 0 -1px; animation: na-mor-bate .2s ease-in-out infinite alternate; }
.contagem .na-mor .asa.longe { fill: #08060b; animation-delay: -.06s; }
@keyframes na-mor-bate { from { transform: scaleY(1); } to { transform: scaleY(-.6); } }
.contagem .na-mor .onda, .contagem .na-mor .eco { fill: none; stroke-width: 1.3; stroke-linecap: round; vector-effect: non-scaling-stroke;
  animation: na-mor-onda var(--per) linear infinite; animation-delay: calc(var(--k) * var(--per) / -3); }
.contagem .na-mor .onda { stroke: #bcd2ff; }
.contagem .na-mor .eco { stroke: #8CC63F; animation-name: na-mor-eco; animation-delay: calc(var(--k) * var(--per) / -3 - var(--per) * .45); }
@keyframes na-mor-onda { from { transform: scale(1); opacity: .95; } to { transform: scale(10); opacity: 0; } }
@keyframes na-mor-eco { from { transform: scale(1); opacity: .9; } to { transform: scale(5); opacity: 0; } }
.contagem.fim .na-mor .ondas, .contagem.fim .na-mor .ecos { display: none; }
.contagem .na-mor .asas-m { fill: #e8dcbc; animation: na-mor-mariposa .07s linear infinite alternate; }
@keyframes na-mor-mariposa { from { transform: scaleY(1); } to { transform: scaleY(.25); } }
.contagem.fim .na-mor .mariposa { animation: na-some .08s .3s both; }
.contagem .na-mor .leg { fill: #cfd8f2; }
.contagem.fim .na-mor .leg { fill: #FFD100; }

/* 2. João-de-barro */
.contagem .na-joao .arame { stroke: #3b3b3b; stroke-width: .7; fill: none; }
.contagem .na-joao .nro { font: 800 5.4px var(--fonte, sans-serif); fill: #2a1a0e; }
.contagem .na-joao .num { font-size: 25px; fill: #2a1a0e; }
.contagem .na-joao .camada { opacity: 0; transform-box: fill-box; transform-origin: 50% 100%; }
.contagem .na-joao .camada.feita { opacity: 1; }
.contagem .na-joao .camada rect { fill: #a46c3f; }
.contagem .na-joao .camada.nova { animation: na-joao-poe .45s cubic-bezier(.2, 1.5, .4, 1) calc(.4s + var(--f, 0s)) both; }
.contagem .na-joao .camada.nova rect { animation: na-joao-seca 1.5s ease-out calc(.4s + var(--f, 0s)) both; }
@keyframes na-joao-poe { from { opacity: 1; transform: scaleY(0); } to { opacity: 1; transform: none; } }
@keyframes na-joao-seca { from { fill: #5a361b; } to { fill: #a46c3f; } }
.contagem .na-joao .junta { stroke: #6d4426; stroke-width: .7; opacity: .7; }
.contagem .na-joao .pintas { fill: #7d4d2b; opacity: .7; }
.contagem .na-joao .palha { stroke: #e3c77a; stroke-width: .5; opacity: .8; fill: none; }
.contagem .na-joao .porta { fill: #2a170b; opacity: 0; transform-box: fill-box; transform-origin: 50% 100%; }
.contagem.fim .na-joao .porta { animation: na-joao-porta .4s ease-out .15s both; }
@keyframes na-joao-porta { from { opacity: 0; transform: scaleY(0); } to { opacity: 1; transform: none; } }
.contagem .na-joao .cauda { fill: #8f4f22; } .contagem .na-joao .dorso { fill: #b8692e; } .contagem .na-joao .peito { fill: #ecd7b4; }
.contagem .na-joao .asa-a { fill: #8f4f22; transform-origin: -2.5px -9.4px; }
.contagem .na-joao .cabeca { fill: #a35f2c; } .contagem .na-joao .garganta { fill: #f1e3c9; } .contagem .na-joao .bico { fill: #3a2f28; }
.contagem .na-joao .sobrancelha { fill: none; stroke: #e9d2ad; stroke-width: .6; }
.contagem .na-joao .lama { fill: #6d4222; }
.contagem .na-joao .ave.a { animation: na-joao-voa 1s ease-in-out var(--f, 0s) infinite; }
.contagem .na-joao .ave.a .pose { animation: na-joao-pose 1s linear var(--f, 0s) infinite; }
.contagem .na-joao .ave.a .asa-a { animation: na-joao-asa 1s linear var(--f, 0s) infinite; }
.contagem .na-joao .ave.a .lama { animation: na-joao-lama 1s linear var(--f, 0s) infinite; }
@keyframes na-joao-voa { 0%, 8% { transform: translate(0, 0); } 22% { transform: translate(calc(var(--hx) * .5), calc(var(--hy) * .5 - 16px)); }
  34%, 52% { transform: translate(var(--hx), var(--hy)); } 68% { transform: translate(calc(var(--hx) * .5), calc(var(--hy) * .5 - 14px)); } 84%, 100% { transform: translate(0, 0); } }
@keyframes na-joao-pose { 0%, 34% { transform: none; } 39% { transform: rotate(-22deg); } 43% { transform: none; } 47% { transform: rotate(-18deg); } 51%, 53% { transform: none; }
  54%, 83% { transform: scaleX(-1); } 84%, 100% { transform: none; } }
${KF_ASA_JOAO}
@keyframes na-joao-lama { 0%, 40% { opacity: 1; } 41%, 100% { opacity: 0; } }
.contagem .na-joao svg[data-s="0"] .ave.a { animation: none; transform: translate(-45.2px, -46.3px); }
.contagem .na-joao svg[data-s="0"] .lama { display: none; }
.contagem .na-joao .ave.b { opacity: 0; }
.contagem.fim .na-joao .ave.b { animation: na-joao-chega .55s ease-out .1s both; }
@keyframes na-joao-chega { from { opacity: 0; transform: translate(60px, -26px); } 25% { opacity: 1; } to { opacity: 1; transform: none; } }
.contagem.fim .na-joao .ave .pose { animation: na-joao-canta .26s ease-in-out .5s infinite alternate; }
.contagem.fim .na-joao .ave.b .pose { animation-delay: .63s; }
@keyframes na-joao-canta { from { transform: rotate(0); } to { transform: rotate(14deg); } }
.contagem.fim .na-joao .ave .asa-a { animation: na-joao-bate .1s linear .5s infinite alternate; }
@keyframes na-joao-bate { from { transform: rotate(0); } to { transform: rotate(-40deg); } }
.contagem .na-joao .nota { fill: #fff; stroke: #fff; stroke-width: .8; opacity: 0; }
.contagem.fim .na-joao .nota { animation: na-joao-nota 1.3s ease-out calc(.5s + var(--d)) both; }
@keyframes na-joao-nota { from { opacity: 0; transform: translate(0, 0); } 20% { opacity: 1; } to { opacity: 0; transform: translate(var(--dx), -20px); } }
.contagem .na-joao .grito { font-size: 11px; }

/* 3. Tartarugas-marinhas */
.contagem .na-tar .num { font-size: 34px; filter: drop-shadow(0 0 3px #9fc4ff); }
.contagem .na-tar .brilho path { stroke: #fff6d0; stroke-width: .8; stroke-linecap: round; animation: na-tar-cintila 1.6s ease-in-out var(--d) infinite alternate; }
@keyframes na-tar-cintila { from { opacity: .9; } to { opacity: .15; } }
.contagem .na-tar .marola { fill: none; stroke: #9ab8e6; stroke-width: .5; opacity: .5; }
.contagem .na-tar .molhada { fill: none; stroke: #3e3a31; stroke-width: 7; opacity: .55; }
.contagem .na-tar .espuma { fill: none; stroke: #e9f1ff; stroke-width: 1.4; opacity: .7; animation: na-tar-vaivem 3.4s ease-in-out infinite alternate; }
@keyframes na-tar-vaivem { from { transform: translate(0, 0); opacity: .75; } to { transform: translate(-3px, 2.4px); opacity: .35; } }
.contagem .na-tar .filhote { animation: na-tar-anda ${CORRIDA}s linear var(--d) both; transition: opacity .3s .45s; }
@keyframes na-tar-anda { from { transform: translate(${NINHO[0]}px, ${NINHO[1] - 1}px); } to { transform: translate(var(--x1), var(--y1)); } }
.contagem .na-tar .sai { animation: na-tar-sai .45s cubic-bezier(.2, 1.4, .4, 1) var(--d) both; }
@keyframes na-tar-sai { from { opacity: 0; transform: translateY(3px) scale(.3); } to { opacity: 1; transform: none; } }
.contagem .na-tar .mergulho { animation: na-tar-mergulho .35s ease-in calc(var(--d) + ${CORRIDA - .05}s) both; }
@keyframes na-tar-mergulho { from { opacity: 1; } to { opacity: 0; transform: scale(.5); } }
.contagem .na-tar .casco { fill: #2e2921; stroke: #7d6d50; stroke-width: .5; }
.contagem .na-tar .placas { stroke: #5c513e; stroke-width: .35; fill: none; }
.contagem .na-tar .cabeca, .contagem .na-tar .nad { fill: #3a342a; }
.contagem .na-tar .nad { transform-origin: 2px 0; animation: na-tar-rema .32s ease-in-out infinite alternate; }
.contagem .na-tar .nad.t { transform-origin: -3px 0; }
.contagem .na-tar .nad.b { animation-delay: -.32s; }
@keyframes na-tar-rema { from { transform: rotate(-16deg); } to { transform: rotate(16deg); } }
.contagem .na-tar .respingo { fill: none; stroke: #e9f1ff; stroke-width: .7; transform-box: fill-box; transform-origin: center;
  animation: na-tar-resp .6s ease-out calc(var(--d) + ${CORRIDA - .1}s) both; }
@keyframes na-tar-resp { from { opacity: 0; } 15% { opacity: .9; transform: scale(.4); } to { opacity: 0; transform: scale(2.4); } }
.contagem.fim .na-tar .filhote { opacity: 0; }
.contagem .na-tar .onda-z { opacity: 0; transform: translate(70px, -24px); }
.contagem .na-tar .agua-z { fill: #9cc6ee; opacity: .26; }
.contagem .na-tar .espuma-z { fill: none; stroke: #f4f8ff; stroke-width: 2.6; stroke-linejoin: round; stroke-linecap: round; opacity: .85; filter: drop-shadow(0 0 1.2px #fff); }
.contagem.fim .na-tar .onda-z { animation: na-tar-onda 1.9s cubic-bezier(.3, .7, .4, 1) .05s both; }
@keyframes na-tar-onda { 0% { opacity: 1; transform: translate(70px, -24px); } 32% { opacity: 1; transform: translate(0, 0); }
  50% { opacity: .9; transform: translate(2px, -1px); } 100% { opacity: 0; transform: translate(56px, -19px); } }
.contagem .na-tar .nadador { opacity: 0; }
.contagem.fim .na-tar .nadador { animation: na-tar-nada 2.2s ease-out var(--d) both; }
@keyframes na-tar-nada { from { opacity: 0; transform: translate(-4px, 3px); } 25% { opacity: 1; } to { opacity: .9; transform: translate(8px, -3px); } }

/* 4. Baleia-jubarte */
.contagem .na-jub .raio { fill: #d9f3ff; opacity: .07; transform-origin: 100px ${SUP}px; animation: na-jub-raio 5s ease-in-out calc(var(--k) * -1.3s) infinite alternate; }
@keyframes na-jub-raio { from { transform: skewX(-4deg); opacity: .04; } to { transform: skewX(5deg); opacity: .1; } }
.contagem .na-jub .superficie path { fill: none; stroke: #d6f1ff; stroke-width: .9; opacity: .8; animation: na-jub-mar 2.4s linear infinite; }
@keyframes na-jub-mar { to { transform: translateX(12px); } }
.contagem .na-jub .regua { stroke: #a9d8f0; stroke-width: .6; fill: none; }
.contagem .na-jub .regua text { font: 700 5px var(--mono, monospace); fill: #a9d8f0; stroke: none; }
.contagem .na-jub .regua .un { font-size: 5.5px; }
.contagem .na-jub .indicador { fill: #FFD100; transition: transform .9s ease-in-out; }
.contagem .na-jub .num { font-size: 42px; filter: drop-shadow(0 0 3px #0b3a5e); }
.contagem .na-jub .leg { fill: #cdeeff; font-size: 7px; }
.contagem.fim .na-jub .leg { fill: #FFD100; }
.contagem .na-jub .baleia { transition: transform .95s ease-in-out; }
.contagem.fim .na-jub .baleia { animation: na-jub-salto 2.6s cubic-bezier(.35, .05, .5, 1) both; }
@keyframes na-jub-salto {
  0% { transform: translate(156px, 73px) rotate(-24deg) scale(.8); }
  25% { transform: translate(176px, 34px) rotate(-60deg) scale(.8); }
  45% { transform: translate(184px, 24px) rotate(-45deg) scale(.8); }
  70% { transform: translate(198px, 36px) rotate(-5deg) scale(.8); }
  100% { transform: translate(210px, 84px) rotate(35deg) scale(.8); } }
.contagem .na-jub .cauda-jub { transform-origin: -36px 0; animation: na-jub-cauda 1.3s ease-in-out infinite alternate; }
@keyframes na-jub-cauda { from { transform: rotate(-12deg); } to { transform: rotate(12deg); } }
.contagem .na-jub .anel { fill: none; stroke: #9fe0ff; stroke-width: 1; vector-effect: non-scaling-stroke;
  animation: na-jub-anel 1.8s ease-out calc(var(--k) * -.6s) infinite; }
.contagem.ultimos .na-jub .anel { animation-duration: 1.1s; animation-delay: calc(var(--k) * -.37s); stroke-width: 1.4; }
@keyframes na-jub-anel { from { transform: scale(1); opacity: .7; } to { transform: scale(7); opacity: 0; } }
.contagem.fim .na-jub .anel, .contagem.fim .na-jub .bolha { display: none; }
.contagem .na-jub .bolha { fill: none; stroke: #d6f1ff; stroke-width: .5; animation: na-jub-bolha 1.6s ease-in calc(var(--k) * -.4s) infinite; }
@keyframes na-jub-bolha { from { transform: translate(0, 0); opacity: .9; } to { transform: translate(2px, -16px); opacity: 0; } }
.contagem .na-jub .gota { fill: #e8f7ff; opacity: 0; }
.contagem.fim .na-jub .respingo-a .gota { animation: na-jub-gota var(--t) cubic-bezier(.2, .6, .5, 1) .45s both; }
.contagem.fim .na-jub .respingo-b .gota { animation: na-jub-gota var(--t) cubic-bezier(.2, .6, .5, 1) 2.15s both; }
@keyframes na-jub-gota { from { opacity: 1; transform: translate(0, 0); } 55% { opacity: 1; transform: translate(var(--dx), var(--dy)); }
  to { opacity: 0; transform: translate(calc(var(--dx) * 1.3), calc(var(--dy) * .2 + 6px)); } }

/* 5. Metamorfose */
.contagem .na-bor .galho { fill: none; stroke: #5b3a22; stroke-width: 5.5; stroke-linecap: round; }
.contagem .na-bor .galho.fino { stroke-width: 1.6; }
.contagem .na-bor .nervura { fill: none; stroke: #a9db74; stroke-width: .6; opacity: .7; }
.contagem .na-bor .mordida { opacity: 0; }
.contagem .na-bor .mordida.comida { animation: na-bor-morde .25s ease-out .45s both; }
@keyframes na-bor-morde { from { opacity: 0; } to { opacity: 1; } }
.contagem .na-bor .lagarta { transition: transform .5s ease-in-out, opacity .4s; }
.contagem .na-bor .seg { fill: #8b3a1f; stroke: #5a2210; stroke-width: .4; }
.contagem .na-bor .mancha { fill: #c8d64a; }
.contagem .na-bor .pelos { stroke: #e9c99a; stroke-width: .5; fill: none; }
.contagem .na-bor .cab { fill: #3b1a0e; }
.contagem .na-bor .mastiga { animation: na-bor-mastiga .18s ease-in-out infinite alternate; }
@keyframes na-bor-mastiga { from { transform: translate(0, 0); } to { transform: translate(1.2px, .6px) rotate(8deg); } }
.contagem .na-bor .jota, .contagem .na-bor .crisalida, .contagem .na-bor .borb { opacity: 0; transition: opacity .45s; }
.contagem .na-bor .jota path { fill: none; stroke: #8b3a1f; stroke-width: 6; stroke-linecap: round; }
.contagem .na-bor .fio { stroke: #ddd; stroke-width: .5; opacity: 0; }
.contagem .na-bor svg[data-s="4"] .lagarta, .contagem .na-bor svg[data-s="3"] .lagarta, .contagem .na-bor svg[data-s="2"] .lagarta,
.contagem .na-bor svg[data-s="1"] .lagarta, .contagem .na-bor svg[data-s="0"] .lagarta { opacity: 0; }
.contagem .na-bor svg[data-s="4"] .jota, .contagem .na-bor svg[data-s="4"] .fio { opacity: 1; }
.contagem .na-bor svg[data-s="3"] .crisalida, .contagem .na-bor svg[data-s="2"] .crisalida, .contagem .na-bor svg[data-s="1"] .crisalida { opacity: 1; }
.contagem .na-bor svg[data-s="0"] .crisalida { opacity: .45; }
.contagem .na-bor .casca { fill: #8fd06a; stroke: #4f8a35; stroke-width: .6; }
.contagem .na-bor svg[data-s="0"] .casca { fill: #d9e8c8; }
.contagem .na-bor .dentro { fill: #1d2f7a; opacity: 0; transition: opacity .6s; }
.contagem .na-bor svg[data-s="2"] .dentro { opacity: .35; }
.contagem .na-bor svg[data-s="1"] .dentro { opacity: .8; }
.contagem .na-bor svg[data-s="0"] .dentro { opacity: 0; }
.contagem .na-bor .crisalida { transform-origin: 150px 21px; }
.contagem.ultimos .na-bor .crisalida { animation: na-bor-mexe .5s ease-in-out infinite alternate; }
@keyframes na-bor-mexe { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
.contagem .na-bor .sup, .contagem .na-bor .inf { stroke: #0b0b14; stroke-width: 2.2; stroke-linejoin: round; }
.contagem .na-bor .pintas-b { fill: #f4f4f2; }
.contagem.fim .na-bor .borb { opacity: 1; animation: na-bor-sobe 2.4s ease-out .6s both; }
.contagem.fim .na-bor .lado { animation: na-bor-abre .7s cubic-bezier(.3, 1.3, .5, 1) .1s both, na-bor-bate .34s ease-in-out .9s infinite alternate; }
@keyframes na-bor-abre { from { transform: scaleX(.08); } to { transform: scaleX(1); } }
@keyframes na-bor-bate { from { transform: scaleX(1); } to { transform: scaleX(.3); } }
@keyframes na-bor-sobe { from { transform: translate(0, 0); } to { transform: translate(-6px, -10px); } }
.contagem .na-bor .num { font-size: 40px; }
.contagem .na-bor .leg { font-size: 8px; fill: #c5ec8f; }
.contagem.fim .na-bor .leg { fill: #7fe0ff; }

/* 6. Flor-de-coco */
.contagem .na-fun .cicatriz { stroke: #3a2a1a; stroke-width: .7; fill: none; opacity: .8; }
.contagem .na-fun .palha { stroke: #1a1209; stroke-width: 1.2; fill: none; }
.contagem .na-fun .cogumelo { transform-origin: 0 8.5px; transform: scale(0); opacity: 0; }
.contagem .na-fun .cogumelo.aceso { transform: none; opacity: 1; filter: drop-shadow(0 0 2px #8cff6a) drop-shadow(0 0 6px #3fd94a); }
.contagem .na-fun .cogumelo.novo { animation: na-fun-brota .55s cubic-bezier(.2, 1.6, .4, 1) .1s both; }
@keyframes na-fun-brota { from { transform: scale(0); opacity: 1; } to { transform: none; opacity: 1; } }
.contagem .na-fun .pe { fill: #b6f59a; }
.contagem .na-fun .boca { fill: #f2ffe6; opacity: .65; }
.contagem .na-fun .lamelas { stroke: #4fbf3e; stroke-width: .5; fill: none; }
.contagem .na-fun .luz-chao { opacity: 0; transition: opacity .6s .2s; }
.contagem .na-fun svg[data-s="7"] .luz-chao[data-k="0"], .contagem .na-fun svg[data-s="6"] .luz-chao:is([data-k="0"], [data-k="1"]),
.contagem .na-fun svg[data-s="5"] .luz-chao:is([data-k="0"], [data-k="1"], [data-k="2"]),
.contagem .na-fun svg[data-s="4"] .luz-chao:not([data-k="4"], [data-k="5"], [data-k="6"]),
.contagem .na-fun svg[data-s="3"] .luz-chao:not([data-k="5"], [data-k="6"]), .contagem .na-fun svg[data-s="2"] .luz-chao:not([data-k="6"]),
.contagem .na-fun svg[data-s="1"] .luz-chao, .contagem .na-fun svg[data-s="0"] .luz-chao { opacity: 1; }
.contagem.ultimos .na-fun .cogumelo.aceso:not(.novo) { animation: na-fun-pulsa .5s ease-in-out infinite alternate; }
@keyframes na-fun-pulsa { from { filter: drop-shadow(0 0 2px #8cff6a) drop-shadow(0 0 5px #3fd94a); } to { filter: drop-shadow(0 0 3px #c8ff9a) drop-shadow(0 0 10px #5bff5a); } }
.contagem.fim .na-fun .cogumelo.aceso { animation: na-fun-explode 1.2s ease-out both; }
@keyframes na-fun-explode { 0% { filter: drop-shadow(0 0 3px #c8ff9a) drop-shadow(0 0 8px #5bff5a); } 25% { filter: drop-shadow(0 0 5px #f0ffd8) drop-shadow(0 0 18px #7dff6a); transform: scale(1.08); }
  100% { filter: drop-shadow(0 0 3px #c8ff9a) drop-shadow(0 0 10px #5bff5a); transform: none; } }
.contagem.fim .na-fun .luz-chao { animation: na-fun-clarao 1.2s ease-out both; }
@keyframes na-fun-clarao { 25% { opacity: 1; transform: scale(1.35); } to { opacity: 1; transform: none; } }
.contagem .na-fun .luz-chao { transform-box: fill-box; transform-origin: center; }
.contagem .na-fun .esporo { fill: #c8ff9a; opacity: 0; filter: drop-shadow(0 0 1px #8cff6a); }
.contagem.fim .na-fun .esporo { animation: na-fun-esporo var(--t) ease-out var(--d) both; }
@keyframes na-fun-esporo { from { opacity: 0; transform: translate(0, 0); } 15% { opacity: 1; } to { opacity: 0; transform: translate(var(--dx), var(--dy)); } }
.contagem .na-fun .num { font-size: 44px; fill: #dcffc8; filter: drop-shadow(0 0 2px #8cff6a) drop-shadow(0 0 6px #3fd94a); }
.contagem .na-fun .leg { font-size: 7px; fill: #a8f08a; }
.contagem .na-fun .leg.sci { font-style: italic; font-weight: 600; font-size: 5.6px; fill: #7fbf6a; }

/* 7. Escavação */
.contagem .na-fos .pedrinhas { fill: #3d2614; opacity: .45; }
.contagem .na-fos .grade { stroke: #f1e6c8; stroke-width: .5; opacity: .45; fill: none; }
.contagem .na-fos .osso { opacity: 0; filter: drop-shadow(0 .7px 0 #3b2614); }
.contagem .na-fos .osso.visto { opacity: 1; }
.contagem .na-fos .osso.agora { animation: na-fos-revela .8s ease-out .3s both; }
@keyframes na-fos-revela { from { opacity: 0; } 30% { opacity: .35; } to { opacity: 1; } }
.contagem .na-fos .massa, .contagem .na-fos .massa rect { fill: #efe4c6; }
.contagem .na-fos .tira { fill: none; stroke: #efe4c6; stroke-width: 1.4; stroke-linecap: round; }
.contagem .na-fos .tira.g { stroke-width: 4.6; } .contagem .na-fos .tira.m { stroke-width: 3; }
.contagem .na-fos .longe { opacity: .7; }
.contagem .na-fos .longe .tira { stroke: #cdbf9c; }
.contagem .na-fos .furo { fill: #6b4a2a; }
.contagem .na-fos .dentes { stroke: #fff8e6; stroke-width: .5; }
.contagem .na-fos .pincel { transition: transform .45s ease-in-out; }
.contagem .na-fos .varre { transform-origin: 0 -26px; animation: na-fos-varre .26s ease-in-out infinite alternate; }
@keyframes na-fos-varre { from { transform: rotate(-16deg); } to { transform: rotate(16deg); } }
.contagem.ultimos .na-fos .varre { animation-duration: .17s; }
.contagem.fim .na-fos .varre { animation: none; transform: rotate(60deg); }
.contagem .na-fos .po circle { fill: #d9b98a; animation: na-fos-po .6s ease-out calc(var(--k) * -.12s) infinite; }
@keyframes na-fos-po { from { opacity: .9; transform: translate(0, 0); } to { opacity: 0; transform: translate(calc(var(--k) * 2px - 4px), -7px); } }
.contagem.fim .na-fos .po { display: none; }
.contagem .na-fos .quadra { font: 800 4.6px var(--fonte, sans-serif); fill: #2a1d12; letter-spacing: .1em; }
.contagem .na-fos .num { font-size: 26px; fill: #2a1d12; }
.contagem .na-fos .bicho { fill: #8CC63F; stroke: #8CC63F; stroke-width: 8; stroke-linecap: round; opacity: 0; }
.contagem .na-fos .bicho ellipse { stroke: none; }
.contagem .na-fos .bicho path { fill: none; }
.contagem.fim .na-fos .bicho { animation: na-fos-bicho 1.4s ease-out .3s both; }
@keyframes na-fos-bicho { from { opacity: 0; filter: drop-shadow(0 0 0 #8CC63F); } 40% { opacity: .55; filter: drop-shadow(0 0 6px #b8ff6a); } to { opacity: .32; filter: drop-shadow(0 0 3px #8CC63F); } }
.contagem .na-fos .grito { font-size: 11px; }

/* 8. Fogo */
.contagem .na-fogo .pinturas { fill: #b5442a; opacity: .22; transition: opacity 1s .35s; }
.contagem .na-fogo .pinturas .traco { fill: none; stroke: #b5442a; stroke-width: 1.4; stroke-linecap: round; }
.contagem.fim .na-fogo .pinturas { opacity: .95; }
.contagem .na-fogo .num { font-size: 40px; fill: #d4683c; opacity: .9; }
.contagem.fim .na-fogo .num { fill: #ff9a5a; }
.contagem .na-fogo .luz { opacity: 0; transition: opacity .8s; }
.contagem .na-fogo svg[data-s="4"] .luz { opacity: .06; } .contagem .na-fogo svg[data-s="3"] .luz { opacity: .14; }
.contagem .na-fogo svg[data-s="2"] .luz { opacity: .22; } .contagem .na-fogo svg[data-s="1"] .luz { opacity: .3; }
.contagem.fim .na-fogo .luz { opacity: 1; animation: na-fogo-tremula .13s ease-in-out .5s infinite alternate; }
@keyframes na-fogo-tremula { from { opacity: .85; } to { opacity: 1; } }
.contagem .na-fogo .bate { transform-origin: 204px 150px; animation: na-fogo-bate 1s ease-out var(--f, 0s) infinite; }
@keyframes na-fogo-bate { 0% { transform: none; } 9% { transform: translate(-15px, 7px) rotate(-3deg); } 16% { transform: translate(-11px, 5px) rotate(-2deg); } 45%, 100% { transform: none; } }
.contagem .na-fogo .braco { transition: transform .6s ease-out; }
.contagem.fim .na-fogo .bate { animation: none; }
.contagem.fim .na-fogo .braco.esq { transform: translate(-14px, 10px); }
.contagem.fim .na-fogo .braco.dir { transform: translate(16px, 10px); }
.contagem .na-fogo .faisca { stroke: #ffd27a; stroke-width: 1; stroke-linecap: round; filter: drop-shadow(0 0 1px #ffb347);
  animation: na-fogo-faisca 1s ease-out var(--f, 0s) infinite; opacity: 0; }
@keyframes na-fogo-faisca { 0%, 8% { opacity: 0; transform: translate(0, 0); } 9% { opacity: 1; transform: translate(0, 0); }
  40% { opacity: .9; transform: translate(var(--dx), var(--dy)); } 60%, 100% { opacity: 0; transform: translate(var(--dx), calc(var(--dy) + var(--q))); } }
.contagem.fim .na-fogo .faiscas { display: none; }
.contagem .na-fogo .brasa { opacity: 0; transition: opacity .6s; transform-box: fill-box; transform-origin: center; }
.contagem .na-fogo svg[data-s="3"] .brasa { opacity: .45; } .contagem .na-fogo svg[data-s="2"] .brasa { opacity: .75; } .contagem .na-fogo svg[data-s="1"] .brasa { opacity: 1; }
.contagem.ultimos .na-fogo .brasa { animation: na-fogo-brasa .45s ease-in-out infinite alternate; }
@keyframes na-fogo-brasa { from { transform: scale(.8); } to { transform: scale(1.25); } }
.contagem.fim .na-fogo .brasa { opacity: 0; }
.contagem .na-fogo .fumaca { opacity: 0; transition: opacity .8s; }
.contagem .na-fogo svg[data-s="4"] .fumaca { opacity: .3; } .contagem .na-fogo svg[data-s="3"] .fumaca { opacity: .5; }
.contagem .na-fogo svg[data-s="2"] .fumaca { opacity: .65; } .contagem .na-fogo svg[data-s="1"] .fumaca { opacity: .8; }
.contagem .na-fogo .fumaca path { fill: none; stroke: #b9b2a8; stroke-width: 1.6; stroke-linecap: round; animation: na-fogo-fumo 2.1s ease-out var(--d) infinite; }
@keyframes na-fogo-fumo { from { opacity: .9; transform: translateY(0) scaleX(1); } to { opacity: 0; transform: translateY(-16px) scaleX(1.8); } }
.contagem .na-fogo .fogueira { transform: scale(0); transform-origin: 0 0; }
.contagem.fim .na-fogo .fogueira { animation: na-fogo-pega .5s cubic-bezier(.2, 1.5, .4, 1) .15s both; filter: drop-shadow(0 0 4px #ff9a2a); }
@keyframes na-fogo-pega { from { transform: scale(0); } to { transform: scale(1.25); } }
.contagem .na-fogo .ch { transform-origin: 0 0; animation: na-fogo-chama .16s ease-in-out infinite alternate; }
.contagem .na-fogo .ch.meio { animation-duration: .13s; animation-delay: -.05s; } .contagem .na-fogo .ch.miolo { animation-duration: .11s; }
@keyframes na-fogo-chama { from { transform: scale(.94, .9) skewX(-4deg); } to { transform: scale(1.04, 1.08) skewX(4deg); } }
.contagem .na-fogo .fora { fill: #f7941d; } .contagem .na-fogo .meio { fill: #ffc23d; } .contagem .na-fogo .miolo { fill: #fff3b0; }

/* 9. Desova dos corais */
.contagem .na-cor .raios-l path { fill: #bfe0ff; opacity: .05; animation: na-cor-raio 6s ease-in-out calc(var(--k) * -2s) infinite alternate; }
@keyframes na-cor-raio { from { opacity: .02; } to { opacity: .08; } }
.contagem .na-cor .plancton circle { fill: #cfe6ff; opacity: .5; animation: na-cor-plancton 6s ease-in-out var(--d) infinite alternate; }
@keyframes na-cor-plancton { from { transform: translate(0, 0); } to { transform: translate(5px, -4px); } }
.contagem .na-cor .peixe { fill: #5d7a92; opacity: .55; animation: na-cor-peixe var(--t) linear var(--d) infinite; }
@keyframes na-cor-peixe { to { transform: translateX(280px); } }
.contagem .na-cor .cerebro { fill: #6b5a72; } .contagem .na-cor .cerebro.b { fill: #7a6a52; } .contagem .na-cor .cerebro.c { fill: #5f6f62; }
.contagem .na-cor .sulco { fill: none; stroke: #3e3248; stroke-width: .7; opacity: .7; }
.contagem .na-cor .galhos { fill: none; stroke: #8a7a62; stroke-width: 3.4; stroke-linecap: round; stroke-linejoin: round; }
.contagem .na-cor .galhos.b { stroke: #7d6680; stroke-width: 2.8; }
.contagem .na-cor .mesa { fill: #6e7d5e; } .contagem .na-cor .mesa-pe { fill: #55624a; }
.contagem .na-cor .pilar { fill: #7c6d5c; }
.contagem .na-cor .pacotes circle { fill: #ff9ec0; transform-box: fill-box; transform-origin: center; transform: scale(0); }
.contagem .na-cor .colonia.pronta .pacotes circle { transform: none; filter: drop-shadow(0 0 1.2px #ff7aa8); }
.contagem .na-cor .colonia.nova .pacotes circle { animation: na-cor-aparece .5s cubic-bezier(.2, 1.6, .4, 1) both; }
.contagem .na-cor .colonia.nova .pacotes circle:nth-child(odd) { animation-delay: .1s; }
.contagem .na-cor .colonia.nova .pacotes circle:nth-child(3n) { animation-delay: .2s; }
@keyframes na-cor-aparece { from { transform: scale(0); } to { transform: none; } }
.contagem.ultimos .na-cor .colonia.pronta:not(.nova) .pacotes circle { animation: na-cor-pulsa .4s ease-in-out infinite alternate; }
@keyframes na-cor-pulsa { from { transform: scale(.85); } to { transform: scale(1.3); } }
.contagem.fim .na-cor .pacotes circle { animation: na-some .3s .1s both; }
.contagem .na-cor .ovulo { fill: #ffb0c8; opacity: 0; }
.contagem.fim .na-cor .ovulo { animation: na-cor-sobe var(--t) cubic-bezier(.25, .6, .45, 1) var(--d) both; }
@keyframes na-cor-sobe { from { opacity: 0; transform: translate(0, 0); } 8% { opacity: 1; } 70% { opacity: .9; }
  to { opacity: 0; transform: translate(var(--dx), var(--dy)); } }
.contagem .na-cor .num { font-size: 40px; filter: drop-shadow(0 0 4px #5b8fd0); }

/* 10. Geodo de ametista */
.contagem .na-geo .camada-g { fill: #0d0b12; transition: fill .9s ease-out .15s; }
.contagem .na-geo .faixa { fill: none; stroke: transparent; stroke-width: .6; transition: stroke .9s .3s; }
.contagem .na-geo .oco { fill: #0d0b12; }
.contagem .na-geo svg:is([data-s="6"], [data-s="5"], [data-s="4"], [data-s="3"], [data-s="2"], [data-s="1"], [data-s="0"]) .agata1 { fill: #6f7f99; }
.contagem .na-geo svg:is([data-s="5"], [data-s="4"], [data-s="3"], [data-s="2"], [data-s="1"], [data-s="0"]) .agata2 { fill: #d6dde8; }
.contagem .na-geo svg:is([data-s="4"], [data-s="3"], [data-s="2"], [data-s="1"], [data-s="0"]) .agata3 { fill: #93a6c2; }
.contagem .na-geo svg:is([data-s="6"], [data-s="5"], [data-s="4"], [data-s="3"], [data-s="2"], [data-s="1"], [data-s="0"]) .faixa[data-k="0"],
.contagem .na-geo svg:is([data-s="5"], [data-s="4"], [data-s="3"], [data-s="2"], [data-s="1"], [data-s="0"]) .faixa[data-k="1"],
.contagem .na-geo svg:is([data-s="4"], [data-s="3"], [data-s="2"], [data-s="1"], [data-s="0"]) .faixa[data-k="2"] { stroke: #ffffff66; }
.contagem .na-geo .cristal { transform-origin: 0 0; transform: scaleY(0); transition: transform .8s cubic-bezier(.3, 1.2, .5, 1) .1s; }
.contagem .na-geo svg[data-s="3"] .cristal { transform: scaleY(.38); } .contagem .na-geo svg[data-s="2"] .cristal { transform: scaleY(.68); }
.contagem .na-geo svg[data-s="1"] .cristal { transform: scaleY(.9); } .contagem .na-geo svg[data-s="0"] .cristal { transform: none; }
.contagem .na-geo .quartzo.d { fill: #a9a3b8; }
.contagem .na-geo .ametista.d { fill: #4a2178; }
.contagem .na-geo .roxo { opacity: 0; transition: opacity .9s .2s; }
.contagem .na-geo svg[data-s="3"] .roxo { opacity: .12; } .contagem .na-geo svg[data-s="2"] .roxo { opacity: .6; }
.contagem .na-geo svg[data-s="1"] .roxo { opacity: .88; } .contagem .na-geo svg[data-s="0"] .roxo { opacity: 1; }
.contagem .na-geo .reflexo { opacity: 0; }
.contagem.fim .na-geo .reflexo { animation: na-geo-luz 1.3s ease-in-out .2s both; }
@keyframes na-geo-luz { from { opacity: 1; transform: translateX(20px) skewX(-20deg); } to { opacity: 1; transform: translateX(240px) skewX(-20deg); } }
.contagem .na-geo .brilho-c { fill: #fff; opacity: 0; transform-box: fill-box; transform-origin: center; }
.contagem.fim .na-geo .brilho-c { animation: na-geo-brilho .7s ease-out var(--d) both; filter: drop-shadow(0 0 2px #e6ccff); }
@keyframes na-geo-brilho { from { opacity: 0; transform: scale(0) rotate(0); } 40% { opacity: 1; transform: scale(1.3) rotate(30deg); } to { opacity: 0; transform: scale(.4) rotate(60deg); } }
.contagem .na-geo .num { font-size: 32px; filter: drop-shadow(0 0 2px #000) drop-shadow(0 0 4px #000); }
.contagem .na-geo .leg { font-size: 7px; fill: #d9c6f5; }
.contagem.fim .na-geo .leg { fill: #FFD100; font-size: 9px; }

@media (prefers-reduced-motion: reduce) {
  .contagem .na *, .contagem .na *::before { animation-duration: .01s !important; animation-iteration-count: 1 !important; transition: none !important; }
}`;

return { CSS, CENAS: [
    { nome: "Morcego", sub: "Mamíferos", ...morcego },
    { nome: "João-de-barro", sub: "Aves, Répteis e Anfíbios", ...joao },
    { nome: "Tartarugas-marinhas", sub: "Aves, Répteis e Anfíbios", ...tartarugas },
    { nome: "Baleia-jubarte", sub: "Vida Marinha", ...jubarte },
    { nome: "Metamorfose", sub: "Insetos e Invertebrados", ...borboleta },
    { nome: "Flor-de-coco", sub: "Plantas e Fungos", ...fungos },
    { nome: "Escavação", sub: "Dinossauros e Fósseis", ...fossil },
    { nome: "Fogo na caverna", sub: "Evolução Humana", ...fogo },
    { nome: "Desova dos corais", sub: "Ecossistemas e Ambientes Extremos", ...corais },
    { nome: "Geodo de ametista", sub: "Geologia e História da Terra", ...geodo },
] };
})();

// ---- Artes e Pensamento (2026-11-27): a pincelada (abaixo, em ESTILOS) e oito cenas com som próprio
// (arena-suspense.js, "Artes e Pensamento|1" a "|8"), uma por subtema (Religiões ficou de fora: História já tem a cena das
// religiões do mundo), sorteadas como as de História: cordel, Dom Quixote, A noite estrelada, Catedral de Brasília, a
// Quinta de Beethoven, os três sinais do teatro, Ícaro e a caverna de Platão. Vieram do protótipo em
// prototipos/contagem_artes/ (cenas.js), num bloco à parte, com nomes só dele (badge e rot daqui são os de Artes e
// Pensamento) e o CSS em CSS_ARTES (prefixo ar-). Cada svg leva o segundo em data-s, e o CSS desenha o estado a partir
// dele.
const { CENAS: ARTES, CSS: CSS_ARTES } = (() => {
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
// No segundo seguinte, a capa voa para o cordão e fica presa num prendedor, ao lado das outras. No zero, a capa diz
// FIM, como a última página dos folhetos, e os sete balançam no cordão.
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
  </svg></div>`, /class="folheto" data-k="(\d)"/g, (m, k) => `class="folheto${+k < 6 - s ? " pendurado" : ""}${+k === 6 - s ? " chega" : ""}" data-k="${k}"`),
  texto: s => s === 0 ? "FIM" : s,
  depois: (c, s) => {
    const svg = marcar(c, s);
    svg.querySelectorAll(".folheto").forEach(g => { const k = +g.dataset.k; g.classList.toggle("pendurado", k < 6 - s); g.classList.toggle("chega", k === 6 - s); });
  },
};

// ---------------------------------------------------------------- 2. Dom Quixote e os moinhos
// La Mancha, à tarde. Dom Quixote, em Rocinante e de lança em riste, galopa para o moinho achando que é um gigante; Sancho
// Pança vem atrás, no burro. Ele chega mais perto a cada segundo; nos três
// últimos, o vento aperta e as pás giram mais depressa. No zero, a lança bate na pá, quebra, e o cavaleiro sai voando.
// O número está no sol.
const X_QUI = { 7: 22, 6: 38, 5: 54, 4: 70, 3: 88, 2: 106, 1: 124, 0: 124 };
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
    <text class="grito" x="150" y="40" text-anchor="middle">PLAFT!</text>
  </svg></div>`,
  depois: (c, s) => { marcar(c, s); c.querySelector(".ar-qui .dupla").style.transform = tQui(s); },
};

// ---------------------------------------------------------------- 3. A noite estrelada
// A tela em branco ganha um pedaço do quadro por segundo, em pinceladas curtas, como Van Gogh pintava: o céu, as colinas,
// a vila, a igreja, o redemoinho, as estrelas e, no 1, o cipreste. A lua, com o número, está lá desde o começo. No zero,
// o céu gira, as estrelas pulsam e o cipreste balança.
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
  </svg></div>`, /class="el( cipreste)?" data-k="(\d)"/g, (m, c, k) => `class="el${c || ""}${s === 0 || +k < 7 - s ? " feita" : ""}${s > 0 && +k === 7 - s ? " nova" : ""}" data-k="${k}"`),
  depois: (c, s) => {
    const svg = marcar(c, s);
    svg.querySelectorAll(".el").forEach(g => { const k = +g.dataset.k; g.classList.toggle("feita", s === 0 || k < 7 - s); g.classList.toggle("nova", s > 0 && k === 7 - s); });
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
  </svg></div>`, /class="col ([a-z]+)" data-o="(\d+)"/g, (m, l, o) => { const antes = CONT_CAT[s + 1], agora = CONT_CAT[s], nova = s > 0 && +o >= antes && +o < agora;
    return `class="col ${l}${s === 0 || +o < antes ? " feita" : ""}${nova ? " nova" : ""}"${nova ? ` style="--d:${((+o - antes) * .24).toFixed(2)}s"` : ""} data-o="${o}"`; }),
  depois: (c, s) => {
    const svg = marcar(c, s), antes = CONT_CAT[s + 1], agora = CONT_CAT[s];
    svg.querySelectorAll(".col").forEach(p => { const o = +p.dataset.o, nova = s > 0 && o >= antes && o < agora;
      p.classList.toggle("feita", s === 0 || o < antes); p.classList.toggle("nova", nova);
      if (nova) p.style.setProperty("--d", ((o - antes) * .24).toFixed(2) + "s"); });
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
  </svg></div>`;
    const caixa = document.createElement("div"); caixa.innerHTML = html; classesPlateia(caixa.querySelector("svg"), s); return caixa.innerHTML; },
  depois: (c, s) => { const svg = marcar(c, s); classesPlateia(svg, s); },
};

// ---------------------------------------------------------------- 7. Ícaro
// Pintado como num vaso grego de figuras negras: Dédalo e Ícaro fogem de Creta com asas de penas e cera. Ícaro sobe um
// pouco a cada segundo em direção ao sol (o número está no sol), e Dédalo segue embaixo, voando pelo meio, como avisou.
// Nos três últimos, a cera derrete: pingam gotas e caem penas, e as asas encolhem. No zero, Ícaro cai no mar.
const ICA = { 7: [62, 90], 6: [76, 83], 5: [90, 76], 4: [105, 68], 3: [120, 60], 2: [135, 52], 1: [150, 45], 0: [150, 45] };
const tIca = s => `translate(${ICA[s][0]}px,${ICA[s][1]}px)`;
const tDed = s => `translate(${ICA[s][0] - 40}px,101px)`;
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
  </svg></div>`,
  depois: (c, s) => { marcar(c, s); c.querySelector(".ar-ica .icaro").style.transform = tIca(s); c.querySelector(".ar-ica .dedalo").style.transform = tDed(s); },
};

// ---------------------------------------------------------------- 8. A caverna de Platão
// A alegoria da caverna (A República, livro VII), em corte: lá no fundo, a fogueira; na frente dela, um muro, e atrás do
// muro passam pessoas levando objetos no alto; mais à frente, os prisioneiros acorrentados, que só veem a parede. A cada
// segundo, alguém passa levando um recorte do número, e a sombra dele, grande, desliza na parede: é o número da
// contagem. No zero, as correntes de um prisioneiro se soltam, ele se levanta e se vira, e a luz do sol entra pela boca
// da caverna.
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
  </svg></div>`,
  depois: (c, s) => { const svg = marcar(c, s); svg.querySelector(".recorte .mini").textContent = s; },
};

const CSS = `
/* ---- Artes e Pensamento: as oito cenas (prefixo ar-). O estado de cada segundo sai do data-s do svg. */
.contagem .ar svg { display: block; overflow: visible; width: calc(50 * var(--u)); max-width: 92vw; height: auto; }
.contagem .ar .num { font-weight: 900; fill: #fff; transform-box: fill-box; transform-origin: center; animation: ct-pulso 1s ease-out both; }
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

@media (prefers-reduced-motion: reduce) {
  .contagem .ar *, .contagem .ar *::before { animation-duration: .01s !important; animation-iteration-count: 1 !important; transition: none !important; }
}`;

return { CSS, CENAS: [
    { nome: "Cordel na feira", sub: "Literatura Brasileira", ...cordel },
    { nome: "Dom Quixote e os moinhos", sub: "Literatura Mundial", ...quixote },
    { nome: "A noite estrelada", sub: "Pintura", ...noite },
    { nome: "Catedral de Brasília", sub: "Escultura e Arquitetura", ...catedral },
    { nome: "A Quinta de Beethoven", sub: "Música Clássica", ...beethoven },
    { nome: "Os três sinais", sub: "Teatro e Ópera", ...teatro },
    { nome: "Ícaro", sub: "Mitologia", ...icaro },
    { nome: "A caverna de Platão", sub: "Filosofia", ...caverna },
] };
})();

// ---- História (2026-11-27): cinco cenas novas com som próprio (arena-suspense.js, "História|5" a "|9"), somadas às
// cinco de cima e sorteadas com elas: Aníbal nos Alpes, o cortejo de Tiradentes, a Independência, Canudos e Lampião,
// em ordem cronológica. Como as de cima, sempre em algarismos romanos (o zero é N), e sem legenda embaixo. Vieram do
// protótipo em prototipos/contagem_historia/ (cenas.js), num bloco à parte, com nomes só dele (badge, rot e romano daqui
// são os dele) e o CSS em CSS_HISTORIA (prefixo hx-). Cada svg leva o segundo em data-s, e o CSS desenha o estado a
// partir dele. Os romanos usam a Georgia do sistema.
const { CENAS: HISTORIA_NOVAS, CSS: CSS_HISTORIA } = (() => {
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

const CSS = `
/* ---- História: as cinco cenas novas (prefixo hx-). O estado de cada segundo sai do data-s do svg. */
.contagem .hx svg { display: block; overflow: visible; width: calc(50 * var(--u)); max-width: 92vw; height: auto; }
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

return { CSS, CENAS: [
    { nome: "Aníbal nos Alpes", sub: "Roma Antiga", ...anibal },
    { nome: "O cortejo de Tiradentes", sub: "História do Brasil", ...tiradentes },
    { nome: "Independência", sub: "História do Brasil", ...ipiranga },
    { nome: "Canudos", sub: "História do Brasil", ...canudos },
    { nome: "Lampião", sub: "História do Brasil", ...lampiao },
] };
})();

// Cada estilo: html(s, decorrido) monta a cena; texto(s) é o que vai no número (os romanos, na História); depois(caixa, s)
// faz o que mais muda a cada segundo. "decorrido" (em segundos) acerta as animações que duram a contagem toda, para quem
// a vê começar no meio (um celular que acabou de entrar).
const ESTILOS = {
  "": { html: s => `<div class="cena gigante">${rot}<div class="num">${s}</div></div>` },
  "Geografia": [{
    html: s => `<div class="cena geo">${badge("Geografia")}${rot}<div class="globo"><svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle class="mar" r="46"/>
      <line class="lat" x1="-35" x2="35" y1="-30" y2="-30"/><line class="lat" x1="-43.5" x2="43.5" y1="-15" y2="-15"/>
      <line class="lat" x1="-46" x2="46" y1="0" y2="0"/><line class="lat" x1="-43.5" x2="43.5" y1="15" y2="15"/>
      <line class="lat" x1="-35" x2="35" y1="30" y2="30"/>
      ${[0, -1, -2, -3].map(d => `<ellipse class="mer" rx="46" ry="46" style="animation-delay:${d}s"/>`).join("")}
      <path class="pino" d="M24 -40 c-5 0 -8 4 -8 8 c0 6 8 13 8 13 s8 -7 8 -13 c0 -4 -3 -8 -8 -8z"/>
    </svg><div class="num">${s}</div></div></div>` }, ...GEOGRAFIA],
  "História": [...HISTORIA, ...HISTORIA_NOVAS],
  "Natureza": [{
    html: s => `<div class="cena nat">${badge("Natureza")}<div class="linha"><div class="numbox">${rot}<div class="num">${s}</div></div>
      <svg class="planta" viewBox="0 0 100 120" aria-hidden="true"><path class="solo" d="M4 112 Q50 103 96 112 L96 120 L4 120Z"/>
      <path class="caule" d="M50 112 C46 92 55 72 50 52 C46 38 52 26 50 14"/>${folhas}
      <g class="flor">${petalas}<circle cx="50" cy="13" r="4.5" fill="#FFD100"/></g></svg></div></div>` }, ...NATUREZA],
  "Artes e Pensamento": [{
    html: s => `<div class="cena arte">${badge("Artes e Pensamento")}${rot}<div class="moldura"><div class="tela"><div class="pincel"></div>
      <svg viewBox="0 0 100 75" aria-hidden="true"><text class="num" x="50" y="40" text-anchor="middle" dominant-baseline="central">${s}</text></svg>
      </div></div></div>`,
    depois: caixa => { const p = caixa.querySelector(".pincel"); p.replaceWith(p.cloneNode()); } }, ...ARTES],
  "Cotidiano": [{
    html: (s, decorrido) => `<div class="cena coti">${badge("Cotidiano")}${rot}<div class="relogio"><svg viewBox="-60 -66 120 128" aria-hidden="true">
      <circle class="corpo sino" cx="-31" cy="-44" r="12"/><circle class="corpo sino" cx="31" cy="-44" r="12"/>
      <line x1="-29" y1="40" x2="-38" y2="56" stroke="#E8412C" stroke-width="5" stroke-linecap="round"/>
      <line x1="29" y1="40" x2="38" y2="56" stroke="#E8412C" stroke-width="5" stroke-linecap="round"/>
      <circle class="corpo" r="46"/><circle class="mostrador" r="38"/>${marcasRelogio}
      <line class="ponteiro" x1="0" y1="0" x2="0" y2="-31"><animateTransform attributeName="transform" type="rotate" from="0 0 0"
        to="360 0 0" dur="${SEGUNDOS}s" begin="${(-decorrido).toFixed(2)}s" fill="freeze"/></line><circle r="2.6" fill="#FFD100"/></svg>
      <div class="num">${s}</div></div></div>` }, ...COTIDIANO],
  "Ciências": [atomo, ...CIENCIAS],
  "Entretenimento": ENTRETENIMENTO,
  "Esportes": ESPORTES,
};
// Para a galeria (contagens.html): cada tema ("" é o sem tema) e quantas cenas ele tem; "Qualquer", as roletas.
export const CENAS = { ...Object.fromEntries(Object.entries(ESTILOS).map(([t, e]) => [t, [].concat(e).length])),
                       "Qualquer": QUANTAS_ROLETAS };

// Liga a contagem a um elemento da página (vazio, com hidden). mostrar(tema, ms, total, chave) desenha "faltam ms" com a
// animação do tema (com várias, a sorteada pela chave: um número igual em todos os aparelhos) e devolve o número de segundos quando ele acaba de mudar (para tocar o som do segundo), ou null;
// esconder() some. Com qualquer = true (a próxima posição da sequência é ★ Qualquer) e um dos oito temas, a animação é
// uma das roletas, que para nesse tema; ela é desenhada a cada quadro (requestAnimationFrame), pelo tempo que falta.
export function criarContagem(caixa) {
  instalarCss();
  let atual = null, cenaAtual = null, segundos = null;
  let roleta = null;  // a roleta à mostra: {k, plano, canvas, fim (o zero, em performance.now()), total, raf}
  const tempoRoleta = () => roleta.total - (roleta.fim - performance.now()) / 1000;
  function laco() {
    if (!roleta) return;
    desenharRoleta(roleta.canvas, roleta.k, roleta.plano, tempoRoleta(), roleta.total);
    roleta.raf = requestAnimationFrame(laco);
  }
  function pararRoleta() {
    if (roleta) cancelAnimationFrame(roleta.raf);
    roleta = null;
  }
  return {
    mostrar(tema, ms, total, chave = 0, cena = null, qualquer = false) {
      const s = Math.max(0, Math.ceil(ms / 1000));
      const comRoleta = qualquer && tema in CORES;
      let e = null, i, id;
      if (comRoleta) {
        i = cena != null ? Math.min(cena, QUANTAS_ROLETAS - 1) : Math.floor(aleatorio(chave)() * QUANTAS_ROLETAS);
        id = `Qualquer|${i}|${tema}|${chave}`;
      } else {
        const lista = [].concat(ESTILOS[tema] || ESTILOS[""]);
        i = cena != null ? Math.min(cena, lista.length - 1)  // a galeria (contagens.html) escolhe a cena
          : lista.length > 1 ? Math.floor(aleatorio(chave)() * lista.length) : 0;
        e = lista[i]; id = `${tema}|${i}`;
      }
      if (id !== atual || caixa.hidden) {
        atual = id;
        cenaAtual = comRoleta ? `Qualquer|${i}` : id;
        segundos = s;
        pararRoleta();
        const decorrido = Math.max(0, total - ms / 1000);
        caixa.className = "contagem";
        caixa.style.setProperty("--atraso", `${(-decorrido).toFixed(2)}s`);
        caixa.innerHTML = comRoleta ? `<div class="cena roleta"><canvas aria-hidden="true"></canvas></div>` : e.html(s, decorrido);
        caixa.hidden = false;
        if (comRoleta) {
          roleta = { k: i, plano: planejarRoleta(i, chave, tema), canvas: caixa.querySelector("canvas"),
                     fim: performance.now() + ms, total, raf: 0 };
          laco();
        }
        caixa.classList.toggle("ultimos", s <= 3);
        caixa.classList.toggle("fim", s === 0);
        caixa.setAttribute("aria-label", `Próxima pergunta em ${s} segundos`);
        return s;
      }
      // A roleta anda pelo relógio dela; só se acerta se o da página se afastar (mais de 80 ms).
      if (roleta && ms > 0 && Math.abs(performance.now() + ms - roleta.fim) > 80) roleta.fim = performance.now() + ms;
      if (s === segundos) return null;
      segundos = s;
      if (!roleta) {
        // O número é trocado por um novo a cada segundo, o que recomeça o pulso dele (e, na pincelada, a pintura).
        const num = caixa.querySelector(".num"), novo = num.cloneNode(true);
        novo.textContent = e.texto ? e.texto(s) : s;
        num.replaceWith(novo);
        e.depois?.(caixa, s);
      }
      caixa.classList.toggle("ultimos", s <= 3);
      caixa.classList.toggle("fim", s === 0);  // o zero: gol, buzina, luzes verdes, carro arrancando
      caixa.setAttribute("aria-label", `Próxima pergunta em ${s} segundos`);
      return s;
    },
    // A cena à mostra ("tema|n", como "Esportes|0", ou "Qualquer|n" nas roletas), ou null: escolhe o som próprio dela
    // (arena-suspense.js).
    get cena() { return caixa.hidden ? null : cenaAtual; },
    // A roleta à mostra ({cena, plano, t}: o plano dela e os segundos desde o começo da contagem), ou null: o som dela
    // segue o plano (arena-suspense.js).
    get roleta() { return roleta && !caixa.hidden ? { cena: cenaAtual, plano: roleta.plano, t: tempoRoleta() } : null; },
    esconder() {
      pararRoleta();
      if (caixa.hidden) return;
      caixa.hidden = true;
      caixa.innerHTML = "";
      atual = null;
      cenaAtual = null;
      segundos = null;
    },
  };
}
