"""Ninhos, acácia, chão e as peças de palha e barro que viram botão, moldura e placa."""
import random, re
from barro import defs, peca, palha, PALHA
MA, BA, OL, CR, TI, AM = '#7a4f24', '#b5622d', '#7f9a44', '#fff3e2', '#2d2117', '#f2c12e'
def l(d, c=TI, w=4): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def ci(x, y, q, c): return f'<circle cx="{x}" cy="{y}" r="{q}" fill="{c}"/>'
def rq(x, y, w, h, c, q=5): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{q}" fill="{c}"/>'

# ---------- ninhos: o tecido cresce de cima para baixo, uma faixa por missão ----------
FORMA = 'M-46 52 C-54 14 -30 -4 0 -2 C32 0 54 16 50 56 C48 86 28 102 14 105 L13 128 C13 136 -13 136 -13 128 L-13 103 C-36 96 -44 76 -46 52Z'
def ninho(k, estado, seed=1):
    """estado 0 (só o laço e o contorno) a 4 (pronto, com o tubo de entrada)"""
    R = random.Random(seed * 31 + 5); y1 = [16, 42, 68, 96, 142][estado]
    s = l('M0 -28 C3 -18 -3 -8 0 4', '#8a5a20', 5.5) + l('M0 -28 C-4 -16 4 -8 1 4', '#e8c46a', 2.2)
    if estado < 4:
        s += f'<path d="{FORMA}" fill="#fff1d0" fill-opacity=".96" stroke="#8a5a20" stroke-width="2.6" stroke-dasharray="1 8" stroke-linecap="round"/>'
    s += f'<clipPath id="{k}-c"><rect x="-70" y="-30" width="140" height="{y1+30}"/></clipPath><g clip-path="url(#{k}-c)">' + peca(k, FORMA, '#c08b3a')
    s += f'<clipPath id="{k}-f"><path d="{FORMA}"/></clipPath><g clip-path="url(#{k}-f)">'
    for i in range(64):   # fios longos e soltos, como os da capa
        y = -2 + i*2.2 + R.uniform(-3, 3)
        s += f'<path d="M-56 {y + R.uniform(-5, 5):.0f} C-20 {y + R.uniform(-10, 4):.0f} 18 {y + R.uniform(-3, 10):.0f} 56 {y + R.uniform(-6, 5):.0f}" stroke="{R.choice(PALHA + ["#9a6f28"])}" stroke-width="{R.uniform(1.5, 2.7):.1f}" fill="none" stroke-linecap="round"/>'
    s += '</g></g>'
    if 0 < estado < 4:
        s += ''.join(l(f'M{x} {y1-7} q{R.uniform(-6, 6):.0f} 9 {R.uniform(-10, 10):.0f} {R.uniform(15, 26):.0f}', R.choice(PALHA), 2.8) for x in range(-34, 38, 9))
    if estado == 0:
        s += ''.join(l(f'M{x} 6 q{R.uniform(-8, 8):.0f} 8 {R.uniform(-12, 12):.0f} {R.uniform(16, 24):.0f}', R.choice(PALHA), 2.8) for x in range(-12, 16, 6))
    if estado == 4:
        s += '<ellipse cx="0" cy="131" rx="10.5" ry="4.2" fill="#3a2414"/>' + ''.join(l(f'M{x} 128 q{d} 6 {d*1.6:.0f} 12', c, 2.4) for x, d, c in ((-12, -3, PALHA[0]), (12, 3, PALHA[1])))
    return s

