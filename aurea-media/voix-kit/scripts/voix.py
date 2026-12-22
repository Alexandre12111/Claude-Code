"""Chaîne de voix d'Alexandre (reconstruite le 24/11/2026, le kit d'origine ayant été perdu).

Méthode identique à l'ancien kit : Chatterbox Multilingual (français), exagération 0,7, guidage 0,5, plusieurs prises par
réplique, contrôle de chaque prise par Whisper (texte) et par l'encodeur de voix (timbre). Nouveauté : une référence
par intention, tirée des mémos enregistrés le 24/11 (references/ref-*.wav).

Fichier de répliques : une ligne par réplique, au format « intention|texte ». Intentions : pose, energique, chaleureux,
questions, libre. Un « ! » devant le texte réserve EX_FORT à la réplique.
Sortie (même format que l'ancien kit, lu par calage.py) : <sortie>/lNN.wav (meilleure prise), lNN_cSEED.wav, lNN.json.

Usage : EX=0.7 CFG=0.5 SEEDS=101,113,127 python scripts/voix.py repliques.txt sortie_xxx
CONFIDENTIEL : ces fichiers contiennent la voix d'Alexandre. Ne pas publier, ne pas versionner dans un dépôt partagé,
ne faire dire à sa voix que des textes qu'il a validés.
"""
import json, os, re, sys, unicodedata, difflib, shutil
from pathlib import Path
import numpy as np, soundfile as sf, torch, librosa

ICI = Path(__file__).resolve().parent.parent
EX, EX_FORT, CFG = float(os.environ.get('EX', .7)), float(os.environ.get('EX_FORT', .7)), float(os.environ.get('CFG', .5))
SEEDS = [int(s) for s in os.environ.get('SEEDS', '101,113,127,131,137,149').split(',')]
NGOOD = int(os.environ.get('NGOOD', 4))          # on s'arrête après NGOOD prises valides
REFS = {k: ICI / 'references' / f'ref-{v}.wav' for k, v in {'pose': '1-pose', 'energique': '2-energique', 'chaleureux': '3-chaleureux', 'questions': '4-questions', 'libre': '5-libre', 'ancienne': 'ancienne'}.items()}   # « ancienne » : voix des épisodes 1 et 2, isolée de la vidéo

NOMBRES = {'0': 'zéro', '1': 'un', '2': 'deux', '3': 'trois', '4': 'quatre', '5': 'cinq', '6': 'six', '7': 'sept', '8': 'huit', '9': 'neuf', '10': 'dix', '22': 'vingt-deux', '30': 'trente', '02': 'deux', '48': 'quarante-huit', '23': 'vingt-trois', '45': 'quarante-cinq', '89': 'quatre-vingt-neuf'}
def norme(t):
    t = t.lower().replace('’', "'").replace('€', ' euros ')
    t = re.sub(r"(\d+)\s*h\s*(\d+)", r"\1 heures \2", t); t = re.sub(r"(\d+)\s*h\b", r"\1 heures", t)   # « 22h02 », « 22 h »
    t = re.sub(r'\d+', lambda m: NOMBRES.get(m.group(), m.group()), t)
    t = unicodedata.normalize('NFD', t); t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    t = re.sub(r"[^a-z' ]+", ' ', t.replace('-', ' '))
    # homophones fréquents acceptés (même prononciation)
    for a, b in ((r"\bces\b", 'ses'), (r"\bc'est\b", 'ses'), (r"\bchangerai\b", 'changerais'), (r"\bimages?\b", 'image'), (r"\bchantiers?\b", 'chantier'), (r"\bgou ?gueule?s?\b", 'google'), (r"\b(tchatte?|tchat|chat) ?(ge pe te|gpt|g p t)\b", 'chatgpt'), (r"\bclaudes?\b", 'claude'), (r"\bavis\b", 'avis'), (r"\bcarime?s?\b", 'karim'), (r"\bsara\b", 'sarah'), (r"\b(tomas|thoma)\b", 'thomas'), (r"\bnadya\b", 'nadia')):
        t = re.sub(a, b, t)
    return ' '.join(t.split())

