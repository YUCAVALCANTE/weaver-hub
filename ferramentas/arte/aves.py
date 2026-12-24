"""As aves do Weaver.hub em massinha. O tecelão sai em camadas (corpo, cauda, asa, cabeças), no mesmo quadro, para o CSS animar.
Tecelão-mascarado (Ploceus velatus) macho: amarelo, máscara preta do bico à garganta, testa castanha, olho vermelho, bico cônico."""
import re
from pathlib import Path
from barro import defs, peca, palha, PALHA

ARTE = Path(__file__).resolve().parents[2] / "conteudo" / "arte"
QUADRO = (-150, -232, 292, 250)   # x, y, largura, altura do quadro comum das camadas
PRETO, PRETO2, AMARELO = "#1d1a16", "#26221d", "#f4c21a"

# a fibra no bico: uma tira fina e curva, que nasce larga entre as mandíbulas e afina até a ponta, com dois fiapos
FIO = ('<path d="M-97 -153 C-112 -146 -128 -122 -127 -92 C-126 -68 -114 -52 -121 -30 C-111 -50 -121 -66 -121.5 -92 C-122 -118 -110 -140 -95 -148.5Z" fill="#dcb04e" stroke="#a87a2c" stroke-width=".7"/>'
       '<path d="M-101 -149 C-114 -138 -125 -116 -124.5 -92 C-124 -72 -115 -56 -118.5 -40" stroke="#f8e3a6" stroke-width="1.1" fill="none" stroke-linecap="round"/>'
       '<path d="M-124.5 -84 C-124 -70 -130 -62 -131 -50 M-119.5 -62 C-116 -54 -112 -50 -111 -42" stroke="#c8923a" stroke-width="1.3" fill="none" stroke-linecap="round"/>')

def corpo(k):
    s = f'<g filter="url(#{k}-barro)"><path d="M-10 -40 L-17 -15 M15 -40 L16 -15" stroke="#d99a86" stroke-width="7" stroke-linecap="round"/>'
    s += '<path d="M-17 -15 C-25 -18 -31 -13 -32 -3 M-17 -15 C-20 -15 -21 -8 -21 0 M-17 -15 C-12 -17 -9 -11 -10 -2 M16 -15 C8 -18 2 -13 1 -3 M16 -15 C13 -15 12 -8 12 0 M16 -15 C21 -17 24 -11 23 -2" stroke="#d99a86" stroke-width="5.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'
    return s + peca(k, "M-70 -112 C-78 -150 -46 -176 -8 -166 C44 -156 78 -124 76 -88 C74 -56 44 -34 4 -34 C-36 -34 -60 -56 -66 -82 C-70 -94 -70 -104 -70 -112Z", AMARELO)

def cauda(k):
    s = peca(k, "M40 -84 C80 -62 110 -30 120 -4 C104 -6 92 -12 80 -20 C66 -34 50 -46 32 -56Z", "#8f8a2e")
    return s + palha(lambda i, r: f"M{48 + i*3} {-66 + i*2} C{78 + i*2} {-52 + i} {100 + i} {-30 + i} {116 - i*1.5:.0f} {-6 - i*1.2:.0f}", 7, ["#b8a63a", "#6f6a1e", "#d4c255"], (1.4, 2.4), 5)

def asa(k):
    s = peca(k, "M-20 -140 C14 -152 56 -134 76 -100 C86 -80 82 -62 70 -54 C40 -64 4 -82 -10 -100 C-20 -112 -24 -128 -20 -140Z", "#9c9428")
    for i in range(5):
        x, y = -4 + i*14, -134 + i*6
        s += f'<path d="M{x} {y} C{x+8} {y-3} {x+15} {y+2} {x+16} {y+10} C{x+8} {y+12} {x+2} {y+7} {x} {y}Z" fill="#3a3416" stroke="#e8cf3a" stroke-width="2" stroke-linejoin="round"/>'
    for i in range(5):
        x, y = -2 + i*12, -114 + i*7
        s += f'<path d="M{x} {y} C{x+24} {y+2} {x+48} {y+18} {x+64} {y+38} C{x+44} {y+30} {x+20} {y+20} {x} {y+8}Z" fill="#2e2a14" stroke="#e8cf3a" stroke-width="2" stroke-linejoin="round"/>'
    return s