branch = l('M-14 20 V-18 M-14 8 C-12 -4 14 -2 14 -14', MA, 5.5)
EMBLEMAS = {
'ninho': rq(-22, -14, 44, 32, BA) + rq(-22, -20, 20, 10, BA) + rq(-17, -7, 34, 22, '#f7dcae', 3) + l('M-10 1 H10 M-10 8 H4', TI, 3),
'folha': '<path d="M0 -12 C-8 -20 -20 -20 -26 -17 V15 C-18 12 -8 13 0 20 C8 13 18 12 26 15 V-17 C20 -20 8 -20 0 -12Z" fill="#7f9a44"/>' + l('M0 -12 V20', TI, 3) + l('M-20 -8 H-8 M-20 0 H-8 M8 -8 H20 M8 0 H20', CR, 3),
'balao': '<path d="M-26 -20 H26 V10 H2 L-10 22 V10 H-26Z" fill="#b5622d"/>' + l('M0 -14 V-5', CR, 5.5) + ci(0, 4, 3.2, CR),
'quadro': rq(-26, -20, 15, 40, MA, 3) + rq(-7.5, -20, 15, 40, MA, 3) + rq(11, -20, 15, 40, MA, 3) + ''.join(rq(x, y, 10, 9, c, 2) for x, y, c in ((-23.5, -17, AM), (-23.5, -5, AM), (-23.5, 7, '#e08a4c'), (-5, -17, '#e08a4c'), (13.5, -17, '#a9c96a'), (13.5, -5, '#a9c96a'))),
'galho': branch + ci(-14, -20, 6.5, BA) + ci(-14, 20, 6.5, BA) + ci(14, -16, 7.5, OL) + l('M10 -16 h8 M14 -20 v8', CR, 2.6),
'lupa': rq(-26, -22, 34, 42, '#f7dcae', 3) + l('M-20 -14 H2', '#b3402a', 5) + l('M-20 -4 H-2 M-20 6 H-6', '#5f7a2a', 5) + ci(10, 8, 13, '#9fb7ad') + l('M10 -5 a13 13 0 1 0 .1 0 M19 18 L27 26', TI, 4.5) + l('M4 8 l5 5 l8 -9', TI, 3.4),
'asas': ''.join(f'<path d="M{x-15} {y-7} Q{x-6} {y-11} {x} {y} Q{x+6} {y-11} {x+15} {y-7} Q{x+8} {y-4} {x} {y+8} Q{x-8} {y-4} {x-15} {y-7}Z" fill="{c}"/>' for x, y, c in ((0, -14, '#d99a10'), (-14, 7, BA), (14, 7, OL))),
'janela': rq(-27, -20, 54, 40, MA) + rq(-23, -10, 46, 26, CR, 2) + ci(-20, -15, 2.2, AM) + ci(-13, -15, 2.2, '#a9c96a') + rq(-19, -6, 16, 18, OL, 2) + l('M3 -2 H18 M3 5 H14', TI, 3),
'escudo': '<path d="M0 -26 L24 -17 C24 6 14 18 0 26 C-14 18 -24 6 -24 -17Z" fill="#b5622d"/>' + rq(-10, -3, 20, 16, AM, 3) + l('M-6 -3 V-8 C-6 -16 6 -16 6 -8 V-3', AM, 4) + ci(0, 5, 2.8, TI),
'colonia': l('M-22 14 C-12 22 12 22 22 14 M-18 -2 L0 -16 L18 -2 M0 -16 V16', MA, 5) + ci(0, -18, 8, AM) + ci(-20, 2, 8, BA) + ci(20, 2, 8, OL) + ci(0, 16, 8, '#e08a4c'),
# atalhos e selos
'revisao': '<path d="M-24 -12 C-20 -26 20 -26 24 -12 L18 -8 C14 -18 -14 -18 -18 -8Z" fill="#7f9a44"/><path d="M24 12 C20 26 -20 26 -24 12 L-18 8 C-14 18 14 18 18 8Z" fill="#b5622d"/><path d="M12 -8 H28 L24 4Z" fill="#7f9a44"/><path d="M-12 8 H-28 L-24 -4Z" fill="#b5622d"/>',
'diario': rq(-20, -24, 40, 48, BA, 5) + rq(-14, -19, 30, 38, '#f7dcae', 3) + l('M-8 -10 H10 M-8 -1 H10 M-8 8 H3', TI, 3) + l('M-20 -14 h-5 M-20 0 h-5 M-20 14 h-5', AM, 4),
'medalha': '<path d="M-12 4 L-18 26 L-6 20 L0 28 L6 20 L18 26 L12 4Z" fill="#b5622d"/>' + ci(0, -6, 19, AM) + '<path d="M0 -18 L3.6 -9.5 L12.8 -8.8 L5.8 -2.8 L8 6.2 L0 1.4 L-8 6.2 L-5.8 -2.8 L-12.8 -8.8 L-3.6 -9.5Z" fill="#a4501f"/>',
'atalho': l('M-24 18 C-10 18 -14 -4 0 -4 S 12 -16 22 -16', MA, 6) + '<path d="M14 -26 L28 -16 L14 -6Z" fill="#7a4f24"/>' + ci(-24, 18, 6, OL) + ci(0, -4, 5, AM),
'certificado': rq(-26, -20, 52, 34, '#f7dcae', 3) + l('M-18 -11 H12 M-18 -3 H4', TI, 3) + '<path d="M8 6 L4 26 L13 20 L22 26 L18 6Z" fill="#b5622d"/>' + ci(13, 6, 9, AM),
'reta': '<path d="M-26 6 L0 -20 L26 6 L18 14 L6 2 V24 H-6 V2 L-18 14Z" fill="#7f9a44"/>',
'alvo': ci(0, 0, 25, BA) + ci(0, 0, 17, CR) + ci(0, 0, 9.5, BA) + l('M2 -2 L24 -24', MA, 4) + l('M17 -25 L24 -24 L25 -17', AM, 4),
'fogueira': '<path d="M0 -26 C10 -12 20 -8 17 8 C15 18 6 22 0 22 C-8 22 -17 17 -17 7 C-17 -2 -8 -6 -8 -14 C-3 -12 0 -9 1 -5 C4 -12 3 -19 0 -26Z" fill="#e0762c"/><path d="M0 0 C6 6 8 10 5 16 C2 20 -4 19 -6 15 C-8 9 -2 6 0 0Z" fill="#f2c12e"/>' + l('M-20 25 L20 19 M-20 19 L20 25', MA, 5),
'semente': '<path d="M0 22 C-20 10 -18 -16 0 -24 C18 -16 20 10 0 22Z" fill="#7f9a44"/>' + l('M0 26 V-12 M0 6 L9 -3 M0 -1 L-8 -9', CR, 3),
}
def disco(k, nome, cor='#fff3e2'):
    # o círculo é desenhado longe da origem para a ondulação do barro sair sem ponta embaixo
    return '<g transform="translate(-300 -210)">' + peca(k, 'M262 210 a38 38 0 1 0 76 0 a38 38 0 1 0 -76 0', cor) + '</g>' + f'<g filter="url(#{k}-barro)">{EMBLEMAS[nome]}</g>'

