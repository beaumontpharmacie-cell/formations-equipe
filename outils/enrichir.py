# Outil : ajoute des sections à un module avant « Le conseil d'expert », corrige des phrases, ajoute des questions.
import json,os,datetime
def enrichir(mid, corrections, sections, questions, duree=None):
    f=os.path.join(os.path.dirname(__file__),'..','modules',mid+'.json')
    s=open(f,encoding='utf-8').read()
    for a,b in corrections:
        a2=json.dumps(a,ensure_ascii=False)[1:-1]; b2=json.dumps(b,ensure_ascii=False)[1:-1]
        assert s.count(a2)>=1,(mid,a[:50]); s=s.replace(a2,b2)
    d=json.loads(s)
    assert not any(x['titre'].split('. ',1)[-1]==sections[0]['titre'] for x in d['sections']),'déjà fait'
    exp=[x for x in d['sections'] if "conseil d'expert" in x['titre']]
    for e in exp: d['sections'].remove(e)
    for x in sections+exp:
        x['titre']=str(len(d['sections'])+1)+'. '+x['titre'].split('. ',1)[-1]; d['sections'].append(x)
    d['quiz']+=questions; d['maj']=datetime.date.today().strftime('%d/%m/%Y')
    if duree: d['duree']=duree
    json.dump(d,open(f,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    print(mid,[x['titre'] for x in d['sections']],len(d['quiz']))
P=lambda t,n,q,e='':{"t":t,"n":n,"q":q,"e":e}
