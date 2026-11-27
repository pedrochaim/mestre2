"""Resume resultado.json (de medir.ps1): os ganhos calculados ou, no modo verificar, o volume de cada segundo já com o
ganho, o que ficou fora da meta (±1,5 dB), o grave (dB da energia abaixo de 120 Hz) e o ataque (ms até o som começar)."""
import json, os
r = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "resultado.json"), encoding="utf-8"))
print("modo:", r["modo"])
for x in r["res"]:
    seg, z = x["seg"], x["zero"]
    grave = max([seg[k]["grave"] for k in seg] + [z["grave"]])
    ataques = [seg[k]["ataque"] for k in "7654321"]
    if r["modo"] == "verificar":
        print(f'{x["nome"][:34]:36} ganho {x["ganho"]}  7..4 {[round(seg[k]["lufs"], 1) for k in "7654"]}  3..1 {[round(seg[k]["lufs"], 1) for k in "321"]}'
              f'  zero {round(z["lufs"], 1)}  pico {x["picoSeg"]:.2f}/{x["picoZero"]:.2f}  fora {x["fora"] or "-"}  grave {grave}  ataque {ataques}/{z["ataque"]}  ruim {x["ruim"] or "-"}')
    else:
        d = x["depois"]
        print(f'{x["nome"][:34]:36} ganho {x["ganho"]}  7..4 {[d["seg"][k] for k in "7654"]}  3..1 {[d["seg"][k] for k in "321"]}  zero {d["zero"]}'
              f'  pico {d["picoSeg"]}/{d["picoZero"]}  grave {grave}  ruim {x["ruim"] or "-"}')