# ---------- acácia ----------
def folhas(k, x, y, w, sd):
    s = ''
    for dx, dy, e, c in ((0, 0, 1, '#5f7a32'), (-w*.12, -20, .8, '#6f8a3a'), (w*.16, -34, .62, '#7f9a44')):
        a = w*e/2; s += f'<g transform="translate({x+dx:.0f} {y+dy:.0f})">' + peca(k, f'M{-a:.0f} 14 C{-a*.9:.0f} -28 {-a*.4:.0f} -46 0 -44 C{a*.4:.0f} -42 {a*.9:.0f} -26 {a:.0f} 10 C{a:.0f} 24 {a*.9:.0f} 32 {a*.8:.0f} 33 C{a*.3:.0f} 38 {-a*.4:.0f} 38 {-a*.85:.0f} 34 C{-a*.98:.0f} 32 {-a:.0f} 26 {-a:.0f} 14Z', c) + '</g>'
    return s + palha(lambda i, r: f'M{r.uniform(x-w*.42, x+w*.42):.0f} {r.uniform(y-30, y+22):.0f} l{r.uniform(-12, 12):.0f} {r.uniform(-7, 7):.0f}', int(w/16), ['#9ab858', '#4e6828', '#b6cf6a'], (2.4, 3.6), sd, .85)
def tufos(W, y0, y1, n, sd=6, fora=()):
    """fora: caixas (x0, x1, y0, y1) onde fica uma placa e não pode nascer capim"""
    R = random.Random(sd); pts = [(R.uniform(16, W-16), R.uniform(y0, y1)) for _ in range(n)]
    pts = [(x, y) for x, y in pts if not any(a - 20 < x < b + 20 and c < y < d + 60 for a, b, c, d in fora)]
    return ''.join(palha(lambda j, r, x=x, y=y: f'M{x:.0f} {y:.0f} q{r.uniform(-8, 8):.0f} -{r.uniform(14, 26):.0f} {r.uniform(-14, 14):.0f} -{r.uniform(22, 40):.0f}', 5, PALHA, (2, 3), int(x+y)) for x, y in pts)
