// Ranking geral da Arena (2026-11-30): só as contas Google. Cada uma tem um documento público, ranking/{uid}, com o
// último nick, o avatar e a cor usados numa partida (os do perfil, perfis/{uid}) e os totais: respostas, acertos, a soma
// dos tempos, os números por tema, as partidas e as vitórias.
//
// Quem soma é o próprio celular, e as regras do Firestore conferem cada soma: ela vai no mesmo lote que uma marca nova
// em perfis/{uid}/ranking ("codigo_n" para uma resposta, "codigo" para a partida, "codigo_vitoria" para a vitória), e os
// números têm de bater com o registro da resposta (perfis/{uid}/respostas), que as regras já conferem com a partida.
// Assim nada conta duas vezes, e o que o jogador fez antes de ligar a conta Google (com o mesmo id) entra na primeira
// sincronização. A vitória só conta em partida terminada com pelo menos 2 jogadores na última rodada.

import { collection, doc, getDoc, getDocs, setDoc, updateDoc, writeBatch, increment, serverTimestamp, query, where,
         getCountFromServer, FieldPath, Timestamp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
import { db } from "./arena-comum.js";
import { conta, lerPerfil, lerRegistros } from "./arena-conta.js";

const DIA = 864e5;
const JANELA = 8 * DIA;  // uma partida pode durar até 7 dias: a vitória é procurada nas partidas jogadas nesse prazo
const docRanking = uid => doc(db, "ranking", uid);
const marca = (uid, id) => doc(db, "perfis", uid, "ranking", id);
const comGoogle = uid => { const c = conta(); return Boolean(c?.google && c.uid === uid); };
const msDe = t => t?.toMillis?.() ?? 0;

// O estado do jogador nesta página: o documento do ranking (undefined antes de ler, null se não existe), as marcas
// conhecidas e se já foram lidas todas. Uma operação de cada vez (a fila), para os lotes não se atropelarem.
let estado = null;
function comEstado(uid, f) {
  if (estado?.uid !== uid) estado = { uid, doc: undefined, marcas: new Set(), todas: false, fila: Promise.resolve() };
  const e = estado;
  e.fila = e.fila.then(() => f(e)).catch(err => console.warn("Ranking:", err?.code || err));
  return e.fila;
}

async function lerDoc(e) {
  if (e.doc === undefined) {
    const s = await getDoc(docRanking(e.uid));
    e.doc = s.exists() ? s.data() : null;
  }
  return e.doc;
}

// O nick, o avatar e a cor; sem documento, cria o do jogador, zerado.
async function gravarNick(e, { nome, avatar, tema }) {
  const nick = Object.fromEntries(Object.entries({ nome, avatar, tema }).filter(([, v]) => typeof v === "string" && v));
  if (!nick.nome) return;
  const d = await lerDoc(e);
  if (d && Object.keys(nick).every(k => d[k] === nick[k])) return;
  try {
    if (d) await updateDoc(docRanking(e.uid), { ...nick, atualizado_em: serverTimestamp() });
    else await setDoc(docRanking(e.uid), { ...nick, respondidas: 0, acertos: 0, ms: 0, temas: {}, partidas: 0, vitorias: 0,
                                          atualizado_em: serverTimestamp() });
  } catch (err) { e.doc = undefined; throw err; }  // outro aparelho criou o documento antes: lê de novo na próxima
  e.doc = d ? Object.assign(d, nick) : { ...nick, respondidas: 0, acertos: 0, ms: 0, temas: {}, partidas: 0, vitorias: 0 };
}

// Uma resposta: os totais, o tema e, se for a primeira desta partida, a partida.
async function somarResposta(e, r) {
  const id = `${r.partida}_${r.n}`;
  if (e.marcas.has(id) || !Number.isInteger(r.ms) || typeof r.tema !== "string") return;
  let novaPartida = !e.marcas.has(r.partida);
  if (novaPartida && !e.todas) novaPartida = !(await getDoc(marca(e.uid, r.partida))).exists();
  const um = r.acertou ? 1 : 0;
  const lote = writeBatch(db);
  lote.update(docRanking(e.uid), "respondidas", increment(1), "acertos", increment(um), "ms", increment(r.ms),
    new FieldPath("temas", r.tema, "n"), increment(1), new FieldPath("temas", r.tema, "a"), increment(um),
    "partidas", increment(novaPartida ? 1 : 0), "ultima", id, "atualizado_em", serverTimestamp());
  lote.set(marca(e.uid, id), { em: serverTimestamp() });
  if (novaPartida) lote.set(marca(e.uid, r.partida), { em: serverTimestamp() });
  await lote.commit();
  e.marcas.add(id).add(r.partida);
  if (e.doc) {
    e.doc.respondidas++; e.doc.acertos += um; e.doc.ms += r.ms; e.doc.partidas += novaPartida ? 1 : 0;
    const t = e.doc.temas[r.tema] ||= { n: 0, a: 0 };
    t.n++; t.a += um;
  }
}

// A vitória numa partida. Devolve true quando a partida já está decidida (somada ou não), e false quando ainda pode
// mudar: a partida não terminou, ou o histórico da última rodada revelada ainda não chegou. A partida pode acabar com
// uma pergunta aberta (2026-12-01: alguém saiu, ou a tela levou um peão à Chegada): aí vale a rodada anterior.
async function somarVitoria(e, codigo) {
  const id = codigo + "_vitoria";
  if (e.marcas.has(id)) return true;
  const p = (await getDoc(doc(db, "partidas", codigo))).data();
  if (!p || p.modo !== "arena") return true;
  if (!p.fim || !p.rodada) return false;
  if (!(p.vencedores || []).includes(e.uid)) return true;
  if (!e.todas && (await getDoc(marca(e.uid, id))).exists()) { e.marcas.add(id); return true; }
  const n = (p.rodada.fase ?? "revelada") === "revelada" ? p.rodada.n : p.rodada.n - 1;
  if (n < 1) return true;  // acabou antes de alguma resposta aparecer: não vale vitória
  const ultima = await getDoc(doc(db, "partidas", codigo, "rodadas", String(n)));
  if (!ultima.exists()) return false;
  if ((ultima.data().jogadores || 0) < 2) return true;  // partida de um jogador só não vale vitória
  const lote = writeBatch(db);
  lote.update(docRanking(e.uid), { vitorias: increment(1), ultima_vitoria: codigo, atualizado_em: serverTimestamp() });
  lote.set(marca(e.uid, id), { em: serverTimestamp() });
  await lote.commit();
  e.marcas.add(id);
  if (e.doc) e.doc.vitorias++;
  return true;
}

// As partidas já conferidas para a vitória ficam guardadas no aparelho, para não ler as mesmas de novo.
const chaveConferidas = uid => "mestre2.ranking.conferidas." + uid;
function lerConferidas(uid) {
  try { return new Set(JSON.parse(localStorage.getItem(chaveConferidas(uid)) || "[]")); } catch { return new Set(); }
}
function guardarConferidas(uid, conjunto) {
  try { localStorage.setItem(chaveConferidas(uid), JSON.stringify([...conjunto].slice(-500))); } catch {}
}

async function sincronizar(e, { registros = null, vitorias = true } = {}) {
  const perfil = await lerPerfil(e.uid);
  if (perfil) await gravarNick(e, perfil);
  const d = await lerDoc(e);
  if (!d) return;  // nunca entrou numa partida da Arena: ainda não tem nick
  // Respostas: só relê tudo quando o número de registros não bate com o do ranking.
  let regs = registros;
  if (regs ? regs.length === d.respondidas
           : (await getCountFromServer(collection(db, "perfis", e.uid, "respostas"))).data().count === d.respondidas) {
    if (!vitorias) return;
  } else {
    regs ||= await lerRegistros(e.uid);
    if (!e.todas) {
      (await getDocs(collection(db, "perfis", e.uid, "ranking"))).forEach(m => e.marcas.add(m.id));
      e.todas = true;
    }
    const faltam = regs.filter(r => !e.marcas.has(`${r.partida}_${r.n}`)).sort((x, y) => msDe(x.em) - msDe(y.em));
    for (const r of faltam) {
      try { await somarResposta(e, r); }
      catch (err) { console.warn("Ranking: a resposta", r.partida, r.n, "não foi somada:", err?.code || err); }
    }
  }
  if (!vitorias) return;
  // Vitórias que o celular não somou na hora: nas partidas dos registros, ou nas dos últimos dias.
  regs ||= (await getDocs(query(collection(db, "perfis", e.uid, "respostas"),
    where("em", ">=", Timestamp.fromMillis(Date.now() - JANELA))))).docs.map(x => x.data());
  const ultimaResposta = new Map();
  for (const r of regs) ultimaResposta.set(r.partida, Math.max(ultimaResposta.get(r.partida) || 0, msDe(r.em)));
  const conferidas = lerConferidas(e.uid);
  for (const [codigo, quando] of ultimaResposta) {
    if (conferidas.has(codigo)) continue;
    try {
      if ((await somarVitoria(e, codigo)) || quando < Date.now() - JANELA) conferidas.add(codigo);
    } catch (err) { console.warn("Ranking: a vitória em", codigo, "não foi somada:", err?.code || err); }
  }
  guardarConferidas(e.uid, conferidas);
}

// ---------------------------------------------------------------- o que as páginas usam

// Põe o ranking do jogador em dia: o nick (o do perfil), as respostas que faltam e, com "vitorias", as vitórias que
// faltam. "registros": os do jogador, se a página já os leu. Não faz nada sem a conta Google; nunca falha.
export function sincronizarRanking(uid, opcoes = {}) {
  if (!comGoogle(uid)) return Promise.resolve();
  return comEstado(uid, e => sincronizar(e, opcoes));
}

// Uma resposta que o celular acabou de registrar (registrarRespostas, em arena-conta.js).
export function somarAoRanking(uid, registro) {
  if (!comGoogle(uid)) return Promise.resolve();
  return comEstado(uid, async e => {
    if (await lerDoc(e)) await somarResposta(e, registro);
    else await sincronizar(e, { vitorias: false });  // sem documento ainda: cria e soma tudo
  });
}

// A vitória que o celular acabou de ver. O histórico da última rodada chega um pouco depois do fim: tenta por ~15 s.
export function somarVitoriaAoRanking(uid, codigo) {
  if (!comGoogle(uid)) return Promise.resolve();
  return comEstado(uid, async e => {
    if (!(await lerDoc(e))) return;
    for (let i = 0; i < 6; i++) {
      if (await somarVitoria(e, codigo)) return;
      await new Promise(ok => setTimeout(ok, 2500));
    }
  });
}

// Todos os jogadores do ranking que já responderam alguma pergunta: {id, nome, avatar, tema, respondidas, acertos, ms,
// temas, partidas, vitorias, atualizado_em}.
export async function lerRanking() {
  const s = await getDocs(collection(db, "ranking"));
  return s.docs.map(d => ({ id: d.id, ...d.data() })).filter(j => j.respondidas > 0);
}

// A ordem do ranking: mais acertos; no empate, a maior porcentagem de acertos, depois o menor tempo médio. Com a
// posição de cada um ("posicao"), igual para quem empata em tudo.
export function ordenarRanking(lista) {
  const chave = j => [-j.acertos, -j.acertos / j.respondidas, j.ms / j.respondidas];
  const comparar = (x, y) => { const a = chave(x), b = chave(y); return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; };
  const ordem = [...lista].sort((x, y) => comparar(x, y) || String(x.nome).localeCompare(String(y.nome), "pt-BR"));
  ordem.forEach((j, i) => { j.posicao = i && !comparar(ordem[i - 1], j) ? ordem[i - 1].posicao : i + 1; });
  return ordem;
}
