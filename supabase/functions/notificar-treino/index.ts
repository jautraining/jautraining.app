// Jau Training · Edge Function "notificar-treino"
// Avisa o celular do PERSONAL quando um aluno conclui um treino (notificação + número no ícone do app).
// - Chamada pelo banco (gatilho em public.logs) com {id} do treino novo.
// - Chamada pelo banco (gatilho em public.assessments) com {asm: id} quando o aluno manda anamnese ou fotos.
// - Chamada todo dia às 10h pelo agendador com {action: 'diario'}: planos que vencem em 5 e 2 dias e fichas novas (5 dias antes, na véspera, no dia e 1 dia atrasada).
// - O app do personal chama com {action: 'key'} (pega a chave pública) e {action: 'test'} (notificação de teste).
// Sem bibliotecas externas: criptografia do Web Push (RFC 8291/8292) feita com WebCrypto.
// As chaves do Web Push são criadas sozinhas na primeira vez e ficam na tabela push_config (só o servidor lê).

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRV = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SUBJECT = 'https://jautraining-app.pages.dev';
const CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS'};
const EFF: Record<number, string> = {1: 'muito leve', 2: 'leve', 3: 'normal', 4: 'pesado', 5: 'exaustivo'};

// ---------- utilidades ----------
const enc = new TextEncoder();
export function b64u(buf: ArrayBuffer | Uint8Array): string {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf); let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function unb64u(s: string): Uint8Array {
  const t = s.replace(/-/g, '+').replace(/_/g, '/'); const p = t + '='.repeat((4 - t.length % 4) % 4);
  const r = atob(p), out = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) out[i] = r.charCodeAt(i); return out;
}
function cat(...a: Uint8Array[]): Uint8Array { const n = a.reduce((x, y) => x + y.length, 0), o = new Uint8Array(n); let k = 0; a.forEach(x => { o.set(x, k); k += x.length; }); return o; }
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name: 'HKDF', hash: 'SHA-256', salt, info}, key, len * 8));
}

