// Jau Training · Edge Function "aviso-anamnese"
// Manda e-mail para os alunos quando o personal pede uma nova anamnese, e o lembrete para quem ainda não respondeu.
// - Só a conta de personal pode chamar (o app manda o login dela).
// - Corpo: {ids: ['id do aluno', ...], kind: 'novo' | 'lembrete'}
// - Aluno sem e-mail é pulado (volta em "semEmail").
// O e-mail sai do Gmail do personal (porta 465), com os mesmos segredos do "lembrete-falta": GMAIL_USER e GMAIL_APP_PASSWORD.
import { SMTPClient } from 'https://deno.land/x/denomailer@1.6.0/mod.ts';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRV = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const GUSER = (Deno.env.get('GMAIL_USER') || '').trim();
const GPASS = (Deno.env.get('GMAIL_APP_PASSWORD') || '').replace(/\s+/g, '');
const APP = 'https://jautraining-app.pages.dev';
const CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS'};
const TXT = {
  novo: {subject: 'Nova anamnese para você responder',
    body: 'Oi, {nome}! Preparei uma nova anamnese para acompanhar a sua evolução e ajustar o seu treino. Leva poucos minutos: abra o app e toque em "Responder agora", logo na tela inicial. Se quiser, aproveite e mande as fotos junto.'},
  lembrete: {subject: 'Lembrete: sua anamnese está esperando',
    body: 'Oi, {nome}! Passando para lembrar da nova anamnese. Ela me ajuda a ajustar o seu treino daqui para frente. Leva poucos minutos: abra o app e toque em "Responder agora", na tela inicial.'}
};

const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), {status, headers: Object.assign({'Content-Type': 'application/json'}, CORS)});
async function rest(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${URL_}/rest/v1/${path}`, Object.assign({}, init, {headers: Object.assign({apikey: SRV, Authorization: `Bearer ${SRV}`, 'Content-Type': 'application/json'}, init.headers || {})}));
}
async function isPersonal(req: Request): Promise<boolean> {
  const auth = req.headers.get('Authorization') || ''; if (!auth.startsWith('Bearer ')) return false;
  const u = await fetch(`${URL_}/auth/v1/user`, {headers: {apikey: SRV, Authorization: auth}}); if (!u.ok) return false;
  const me = await u.json(); if (!me || !me.id) return false;
  const p = await (await rest(`profiles?id=eq.${me.id}&select=role`)).json();
  return !!(p[0] && p[0].role === 'personal');
}
function render(body: string, name: string): {text: string, html: string} {
  const first = (name || '').trim().split(/\s+/)[0] || '';
  const msg = body.replace(/\{nome\}/g, first).replace(/^Oi, ! /, 'Oi! ');
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const text = `${msg}\n\nResponder a anamnese: ${APP}\n\nJau Training`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#1f1414;max-width:520px">
    <p style="margin:0 0 14px">${esc(msg)}</p>
    <p style="margin:22px 0"><a href="${APP}" style="background:#C8141B;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px;display:inline-block">Responder a anamnese</a></p>
    <p style="margin:0;color:#8a7c7c;font-size:13px">Jau Training</p></div>`;
  return {text, html};
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', {headers: CORS});
  if (!(await isPersonal(req))) return json({error: 'só a conta de personal pode enviar'}, 403);
  let b: any = {}; try { b = await req.json(); } catch(_){ b = {}; }
  const kind = b.kind === 'lembrete' ? 'lembrete' : 'novo';
  const ids: string[] = Array.isArray(b.ids) ? b.ids.map(String).filter(Boolean).slice(0, 300) : [];
  if (!ids.length) return json({error: 'nenhum aluno'}, 400);
  if (!GUSER || !GPASS) return json({error: 'faltam os segredos GMAIL_USER e GMAIL_APP_PASSWORD'}, 500);
  const list = ids.map(i => `"${i.replace(/"/g, '')}"`).join(',');
  const rows = await (await rest(`students?id=in.(${encodeURIComponent(list)})&select=id,email,data`)).json();
  const ok: string[] = [], semEmail: string[] = [], errors: string[] = [];
  let c: SMTPClient | null = null;
  for (const s of (Array.isArray(rows) ? rows : [])){
    const d = s.data || {}, to = String(s.email || d.email || '').trim();
    if (!to || !/@/.test(to)){ semEmail.push(s.id); continue; }
    try {
      if (!c) c = new SMTPClient({connection: {hostname: 'smtp.gmail.com', port: 465, tls: true, auth: {username: GUSER, password: GPASS}}});
      const m = render(TXT[kind].body, d.name || '');
      await c.send({from: `Jau Training <${GUSER}>`, to, subject: TXT[kind].subject, content: m.text, html: m.html});
      ok.push(s.id);
    } catch(e){ errors.push(String((e as Error).message || e)); }
  }
  try { if (c) await c.close(); } catch(_){}
  return json({sent: ok.length, ok, semEmail, errors});
}

if (typeof Deno !== 'undefined' && Deno.serve) Deno.serve(handler);
