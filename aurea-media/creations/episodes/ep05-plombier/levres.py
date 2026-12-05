"""Enveloppe de la voix (voix-mix.wav) à 60 i/s pour la synchro labiale de Gaspard : écrit film/src/levres.js."""
import wave, numpy as np, pathlib
ICI = pathlib.Path(__file__).parent
with wave.open(str(ICI / "voix-mix.wav")) as w:
    sr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if w.getnchannels() == 2: v = v.reshape(-1, 2).mean(1)
pas = sr // 60
e = np.array([np.sqrt((v[i:i + pas] ** 2).mean()) for i in range(0, len(v) - pas, pas)])
e = np.clip((e / np.percentile(e[e > .005], 95)) ** .7, 0, 1); e[e < .08] = 0
lis = np.zeros_like(e); s = 0.
for i, x in enumerate(e): s = s + (x - s) * (.75 if x > s else .35); lis[i] = s
(ICI / "film/src/levres.js").write_text("// Ouverture de bouche de Gaspard, 60 valeurs par seconde, tirée de la voix (levres.py). Ne pas éditer à la main.\nexport const LEVRES = [" + ",".join(f"{x:.2f}".lstrip('0') if x else '0' for x in lis) + "];\n")
print(len(lis), "valeurs")
