# Contrôle de fidélité d'un module Phytoaroma à son dossier source (articles du Moniteur). Bloquant : aucune publication si une erreur.
# Règle de Romain (18/12/2026) : aucun article antérieur à 2023, ni dans les dossiers ni dans les sources.
# Règles : (1) chaque dose, âge, durée, fréquence ou pourcentage écrit dans le module (hors mauvaises réponses du quiz) se retrouve
# dans un article du dossier (tous datent d'au moins 2023) ;
# (2) chaque marque citée figure dans le dossier ; (3) aucune suite de 10 mots identique à un article (pas de recopie) ;
# (4) aucune substance retirée du marché ; (5) chaque source citée est un article du dossier, daté de 2023 ou après, avec sa date.
# Usage : python3 outils/phytoaroma/verifier_fidelite.py module.json DOSSIER.md     (module.json = {"module": {...}, "carte": {...}})
import re, sys, json, unicodedata

NOMBRES = {'un':1,'une':1,'deux':2,'trois':3,'quatre':4,'cinq':5,'six':6,'sept':7,'huit':8,'neuf':9,'dix':10,'onze':11,'douze':12,'quinze':15,'vingt':20,'trente':30}
RETIRES = ['phenylpropanolamine','pholcodine','ephedra','ephedre','kava','aristoloche','pouxit lotion']
UNITES = [(r'semaines?','semaine'),(r'jours?','jour'),(r'mois','mois'),(r'ans?','an'),(r'heures?|h','heure'),(r'minutes?|min','min'),(r'gouttes?','goutte'),
          (r'gelules?','gelule'),(r'comprimes?','comprime'),(r'capsules?','capsule'),(r'sachets?','sachet'),(r'cuilleres?','cuillere'),(r'mg','mg'),(r'µg|mcg|ug','µg'),
          (r'kg','kg'),(r'ml','ml'),(r'cl','cl'),(r'g','g'),(r'l','l'),(r'%','%'),(r'fois','fois'),(r'ppm','ppm'),(r'ui','ui'),(r'cm','cm'),(r'mm','mm')]
RX_U = '|'.join('(?P<u%d>%s)' % (i, a) for i, (a, _) in enumerate(UNITES))
NUM = r'\d+(?:\.\d+)?'
RX_M = re.compile(r'(?<![\w.])(' + NUM + r')(?:\s*(?:a|-|–|ou|et|/)\s*(' + NUM + r'))?\s*(?:' + RX_U + r')(?![a-zµ])')

def norm(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
    s = s.replace('\u2019', "'")
    s = re.sub('[\u00a0\u1680\u2000-\u200b\u202f\u205f\u3000]', ' ', s)   # toutes les espaces typographiques (le Moniteur écrit « 1 800 mg » avec une fine)
    s = re.sub(r'(\d),(\d)', r'\1.\2', s)
    s = re.sub(r'(\d) (\d{3})(?!\d)', r'\1\2', s)
    s = re.sub(r'\b(' + '|'.join(NOMBRES) + r')\b', lambda m: str(NOMBRES[m.group(1)]), s)
    return s

def mesures(texte):
    out = set()
    for m in RX_M.finditer(norm(texte)):
        u = next(UNITES[i][1] for i in range(len(UNITES)) if m.group('u%d' % i))
        for n in (m.group(1), m.group(2)):
            if n: out.add((float(n), u))
    return out

def textes_module(mod, carte):
    t = [mod['titre']] + mod['objectifs']
    for s in mod['sections']:
        t.append(s['titre'])
        for b in s['blocs']:
            for k, v in b.items():
                if k == 'produits':
                    for p in v: t += [p['n'], p['q']]
                elif isinstance(v, list): t += [str(x) for x in v]
                else: t.append(str(v))
    for c in mod['cas']: t += [c['situation'], c['reponse']]
    for q in mod['quiz']: t += [q['q'], q['choix'][q['bon']], q['expl']]   # les mauvaises réponses ne sont pas contrôlées
    t += [carte.get('sujet', ''), carte.get('orienter', '')] + list(carte.get('a_retenir', []))
    return t

def blocs_dossier(dossier):
    rec, anc = [], []
    for b in dossier.split('\n---\n'):
        tete = b.strip().split('\n', 3)
        if not b.strip().startswith('### '): 
            if '### ' not in b: continue
        (anc if re.search(r'\(ANCIEN', b) else rec).append(b)
    return rec, anc

def verifier(mod, carte, dossier):
    err = []
    rec, anc = blocs_dossier(dossier)
    mr = set().union(*[mesures(b) for b in rec]) if rec else set()
    ma = set().union(*[mesures(b) for b in anc]) if anc else set()
    for ch in textes_module(mod, carte):
        for (n, u) in mesures(ch):
            if (n, u) in mr: continue
            if (n, u) in ma: err.append('chiffre trouvé seulement dans un article ANCIEN (avant 2018) : %g %s  (dans : %s…)' % (n, u, ch[:60]))
            else: err.append('chiffre absent des articles du dossier : %g %s  (dans : %s…)' % (n, u, ch[:60]))
    nd = norm(dossier)
    for s in mod['sections']:
        for b in s['blocs']:
            for p in b.get('produits', []):
                for marque in [x.strip() for x in re.split(r'[,;/]| ou ', p.get('e', '')) if x.strip()]:
                    if norm(marque) not in nd: err.append('marque absente du dossier : ' + marque)
    # recopie : aucune suite de 10 mots identique
    mots = lambda s: re.findall(r"[a-z0-9]+", norm(s))
    dm = mots(dossier); ens = {' '.join(dm[i:i + 10]) for i in range(len(dm) - 9)}
    for ch in textes_module(mod, carte):
        w = mots(ch)
        for i in range(len(w) - 9):
            if ' '.join(w[i:i + 10]) in ens: err.append('recopie probable (10 mots identiques) : ' + ' '.join(w[i:i + 10])); break
    tout = norm(json.dumps([mod, carte], ensure_ascii=False))
    for r in RETIRES:
        if r in tout: err.append('substance retirée du marché citée : ' + r)
    dates = {u: d for d, u in re.findall(r'^- Date : (\S+)[^\n]*\n- Lien : (\S+)', dossier, re.M)}
    for s in mod['sources']:
        if s['url'] not in dates: err.append('source hors dossier : ' + s['url'])
        elif dates[s['url']] < '2023': err.append('source antérieure à 2023, interdite : ' + s['url'])
        if not re.search(r'(19|20)\d\d', s['nom']): err.append('la source doit porter sa date dans son nom : ' + s['nom'][:60])
    return err

if __name__ == '__main__':
    d = json.load(open(sys.argv[1], encoding='utf-8')); doss = open(sys.argv[2], encoding='utf-8').read()
    e = verifier(d['module'], d['carte'], doss)
    print('OK : fidélité au dossier' if not e else 'ERREURS :\n- ' + '\n- '.join(e)); sys.exit(1 if e else 0)
