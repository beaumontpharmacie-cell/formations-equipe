# Contrôle du contenu du site : modules (structure, quiz, carte, ordre) et fichiers de donnees/. Sortie : OK ou liste d'erreurs.
# Usage depuis la racine du dépôt : python3 outils/verifier_modules.py
import json,glob,os,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
err=[]; ids=[]
for f in sorted(glob.glob(os.path.join(R,'modules','CC*.json'))):
    m=os.path.basename(f)[:-5]; ids.append(m)
    try: d=json.load(open(f,encoding='utf-8'))
    except Exception as e: err.append((m,'JSON invalide',str(e))); continue
    for k in('id','titre','duree','objectifs','sections','quiz','carte'):
        if k not in d: err.append((m,'champ manquant',k))
    if d.get('id')!=m: err.append((m,"l'id ne correspond pas au nom du fichier",d.get('id')))
    c=d.get('carte') or {}
    for k in('rubrique','sujet','a_retenir'):
        if not c.get(k): err.append((m,'carte : champ manquant',k))
    ts=[s['titre'] for s in d.get('sections',[])]
    if not ts or "conseil d'expert" not in ts[-1]: err.append((m,"dernière section n'est pas « Le conseil d'expert »",ts[-1:]))
    for i,s in enumerate(d.get('sections',[])):
        if not s['titre'].startswith(str(i+1)+'. '): err.append((m,'numérotation',s['titre']))
    qs=[q['q'] for q in d.get('quiz',[])]
    if len(qs)!=len(set(qs)): err.append((m,'question en double',''))
    for q in d.get('quiz',[]):
        if not(0<=q['bon']<len(q['choix'])) or len(q['choix'])<2 or not q.get('expl'): err.append((m,'quiz invalide',q['q'][:50]))
# ordre d'affichage : chaque module y figure une fois, et rien d'autre
try:
    O=json.load(open(os.path.join(R,'modules','ordre.json'),encoding='utf-8'))
    o=[i for g in O['groupes'] for i in g['ids']]
    if len(o)!=len(set(o)): err.append(('ordre.json','module en double',sorted({i for i in o if o.count(i)>1})))
    if set(o)-set(ids): err.append(('ordre.json','module sans fichier',sorted(set(o)-set(ids))))
    if set(ids)-set(o): err.append(('ordre.json','module absent de l\'ordre (il ne serait pas affiché)',sorted(set(ids)-set(o))))
    for g in O['groupes']:
        if not g.get('titre'): err.append(('ordre.json','groupe sans titre',''))
except Exception as e: err.append(('ordre.json','illisible',str(e)))
# données Winpharma, vidéos, réglages, actualités
def lire(p):
    try: return json.load(open(os.path.join(R,p),encoding='utf-8'))
    except Exception as e: err.append((p,'illisible',str(e))); return None
F=lire('donnees/formations.json'); T=lire('donnees/fiches.json'); V=lire('donnees/videos.json'); S=lire('donnees/site.json'); A=lire('actus.json')
if isinstance(F,list):
    fi=[f.get('id') for f in F]
    if len(fi)!=len(set(fi)): err.append(('formations.json','id en double',''))
    for f in F:
        for k in('id','domaine','carence','priorite','ressource'):
            if k not in f: err.append(('formations.json','champ manquant',(f.get('id'),k)))
    if isinstance(T,dict):
        if set(T)-set(fi): err.append(('fiches.json','fiche sans formation',sorted(set(T)-set(fi))))
        for k,t in T.items():
            if not t.get('texte'): err.append(('fiches.json','fiche vide',k))
elif F is not None: err.append(('formations.json','doit être une liste',''))
if V is not None and not (isinstance(V.get('videos'),list) and isinstance(V.get('resumes'),list)): err.append(('videos.json','videos et resumes attendus',''))
if S is not None:
    if not isinstance(S.get('pdfs'),list): err.append(('site.json','pdfs attendu',''))
    for p in S.get('pdfs',[]):
        if not os.path.exists(os.path.join(R,'docs',p)): err.append(('site.json','PDF absent de docs/',p))
    if 'service_role' in json.dumps(S) or 'secret' in json.dumps(S).lower(): err.append(('site.json','clé secrète interdite',''))
if A is not None:
    if not isinstance(A.get('actus'),list): err.append(('actus.json','actus attendu',''))
    else:
        ai=[a.get('id') for a in A['actus']]
        if len(ai)!=len(set(ai)): err.append(('actus.json','id en double',''))
        for a in A['actus']:
            if not a.get('id') or not a.get('titre') or not a.get('categorie'): err.append(('actus.json','actualité incomplète',a.get('id')))
# domaines des Conseils comptoir : codes courts et uniques, modules existants, aucun module dans deux domaines
# (un module absent de tout domaine n'est pas une erreur : la page le range dans « Autres sujets »)
Dm=lire('donnees/domaines.json')
if Dm is not None:
    dl=Dm.get('domaines')
    if not isinstance(dl,list): err.append(('domaines.json','domaines attendu',''))
    else:
        cs=[d.get('code') for d in dl]; di=[i for d in dl for i in d.get('ids',[])]
        if len(cs)!=len(set(cs)): err.append(('domaines.json','code en double',''))
        for d in dl:
            if not d.get('nom') or not d.get('code') or len(d['code'])>8 or not d['code'].isalnum(): err.append(('domaines.json','domaine sans nom ou code invalide (8 lettres ou chiffres au plus)',d.get('code')))
        if len(di)!=len(set(di)): err.append(('domaines.json','module dans deux domaines',sorted({i for i in di if di.count(i)>1})))
        if set(di)-set(ids): err.append(('domaines.json','module sans fichier',sorted(set(di)-set(ids))))
print('OK' if not err else err)
sys.exit(1 if err else 0)
