// Monta deploy/rumo-ao-estrelato só com os arquivos do jogo e publica na Vercel.
// O nome da pasta vira o nome do projeto na Vercel.
// Uso: node ferramentas/publicar.mjs [--sem-enviar]
import { cpSync, rmSync, mkdirSync, writeFileSync, statSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const SAIDA = path.join(RAIZ, 'deploy', 'rumo-ao-estrelato');
const ARQUIVOS = ['index.html', 'estilo.css', 'ui.js', 'motor.js', 'dados.js', 'eventos.js', 'sw.js', 'manifest.webmanifest', 'CREDITOS.md'];
const PASTAS = ['escudos', 'bandeiras', 'fontes', 'icones', 'trofeus'];

// Mantém .vercel (vínculo com o projeto) e troca o resto.
mkdirSync(SAIDA, { recursive: true });
for (const nome of readdirSync(SAIDA)) if (nome !== '.vercel') rmSync(path.join(SAIDA, nome), { recursive: true, force: true });
for (const a of ARQUIVOS) cpSync(path.join(RAIZ, a), path.join(SAIDA, a));
for (const p of PASTAS) cpSync(path.join(RAIZ, p), path.join(SAIDA, p), { recursive: true });

const CSP = ["default-src 'none'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' data: blob:",
  "connect-src 'self'", "manifest-src 'self'", "worker-src 'self'", "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"].join('; ');
writeFileSync(path.join(SAIDA, 'vercel.json'), JSON.stringify({
  headers: [
    { source: '/(.*)', headers: [
      { key: 'Content-Security-Policy', value: CSP },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ] },
    { source: '/(escudos|bandeiras|fontes|icones|trofeus)/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
  ],
}, null, 2) + '\n');

let total = 0;
const somar = (p) => { const s = statSync(p); if (s.isDirectory()) readdirSync(p).forEach((n) => somar(path.join(p, n))); else total += s.size; };
somar(SAIDA);
console.log(`pasta pronta: ${SAIDA} (${(total / 1024 / 1024).toFixed(1)} MB)`);
if (!process.argv.includes('--sem-enviar')) {
  execSync('vercel deploy --prod --yes', { cwd: SAIDA, stdio: 'inherit', shell: true });
}
