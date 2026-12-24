"""Gera conteudo/jogo.json a partir de ferramentas/ato1.py … ato4.py e projeto_final.py.
Uso: python3 ferramentas/gerar_conteudo.py [--conferir]"""
import json, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from conteudo import ATOS, MUNDOS
from pratica import PRATICA
RAIZ = AQUI.parent
SITE = json.loads((RAIZ / "conteudo" / "site.json").read_text(encoding="utf-8"))

missoes = []
for n in range(1, 5):
    try:
        mod = __import__(f"ato{n}")
    except ModuleNotFoundError:
        continue
    missoes += mod.M
try:
    from projeto_final import PROJETO
except ModuleNotFoundError:
    PROJETO = None

ids = [m["id"] for m in missoes]
assert len(ids) == len(set(ids)), "ids repetidos"

# As soluções saem do jogo e vão para testes/solucoes.json: { "m01b.2": [...], "m01b.T": ..., "projeto.readme": ... }
solucoes = {}
def separar(chave, ex):
    if "_solucao" in ex:
        solucoes[chave] = ex.pop("_solucao")
for m in missoes:
    for k, ex in enumerate(m["etapas"]):
        separar(f"{m['id']}.{k + 1}", ex)
    separar(f"{m['id']}.T", m["transf"])
for e in (PROJETO or {}).get("entregas", []):
    e["exercicio"].pop("modelo", None)   # no projeto final não há resposta pronta
    separar(f"projeto.{e['id']}", e["exercicio"])

mundos = []
for n, ato, nome, icone, tema in MUNDOS:
    ms = [m["id"] for m in missoes if m["mundo"] == n]
    assert len(ms) == 4 and [bool(next(x for x in missoes if x["id"] == i).get("desafio")) for i in ms] == [False] * 3 + [True], (n, ms)
    s = SITE["mundos"][n - 1]
    assert s["nome"] == nome, (s["nome"], nome)
    mundos.append({"numero": n, "nome": nome, "nome_pt": s.get("nome_pt"), "icone": icone, "tema": tema, "ato": ato, "missao": s["missao"], "sabe": s["sabe"], "missoes": ms})
dados = {"versao": 1, "atos": ATOS, "mundos": mundos, "ordem": [x for mu in mundos for x in mu["missoes"]],
         "missoes": {m["id"]: m for m in missoes}, "pratica": PRATICA,
         # as cinco missões cuja pergunta de revisão entra no teste "Já sei um pouco" de cada galho: os assuntos centrais, um de cada
         "amostra": [["m01a", "m01c", "m02a", "m02b", "m02d"], ["m03a", "m03c", "m04a", "m04b", "m04d"], ["m05c", "m06b", "m06c", "m07a", "m07b"], ["m08c", "m09a", "m09b", "m09c", "m10a"]]}
assert len(PRATICA) == len(ATOS)
if PROJETO:
    dados["projeto"] = PROJETO

saidas = {RAIZ / "conteudo" / "jogo.json": dados, RAIZ / "testes" / "solucoes.json": solucoes}
for arq, o in saidas.items():
    texto = json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    if "--conferir" in sys.argv:
        if not arq.exists() or arq.read_text(encoding="utf-8") != texto:
            sys.exit(f"{arq.relative_to(RAIZ)} desatualizado: rode python3 ferramentas/gerar_conteudo.py")
    else:
        arq.write_text(texto, encoding="utf-8")
    print(f"{arq.relative_to(RAIZ)}: {len(texto) // 1024} KB")
print(f"{len(mundos)} mundos, {len(missoes)} missões, {len(solucoes)} soluções.")