def main():
    lignes = [l.strip() for l in open(sys.argv[1], encoding='utf-8') if l.strip()]
    sortie = ICI / sys.argv[2]; sortie.mkdir(exist_ok=True)
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    import whisper
    torch.set_num_threads(max(1, os.cpu_count() - 1))
    _charge = torch.load   # le modèle publié a été sauvegardé sur GPU : on force le chargement sur le processeur
    torch.load = lambda *a, **k: _charge(*a, **{**k, 'map_location': torch.device('cpu')})
    tts = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
    asr = whisper.load_model('medium')
    # TIMBRE=memo-3-chaleureux : l'intonation reste celle de la référence « ancienne », le timbre vient d'un vrai mémo (ressemblance
    # aux 5 mémos : 0,70 -> 0,85 et 0,81 -> 0,89 sur deux phrases d'essai, même clarté pour Whisper). Aucun effet ajouté.
    if os.environ.get('TIMBRE'):
        t, _ = librosa.load(str(ICI / 'memos' / (os.environ['TIMBRE'] + '.flac')), sr=24000); t = librosa.effects.trim(t, top_db=35)[0][:240000]
        gen = tts.s3gen.embed_ref(torch.from_numpy(np.clip(t * (.1 / np.sqrt(np.mean(t ** 2))), -1, 1)), 24000, device='cpu')
        _inf = tts.s3gen.inference; tts.s3gen.inference = lambda speech_tokens, ref_dict, **k: _inf(speech_tokens=speech_tokens, ref_dict=gen, **k)
    # empreinte de la voix réelle : les 5 mémos nettoyés
    memos = [librosa.load(str(p), sr=16000)[0] for p in sorted((ICI / 'memos').glob('memo-*.flac'))]   # empreinte : tes 5 mémos originaux
    cible = np.mean(tts.ve.embeds_from_wavs(memos, sample_rate=16000), 0); cible /= np.linalg.norm(cible)
    for n, brut in enumerate(lignes):
        if (sortie / f'l{n:02d}.json').exists(): continue   # reprise : réplique déjà faite
        intention, txt = brut.split('|', 1) if '|' in brut else ('pose', brut)
        fort = txt.startswith('!'); txt = txt.lstrip('!').strip()
        ex_l, cfg_l = (EX_FORT if fort else EX), CFG
        if '@' in intention:   # réglage propre à la réplique : « energique@0.95/0.3|texte »
            intention, regl = intention.split('@'); ex_l, cfg_l = (float(v) for v in regl.split('/'))
        ref = REFS[intention.strip()]; prises = []
        for graine in SEEDS:
            torch.manual_seed(graine); np.random.seed(graine)
            x = tts.generate(txt, language_id='fr', audio_prompt_path=str(ref), exaggeration=ex_l, cfg_weight=cfg_l)[0].numpy()
            f = sortie / f'l{n:02d}_c{graine}.wav'; sf.write(str(f), x, tts.sr)
            r = asr.transcribe(str(f), language='fr', word_timestamps=True)
            mots = [{'w': w['word'].strip(), 'a': round(w['start'], 2), 'b': round(w['end'], 2)} for s in r['segments'] for w in s['words']]
            entendu = r['text'].strip()
            ratio = difflib.SequenceMatcher(None, norme(entendu), norme(txt)).ratio()
            e = tts.ve.embeds_from_wavs([librosa.resample(x, orig_sr=tts.sr, target_sr=16000)], sample_rate=16000)[0]
            sim = float(np.dot(e / np.linalg.norm(e), cible))
            f0, vo, _ = librosa.pyin(x, fmin=70, fmax=400, sr=tts.sr, frame_length=1024); f0 = f0[vo]
            melodie = float(np.std(12 * np.log2(f0 / np.median(f0)))) if len(f0) > 5 else 0.
            dur = len(x) / tts.sr; debit = len(norme(txt).split()) / max(.5, (mots[-1]['b'] - mots[0]['a']) if mots else dur)
            ok = bool(ratio >= .97) and bool( len(norme(entendu).split()) <= len(norme(txt).split()) + 1 and 1.6 < debit < 5.5)
            prises.append({'file': f'{sys.argv[2]}/{f.name}', 'ok': ok, 'sim': sim, 'ratio': round(ratio, 3), 'debit': round(float(debit), 2), 'melodie': round(melodie, 2), 'ex': ex_l, 'cfg': cfg_l, 'heard': entendu, 'dur': dur, 'words': mots})
            print(f'{n} c {graine} {"OK " if ok else "NON"} {sim:.3f} t{ratio:.2f} m{melodie:.1f} | {entendu}', flush=True)
            if sum(p['ok'] for p in prises) >= NGOOD: break
        bonnes = [p for p in prises if p['ok']] or prises
        best = max(bonnes, key=lambda p: (p['ratio'] >= .99, p['sim'] + .02 * p['melodie']))   # texte exact d'abord, puis timbre et expressivité
        if not any(p['ok'] for p in prises): print(f'!! l{n:02d} : aucune prise correcte, à vérifier à l\'écoute', flush=True)
        shutil.copy(ICI / best['file'], sortie / f'l{n:02d}.wav')
        json.dump({'text': txt, 'intention': intention, 'fort': fort, 'reference': ref.name, 'best': best['file'], 'takes': prises}, open(sortie / f'l{n:02d}.json', 'w'), ensure_ascii=False, indent=1)
        print(f"-> l{n:02d}.wav  {Path(best['file']).name}  sim {best['sim']:.3f}  | {best['heard']}", flush=True)
    print('FINI', flush=True)

if __name__ == '__main__':
    main()