def moita(xs, y, sd=80, e=1.0):
    return ''.join(palha(lambda j, r, x=x: f'M{x + r.uniform(-7, 7):.0f} {y + r.uniform(-3, 4):.0f} q{r.uniform(-7, 7):.0f} -{r.uniform(9, 16)*e:.0f} {r.uniform(-13, 13):.0f} -{r.uniform(16, 32)*e:.0f}', 7, PALHA, (2, 3), sd + n) for n, x in enumerate(xs))
def ceu(k, W, H, a='#f8e0b0', b='#efc08a'):
    return f'<linearGradient id="{k}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient><rect width="{W}" height="{H}" fill="url(#{k}-g)"/>'
def morros(k, W, H, chao):
    return peca(k, f'M-20 {chao-50} C{W*.2:.0f} {chao-96} {W*.4:.0f} {chao-54} {W*.62:.0f} {chao-76} C{W*.8:.0f} {chao-94} {W*.9:.0f} {chao-70} {W+20} {chao-60} V{H+20} H-20Z', '#d89a62') + peca(k, f'M-20 {chao+6} C{W*.25:.0f} {chao-24} {W*.5:.0f} {chao+10} {W*.7:.0f} {chao-6} C{W*.85:.0f} {chao-16} {W*.95:.0f} {chao} {W+20} {chao} V{H+20} H-20Z', '#b9743f')
def laco(x, y, t=13, e=1.0):
    """o cordão dá três voltas no galho (centro em x, y; meia espessura t) e fecha num nó embaixo, com a sombra de contato"""
    s = f'<path d="M{x-13*e:.1f} {y-t+3:.1f} C{x-16*e:.1f} {y} {x-14*e:.1f} {y+t-2:.1f} {x-9*e:.1f} {y+t+1:.1f} H{x+15*e:.1f} C{x+18*e:.1f} {y+4} {x+17*e:.1f} {y-5} {x+13*e:.1f} {y-t+3:.1f}Z" fill="#2a1305" opacity=".42"/>'
    for dx in (-8, 0, 8):
        d = f'M{x+(dx-2)*e:.1f} {y-t-2:.1f} C{x+(dx-5)*e:.1f} {y-t*.3:.1f} {x+(dx+1)*e:.1f} {y+t*.5:.1f} {x+dx*.55*e:.1f} {y+t+3:.1f}'
        s += l(d, '#7a4c18', 7.4*e) + l(d, '#d9ab4a', 4.8*e) + l(d, '#f6dc96', 1.3*e)
    return s + ci(x, y+t+5*e, 6.6*e, '#7a4c18') + ci(x, y+t+4.4*e, 5*e, '#d9ab4a') + l(f'M{x-3*e:.1f} {y+t+3*e:.1f} q{3*e:.1f} {-2.6*e:.1f} {6*e:.1f} {.6*e:.1f}', '#f6dc96', 1.4*e)
def acacia_longe(k, x, y, e):
    """acácia pequena, na linha do horizonte"""
    t = '<ellipse cx="4" cy="2" rx="62" ry="6" fill="#7a4420" opacity=".3"/>' + peca(k, 'M-22 4 C-8 0 -5 -14 -6 -44 C-14 -62 -34 -78 -56 -92 L-48 -98 C-28 -88 -10 -76 0 -62 C8 -80 24 -92 44 -100 L52 -94 C30 -82 12 -64 8 -40 C8 -14 12 0 26 4 C12 9 -8 9 -22 4Z', '#85552c')
    for dx, dy, w, c in ((-30, -100, 128, '#7d8c44'), (40, -108, 120, '#8a9a4e'), (4, -124, 124, '#97a65a')):
        t += peca(k, f'M{dx-w/2:.0f} {dy+8} C{dx-w*.42:.0f} {dy-16} {dx+w*.38:.0f} {dy-20} {dx+w/2:.0f} {dy+4} C{dx+w/2:.0f} {dy+18} {dx-w*.4:.0f} {dy+20} {dx-w/2:.0f} {dy+8}Z', c)
    return f'<g transform="translate({x} {y}) scale({e})">{t}</g>'
