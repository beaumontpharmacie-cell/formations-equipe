# Publie dans actus.json les actualités préparées par la veille du Moniteur (tâche planifiée « Publier les actualités »).
# Usage depuis la racine : python3 outils/publier_actus.py FILE.json
# FILE.json : liste d'objets {categorie, date, retirer_le, titre, a_retenir, detail (facultatif), remplace (facultatif : id AC à remplacer)}.
# Le script retire les actualités périmées, écarte les titres déjà en ligne et les entrées périmées, attribue les numéros AC et garde 60
# actualités au plus (les plus anciennes partent d'abord, les ruptures en dernier). Une entrée mal formée est refusée et signalée,
# les autres sont publiées. Rien n'est écrit si rien ne change.
import sys,re,json,os,datetime,unicodedata
try:
    from zoneinfo import ZoneInfo; AUJ=datetime.datetime.now(ZoneInfo('Europe/Paris')).date()
except Exception: AUJ=datetime.date.today()
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','actus.json'); MAX=60
CATS=['Ruptures et remplacements','Délivrance et remboursement','Conseil au comptoir','Vaccination','Génériques et biosimilaires','Nouveaux médicaments','Vigilances']
norm=lambda s:re.sub(r'[^a-z0-9]+',' ',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).strip()

def defaut(q):
    if not isinstance(q,dict): return 'pas un objet'
    for k in ('categorie','date','retirer_le','titre','a_retenir'):
        if not isinstance(q.get(k),str) or not q[k].strip(): return k+' absent'
    if q['categorie'] not in CATS: return 'catégorie inconnue'
    try: datetime.datetime.strptime(q['date'],'%d/%m/%Y'); datetime.date.fromisoformat(q['retirer_le'])
    except ValueError: return 'date illisible'
    if len(q['titre'])>90: return 'titre de plus de 90 caractères'
    if len(q['a_retenir'])>220: return 'a_retenir de plus de 220 caractères'
    if not isinstance(q.get('detail',''),str): return 'detail doit être un texte'

def publier(file,d,auj):
    """Renvoie (actus.json mis à jour, compte rendu)."""
    j=auj.isoformat(); L=list(d['actus']); cr={'ajoutees':[],'deja_en_ligne':[],'perimees':[],'refusees':[],'retirees':[]}
    num=max([int(m.group(1)) for a in L for m in [re.match(r'AC(\d+)$',a['id'])] if m]+[int(d.get('dernier_id',0))])
    for a in [a for a in L if a.get('retirer_le') and a['retirer_le']<j]: L.remove(a); cr['retirees'].append(a['id'])
    for q in file:
        e=defaut(q); t=q.get('titre','?') if isinstance(q,dict) else '?'
        if e: cr['refusees'].append(str(t)+' : '+e); continue
        if q['retirer_le']<j: cr['perimees'].append(t); continue
        if norm(t) in [norm(a['titre']) for a in L]: cr['deja_en_ligne'].append(t); continue
        if q.get('remplace'):
            for a in [a for a in L if a['id']==q['remplace']]: L.remove(a); cr['retirees'].append(a['id'])
        num+=1; n={'id':'AC%02d'%num,'categorie':q['categorie'],'date':q['date'],'ajoute_le':j}
        n.update({k:q[k] for k in ('retirer_le','titre','a_retenir','detail') if q.get(k)})
        L.insert(0,n); cr['ajoutees'].append(n['id']+' '+t)
    def age(a):
        m=re.match(r'(?:(\d+)/)?(\d+)/(\d{4})$',a.get('date','')); return (a['categorie']=='Ruptures et remplacements',a.get('ajoute_le',''),(m.group(3),m.group(2),m.group(1) or '00') if m else ())
    while len(L)>MAX: a=min(L,key=age); L.remove(a); cr['retirees'].append(a['id'])
    if cr['ajoutees'] or cr['retirees']: d=dict(d,maj=j,dernier_id=num,actus=L)
    cr['en_ligne']=len(L); return d,cr

if __name__=='__main__':
    file=json.load(open(sys.argv[1],encoding='utf-8')); d0=json.load(open(F,encoding='utf-8'))
    assert isinstance(file,list),'la file doit être une liste'
    d,cr=publier(file,d0,AUJ)
    if d is not d0: open(F,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
    print(json.dumps(cr,ensure_ascii=False,indent=1)); print('actus.json modifié' if d is not d0 else 'rien à publier')
