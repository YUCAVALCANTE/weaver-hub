"""Arte do Weaver.hub: stop motion de palha, fibras e barro (massinha com volume, digitais e fibras de palha)."""
import random, math

def defs(k):
    """Filtros: barro (volume de massinha com brilho, borda levemente irregular, textura de digital) e sombra de chão."""
    return f'''<defs>
<filter id="{k}-barro" x="-15%" y="-15%" width="130%" height="135%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="n"/>
 <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feGaussianBlur in="d" stdDeviation="5" result="ba"/>
 <feSpecularLighting in="ba" surfaceScale="5" specularConstant=".55" specularExponent="16" lighting-color="#fff6e0" result="sp"><fePointLight x="-400" y="-900" z="380"/></feSpecularLighting>
 <feComposite in="sp" in2="d" operator="in" result="sp2"/>
 <feDiffuseLighting in="ba" surfaceScale="4" diffuseConstant="1" lighting-color="#fff" result="df"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting>
 <feComposite in="d" in2="df" operator="arithmetic" k1=".55" k2=".55" k3="0" k4="0" result="sh"/>
 <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="1" seed="9" result="g"/>
 <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 .62" result="g2"/>
 <feComposite in="g2" in2="d" operator="in" result="g3a"/><feComponentTransfer in="g3a" result="g3"><feFuncA type="linear" slope=".35"/></feComponentTransfer>
 <feMerge><feMergeNode in="sh"/><feMergeNode in="g3"/><feMergeNode in="sp2"/></feMerge>
</filter>
<filter id="{k}-sombra" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>'''

def peca(k, d, cor, extra="", cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<g{c} filter="url(#{k}-barro)"><path d="{d}" fill="{cor}"/>{extra}</g>'

def palha(pontos_fn, n, cores, w=(1.2, 2.6), seed=1, op=.95):
    """Fibras de palha: n fios seguindo um caminho gerado por pontos_fn(i, rnd) -> d."""
    r = random.Random(seed); s = ""
    for i in range(n):
        s += f'<path d="{pontos_fn(i, r)}" stroke="{r.choice(cores)}" stroke-width="{r.uniform(*w):.1f}" fill="none" stroke-linecap="round" opacity="{op}"/>'
    return s

PALHA = ["#e8c46a", "#d9ab4a", "#f2d68c", "#c8923a", "#b9822f"]
