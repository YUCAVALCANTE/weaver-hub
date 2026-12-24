"""Gera as imagens do jogo em img/ a partir dos desenhos em SVG (massinha e palha).
Uso: python3 ferramentas/arte/renderizar.py [nome ...]   (precisa de Node com Playwright e do Pillow)"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from barro import defs, peca, palha, PALHA
import aves as A, cenario as C
RAIZ = AQUI.parents[1]; IMG = RAIZ / "img"; TMP = Path(tempfile.mkdtemp())
FONTES = (RAIZ / "fontes").as_uri()
CSS = f"<style>@font-face{{font-family:Fraunces;font-weight:700;src:url({FONTES}/fraunces-latin-700-normal.woff2)}}@font-face{{font-family:Nunito;font-weight:700;src:url({FONTES}/nunito-latin-700-normal.woff2)}}html,body{{margin:0;background:transparent}}svg{{display:block}}</style>"
FILA = []
SO = set(sys.argv[1:])
def foto(nome, vb, w, corpo, escala=2, transparente=True, formato="webp", q=84):
    if SO and nome not in SO and nome.split("-")[0] not in SO: return
    h = round(w * vb[3] / vb[2])
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" width="{w}" height="{h}">{corpo}</svg>'
    (TMP / f"{nome}.html").write_text(f"<!doctype html><meta charset='utf-8'>{CSS}{svg}", encoding="utf-8")
    FILA.append(dict(nome=nome, html=str(TMP / f"{nome}.html"), png=str(TMP / f"{nome}.png"), w=w, h=h, escala=escala, transparente=transparente, formato=formato, q=q))

# o tecelão em camadas
for n, f in A.CAMADAS.items():
    foto(f"weaver-{n}", A.QUADRO, 292, A.d2("w") + f("w"), 2.4)
foto("weaver", A.QUADRO, 292, A.d2("w") + A.tecelao("w", "fio"), 2)

# retratos: a ave dentro de um ninho aberto, sobre barro de cor própria
def retrato(nome, bicho, cor, x, y, e):
    s = defs("r") + f'<clipPath id="r-c"><circle cx="100" cy="100" r="92"/></clipPath>' + peca("r", "M4 100 a96 96 0 1 0 192 0 a96 96 0 1 0 -192 0", cor)
    s += f'<g clip-path="url(#r-c)"><g transform="translate({x} {y}) scale({e})">{bicho}</g></g>'
    borda = "M6 142 C40 168 160 168 194 142 C190 178 150 198 100 198 C50 198 10 178 6 142Z"
    s += peca("r", borda, "#a8752c") + f'<clipPath id="r-b"><path d="{borda}"/></clipPath><g clip-path="url(#r-b)">' + palha(lambda i, r: f"M{r.uniform(-10, 60):.0f} {146 + i*1.5:.0f} C60 {r.uniform(160, 176) + i*1.1:.0f} 140 {r.uniform(160, 176) + i*1.1:.0f} {r.uniform(150, 210):.0f} {146 + i*1.5:.0f}", 34, PALHA, (2.4, 4), 4) + "</g>"
    s += palha(lambda i, r: f"M{14 + i*17 + r.uniform(-4, 4):.0f} {150 + 14*(1 - abs(i-5)/5):.0f} l{r.uniform(-12, 12):.0f} {-r.uniform(10, 20):.0f}", 11, PALHA, (2.4, 3.4), 12)
    foto(f"retrato-{nome}", (0, 0, 200, 200), 200, s, 1.5)
retrato("weaver", A.d2("w") + A.tecelao("w"), "#a9c3bd", 134, 246, 1.06)
retrato("chico", A.chico(), "#c6d18e", 128, 258, 1.2)
retrato("jao", A.jao(), "#e9b98a", 146, 366, 1.3)

# mapa: a acácia no computador e no celular
W, H, corpo, _ = C.mapa()
def capim(sd, xs, y=6):   # tufos na frente da base, para a pedra e o ninho nascerem do chão
    return "".join(palha(lambda i, r, x=x: f"M{x + r.uniform(-5, 5):.0f} {y + r.uniform(0, 5):.0f} q{r.uniform(-6, 6):.0f} -{r.uniform(10, 18):.0f} {r.uniform(-13, 13):.0f} -{r.uniform(18, 32):.0f}", 6, PALHA, (2, 3), sd + n) for n, x in enumerate(xs))
SOMBRA_CHAO = '<ellipse cx="0" cy="8" rx="112" ry="13" fill="#4a2410" opacity=".34" filter="url(#ped-sombra)"/>'
def jao_chao(x, y, e):
    # o forno do joão-de-barro: base arredondada, enterrada no chão, e a porta em arco inteiro
    j = A.jao()
    for velho, novo in (("M-90 0 C-94 -50 -50 -80 0 -80 C50 -80 94 -50 90 0Z", "M-96 2 C-100 -52 -52 -82 0 -82 C52 -82 102 -52 96 2 C92 12 50 15 0 15 C-50 15 -92 12 -96 2Z"),
                        ("M-40 0 C-40 -26 -20 -40 0 -40 C14 -40 24 -30 26 -20 C12 -22 -2 -14 -4 0Z", "M-30 7 C-33 -28 -20 -46 -1 -46 C18 -46 31 -28 28 7 C14 10 -16 10 -30 7Z")):
        assert j.count(velho) == 1, velho
        j = j.replace(velho, novo)
    aro = '<path d="M-31 6 C-34 -30 -20 -48 -1 -48 C19 -48 32 -30 29 6" fill="none" stroke="#dca468" stroke-width="5" stroke-linecap="round"/>'
    j = j.replace('fill="#3a2414"/>', 'fill="#3a2414"/>' + aro, 1)
    return f'<g transform="translate({x} {y}) scale({e})">{defs("ped")}{SOMBRA_CHAO}{j}{capim(40, (-92, -62, 58, 90), 12)}</g>'
def chico_chao(x, y, e):
    pedra = peca("ped", "M-96 -2 C-100 -28 -60 -41 -10 -39 C44 -41 96 -28 92 -2 C90 13 48 16 0 16 C-50 16 -92 12 -96 -2Z", "#a06a45")
    return f'<g transform="translate({x} {y}) scale({e})">{defs("ped")}{SOMBRA_CHAO}{pedra}<g transform="translate(-4 -26)">{A.chico()}</g>{capim(60, (-90, -56, 40, 84), 12)}</g>'
foto("mapa", (0, 0, W, H), W, corpo + jao_chao(934, 1066, .82) + chico_chao(180, 1052, .82), 1.5, False, q=80)
cw, ch, gc, _, _, base = C.mapa_celular()
foto("mapa-celular", (0, 0, cw, ch), cw, gc + jao_chao(290, ch - 108, .66) + chico_chao(104, ch - 110, .62), 2, False, q=74)
for e in range(5):
    for v in (1, 2):
        foto(f"ninho-{e}{'b' if v == 2 else ''}", (-66, -30, 132, 176), 132, defs("n") + C.ninho("n", e, v), 2)
for n in C.EMBLEMAS:
    foto(f"emblema-{n}", (-42, -42, 84, 86), 84, defs("e") + C.disco("e", n), 2)

# interface
foto("moldura", (0, 0, 240, 240), 240, C.moldura(), 2)
foto("tranca", (0, 0, 96, 18), 96, C.tranca(96, 18), 2)
for n, cor in (("barro", "#a4501f"), ("oliva", "#5f6a1c"), ("palha", "#f0d9a4"), ("creme", "#fff8ea"), ("madeira", "#6e4420"), ("certa", "#e3ebbd"), ("errada", "#f7d3bf")):
    foto(f"placa-{n}", (0, 0, 300, 160), 300, C.placa("p", cor), 1.5)
for n, cor in (("creme", "#fff3e2"), ("amarela", "#f2c12e"), ("barro", "#a4501f"), ("oliva", "#5f6a1c")):
    foto(f"conta-{n}", (-34, -34, 68, 68), 68, C.conta("c", cor), 2)
foto("galho", (-185, -60, 2100, 140), 2100, C.galho_palco("g"), 1.1)
foto("galho-esq", (0, 0, 620, 90), 620, C.galho_esquerda("g"), 1.5)   # de onde pende o ninho grande, na página do mundo
foto("laco", (-20, -22, 40, 46), 40, C.laco(0, 0, 14), 3)   # as voltas do cordão no galho, por cima do que pende dele
foto("toco", (0, 0, 128, 60), 64, defs("o") + peca("o", "M100 -20 C98 8 84 20 58 24 C40 26 26 26 12 27 C2 28 2 44 12 44 C32 46 58 44 76 40 C106 34 124 14 126 -20Z", C.MA) + C.laco(54, 34, 11, .9), 3)   # o galho de onde pende o ninho do topo da missão
foto("beira", (0, 0, 300, 290), 300, defs("e") + peca("e", "M-20 14 C60 26 150 34 262 34 C276 34 278 50 264 51 C160 56 60 62 -20 66Z", C.MA) + "".join(f'{defs(f"e{n}")}<g transform="translate({x} {y})  scale({q})">{C.ninho(f"e{n}", 4, n + 1)}</g>' + C.laco(x, a, t) for n, (x, a, t, y, q) in enumerate(((92, 42, 17, 92, .95), (206, 43, 11, 84, 1.1)))), 1.5)   # galho com ninhos ao lado das páginas de leitura
foto("acacia", (-96, -160, 210, 180), 210, defs("a") + C.acacia_longe("a", 0, 0, 1), 1.5)
foto("laco-alto", (-20, -35, 40, 74), 40, C.laco(0, 0, 27), 3)   # o mesmo, para o galho grosso do Weaver
foto("estaca", (0, 0, 40, 90), 40, defs("t") + '<ellipse cx="20" cy="80" rx="17" ry="5" fill="#3a1c0a" opacity=".45" filter="url(#t-sombra)"/>' + peca("t", "M13 -10 H27 C28 30 27 60 28 78 C24 84 16 84 12 78 C13 60 12 30 13 -10Z", C.MA) + C.moita((9, 31), 84, 5, .55), 2)
foto("trama", (24, 24, 144, 144), 144, C.trama(), 2, False)
MASSA = '<filter id="ms" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="9" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .33  0 0 0 0 .14  0 0 0 -1.5 .82"/></filter><rect width="180" height="180" filter="url(#ms)" opacity=".3"/>'
foto("massa", (0, 0, 180, 180), 180, MASSA, 1.5)   # o grão da massinha, transparente, por cima da cor das folhas e plaquinhas
foto("seta", (0, 0, 40, 28), 20, defs("s") + peca("s", "M4 6 C12 4 28 4 36 6 C38 8 24 24 20 24 C16 24 2 8 4 6Z", "#a4501f"), 3)
FW, FH = 1600, 1000
SAVANA = defs("s") + C.ceu("s", FW, FH, "#f9e6bf", "#f0c793") + C.morros("s", FW, FH, 790)
ACACIAS = "".join(C.acacia_longe("s", x, y, e) for x, y, e in ((262, 756, .72), (376, 768, .46), (500, 764, .4)))
foto("savana", (0, 0, FW, FH), FW, SAVANA + ACACIAS + C.tufos(FW, 812, 860, 12, 5, ((930, 1050, 700, 990),)) + C.tufos(FW, 870, 990, 16, 8, ((930, 1050, 700, 990),)), 1, False, q=74)
# nas lições o painel cobriria as árvores, e no celular o Weaver fica no meio da imagem: nada nasce ali
foto("savana-licao", (0, 0, FW, FH), FW, SAVANA + C.tufos(FW, 812, 860, 12, 5, ((760, 1600, 700, 990),)) + C.tufos(FW, 870, 990, 16, 8, ((760, 1060, 700, 990),)), 1, False, q=74)
foto("piso", (0, 40, 1440, 110), 1440, defs("h") + '<path d="M-30 49 C200 37 420 55 720 47 C1020 39 1240 55 1470 49 V190 H-30Z" fill="#6f3d1a"/>' + peca("h", "M-30 52 C200 40 420 58 720 50 C1020 42 1240 58 1470 52 V190 H-30Z", "#8f5328"), 1.5)  # rodapé fixo da missão: sem capim, para não riscar o texto que passa atrás
foto("chao", (0, 0, 1440, 220), 1440, defs("h") + '<linearGradient id="h-m" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="h-some" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="220"><rect width="1440" height="220" fill="url(#h-m)"/></mask><g mask="url(#h-some)">' + peca("h", "M-30 52 C200 40 420 58 720 50 C1020 42 1240 58 1470 52 V290 H-30Z", "#8f5328") + "</g>" + C.tufos(1440, 58, 78, 34, 3), 1.5)
cena = (A.ARTE / "cena.svg").read_text(encoding="utf-8")
i = cena.index('<g transform="translate(972 742)')
cena0 = C.arruma_cena(cena[cena.index(">") + 1:i])
foto("cena", (0, 0, 1440, 860), 1440, cena0, 1.4, False, q=80)

# compartilhamento, ícones e capa
marca = '<g font-family="Fraunces" font-weight="700" fill="#2d2117"><text x="86" y="250" font-size="100">Weaver<tspan fill="#a4501f">.hub</tspan></text><text x="90" y="318" font-size="40" font-family="Nunito">GitHub para iniciantes,</text><text x="90" y="366" font-size="40" font-family="Nunito">do primeiro commit à equipe</text></g>'
og = f'<g transform="translate(-60 -44) scale(.88)">{cena0}</g><g transform="translate(795 609) scale(1.36)">{A.d2("w")}{A.tecelao("w", "fio")}</g>' + marca
foto("og", (0, 0, 1200, 630), 1200, og, 1, False, "jpg", 88)
icone = defs("i") + '<rect width="200" height="200" fill="#a9c3bd"/>' + f'<g transform="translate(196 330) scale(1.52)">{A.d2("w")}{A.tecelao("w")}</g>'
foto("icone-512", (0, 0, 200, 200), 512, icone, 1, False, "png")
foto("icone-192", (0, 0, 200, 200), 192, icone, 1, False, "png")
foto("apple-touch-icon", (0, 0, 200, 200), 180, icone, 1, False, "png")

(TMP / "lista.json").write_text(json.dumps(FILA), encoding="utf-8")
subprocess.run(["node", str(AQUI / "render.cjs"), str(TMP / "lista.json")], check=True)
for k in FILA:
    im = Image.open(k["png"]); alvo = IMG / f'{k["nome"]}.{k["formato"]}'
    if k["formato"] == "jpg": im.convert("RGB").save(alvo, quality=k["q"])
    elif k["formato"] == "png": im.convert("RGB").save(alvo)
    else: im.save(alvo, quality=k["q"], method=6)
    if k["nome"].startswith("emblema-"):   # o selo por ganhar: a mesma peça em barro cru, sem tinta
        t = [tuple(round(a + (b - a) * max(0, i - 40) / 215) for a, b in zip((104, 58, 28), (240, 208, 168))) for i in range(256)]
        cru = im.convert("L"); cru = Image.merge("RGBA", [cru.point([c[n] for c in t]) for n in range(3)] + [im.convert("RGBA").getchannel("A")])
        cru.save(IMG / f'{k["nome"]}-cru.webp', quality=k["q"], method=6)
print(len(FILA), "imagens,", sum((IMG / f'{k["nome"]}.{k["formato"]}').stat().st_size for k in FILA) // 1024, "KB")