def liga(x, y0, y1, t=13):
    return l(f'M{x} {y0} C{x+3} {(y0+y1)/2} {x-3} {(y0+y1)/2} {x} {y1}', '#8a5a20', 6) + l(f'M{x} {y0} C{x-3} {(y0+y1)/2} {x+3} {(y0+y1)/2} {x} {y1}', '#e8c46a', 2.4) + laco(x, y0, t)

def mapa(k='wm'):
    W, H, chao = 1112, 1104, 914
    f = defs(k) + ceu(k, W, H) + morros(k, W, H, chao) + tufos(W, chao+20, H-8, 30, 6, ((295, 484, 985, 1070), (623, 812, 985, 1070)))
    f += peca(k, 'M140 266 C134 256 140 250 152 252 C270 264 410 266 500 330 C520 344 528 356 534 372 C530 330 530 200 540 104 H574 C584 200 584 330 580 372 C586 356 594 344 614 330 C704 266 842 264 960 252 C972 250 978 256 972 266 C852 292 730 300 640 372 C600 408 594 494 594 584 C594 604 600 614 616 612 C720 580 880 584 1044 570 C1058 568 1064 576 1056 586 C900 608 740 614 640 664 C600 688 596 784 600 844 C604 914 630 954 700 974 C668 988 632 982 606 976 C594 998 564 1004 554 980 C538 1002 512 998 500 976 C474 984 444 988 412 974 C482 954 508 914 512 844 C516 784 512 688 472 664 C372 614 212 608 56 586 C48 576 54 568 68 570 C232 584 392 580 496 612 C512 614 520 604 520 584 C520 494 514 408 474 372 C384 300 260 292 140 266Z', MA)
    # as hastes sobem dos galhos e somem dentro da copa, que é desenhada por cima
    f += ''.join(peca(k, d, MA) for d in ('M282 100 C290 180 316 240 344 284 L324 284 C296 240 272 190 264 100Z', 'M830 100 C822 180 796 240 768 284 L788 284 C816 240 840 190 848 100Z'))
    f += folhas(k, 306, 128, 540, 2) + folhas(k, 817, 124, 540, 3) + folhas(k, 556, 92, 620, 4)
    f += moita((440, 484, 520, 606, 646, 680), 990, 31)
    P = [(190, 372), (360, 372), (752, 372), (922, 372), (92, 684), (248, 684), (404, 684), (710, 684), (866, 684), (1022, 684)]
    f += ''.join(liga(x, y0, y-78) for (x, y), y0 in zip(P, (266, 282, 282, 266, 584, 590, 600, 600, 590, 584)))
    return W, H, f, P
def mapa_celular(k='wc'):
    cw = 390; hs = [356, 356, 700, 700]; y0 = 190; ch = y0 + sum(hs) + 380; base = ch - 320
    g = defs(k) + ceu(k, cw, ch) + morros(k, cw, ch, base); Q, CA = [], []; y = y0; galhos = atras = cor = ''
    galhos += peca(k, f'M176 120 H214 C210 {ch*.4:.0f} 216 {ch*.7:.0f} 214 {base-60} C216 {base-20} 230 {base+4} 268 {base+20} C250 {base+32} 230 {base+28} 216 {base+24} C206 {base+42} 184 {base+42} 176 {base+26} C160 {base+32} 140 {base+32} 122 {base+20} C160 {base+4} 174 {base-20} 176 {base-60} C174 {ch*.7:.0f} 180 {ch*.4:.0f} 176 120Z', MA)
    for i, n in enumerate((2, 2, 3, 3)):
        b = y + 62; CA.append((195, y + 14))
        galhos += peca(k, f'M28 {b-4} C20 {b+2} 24 {b+10} 34 {b+10} C90 {b+16} 150 {b+16} 178 {b+42} H212 C240 {b+16} 300 {b+16} 356 {b+10} C366 {b+10} 370 {b+2} 362 {b-4} C300 {b+2} 240 {b} 208 {b+12} H182 C150 {b} 90 {b+2} 28 {b-4}Z', MA)
        pts = [(100, b+110), (290, b+110)] + ([(290 if i == 2 else 100, b+460)] if n == 3 else []); Q += pts
        if n == 3:
            d = f'M202 {b+396} C230 {b+366} 290 {b+358} 352 {b+354} C366 {b+354} 368 {b+370} 356 {b+373} C300 {b+378} 250 {b+394} 198 {b+446}Z'
            if i == 3: d = re.sub(r'(\d+) (\d+(?:\.\d+)?)', lambda m: f'{390-int(m[1])} {m[2]}', d)
            atras += peca(k, d, MA)
        cor += ''.join(liga(q[0], b + 6 if q[1] < b+200 else b+368, q[1]-72, 10) for q in pts)
        y += hs[i]
    return cw, ch, g + atras + galhos + folhas(k, 195, 112, 380, 8) + cor + moita((130, 160, 236, 262), base+36, 21) + tufos(cw, base+40, ch-10, 14, 6, ((12, 190, ch-75, ch), (200, 378, ch-75, ch))), Q, CA, base