// ---------- chaves VAPID ----------
export async function newVapid(): Promise<{pub: string, priv: string}> {
  const kp = await crypto.subtle.generateKey({name: 'ECDSA', namedCurve: 'P-256'}, true, ['sign', 'verify']) as CryptoKeyPair;
  const raw = await crypto.subtle.exportKey('raw', kp.publicKey), jwk = await crypto.subtle.exportKey('jwk', kp.privateKey) as JsonWebKey;
  return {pub: b64u(raw), priv: jwk.d!};
}
export async function vapidAuth(endpoint: string, pub: string, priv: string): Promise<string> {
  const p = unb64u(pub);
  const key = await crypto.subtle.importKey('jwk', {kty: 'EC', crv: 'P-256', d: priv, x: b64u(p.slice(1, 33)), y: b64u(p.slice(33, 65)), ext: true}, {name: 'ECDSA', namedCurve: 'P-256'}, false, ['sign']);
  const head = b64u(enc.encode(JSON.stringify({typ: 'JWT', alg: 'ES256'})));
  const body = b64u(enc.encode(JSON.stringify({aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT})));
  const sig = await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, key, enc.encode(head + '.' + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${pub}`;
}

// ---------- criptografia do conteúdo (aes128gcm) ----------
export async function encrypt(payload: string, p256dh: string, auth: string): Promise<Uint8Array> {
  const ua = unb64u(p256dh), secret = unb64u(auth);
  const eph = await crypto.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, true, ['deriveBits']) as CryptoKeyPair;
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', ua, {name: 'ECDH', namedCurve: 'P-256'}, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: uaKey}, eph.privateKey, 256));
  const ikm = await hkdf(secret, shared, cat(enc.encode('WebPush: info\0'), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: nonce}, key, cat(enc.encode(payload), new Uint8Array([2]))));
  const rs = new Uint8Array([0, 0, 16, 0]);
  return cat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}
export async function sendPush(sub: {endpoint: string, p256dh: string, auth: string}, payload: string, keys: {pub: string, priv: string}): Promise<number> {
  const body = await encrypt(payload, sub.p256dh, sub.auth);
  const r = await fetch(sub.endpoint, {method: 'POST', body, headers: {
    'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', 'TTL': '86400', 'Urgency': 'high',
    'Authorization': await vapidAuth(sub.endpoint, keys.pub, keys.priv)}});
  return r.status;
}

// ---------- banco (REST com a chave de serviço, só aqui no servidor) ----------
async function rest(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${URL_}/rest/v1/${path}`, Object.assign({}, init, {headers: Object.assign({apikey: SRV, Authorization: `Bearer ${SRV}`, 'Content-Type': 'application/json'}, init.headers || {})}));
}
async function getKeys(): Promise<{pub: string, priv: string}> {
  let r = await (await rest('push_config?id=eq.1&select=pub,priv')).json();
  if (r[0]) return r[0];
  const k = await newVapid();
  await rest('push_config', {method: 'POST', headers: {Prefer: 'resolution=ignore-duplicates'}, body: JSON.stringify({id: 1, pub: k.pub, priv: k.priv})});
  r = await (await rest('push_config?id=eq.1&select=pub,priv')).json();
  return r[0];
}
async function countOf(path: string): Promise<number> {
  const r = await rest(path, {method: 'HEAD', headers: {Prefer: 'count=exact', Range: '0-0'}});
  const cr = r.headers.get('content-range') || '*/0'; return parseInt(cr.split('/')[1]) || 0;
}
// Número no ícone: treinos que chegaram depois da última vez que o personal abriu a aba Atividade.
async function unread(): Promise<number> {
  const r = (await (await rest('settings?key=eq.feedopen&select=value')).json())[0];
  if (r && typeof r.value === 'string') return countOf(`logs?select=id&created_at=gt.${encodeURIComponent(r.value)}`);
  return Math.max(0, (await countOf('logs?select=id')) - (await countOf('feed_seen?select=log_id')));
}
async function isPersonal(req: Request): Promise<boolean> {
  const auth = req.headers.get('Authorization') || ''; if (!auth.startsWith('Bearer ')) return false;
  const u = await fetch(`${URL_}/auth/v1/user`, {headers: {apikey: SRV, Authorization: auth}}); if (!u.ok) return false;
  const me = await u.json(); if (!me || !me.id) return false;
  const p = await (await rest(`profiles?id=eq.${me.id}&select=role`)).json();
  return !!(p[0] && p[0].role === 'personal');
}
function durTxt(s: number): string { const m = Math.round(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); }
export function message(name: string, d: any): {title: string, body: string} {
  if (d.cardioOnly) return {title: `${name} concluiu o cardio`, body: [d.title || 'Cardio', d.cardioCmt ? 'deixou uma observação' : ''].filter(Boolean).join(' · ')};
  return {title: `${name} concluiu o treino`, body: [d.title || 'Treino', d.dur ? durTxt(d.dur) : '', d.effort && EFF[d.effort] ? 'esforço ' + EFF[d.effort] : '', d.auto ? 'finalizado automaticamente' : ''].filter(Boolean).join(' · ')};
}
async function broadcast(note: Record<string, unknown>): Promise<number> {
  const keys = await getKeys();
  const subs = await (await rest('push_subs?select=endpoint,p256dh,auth')).json();
  let ok = 0;
  await Promise.all((subs || []).map(async (s: any) => {
    try {
      const st = await sendPush(s, JSON.stringify(note), keys);
      if (st === 404 || st === 410) await rest(`push_subs?endpoint=eq.${encodeURIComponent(s.endpoint)}`, {method: 'DELETE'});
      else if (st < 300) ok++;
    } catch (_) { /* um aparelho com problema não impede os outros */ }
  }));
  return ok;
}
// ---------- anamnese / fotos e renovações ----------
const RENOV_DIAS = [5, 2];
function todaySP(): string { return new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date()); }
function plusDays(iso: string, n: number): string { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function ddmm(iso: string): string { const [, m, d] = iso.split('-'); return d + '/' + m; }
const WK = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
function wk(iso: string): string { return WK[new Date(iso + 'T12:00:00Z').getUTCDay()] + ', ' + ddmm(iso); }
async function once(key: string): Promise<boolean> {  // true só na primeira vez que a chave é usada
  const ins = await rest('push_sent', {method: 'POST', headers: {Prefer: 'resolution=ignore-duplicates,return=representation'}, body: JSON.stringify({log_id: key})});
  return ins.ok && (await ins.json()).length > 0;
}
export async function asmNote(id: string): Promise<Record<string, unknown> | null> {
  const a = (await (await rest(`assessments?id=eq.${encodeURIComponent(id)}&select=id,kind,email,student_id,data,created_at`)).json())[0];
  if (!a || Date.now() - new Date(a.created_at).getTime() > 15 * 60 * 1000) return null;
  if (!(await once('asm-' + a.id))) return null;
  let name = ((a.data && a.data.answers && a.data.answers.nome) || '').trim();
  if (!name){ const q = a.student_id ? `students?id=eq.${encodeURIComponent(a.student_id)}&select=data` : a.email ? `students?email=eq.${encodeURIComponent(a.email)}&select=data` : '';
    const st = q ? (await (await rest(q)).json())[0] : null; name = ((st && st.data && st.data.name) || a.email || 'Um aluno').trim(); }
  const first = name.split(/\s+/)[0];
  return a.kind === 'fotos' ? {title: `${first} mandou fotos de avaliação`, body: 'Toque para ver no app.', tag: 'asm-' + a.id}
    : {title: `${first} respondeu a anamnese`, body: 'As respostas já estão no app.', tag: 'asm-' + a.id};
}
// Ficha nova: todo mês no DIA do vencimento do plano, ajustada para segunda (seg = no dia; ter = segunda anterior; qua a dom = segunda seguinte).
// Mesma regra do painel do app.
function trocaMon(iso: string): string { const w = new Date(iso + 'T12:00:00Z').getUTCDay(); return plusDays(iso, ({1: 0, 2: -1, 0: 1, 3: 5, 4: 4, 5: 3, 6: 2} as Record<number, number>)[w]); }
function trocaDates(planDue: string, hoje: string): string[] {
  const day = +planDue.slice(8, 10), [y, m] = hoje.split('-').map(Number), out: string[] = [];
  for (let k = -1; k <= 1; k++){ const d = new Date(Date.UTC(y, m - 1 + k, 1, 12)), dim = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0, 12)).getUTCDate();
    const iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(Math.min(day, dim)).padStart(2, '0')}`; out.push(trocaMon(iso)); }
  return out;
}
function lastChange(d: any): string { const a = [d.protoStart || ''].concat((d.protos || []).map((p: any) => p.to || '')).filter(Boolean).sort(); return a.length ? String(a[a.length - 1]).slice(0, 10) : ''; }
// Aviso diário (10h): plano vencendo em 5 e 2 dias + ficha nova 5 dias antes, na véspera, no dia e 1 dia atrasada. Um aviso por aluno, juntando os dois quando caem juntos.
export async function dailyRun(): Promise<number> {
  const hoje = todaySP(), sts = await (await rest('students?select=id,data')).json(); let n = 0;
  for (const s of (Array.isArray(sts) ? sts : [])){
    const d = s.data || {}, due = d.planDue; if (!due) continue;
    const first = ((d.name || 'Aluno').trim().split(/\s+/)[0]);
    // plano
    const pk = RENOV_DIAS.find(x => plusDays(hoje, x) === due);
    const plan = pk !== undefined && (await once(`ren-${s.id}-${due}-${pk}`)) ? pk : null;
    // ficha
    const last = lastChange(d), nextStart = d.next && d.next.start ? String(d.next.start).slice(0, 10) : '';
    let ficha: {T: string, k: number} | null = null;
    for (const T of trocaDates(due, hoje)){
      const lim = plusDays(T, -10); if ((last && last >= lim) || (nextStart && nextStart >= lim)) continue;
      const k = T === plusDays(hoje, 5) ? 5 : T === plusDays(hoje, 1) ? 1 : T === hoje ? 0 : T === plusDays(hoje, -1) ? -1 : null;
      if (k === null || (k < 0 && !last && !nextStart)) continue;
      if (await once(`ficha-${s.id}-${T}-${k}`)) { ficha = {T, k}; break; }
    }
    if (plan === null && !ficha) continue;
    const fTxt = ficha ? (ficha.k === 5 ? `a ficha nova é para ${wk(ficha.T)}` : ficha.k === 1 ? 'a ficha nova é para amanhã' : ficha.k === 0 ? 'a ficha nova é para hoje' : `a ficha está atrasada (era para ${wk(ficha.T)})`) : '';
    let note: {title: string, body: string};
    if (plan !== null && ficha) note = {title: `${first} · plano vence em ${plan} dias`, body: `Plano vence ${wk(due)} e ${fTxt}.`};
    else if (plan !== null) note = {title: `O plano de ${first} vence em ${plan} dias`, body: `Vencimento ${wk(due)}. Que tal mandar a mensagem de renovação?`};
    else if (ficha!.k === 5) note = {title: `A ficha nova de ${first} é para ${wk(ficha!.T)}`, body: 'Troca de protocolo do mês. Dá tempo de montar com calma.'};
    else if (ficha!.k === 1) note = {title: `A ficha nova de ${first} é para amanhã`, body: `Troca ${wk(ficha!.T)} e o protocolo novo ainda não está agendado.`};
    else if (ficha!.k === 0) note = {title: `A ficha nova de ${first} é para hoje`, body: 'O protocolo novo ainda não está agendado.'};
    else note = {title: `A ficha de ${first} está atrasada`, body: `A troca era ${wk(ficha!.T)} e o protocolo novo ainda não foi agendado.`};
    n += await broadcast({title: note.title, body: note.body, tag: `dia-${s.id}-${hoje}`});
  }
  return n;
}
export const renovRun = dailyRun;
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), {status, headers: Object.assign({'Content-Type': 'application/json'}, CORS)});

export async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', {headers: CORS});
  let b: any = {}; try { b = await req.json(); } catch (_) { b = {}; }
  if (b.action === 'key') return json({key: (await getKeys()).pub});
  if (b.action === 'test'){
    if (!(await isPersonal(req))) return json({error: 'only personal'}, 403);
    const n = await broadcast({title: 'Notificações ativadas', body: 'É assim que você vai saber quando um aluno concluir um treino.', badge: await unread(), tag: 'teste'});
    return json({sent: n});
  }
  if (b.action === 'renov' || b.action === 'diario') return json({sent: await dailyRun()});
  if (typeof b.asm === 'string' && b.asm){ const note = await asmNote(b.asm); if (!note) return json({skip: true}); return json({sent: await broadcast(Object.assign({badge: await unread()}, note))}); }
  if (typeof b.id === 'string' && b.id){
    const log = (await (await rest(`logs?id=eq.${encodeURIComponent(b.id)}&select=id,student_id,data,created_at`)).json())[0];
    if (!log || Date.now() - new Date(log.created_at).getTime() > 15 * 60 * 1000) return json({skip: 'old'});
    const ins = await rest('push_sent', {method: 'POST', headers: {Prefer: 'resolution=ignore-duplicates,return=representation'}, body: JSON.stringify({log_id: log.id})});
    const done = ins.ok ? await ins.json() : []; if (!done.length) return json({skip: 'dup'});
    const st = (await (await rest(`students?id=eq.${encodeURIComponent(log.student_id)}&select=data`)).json())[0];
    const m = message(((st && st.data && st.data.name) || 'Um aluno').trim(), log.data || {});
    const n = await broadcast({title: m.title, body: m.body, badge: await unread(), tag: 'log-' + log.id});
    return json({sent: n});
  }
  return json({error: 'bad request'}, 400);
}

if (typeof Deno !== 'undefined' && Deno.serve) Deno.serve(handler);
