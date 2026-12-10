# À lancer quand index.html (le code ou le design de la page) a été modifié, avant de publier.
# Il inscrit la même version dans index.html (const VERSION) et dans version.json : les pages déjà ouvertes sur les téléphones
# de l'équipe voient la différence et se rechargent seules. Inutile pour une mise à jour de contenu (modules/, donnees/, actus.json).
# Usage depuis la racine du dépôt : python3 outils/version.py
import os,re,json,datetime
try:
    from zoneinfo import ZoneInfo; n=datetime.datetime.now(ZoneInfo('Europe/Paris'))
except Exception: n=datetime.datetime.now()
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
v=n.strftime('%d/%m/%Y à %Hh%M')
f=os.path.join(R,'index.html'); h=open(f,encoding='utf-8').read()
h2,k=re.subn(r"const VERSION = '[^']*';","const VERSION = '%s';"%v,h)
assert k==1,'const VERSION introuvable dans index.html'
open(f,'w',encoding='utf-8').write(h2)
json.dump({'v':v},open(os.path.join(R,'version.json'),'w',encoding='utf-8'),ensure_ascii=False)
print('version',v)
