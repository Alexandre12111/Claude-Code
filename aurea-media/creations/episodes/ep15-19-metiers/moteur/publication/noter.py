#!/usr/bin/env python3
"""noter.py <ep> <jj/mm> <ig> <fb> <yt> <tt> : note la publication dans PLANNING-VIDEOS.md et dans les légendes de l'épisode."""
import os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
e, d, ig, fb, yt, tt = sys.argv[1:]; L = f"Instagram {ig}, Facebook {fb}, YouTube {yt}, TikTok {tt}, fiche Google"
p = 'PLANNING-VIDEOS.md'; s = open(p).read().split('\n'); i = [k for k, l in enumerate(s) if l.startswith(f'| {d}, 18 h 45')][0]; assert s[i].endswith(' | |') and 'publiée le' not in s[i], 'déjà noté'
s[i] = s[i][:-4] + f" ; publiée le {d} : {L} publiée | |"; open(p, 'w').write('\n'.join(s))
p = f'episodes/ep15-19-metiers/{e}/LEGENDES.md'; t = open(p).read().split('\n'); k = [k for k, l in enumerate(t) if l.startswith('Statut')][0]; t[k] += f" Publiée le {d} : {L}."; open(p, 'w').write('\n'.join(t))
