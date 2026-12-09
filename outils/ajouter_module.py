# Outil : crée un NOUVEAU module « Conseils comptoir » (fichier, carte, place dans l'ordre) sans le PC.
# À n'utiliser que pour un thème validé par Romain (liste « Nouvelles formations validées » de suivi_reserve.md).
#
# Usage, dans un script lancé depuis la racine du dépôt :
#   import sys; sys.path.insert(0, 'outils'); from ajouter_module import ajouter, P
#   ajouter(module, carte)
# module = {"titre", "duree" ("12 min"), "objectifs" [3 à 5], "sections" [{"titre", "blocs"}], "cas" [{"situation", "reponse"}],
#           "quiz" [{"q", "choix" [4], "bon", "expl"}], "sources" [{"nom", "url"}]}
#   Blocs possibles : {"p"}, {"h"}, {"ul": [...]}, {"ol": [...]}, {"cle"}, {"alerte": "Titre", "ul": [...]},
#                     {"produits": [P("Classique|Naturel|Aromathérapie|Matériel", "Nom", "Quand et pourquoi", "Marques")]}
#   Dernière section obligatoire : « Le conseil d'expert », dont le premier bloc est
#   {"cle": "La phrase dont le patient se souviendra : « … »"}.
# carte  = {"sujet", "a_retenir" [3 phrases], "orienter" (une phrase)}
# Le numéro (CC50, CC51…) et la numérotation des sections sont attribués par l'outil.
# Le module est placé dans le groupe « Les plus courants au comptoir », à la suite des nouveaux modules déjà ajoutés.
import json, os, re, glob, datetime

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = lambda t, n, q, e='': {"t": t, "n": n, "q": q, "e": e}
TYPES = ('Classique', 'Naturel', 'Aromathérapie', 'Matériel')

def _controle(m, c):
    e = []
    for k in ('titre', 'duree', 'objectifs', 'sections', 'cas', 'quiz', 'sources'):
        if not m.get(k): e.append('champ manquant : ' + k)
    if e: return e
    if not 3 <= len(m['objectifs']) <= 5: e.append('3 à 5 objectifs')
    if not 4 <= len(m['sections']) <= 8: e.append('4 à 8 sections')
    if "conseil d'expert" not in m['sections'][-1]['titre']: e.append("la dernière section doit être « Le conseil d'expert »")
    else:
        b0 = m['sections'][-1]['blocs'][0]
        if not str(b0.get('cle', '')).startswith('La phrase dont le patient se souviendra'): e.append("« Le conseil d'expert » doit commencer par la phrase à retenir")
    prods = [x for s in m['sections'] for b in s['blocs'] for x in b.get('produits', [])]
    if len(prods) < 4: e.append('au moins 4 produits à conseiller')
    for x in prods:
        if x.get('t') not in TYPES or not x.get('n') or not x.get('q'): e.append('produit invalide : ' + str(x)[:60])
    if not any(b.get('alerte') for s in m['sections'] for b in s['blocs']): e.append('au moins un bloc « alerte » (quand orienter)')
    for s in m['sections']:
        for b in s['blocs']:
            if not set(b) <= {'p', 'h', 'ul', 'ol', 'cle', 'alerte', 'produits'}: e.append('bloc inconnu : ' + str(list(b)))
    if len(m['cas']) < 2 or any(not x.get('situation') or not x.get('reponse') for x in m['cas']): e.append('au moins 2 cas (situation, reponse)')
    if len(m['quiz']) < 6: e.append('au moins 6 questions')
    for q in m['quiz']:
        if len(q.get('choix', [])) != 4 or not (0 <= q.get('bon', -1) < 4) or not q.get('expl') or not q.get('q'): e.append('question invalide : ' + str(q.get('q'))[:50])
    if len(m['sources']) < 2 or any(not str(s.get('url', '')).startswith('https://') or not s.get('nom') for s in m['sources']): e.append('au moins 2 sources officielles (nom, url https)')
    if not c.get('sujet') or len(c.get('a_retenir', [])) != 3 or not c.get('orienter'): e.append('carte : sujet, 3 phrases à retenir, orienter')
    txt = json.dumps([m, c], ensure_ascii=False)
    for mot in ('Beaumont', 'Nice Avenir', 'bilan partagé de médication'):
        if mot.lower() in txt.lower(): e.append('mention interdite : ' + mot)
    return e

def ajouter(module, carte):
    err = _controle(module, carte)
    assert not err, err
    f = os.path.join(R, 'index.html'); h = open(f, encoding='utf-8').read()
    mm = re.search(r'(<script id="donnees" type="application/json">)(.*?)(</script>)', h, re.S)
    D = json.loads(mm.group(2).replace('<\\/', '</'))
    norm = lambda s: re.sub(r'[^a-z]', '', s.lower())
    assert all(norm(x['titre']) != norm(module['titre']) for x in D['modules'].values()), 'un module porte déjà ce titre'
    nums = [int(k[2:]) for k in D['modules']] + [int(os.path.basename(p)[2:4]) for p in glob.glob(os.path.join(R, 'modules', 'CC*.json'))]
    mid = 'CC%02d' % (max(nums) + 1)
    secs = []
    for i, s in enumerate(module['sections']):
        secs.append({'titre': '%d. %s' % (i + 1, re.sub(r'^\d+\.\s*', '', s['titre'])), 'blocs': s['blocs']})
    d = {'id': mid, 'titre': module['titre'], 'duree': module['duree'], 'maj': datetime.date.today().strftime('%d/%m/%Y'),
         'objectifs': module['objectifs'], 'sections': secs, 'cas': module['cas'], 'quiz': module['quiz'], 'sources': module['sources']}
    c = {'id': mid, 'rubrique': 'Conseil au comptoir', 'sujet': carte['sujet'], 'a_retenir': ' | '.join(carte['a_retenir']),
         'orienter': carte['orienter'], 'lien_cahier': '', 'date_cahier': '', 'equipe': 'oui'}
    # Place dans l'ordre d'affichage : en tête du groupe A, après les nouveaux modules (CC50 et suivants) déjà placés.
    ma = re.search(r"const CC_A = \[([^\]]*)\]", h)
    assert ma, 'liste CC_A introuvable dans index.html'
    ids = re.findall(r"'(CC\d+)'", ma.group(1))
    assert mid not in ids
    pos = 0
    while pos < len(ids) and int(ids[pos][2:]) >= 50: pos += 1
    ids.insert(pos, mid)
    liste = "const CC_A = [" + ', '.join("'%s'" % i for i in ids) + "]"
    D['modules'][mid] = d; D['conseils'].append(c)
    s = json.dumps(D, ensure_ascii=False).replace('</', '<\\/')
    h2 = h[:mm.start(2)] + s + h[mm.end(2):]
    h2 = h2.replace(ma.group(0), liste, 1)
    assert h2.count(liste) == 1
    json.dump(d, open(os.path.join(R, 'modules', mid + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(f, 'w', encoding='utf-8').write(h2)
    print('Module ajouté :', mid, '|', d['titre'], '|', len(secs), 'sections,', len(d['quiz']), 'questions | position', pos + 1, 'du groupe A')
    return mid
