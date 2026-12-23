# Kit de voix d'Alexandre

**CONFIDENTIEL.** Ce kit contient la voix d'Alexandre. Il sert uniquement à ses propres vidéos : ne pas le publier, ne pas le
versionner dans un dépôt partagé, et ne faire dire à sa voix que des textes qu'il a validés.

Version nettoyée du 25/11/2026.

## Contenu

| Dossier | Contenu |
|---|---|
| `memos/` | Les 5 mémos originaux d'Alexandre (Dictaphone, 48 kHz, FLAC sans perte) : la source de tout le reste |
| `references/ref-ancienne.wav` | **Voix par défaut** : la voix des épisodes 1 et 2, isolée de la musique (Demucs) |
| `references/ref-1-pose.wav` … `ref-5-libre.wav` | Variantes par intention (posé, énergique, chaleureux, questions, libre), tirées des mémos traités |
| `references/ambiance.wav` | Silence de pièce réel, ajouté très bas sous la voix pour éviter le « vide » numérique |
| `scripts/voix.py` | Génération (Chatterbox Multilingual) avec contrôle Whisper et choix de la meilleure prise |
| `scripts/restaurer.py` | Restauration (Resemble Enhance) : aigus et air retrouvés, grésillement atténué |
| `scripts/accelerer.py` | Accélération légère sans changer la hauteur (Rubber Band), facultative |
| `scripts/controle_souffles.py` | Détecte les souffles et respirations dans la voix calée d'un épisode et les baisse de 20 dB (`--corriger`) |
| `scripts/traitement.py` | Traitement « studio » d'un vrai enregistrement (débruitage, égalisation, volume −16 LUFS) |
| `repliques/exemple-audit01.txt` | Exemple de fichier de répliques |

## Fabriquer la voix d'une vidéo (réglages validés)

1. **Écrire les répliques**, une par ligne, au format `ancienne@0.7/0.5|Texte validé.`
   (intention @ exagération / guidage). Écrire les nombres en toutes lettres ; « audit » s'écrit `audite` pour garder le « t ».
2. **Générer** : `venv-voix/bin/python scripts/voix.py repliques/ma-video.txt sortie_ma_video`
   Plusieurs prises par réplique ; le texte exact passe avant tout, puis la ressemblance et l'expressivité.
   **Ne jamais utiliser `TIMBRE`.** Essayé le 23/12/2026 sur les ép. 15 à 19 : Alexandre préfère sa voix d'avant (référence `ancienne` seule, réglage 0.6/0.3, comme l'ép. 14). Toute modification de sa voix doit être écoutée et validée avant de produire une série.
3. **Restaurer en douceur** : `LAMBD=0.1 TAU=0.3 venv-enhance/bin/python scripts/restaurer.py sortie_ma_video`
4. **Relire chaque réplique avec Whisper.** Si un mot est abîmé, reprendre cette réplique seule en `LAMBD=0.4 TAU=0.3`.
5. **Caler et mixer** (dans le dossier de la vidéo) : `HUMAIN=1 RESTAURE=1 RYTHME=0.85 python calage.py <kit> <dossier_tel>`

Les dossiers `sortie_*` sont temporaires : une fois la vidéo livrée, on peut les supprimer.

## Installer les environnements (machine sans carte graphique)

```
# synthèse et Whisper
python3 -m venv venv-voix && venv-voix/bin/pip install chatterbox-tts openai-whisper soundfile librosa pyloudnorm "setuptools<81" "numpy>=2.1,<2.4"
# restauration (inférence seulement)
python3 -m venv venv-enhance && venv-enhance/bin/pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
venv-enhance/bin/pip install --no-deps resemble-enhance
venv-enhance/bin/pip install celluloid librosa matplotlib numpy omegaconf pandas ptflops rich scipy soundfile tqdm resampy tabulate huggingface_hub "setuptools<81"
# traitement studio et séparation voix / musique (DeepFilterNet impose numpy < 2)
python3 -m venv venv-audio && venv-audio/bin/pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
venv-audio/bin/pip install deepfilternet pedalboard pyloudnorm scipy soundfile demucs "setuptools<81"
```

Corrections connues :
- Chatterbox : le modèle publié a été sauvegardé sur GPU ; `voix.py` force déjà le chargement sur processeur.
- Resemble Enhance : `deepspeed` ne sert qu'à l'entraînement, créer un module factice (`DeepSpeedConfig`,
  `accelerator.get_accelerator`, `runtime.engine.DeepSpeedEngine`, `runtime.utils.clip_grad_norm_`). Avec numpy 2, dans
  `resemble_enhance/enhancer/lcfm/cfm.py`, remplacer `float(scipy.optimize.fsolve(...))` par `float(np.ravel(scipy.optimize.fsolve(...))[0])`.
- DeepFilterNet : modèle à télécharger sur `raw.githubusercontent.com/Rikorose/DeepFilterNet/main/models/DeepFilterNet3.zip` ;
  avec un torchaudio récent, remplacer dans `df/io.py` l'import de `torchaudio.backend.common` par `AudioMetaData = object`.
- Demucs : modèle officiel de son auteur sur Hugging Face, `adefossez/HTDemucs` (format safetensors).
- ffmpeg : toujours `-nostdin` en arrière-plan ; éviter le rééchantillonneur `soxr`, qui bloque avec certaines versions.

## Historique des voix

| Voix | Référence | Statut |
|---|---|---|
| Ancienne voix (épisodes 1 et 2) | `ref-ancienne.wav` | **Par défaut** depuis le 25/11/2026 |
| Voix « studio » par intention | `ref-1` à `ref-5` | Variantes, plus fidèles au timbre réel mais jugées moins vivantes |
| Version dynamique | `ref-2-energique`, exagération 0,9 à 1,1, accélération | Abandonnée au profit de l'ancienne voix |

## Mises à jour du 1er décembre 2026 (épisode 3)
- `scripts/voix.py` : la relecture Whisper accepte « 22 », « 30 », « 22h02 » écrits en chiffres, et « Gougueule » (Google prononcé à l'anglaise).
- `repliques/ep03.txt` : les 13 répliques validées de l'épisode 3 (l06 réécrite : « Alors il retourne sur Gougueule… et tombe sur ton concurrent. Lui, on l'appelle en un clic. »).
- `sortie_ep03` (prises retenues, restaurées en douceur ; l03 restaurée avec TAU 0,2) et `sortie_ep03b` (nouvelle l06), plus la voix off assemblée `voix_off_ep03.wav` et ses sous-titres.
- Essais d'autres moteurs abandonnés : OmniVoice (licence non commerciale) et CosyVoice3 (non testé, désinstallé). On garde l'ancienne voix.
