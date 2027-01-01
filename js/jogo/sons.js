// Weaver.hub: sons curtos feitos na hora com Web Audio (nenhum arquivo de áudio). Desligam nos ajustes.
// Acerto = harpa de cabaça e o pio do tecelão; erro = duas batidas no barro; fim = a harpa sobe com o balafom. Mexer na palha = um raspão de fibra.
import * as E from './estado.js';
let ctx = null;
function audio() {
  if (!E.estado().ajustes.sons) return null;
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function nota(a, freq, ini, dur, vol, tipo = 'sine') {
  const o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.value = freq;
  g.gain.setValueAtTime(0, a.currentTime + ini);
  g.gain.linearRampToValueAtTime(vol, a.currentTime + ini + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + ini + dur);
  o.connect(g).connect(a.destination); o.start(a.currentTime + ini); o.stop(a.currentTime + ini + dur + 0.05);
}
function ruido(a, ini, dur, vol, freq) {
  const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination); src.start(a.currentTime + ini);
}
const BARRO = [[1, 1, 1], [1.52, .35, .5], [2.6, .15, .25]];
// os instrumentos de quem tece: cada um entra num volume próprio
const mesa = (a, saida) => {
  const tom = (f, t, d, v, tipo = 'sine', { ate = f, ataque = 0.006, meio = 0 } = {}) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (meio) o.frequency.exponentialRampToValueAtTime(meio, t + d * 0.4);
    o.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(saida); o.start(t); o.stop(t + d + 0.03);
  };
  const corda = (f, t, d, v, brilho = 0.5, perda = 0.996) => {
    const sr = a.sampleRate, n = Math.ceil(sr * d), p = Math.round(sr / f), b = a.createBuffer(1, n, sr), x = b.getChannelData(0);
    for (let i = 0; i < p; i++) x[i] = Math.random() * 2 - 1;
    for (let i = p; i < n; i++) x[i] = perda * (brilho * x[i - p] + (1 - brilho) * x[i - p + (i - p > 0 ? -1 : 0)]);
    for (let i = 0; i < n; i++) x[i] *= 1 - i / n;
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(saida); s.start(t); return s;
  };
  const sino = (f, t, d, v, p = [[1, 1, 1], [2, .4, .7], [3.01, .22, .45]], tipo = 'sine') => p.forEach(([m, w, e]) => tom(f * m, t, d * e, v * w, tipo));
  return { tom, corda, sino };
};
const VOLUME = {certo: 0.23, erro: 0.23, pagina: 0.19, fim: 0.21};
const SONS = {
  pagina: ({ corda, sino }, t) => { sino(330, t, .1, .35, BARRO); corda(587, t + .05, .4, .5, .5); return .45; },
  certo: ({ corda, tom }, t) => { [440, 587, 880].forEach((f, i) => corda(f, t + i * .085, .8, .55, .5)); tom(2350, t + .28, .09, .2, 'sine', { ate: 2950, ataque: .015 }); tom(2650, t + .39, .13, .2, 'sine', { ate: 3300, ataque: .015 }); return 1; },
  erro: ({ sino }, t) => { sino(294, t, .3, .6, BARRO); sino(247, t + .15, .42, .6, BARRO); return .65; },
  fim: ({ corda, sino, tom }, t) => { [294, 440, 587, 494, 740, 880, 1175].forEach((f, i) => { corda(f, t + i * .13, i > 5 ? 1.3 : .8, .5, .5); if (i % 2 === 0) sino(f / 2, t + i * .13, .3, .35, BARRO); }); [2350, 2650, 3100].forEach((f, i) => tom(f, t + 1.05 + i * .11, .1, .16, 'sine', { ate: f * 1.2, ataque: .015 })); return 2.1; },
};
function tocar(nome) {
  const a = audio(); if (!a) return;
  const g = a.createGain(); g.gain.value = VOLUME[nome]; g.connect(a.destination);
  SONS[nome](mesa(a, g), a.currentTime + 0.02);
}
export const som = {
  certo: () => tocar('certo'),
  erro: () => tocar('erro'),
  palha() { const a = audio(); if (!a) return; ruido(a, 0, 0.07, 0.14, 3200); },
  conta() { const a = audio(); if (!a) return; ruido(a, 0, 0.05, 0.3, 420); nota(a, 1180, 0.03, 0.18, 0.05, 'sine'); nota(a, 1580, 0.12, 0.22, 0.04, 'sine'); },
  pagina: () => tocar('pagina'),
  fim: () => tocar('fim'),
};
