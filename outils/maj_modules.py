# Reconstruit les modules « Conseils comptoir » dans index.html à partir de modules/CC*.json (sans le PC).
# Usage depuis la racine du dépôt : python3 outils/maj_modules.py
import json,glob,os,re,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
f=os.path.join(R,'index.html'); h=open(f,encoding='utf-8').read()
m=re.search(r'(<script id="donnees" type="application/json">)(.*?)(</script>)',h,re.S)
D=json.loads(m.group(2).replace('<\\/','</'))
mods={}
for p in sorted(glob.glob(os.path.join(R,'modules','CC*.json'))):
    d=json.load(open(p,encoding='utf-8')); mods[d['id']]=d
assert set(mods)==set(D['modules']),('module sans entrée dans index.html : utiliser outils/ajouter_module.py',sorted(set(mods)^set(D['modules'])))
cartes={c['id'] for c in D['conseils']}; ordre=set(re.findall(r"'(CC\d+)'",''.join(re.findall(r'CC_[ABC] = \[[^\]]*\]',h))))
assert set(mods)<=cartes and set(mods)<=ordre,('module sans carte ou hors ordre',sorted(set(mods)-cartes),sorted(set(mods)-ordre))
n=sum(1 for k in mods if mods[k]!=D['modules'].get(k))
D['modules']=mods
# liste de secours des actualités (affichée avant le chargement d'actus.json) et date du pied de page
import datetime
try:
    from zoneinfo import ZoneInfo; _now=datetime.datetime.now(ZoneInfo('Europe/Paris'))
except Exception: _now=datetime.datetime.now()
_a=os.path.join(R,'actus.json')
if os.path.exists(_a): D['actus']=json.load(open(_a,encoding='utf-8'))['actus']
D['maj']=_now.strftime('%d/%m/%Y à %Hh%M')
# version.json : la page le lit à l'ouverture et se recharge si sa propre date est différente
json.dump({'v':D['maj']},open(os.path.join(R,'version.json'),'w',encoding='utf-8'),ensure_ascii=False)
s=json.dumps(D,ensure_ascii=False).replace('</','<\\/')
open(f,'w',encoding='utf-8').write(h[:m.start(2)]+s+h[m.end(2):])
print('modules mis à jour :',n,'sur',len(mods))
