import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, relative, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const publicDir = join(root, 'public');
try {
  const envText = await readFile(join(root,'.env'),'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/,'$2');
  }
} catch {}
const port = Number(process.env.PORT || 3000);
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.ico':'image/x-icon', '.json':'application/json; charset=utf-8', '.woff':'font/woff', '.woff2':'font/woff2' };

function send(res, status, data, type='application/json; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control':'no-store', 'x-content-type-options':'nosniff' });
  res.end(Buffer.isBuffer(data) ? data : typeof data === 'string' ? data : JSON.stringify(data));
}

async function bodyJson(req) {
  let raw = ''; for await (const chunk of req) { raw += chunk; if (raw.length > 12_000_000) throw new Error('Request too large'); }
  return JSON.parse(raw || '{}');
}

async function askAI({system, prompt, image}) {
  if (!process.env.OPENAI_API_KEY) return null;
  const content = [{ type:'text', text:prompt }];
  if (image && /^data:image\/(png|jpeg|webp);base64,/.test(image)) content.push({ type:'image_url', image_url:{url:image, detail:'low'} });
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method:'POST', headers:{ authorization:`Bearer ${process.env.OPENAI_API_KEY}`, 'content-type':'application/json' },
    body:JSON.stringify({ model:process.env.OPENAI_MODEL || 'gpt-4.1-mini', temperature:0.3, max_tokens:600, messages:[{role:'system',content:system},{role:'user',content}] })
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || 'AI service request failed');
  return result.choices?.[0]?.message?.content || '';
}

const server = http.createServer(async (req,res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname === '/api/status' && req.method === 'GET') return send(res,200,{ aiReady:Boolean(process.env.OPENAI_API_KEY), mode:process.env.OPENAI_API_KEY?'live':'demo' });
    if (url.pathname === '/api/chat' && req.method === 'POST') {
      const {message} = await bodyJson(req); if (!message?.trim()) return send(res,400,{error:'Write a question first.'});
      const answer = await askAI({system:'You are Seed.ai, a supportive agricultural learning tutor for farmers in Nigeria. Give practical, clear advice. Ask for a photo or more context when needed. Do not claim certainty about diagnoses, chemical safety, seed certification, or Nigerian law. Encourage contacting a local extension worker for high-risk decisions. Keep answers concise.',prompt:message.trim().slice(0,4000)});
      return send(res,200,{answer,mode:answer?'live':'demo'});
    }
    if (url.pathname === '/api/diagnose' && req.method === 'POST') {
      const {image,crop} = await bodyJson(req); if (!image) return send(res,400,{error:'Add a crop photo to continue.'});
      const answer = await askAI({system:'You are an agricultural vision assistant helping Nigerian farmers. Inspect the crop image and describe only visible signs. Give a tentative observation, possible causes, and safe next steps. State uncertainty; never present an image assessment as a confirmed diagnosis. Avoid recommending pesticide doses. Suggest contacting an extension worker when damage is severe.',prompt:`Crop reported by user: ${String(crop||'unknown crop').slice(0,100)}. Describe visible signs and practical next steps.`,image});
      return send(res,200,{answer,mode:answer?'live':'demo'});
    }
    if (url.pathname.startsWith('/api/')) return send(res,404,{error:'API route not found.'});
    if (url.pathname === '/' || url.pathname === '/landing.html') {
      return send(res,200,await readFile(join(publicDir,'landing.html')),mime['.html']);
    }
    if (url.pathname === '/welcome' || url.pathname === '/account') {
      return send(res,200,await readFile(join(publicDir,'flow.html')),mime['.html']);
    }
    const vendor = [
      ['/vendor/leaflet/','leaflet/dist/'],
      ['/vendor/zxing-browser/','@zxing/browser/'],
      ['/vendor/zxing-library/','@zxing/library/']
    ].find(([prefix]) => url.pathname.startsWith(prefix));
    const baseDir = vendor ? join(root,'node_modules',vendor[1]) : publicDir;
    const requested = vendor
      ? decodeURIComponent(url.pathname.slice(vendor[0].length))
      : ({ '/app':'index.html', '/app/':'index.html', '/landing.css':'landing.css' }[url.pathname] || decodeURIComponent(url.pathname.slice(1)));
    const target = resolve(baseDir,requested);
    const rel = relative(baseDir,target);
    if (rel.startsWith('..') || isAbsolute(rel)) return send(res,403,'Forbidden','text/plain');
    const info = await stat(target).catch(()=>null); if (!info?.isFile()) return send(res,404,'Not found','text/plain');
    send(res,200,await readFile(target),mime[extname(target).toLowerCase()] || 'application/octet-stream');
  } catch(error) { send(res,error.message==='Request too large'?413:500,{error:error.message || 'Something went wrong.'}); }
});

server.listen(port,'0.0.0.0',()=>console.log(`Seed.ai running at http://localhost:${port}`));
