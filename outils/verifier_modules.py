# Contrôle des 49 modules : structure, quiz, doublons. Sortie : OK ou liste d'erreurs. Usage : python3 outils/verifier_modules.py
import json,glob,os,sys
err=[]
for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__),'..','modules','CC*.json'))):
    m=os.path.basename(f)[:-5]
    try: d=json.load(open(f,encoding='utf-8'))
    except Exception as e: err.append((m,'JSON invalide',str(e))); continue
    for k in('titre','duree','sections','quiz'):
        if k not in d: err.append((m,'champ manquant',k))
    ts=[s['titre'] for s in d.get('sections',[])]
    if not ts or "conseil d'expert" not in ts[-1]: err.append((m,"dernière section n'est pas « Le conseil d'expert »",ts[-1:]))
    for i,s in enumerate(d.get('sections',[])):
        if not s['titre'].startswith(str(i+1)+'. '): err.append((m,'numérotation',s['titre']))
    qs=[q['q'] for q in d.get('quiz',[])]
    if len(qs)!=len(set(qs)): err.append((m,'question en double',''))
    for q in d.get('quiz',[]):
        if not(0<=q['bon']<len(q['choix'])) or len(q['choix'])<2 or not q.get('expl'): err.append((m,'quiz invalide',q['q'][:50]))
print('OK' if not err else err)
sys.exit(1 if err else 0)
