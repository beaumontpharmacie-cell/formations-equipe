# Met en texte un sous-onglet de la base Claude Docs (résultat d'un appel « read » enregistré dans un fichier).
# La base n'est jamais copiée dans le dépôt : ce script lit seulement le fichier de résultat de la session en cours.
#
# Usage, depuis la racine du dépôt :
#   python3 -I outils/lire_base.py RESULTAT [SUITE ...]                      liste des sections et nombre de fiches
#   python3 -I outils/lire_base.py RESULTAT [SUITE ...] -s "Peau" -d 1 -n 12  fiches 1 à 12 de la section « Peau »
#   python3 -I outils/lire_base.py RESULTAT [SUITE ...] -s "Peau" -t         titres seuls de la section
# RESULTAT = fichier où la session a enregistré la lecture complète du sous-onglet.
# SUITE    = fichier(s) des lectures complémentaires, quand le script affiche « SUITE NON LUE ».
import sys, json, re, argparse
import xml.etree.ElementTree as ET

def xml_du_fichier(chemin):
    brut = open(chemin, encoding='utf-8').read()
    textes = [brut]
    try:
        j = json.loads(brut)
        if isinstance(j, list):
            textes = [e.get('text', '') for e in j if isinstance(e, dict)]
        elif isinstance(j, dict):
            textes = [json.dumps(j)]
    except Exception:
        pass
    for t in textes:
        i = t.find('{"verdict"')
        if i < 0:
            continue
        try:
            obj, _ = json.JSONDecoder().raw_decode(t[i:])
            return obj['data']['xml'], obj['data'].get('next')
        except Exception:
            continue
    sys.exit('Fichier non reconnu : ' + chemin)

def texte(e):
    return re.sub(r'\s+', ' ', ''.join(e.itertext())).strip()

class Ids:
    # Les identifiants courts (« .123 ») reprennent le préfixe du dernier identifiant complet.
    def __init__(self): self.p = ''
    def complet(self, i):
        if not i: return ''
        if i.startswith('.'): return self.p + i
        self.p = i.split('.')[0]
        return i

def lire(chemins):
    sections, courant, suite = [], None, None
    for n, c in enumerate(chemins):
        x, _ = xml_du_fichier(c)
        racine = ET.fromstring(x)
        ids = Ids()
        for e in racine.iter():
            if 'id' in e.attrib: e.set('idc', ids.complet(e.attrib['id']))
            if e.tag == 'gap' and e.attrib.get('from'): ids.complet(e.attrib['from'])
        suite = None
        for b in list(racine):
            if b.tag == 'paragraph' and b.attrib.get('heading') in ('2', '3'):
                courant = {'titre': texte(b), 'fiches': []}
                sections.append(courant)
            elif b.tag == 'list':
                if courant is None:
                    courant = {'titre': '(début)', 'fiches': []}; sections.append(courant)
                for it in list(b):
                    if it.tag == 'listItem': courant['fiches'].append(it)
            elif b.tag == 'gap':
                if b.attrib.get('from'):
                    suite = {'blocs': b.attrib.get('blocks'), 'from': b.attrib['from']}
                # un « gap » sans « from » en tête d'une lecture complémentaire = ce qui a déjà été lu
    return sections, suite

def fiche_en_texte(it, num):
    paras = [c for c in it if c.tag == 'paragraph']
    titre = texte(paras[0]) if paras else '(sans titre)'
    lien = it.find('.//link')
    out = ['### Fiche %d — %s' % (num, titre)]
    if lien is not None and lien.attrib.get('href'): out.append('Lien : ' + lien.attrib['href'])
    for sous in [c for c in it if c.tag == 'list']:
        for p in sous.iter('listItem'):
            ps = [c for c in p if c.tag == 'paragraph']
            if ps: out.append('- ' + texte(ps[0]))
    for g in it.iter('gap'):
        parent = next((l for l in it.iter('list')), None)
        out.append('[FICHE INCOMPLÈTE : %s bloc(s) non lus. Relire avec payload {"kind":"view","parentId":"%s"}]'
                   % (g.attrib.get('blocks', '?'), parent.attrib.get('idc', '') if parent is not None else ''))
    return '\n'.join(out), titre

def main():
    a = argparse.ArgumentParser()
    a.add_argument('fichiers', nargs='+')
    a.add_argument('-s', '--section'); a.add_argument('-d', '--debut', type=int, default=1)
    a.add_argument('-n', '--nombre', type=int, default=12); a.add_argument('-t', '--titres', action='store_true')
    o = a.parse_args()
    sections, suite = lire(o.fichiers)
    if not o.section:
        for s in sections: print('%4d fiches | %s' % (len(s['fiches']), s['titre']))
    else:
        cible = [s for s in sections if s['titre'].lower().startswith(o.section.lower())]
        if not cible: sys.exit('Section introuvable. Sections : ' + ' ; '.join(s['titre'] for s in sections))
        f = cible[0]['fiches']
        print('## %s — %d fiches lues' % (cible[0]['titre'], len(f)))
        if o.titres:
            for i, it in enumerate(f, 1): print('%3d. %s' % (i, fiche_en_texte(it, i)[1]))
        else:
            for i, it in enumerate(f[o.debut - 1:o.debut - 1 + o.nombre], o.debut): print('\n' + fiche_en_texte(it, i)[0])
    if suite:
        print('\nSUITE NON LUE : %s bloc(s) après la dernière section. Refaire « read » sur le même corps avec payload '
              '{"kind":"view","from":"%s"}, puis relancer ce script en ajoutant le fichier obtenu.' % (suite['blocs'], suite['from']))

main()