def cabeca(k, pose="calma"):
    """calma: bico fechado; fio: fibra no bico; feliz: canta, de bico aberto e olho sorrindo; pensa: olho para cima"""
    s = peca(k, "M-86 -160 C-88 -192 -62 -210 -34 -204 C-8 -198 6 -176 2 -152 C-2 -130 -20 -112 -44 -112 C-68 -114 -84 -138 -86 -160Z", AMARELO)
    s += f'<g filter="url(#{k}-barro)"><path d="M-86 -166 C-82 -184 -70 -194 -56 -196 C-50 -186 -46 -172 -46 -158 C-46 -140 -50 -126 -58 -116 C-72 -120 -82 -132 -86 -148 C-88 -154 -88 -160 -86 -166Z" fill="{PRETO}"/>'
    s += '<path d="M-58 -196 C-48 -200 -36 -200 -28 -196 C-38 -192 -46 -186 -50 -178 C-52 -186 -54 -192 -58 -196Z" fill="#8a4a1c"/></g>'
    if pose == "feliz":
        s += '<path d="M-86 -164 L-108 -160 L-86 -148Z" fill="#8c2f22"/>'
        s += f'<g filter="url(#{k}-barro)"><path d="M-84 -170 C-98 -174 -112 -174 -121 -170 C-111 -162 -98 -157 -84 -157Z" fill="{PRETO2}"/><path d="M-84 -154 C-94 -150 -103 -146 -108 -139 C-99 -138 -90 -140 -83 -144Z" fill="{PRETO2}"/></g>'
        s += '<path d="M-70 -161 C-67 -169 -57 -169 -54 -161" stroke="#f0563a" stroke-width="5" fill="none" stroke-linecap="round"/>'
    else:
        s += f'<g filter="url(#{k}-barro)"><path d="M-84 -168 C-98 -166 -112 -160 -118 -152 C-108 -146 -96 -144 -84 -148Z" fill="{PRETO2}"/></g>'
        s += '<path d="M-116 -152 C-106 -153 -94 -154 -85 -156" stroke="#5a5348" stroke-width="1.6" fill="none"/>'
        dx, dy = (1.5, -2.5) if pose == "pensa" else (0, 0)
        s += f'<circle cx="-62" cy="-164" r="7.5" fill="#d23a1c"/><circle cx="{-63+dx}" cy="{-164+dy}" r="4" fill="#120e0a"/><circle cx="{-65.5+dx}" cy="{-166.5+dy}" r="1.8" fill="#fff"/>'
    if pose == "fio":
        s += f'<g filter="url(#{k}-sb)">' + FIO + '</g>'
    return s

def d2(k):
    return defs(k) + f'<defs><filter id="{k}-sb" x="-40%" y="-20%" width="180%" height="140%"><feDropShadow dx="1.5" dy="2" stdDeviation="1.2" flood-color="#3a2614" flood-opacity=".5"/></filter></defs>'

def palpebra():
    return f'<circle cx="-62" cy="-164" r="9.5" fill="{PRETO}"/><path d="M-70 -163 C-66 -159 -58 -159 -54 -163" stroke="#6a6256" stroke-width="2.4" fill="none" stroke-linecap="round"/>'

CAMADAS = {"cauda": cauda, "corpo": corpo, "asa": asa, "cabeca": cabeca, "cabeca-fio": lambda k: cabeca(k, "fio"), "cabeca-feliz": lambda k: cabeca(k, "feliz"), "cabeca-pensa": lambda k: cabeca(k, "pensa"), "palpebra": lambda k: palpebra()}

def tecelao(k, pose="calma"):
    return cauda(k) + corpo(k) + cabeca(k, pose) + asa(k)

# Chico e Mestre Jão: os desenhos aprovados na ementa (conteudo/arte), sem a sombra oval; o Chico também sem o graveto
def _miolo(nome, pref):
    t = (ARTE / f"{nome}.svg").read_text(encoding="utf-8")
    t = t[t.index(">") + 1:t.rindex("</svg>")]
    ids = set(re.findall(r'id="([\w-]+)"', t))
    for i in sorted(ids, key=len, reverse=True):
        t = t.replace(f'id="{i}"', f'id="{pref}-{i}"').replace(f'url(#{i})', f'url(#{pref}-{i})')
    return re.sub(r'<ellipse [^>]*opacity="\.35"[^>]*/>', '', t)
def chico(pref="ch", graveto=False):
    t = _miolo("p-aprendiz", pref)
    return t if graveto else re.sub(r'<g filter="url\(#[\w-]+\)"><path d="M-70 -6 C-20 -12 30 -10 74 -2".*?</g>', '', t, count=1, flags=re.S)
def jao(pref="ja"):
    return _miolo("p-mentor", pref)
