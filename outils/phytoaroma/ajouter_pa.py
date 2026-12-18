# Publie un module Phytoaroma : contrôle de structure (celui des Conseils comptoir) + contrôles propres à Phytoaroma + fidélité au dossier source,
# puis écrit modules/PAxx.json, place le module dans le groupe « Phytoaroma » de modules/ordre.json et marque le plan « fait (PAxx) ».
# Une entrée du plan de type « fiche » (statut « fiche à faire ») suit le format court : 6 questions, 2 sources, 2 produits naturels ou d'aromathérapie au moins.
# Usage depuis la racine du dépôt : python3 outils/phytoaroma/ajouter_pa.py SLUG module.json DOSSIER.md
#   module.json = {"module": {...}, "carte": {...}}, même format que outils/ajouter_module.py, avec en plus une section « Avant de conseiller ».
# Rien n'est écrit tant qu'une erreur subsiste.
import sys, os, json, re, glob, datetime
ICI = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(ICI, '..', '..')
sys.path.insert(0, os.path.join(ICI, '..')); sys.path.insert(0, ICI)
from ajouter_module import _controle          # contrôle de structure existant, inchangé
from verifier_fidelite import verifier

GROUPE = {'titre': 'Phytoaroma', 'texte': 'Phytothérapie, aromathérapie et produits naturels : le bon conseil au comptoir.', 'ids': []}

def controle_pa(m, c, fiche=False):
    e = []
    if not any('avant de conseiller' in s['titre'].lower() and any(b.get('alerte') for b in s['blocs']) for s in m['sections']):
        e.append('section « Avant de conseiller » obligatoire, avec un bloc « alerte » (grossesse, allaitement, enfant, interactions, contre-indications)')
    prods = [x for s in m['sections'] for b in s['blocs'] for x in b.get('produits', [])]
    mini = 2 if fiche else 3     # une fiche (une huile essentielle ou une plante) est plus courte qu'un module de situation
    if sum(1 for x in prods if x['t'] in ('Naturel', 'Aromathérapie')) < mini: e.append('au moins %d produits Naturel ou Aromathérapie' % mini)
    if any(not s['url'].startswith('https://www.lemoniteurdespharmacies.fr/') for s in m['sources']): e.append('les sources doivent être des articles du Moniteur (url https://www.lemoniteurdespharmacies.fr/…)')
    if len(m['sources']) < (2 if fiche else 3): e.append('au moins %d articles du Moniteur en sources' % (2 if fiche else 3))
    if len(m['quiz']) < (6 if fiche else 8): e.append('au moins %d questions de quiz pour Phytoaroma' % (6 if fiche else 8))
    return e

def ajouter(slug, module, carte, dossier):
    plan_f = os.path.join(R, 'outils', 'phytoaroma', 'plan_phytoaroma.json'); plan = json.load(open(plan_f, encoding='utf-8'))
    ent = next((x for x in plan['modules'] if x['slug'] == slug), None)
    err = []
    if not ent: err.append('slug inconnu dans le plan : ' + slug)
    fiche = bool(ent and ent.get('type') == 'fiche')     # fiche = format court (une huile essentielle ou une plante), statut « fiche à faire »
    if ent and ent['statut'] != ('fiche à faire' if fiche else 'à faire'): err.append('ce module est déjà fait : ' + ent['statut'])
    err += _controle(module, carte) + controle_pa(module, carte, fiche) + verifier(module, carte, dossier)
    if err:
        print('REFUSÉ, rien n\'est écrit :\n- ' + '\n- '.join(err)); sys.exit(1)
    fo = os.path.join(R, 'modules', 'ordre.json'); O = json.load(open(fo, encoding='utf-8'))
    pa = [p for p in glob.glob(os.path.join(R, 'modules', 'PA*.json'))]
    mid = 'PA%02d' % (max([int(os.path.basename(p)[2:-5]) for p in pa] + [0]) + 1)
    norm = lambda s: re.sub(r'[^a-z]', '', s.lower())
    for p in glob.glob(os.path.join(R, 'modules', '*.json')):
        if os.path.basename(p) != 'ordre.json': assert norm(json.load(open(p, encoding='utf-8'))['titre']) != norm(module['titre']), 'un module porte déjà ce titre'
    secs = [{'titre': '%d. %s' % (i + 1, re.sub(r'^\d+\.\s*', '', s['titre'])), 'blocs': s['blocs']} for i, s in enumerate(module['sections'])]
    d = {'id': mid, 'titre': module['titre'], 'duree': module['duree'], 'maj': datetime.date.today().strftime('%d/%m/%Y'),
         'objectifs': module['objectifs'], 'sections': secs, 'cas': module['cas'], 'quiz': module['quiz'], 'sources': module['sources'],
         'carte': {'rubrique': 'Phytoaroma', 'sujet': carte['sujet'], 'a_retenir': ' | '.join(carte['a_retenir']), 'orienter': carte['orienter'], 'lien_cahier': '', 'date_cahier': '', 'equipe': 'oui'}}
    g = next((x for x in O['groupes'] if x['titre'] == 'Phytoaroma'), None)
    if not g: g = dict(GROUPE); O['groupes'].append(g)      # en dernier : n'altère pas les coefficients des autres groupes
    g['ids'].append(mid)
    ent['statut'] = 'fait (%s, %s)' % (mid, datetime.date.today().strftime('%d/%m/%Y'))
    for f, obj in ((os.path.join(R, 'modules', mid + '.json'), d), (fo, O), (plan_f, plan)):
        with open(f, 'w', encoding='utf-8') as h: json.dump(obj, h, ensure_ascii=False, indent=1); h.write('\n')
    print('Module ajouté :', mid, '|', d['titre'], '|', len(secs), 'sections,', len(d['quiz']), 'questions, groupe Phytoaroma')
    return mid

if __name__ == '__main__':
    slug, mf, df = sys.argv[1:4]
    j = json.load(open(mf, encoding='utf-8')); ajouter(slug, j['module'], j['carte'], open(df, encoding='utf-8').read())
