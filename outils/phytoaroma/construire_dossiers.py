# Rassemble, pour chaque module du plan Phytoaroma, un dossier source tiré de la base privée « Santé naturelle » du Moniteur.
# La base (texte des articles) reste sur le PC de Romain : elle n'est JAMAIS copiée dans le dépôt, qui est public.
# Usage :  python3 outils/phytoaroma/construire_dossiers.py BASE.md SORTIE [slug ...]
#   BASE.md = Moniteur_sante_naturelle_base_AAAA-MM-JJ.md ; SORTIE = dossier de travail HORS du dépôt ; sans slug : tous les modules « à faire ».
# Écrit SORTIE/<slug>.md (articles retenus, du plus récent au plus ancien, avec date, lien et mention « ANCIEN » avant 2018)
# et SORTIE/_rapport.md (nombre d'articles, taille, titres retenus par module).
import re, sys, os, json, unicodedata

ICI = os.path.dirname(os.path.abspath(__file__))
SEUIL = 8            # score minimal pour retenir un article
LIMITE_CORPS = 7000  # caractères gardés par article
LIMITE_DOSSIER = 110000
ANCIEN = '2018'      # avant cette année : à signaler dans le module
HORS_SUJET = re.compile(r'formation en ligne|controles? des agents|retraite|taxe lapin|onav|comptoir des pharmacies|culottes|cosmetiques? solides|chien|chat\b|veterinaire|animaux', re.I)

def sans_accent(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()

def lire_base(chemin):
    t = open(chemin, encoding='utf-8').read()
    arts = []
    for b in t.split('\n### ')[1:]:
        tete, _, corps = b.partition('\n\n')
        lignes = b.split('\n')
        titre = lignes[0].strip()
        def champ(nom):
            m = re.search(r'^- ' + nom + r' : (.*)$', b, re.M)
            return m.group(1).strip() if m else ''
        corps = b.split('\n\n', 1)[1] if '\n\n' in b else ''
        corps = corps.replace('\n---\n', '').strip()
        arts.append({'titre': titre, 'date': champ('Date').split(' ')[0], 'lien': champ('Lien'), 'cat': champ('Catégorie auto'), 'corps': corps})
    return arts

def score(a, rx):
    t = sans_accent(a['titre']); c = sans_accent(a['corps'])
    return 6 * min(len(rx.findall(t)), 3) + min(len(rx.findall(c)), 10)

def construire(arts, mod):
    rx = re.compile(mod['requete'], re.I)
    cand = []
    for a in arts:
        if len(a['corps']) < 700 or HORS_SUJET.search(sans_accent(a['titre'])) or a['cat'] == 'Cosmétique': continue
        s = score(a, rx)
        if s >= SEUIL:
            bonus = 4 if a['date'] >= '2023' else 2 if a['date'] >= ANCIEN else -2  # le récent d'abord
            cand.append((s + bonus, a))
    cand.sort(key=lambda x: x[1]['date'], reverse=True)   # à score égal, le plus récent
    cand.sort(key=lambda x: -x[0])
    cand = cand[:mod.get('maxi_articles', 14)]
    cand.sort(key=lambda x: x[1]['date'], reverse=True)
    sortie, total, retenus = [], 0, []
    for s, a in cand:
        corps = a['corps'][:LIMITE_CORPS]
        bloc = '### %s\n- Date : %s%s\n- Lien : %s\n- Score : %d\n\n%s\n\n---\n' % (a['titre'], a['date'], ' (ANCIEN : avant %s)' % ANCIEN if a['date'] < ANCIEN else '', a['lien'], s, corps)
        if total + len(bloc) > LIMITE_DOSSIER: break
        sortie.append(bloc); total += len(bloc); retenus.append((a['date'], a['titre'], a['lien'], a['date'] < ANCIEN))
    tete = '# Dossier source : %s\n\nModule : %s (rang %s). Articles du Moniteur des pharmacies retenus : %d. Usage interne : matière première, jamais recopiée.\nRègle de date : en cas de désaccord entre deux articles, le plus récent l\'emporte ; un article « ANCIEN » ne sert seul que s\'il n\'existe rien de plus récent, et le module le signale.\n\n' % (mod['titre'], mod['slug'], mod.get('rang', '?'), len(sortie))
    return tete + '\n'.join(sortie), retenus, total

if __name__ == '__main__':
    base, sortie = sys.argv[1], sys.argv[2]
    slugs = sys.argv[3:]
    os.makedirs(sortie, exist_ok=True)
    plan = json.load(open(os.path.join(ICI, 'plan_phytoaroma.json'), encoding='utf-8'))
    arts = lire_base(base)
    mods = [m for m in plan['modules'] if (m['slug'] in slugs if slugs else m['statut'] == 'à faire')]
    rap = ['# Rapport des dossiers (%d articles dans la base)\n' % len(arts)]
    for m in mods:
        txt, retenus, n = construire(arts, m)
        open(os.path.join(sortie, m['slug'] + '.md'), 'w', encoding='utf-8').write(txt)
        rec = sum(1 for r in retenus if not r[3])
        rap.append('\n## %s (%s) : %d articles, %d caractères, %d récents (depuis %s)\n' % (m['titre'], m['slug'], len(retenus), n, rec, ANCIEN))
        for r in retenus: rap.append('- %s%s | %s\n' % (r[0], ' ANCIEN' if r[3] else '', r[1][:90]))
    open(os.path.join(sortie, '_rapport.md'), 'w', encoding='utf-8').write(''.join(rap))
    print(''.join(rap)[:200000])
