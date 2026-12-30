{
const $ = id => document.getElementById(id);
const calmo = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Cena: pôr do sol no Guaíba em pixel art ---------- */
const tela = $('cena'), c = tela.getContext('2d'), sapo = $('sapo');
const base = document.createElement('canvas'), b = base.getContext('2d');
const CEU = ['#1d1238','#2a1650','#3f1d69','#64277c','#96357f','#cc4c74'];
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
let L, A, agua, sol, tempo = 0;

const sorte = semente => () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const caixa = (cor, x, y, l, a) => { b.fillStyle = cor; b.fillRect(Math.round(x), Math.round(y), Math.round(l), Math.round(a)); };

function nuvem(x, y, t, cor, luz) {
  [[0,3,16,2],[2,1,11,2],[5,-1,5,2]].forEach(([dx,dy,l,a]) => caixa(cor, x+dx*t, y+dy*t, l*t, a*t));
  caixa(luz, x, y+5*t-1, 16*t, 1);
}

function predios(cor, janela, altMin, altMax, r) {
  for (let x = -4; x < L;) {
    const l = 9 + r()*13 | 0, a = altMin + r()*(altMax-altMin) | 0, y = agua - a;
    caixa(cor, x, y, l, a);
    if (r() > .6) caixa(cor, x + l/2, y - 5, 1, 5);
    if (janela) for (let j = y+3; j < agua-4; j += 4) for (let i = x+2; i < x+l-2; i += 3) if (r() > .66) caixa(janela, i, j, 1, 2);
    x += l + (r() > .7 ? 3 : 0);
  }
}

function usina(x) { // Usina do Gasômetro, com a chaminé
  const s = '#4a1b3f', luz = '#8a3348', y = agua;
  caixa(s, x, y-24, 50, 24); caixa(luz, x, y-24, 50, 1);
  for (let i = 0; i < 9; i++) caixa(s, x+16+i, y-25-i, 18-i*2, 1);
  for (let i = 0; i < 6; i++) { caixa('#ffc46b', x+4+i*8, y-18, 3, 5); caixa('#ffc46b', x+4+i*8, y-9, 3, 5); }
  const h = L < 200 ? 46 : 72;
  caixa(s, x+57, y-h, 6, h); caixa(luz, x+57, y-h, 1, h); caixa(s, x+56, y-h-1, 8, 3); caixa(s, x+55, y-7, 10, 7);
}

function montar() {
  const q = tela.getBoundingClientRect(), p = q.width < 700 ? 3 : 4;
  L = tela.width = base.width = Math.ceil(q.width / p);
  A = tela.height = base.height = Math.ceil(q.height / p);
  agua = A - Math.round(92 / p);
  const s = sapo.querySelector('img').getBoundingClientRect();
  sol = { x: Math.round((s.left + s.width/2 - q.left)/p), y: Math.round((s.top + s.height*.5 - q.top)/p), r: Math.round(s.width*.56/p) };
  const dados = b.createImageData(L, A), rgb = CEU.map(h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16)));
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    const v = Math.min(y/agua, 1) * (CEU.length-1), f = Math.min(CEU.length-1, Math.floor(v + BAYER[(y%4)*4 + x%4]/16));
    dados.data.set([...rgb[f], 255], (y*L + x)*4);
  }
  b.putImageData(dados, 0, 0);
  const r = sorte(77);
  for (let i = 0; i < L/7; i++) caixa(r() > .7 ? '#fff7e6' : '#a88bd0', r()*L, r()*agua*.42, 1, 1);
  for (let y = -sol.r; y <= sol.r; y++) {
    const m = Math.floor(Math.sqrt(sol.r**2 - y**2)), k = (y + sol.r)/(2*sol.r);
    if (k > .62 && y % 8 < (k-.62)*9) continue;
    caixa(k < .3 ? '#ffb454' : k < .5 ? '#ff9a4d' : k < .72 ? '#ff7d52' : '#f9605f', sol.x-m, sol.y+y, m*2, 1);
  }
  nuvem(L*.07, agua*.2, 2, '#54257a', '#a0479a'); if (L >= 200) nuvem(L*.42, agua*.13, 2, '#4a2272', '#8d3f92'); nuvem(L*.86, agua*.3, 2, '#54257a', '#a0479a');
  predios('#6d2768', null, 16, 44, sorte(5));
  predios('#38164f', '#ffb454', 7, 27, sorte(21));
  usina(L < 200 ? 6 : Math.round(L*.5) - 62);
  caixa('#1b0f33', 0, agua-2, L, 2);
  caixa('#2b1553', 0, agua, L, A-agua);
  pintar();
}

function pintar() {
  c.drawImage(base, 0, 0);
  for (let y = agua+1; y < A; y += 2) { // reflexo do sol e brilho da água
    const d = (y-agua)/(A-agua), l = sol.r*(.95 - d*.45) + Math.sin(y*1.7 + tempo)*7;
    c.fillStyle = d < .4 ? '#f9705a' : d < .7 ? '#c14a72' : '#7d2f77';
    c.fillRect(Math.round(sol.x - l + Math.sin(y + tempo*1.3)*4), y, Math.round(l*2), 1);
    c.fillStyle = '#4a2478';
    for (let i = 0; i < L; i += 46) c.fillRect(Math.round((i + y*29 + tempo*3) % L), y, 9, 1);
  }
  c.fillStyle = '#1d1238';
  for (let x = 0; x < L; x++) c.fillRect(x, A - 2 - ((x >> 2) % 3), 1, 5);
}

let visivel = true;
new IntersectionObserver(e => { visivel = e[0].isIntersecting; }).observe(tela);
setInterval(() => { if (visivel && !document.hidden && !calmo.matches && L) { tempo += .35; pintar(); } }, 140);
const medir = new ResizeObserver(montar);
medir.observe(tela);
addEventListener('load', montar);

/* ---------- Sapo: pula e toca a vinheta original ---------- */
let som;
sapo.addEventListener('click', () => {
  sapo.classList.remove('pula'); void sapo.offsetWidth; sapo.classList.add('pula');
  som ??= new Audio('assets/vinheta.wav');
  if (som.paused) { som.currentTime = 0; som.volume = .5; som.play().catch(() => {}); } else som.pause();
});

/* ---------- Vitórias-régias da linha do tempo ---------- */
const linhas = [[8,24],[4,32],[1,38],[0,40],[0,40],[2,36],[6,28]];
document.querySelectorAll('#lagoa li').forEach((li, n, todos) => {
  let r = '<rect x="3" y="11" width="36" height="5" fill="#093f23"/>';
  linhas.forEach(([x, l], y) => r += `<rect x="${x}" y="${y*2}" width="${l}" height="2" fill="${y < 1 ? '#a3e635' : y > 4 ? '#16a34a' : '#22c55e'}"/>`);
  r += '<rect x="25" y="0" width="6" height="2" fill="#0f5c33"/><rect x="24" y="2" width="5" height="2" fill="#0f5c33"/><rect x="22" y="4" width="4" height="2" fill="#0f5c33"/>';
  if (n === todos.length-1) r += '<image href="assets/sapo.png" x="4" y="-13" width="20.4" height="16"/>';
  li.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 40 17" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`);
});

/* ---------- Copiar e-mail ---------- */
$('copiar').addEventListener('click', async () => {
  let ok = true;
  try { await navigator.clipboard.writeText('sappystudio@icloud.com'); } catch { ok = false; }
  $('aviso').textContent = ok ? 'E-mail copiado' : 'Não deu para copiar. Selecione o e-mail e copie.';
  setTimeout(() => { $('aviso').textContent = ''; }, 2500);
});
}
