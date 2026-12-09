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
s=json.dumps(D,ensure_ascii=False).replace('</','<\\/')
open(f,'w',encoding='utf-8').write(h[:m.start(2)]+s+h[m.end(2):])
print('modules mis à jour :',n,'sur',len(mods))