# ---------- palha e barro para a interface ----------
def tranca(comp, larg=18, sd=1, cores=PALHA):
    """uma corda de palha na horizontal, de 0 a comp, com repetição exata a cada 24"""
    R = random.Random(sd); s = f'<path d="M0 {larg/2} H{comp}" stroke="#8a5a20" stroke-width="{larg*.72:.1f}"/>'
    pal = [[R.choice(cores) for _ in range(3)] for _ in range(1)]
    for i in range(-1, comp // 24 + 1):
        x = i * 24
        for j, c in enumerate(pal[0]):
            u = x + j * 8
            s += f'<path d="M{u} {larg*.86:.1f} C{u+6} {larg*.86:.1f} {u+8} {larg*.14:.1f} {u+16} {larg*.14:.1f}" stroke="#6b4315" stroke-width="7.4" fill="none" stroke-linecap="round"/><path d="M{u} {larg*.86:.1f} C{u+6} {larg*.86:.1f} {u+8} {larg*.14:.1f} {u+16} {larg*.14:.1f}" stroke="{c}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M{u+2} {larg*.78:.1f} C{u+6} {larg*.7:.1f} {u+8} {larg*.2:.1f} {u+14} {larg*.14:.1f}" stroke="#fff0c2" stroke-width="1.1" fill="none" opacity=".7"/>'
    return s
def moldura(k='mo', n=240, e=24):
    """moldura de corda para border-image: cantos e x e; meio com repetição a cada 24"""
    m = n - 2*e; s = defs(k)
    lado = f'<svg x="{e/2}" y="0" width="{m+e}" height="{e}" overflow="hidden"><g transform="translate(0 3)">{tranca(m+e, 18)}</g></svg>'
    for a in (0, 90, 180, 270): s += f'<g transform="rotate({a} {n/2} {n/2})">{lado}</g>'
    for x, y in ((e/2, e/2), (n-e/2, e/2), (e/2, n-e/2), (n-e/2, n-e/2)):
        s += f'<g transform="translate({x} {y})">' + peca(k, 'M-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0', '#a4501f') + '</g>'
    return s
def placa(k, cor, w=300, h=160, raio=34):
    """placa de barro de borda irregular, para border-image (fatia 48)"""
    a, b, c, e = 8, w-8, 7, h-10
    d = f'M{a+raio} {c+1} C{w*.4:.0f} {c-3} {w*.62:.0f} {c+4} {b-raio} {c} Q{b} {c} {b} {c+raio-4} C{b+2} {h*.45:.0f} {b-3} {h*.6:.0f} {b} {e-raio} Q{b} {e} {b-raio+4} {e} C{w*.6:.0f} {e+3} {w*.4:.0f} {e-3} {a+raio} {e} Q{a} {e} {a} {e-raio+3} C{a-3} {h*.6:.0f} {a+3} {h*.4:.0f} {a} {c+raio} Q{a} {c} {a+raio} {c+1}Z'
    return defs(k) + f'<path d="{d}" fill="#3a2010" opacity=".42" transform="translate(0 5)" filter="url(#{k}-sombra)"/>' + peca(k, d, cor)
def conta(k, cor):
    return defs(k) + peca(k, 'M-28 0 C-30 -18 -14 -30 2 -29 C20 -28 30 -14 29 2 C28 20 14 30 -2 29 C-18 28 -28 16 -28 0Z', cor)
POLEIRO = 'M-172 -5 C-176 -13 -168 -17 -154 -16 C-90 -11 40 -13 160 -17 C420 -26 900 -32 2000 -46 V74 C900 44 420 28 160 15 C40 10 -90 9 -156 6 C-168 6 -171 2 -172 -5Z'
def galho_palco(k):
    """o galho em que o Weaver pousa, desenhado nas mesmas coordenadas da ave (aves.QUADRO): os dedos dobram sobre a borda de
    cima e a sombra deles fica dentro do galho. É comprido para sempre passar da borda direita da janela."""
    s = defs(k) + peca(k, POLEIRO, MA)
    s += palha(lambda i, r: f'M{(x := r.uniform(-140, 1800)):.0f} {r.uniform(-6, 5) - max(0, x)*.004:.0f} q{r.uniform(20, 50):.0f} {r.uniform(-3, 3):.0f} {r.uniform(60, 130):.0f} {r.uniform(-3, 2):.0f}', 60, ['#a4743c', '#5a3514', '#c08c4e'], (1.4, 2.4), 9, .75)
    return s + f'<clipPath id="{k}-p"><path d="{POLEIRO}"/></clipPath><g clip-path="url(#{k}-p)" fill="#2a1305" opacity=".5"><ellipse cx="-19" cy="1" rx="19" ry="7" filter="url(#{k}-sombra)"/><ellipse cx="14" cy="1" rx="19" ry="7" filter="url(#{k}-sombra)"/></g>'

def galho_esquerda(k):
    """galho que entra pela esquerda da janela e afina para a direita"""
    s = defs(k) + peca(k, 'M-20 6 C80 20 180 30 300 34 C400 38 500 34 596 36 C610 36 612 52 598 53 C480 60 340 64 220 62 C120 62 50 62 -20 70Z', MA)
    return s + palha(lambda i, r: f'M{r.uniform(10, 420):.0f} {r.uniform(36, 54):.0f} q{r.uniform(20, 50):.0f} {r.uniform(-3, 3):.0f} {r.uniform(60, 120):.0f} {r.uniform(-2, 3):.0f}', 12, ['#a4743c', '#5a3514', '#c08c4e'], (1.4, 2.4), 9, .75)
def trama(n=192, p=24):
    """palha trançada em cesto, clara, para o fundo das colunas do quadro; repete a cada 144"""
    s = f'<rect width="{n}" height="{n}" fill="#efd9a6"/>'
    R = random.Random(4); tons = {}
    for i in range(n // p + 1):
        for j in range(n // p + 1):
            c = tons.setdefault((i % 6, j % 6), R.choice(['#f3deae', '#f6e4b9', '#eed7a2', '#f1dba8']))
            x, y = i*p, j*p
            if ((i % 6) + (j % 6)) % 2:
                s += f'<rect x="{x-2}" y="{y+2}" width="{p+4}" height="{p-4}" rx="5" fill="{c}" stroke="#dcbf80" stroke-width="1.4"/><path d="M{x+2} {y+9} h{p-4} M{x+2} {y+15} h{p-4}" stroke="#e2c88e" stroke-width="1.2"/>'
            else:
                s += f'<rect x="{x+2}" y="{y-2}" width="{p-4}" height="{p+4}" rx="5" fill="{c}" stroke="#dcbf80" stroke-width="1.4"/><path d="M{x+9} {y+2} v{p-4} M{x+15} {y+2} v{p-4}" stroke="#e2c88e" stroke-width="1.2"/>'
    return s
# os três ninhos da capa: x, centro do galho, meia espessura, escala e quanto já foi tecido
PENDEM = ((1246, 531, 13, .5, 2), (1307, 513, 12, .62, 4), (1366, 503, 10, .5, 4))
def arruma_cena(t):
    """a cena da ementa, com os ninhos pendurados em galhos de ponta redonda (e não na folhagem) e o chão passando da borda"""
    def troca(a, b):
        nonlocal t
        assert t.count(a) == 1, (t.count(a), a[:60])
        t = t.replace(a, b)
    troca('M0 640 C200', 'M-40 640 C200'); troca('1400 556 1440 566 L1440 900 L0 900Z', '1400 556 1490 566 L1490 900 L-40 900Z')
    troca('translate(880 96) scale(0.8)', 'translate(860 134) scale(0.8)')   # a nuvem inteira abaixo do corte da capa
    troca('M0 720 C260', 'M-40 720 C260'); troca('1220 700 1440 680 L1440 900 L0 900Z', '1220 700 1490 680 L1490 900 L-40 900Z')
    troca('M1150 900 C1146 800 1150 700 1140 620 C1120 560 1080 520 1010 500 L1018 482 C1090 500 1130 530 1150 570 C1150 510 1138 460 1110 420 L1128 410 C1160 456 1172 510 1168 570 C1190 520 1240 486 1310 470 L1314 488 C1250 504 1200 546 1186 610 C1180 700 1188 800 1196 900Z',
          'M1108 778 C1128 764 1142 744 1145 714 C1147 690 1146 660 1140 630 C1112 572 1066 540 990 524 C974 521 976 504 992 506 C1062 514 1112 536 1142 568 C1144 520 1132 460 1110 420 L1140 410 C1166 456 1174 510 1172 562 C1206 526 1300 498 1398 492 C1414 491 1416 508 1400 511 C1310 524 1206 556 1188 630 C1181 668 1180 696 1184 718 C1188 744 1206 762 1244 772 C1224 780 1206 778 1193 774 C1187 794 1160 796 1150 786 C1138 794 1116 792 1108 778Z')
    troca('M1146 728 C1060 720 920 722 760 736 L758 752 C920 740 1060 738 1150 744Z', 'M1146 726 C1060 718 920 720 768 733 C750 735 751 753 769 752 C920 741 1060 739 1150 746Z')
    # os ninhos da ementa dão lugar aos do jogo, no mesmo galho e longe do tronco
    def tira(a):
        nonlocal t
        i = t.index(f'<g transform="{a}">'); f, nivel = i, 0
        for m in re.finditer(r'<g[ >]|</g>', t[i:]):
            nivel += 1 if m[0] != '</g>' else -1
            if nivel == 0: f = i + m.end(); break
        t = t[:i] + t[f:]
    for a in ('translate(1050 468) scale(0.9)', 'translate(1240 466) scale(0.85)', 'translate(1350 456) scale(0.75)', 'translate(1150 486) scale(1.0)'): tira(a)
    # a árvore distante da ementa dá lugar às mesmas acácias do resto do jogo, pousadas no morro
    a = t.index('<g transform="translate(560 600) scale(0.5)" opacity=".55">'); b = t.index('<path d="M1108 778') ; b = t.rindex('<g', a, b)
    t = t[:a] + acacia_longe('wc', 560, 618, .78) + acacia_longe('wc', 452, 626, .46) + t[b:]
    # raízes que entram na terra: sombra de contato atrás do tronco, capim na frente, e os cordões dão a volta no galho
    i = t.index('M1108 778'); i = t.rindex('<g', 0, i)
    t = t[:i] + '<ellipse cx="1172" cy="776" rx="104" ry="13" fill="#3a1c0a" opacity=".45" filter="url(#wc-chao)"/>' + t[i:]
    # a raiz da esquerda no mesmo marrom do tronco, com a luz só de leve
    raiz = '<path d="M1116 780 C1136 766 1150 746 1152 712" fill="none" stroke="#74481f" stroke-width="15" stroke-linecap="round" opacity=".85" filter="url(#wc-raiz)"/>'
    tecido = lambda k, est, sd: re.sub(r'<path [^>]*stroke-dasharray="1 8"[^>]*/>', '', ninho(k, est, sd))   # sem o contorno do que falta: aqui é cena, não mapa
    pendem = ''.join(f'<g transform="translate({x} {y + q + 2 + 28*e:.0f}) scale({e})">{tecido(f"wn{n}", est, n + 1)}</g>' for n, (x, y, q, e, est) in enumerate(PENDEM))
    nos = ''.join(laco(x, y, q, .7) for x, y, q, e, est in PENDEM)
    return '<defs><filter id="wc-raiz" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.5"/></filter><filter id="wc-chao" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter></defs>' + ''.join(defs(f'wn{n}') for n in range(3)) + t + raiz + moita((1106, 1134, 1190, 1226), 784) + pendem + nos
