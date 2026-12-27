import json,base64,re,sys,datetime
from playwright.sync_api import sync_playwright
import os,pathlib,glob
QUI=pathlib.Path(__file__).resolve().parent; RADICE=QUI.parent.parent
APP=(RADICE/'index.html').as_uri(); os.makedirs('/tmp/app',exist_ok=True)
BANCA=os.environ.get('FILE_BANCA','')   # facoltativo: un file vero della banca, resta sul computer
VECCHIA=os.environ.get('APP_VECCHIA','') # il file dell'app 1.1, per la prova di passaggio: di solito arriva dall'archivio
if not VECCHIA and (RADICE/'archivio'/'app-spese-1.1.zip').exists():
    import zipfile
    z=zipfile.ZipFile(RADICE/'archivio'/'app-spese-1.1.zip'); VECCHIA='/tmp/app/v11.html'; open(VECCHIA,'wb').write(z.read([n for n in z.namelist() if n.endswith('.html') and '/' not in n][0]))
MODELLO=os.environ.get('MODELLO_RATE','')
(pathlib.Path('/tmp/app')/'avvisi.mjs').write_text(__import__('textwrap').dedent((lambda t:t[t.index("<<'FINE'\n")+8:t.index('          FINE\n')])((QUI.parent/'avvisi'/'avvisi.yml').read_text(encoding='utf-8'))),encoding='utf-8')
def dallo_zip(v):
    """una versione vecchia dell'app, presa dall'archivio"""
    import zipfile
    z=zipfile.ZipFile(RADICE/'archivio'/('app-spese-%s.zip'%v)); f=pathlib.Path('/tmp/app/v%s.html'%v); f.write_bytes(z.read([n for n in z.namelist() if n.endswith('.html') and '/' not in n][0])); return f.as_uri()
def finta():
    """un file della banca inventato"""
    f='/tmp/app/finta.csv'; open(f,'w',encoding='utf-8').write('Data;Descrizione;Importo;Stato\n'+''.join('%02d/12/2026;Spesa numero %d;-%d,50;SI\n'%(d,d,d+3) for d in range(1,13))); return f
PW='lampo tavolo neve corda pino'
class Hub:
    def __init__(s): s.file=None; s.sha=None; s.n=0; s.priv=True; s.scrivi=True; s.ok=True; s.log=[]; s.msg=[]; s.giu=False; s.chiave='github_pat_'+'A'*30; s.primaDiPut=None; s.altri={}
    def risp(s,route,code,body,raw=False):
        route.fulfill(status=code,headers={'access-control-allow-origin':'*','content-type':'application/json'},body=body if raw else json.dumps(body))
    def gestisci(s,route):
        q=route.request; u=q.url.replace('https://api.github.com',''); s.log.append(q.method+' '+u)
        if s.giu: return route.abort('internetdisconnected')
        if q.method=='OPTIONS': return route.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'})
        if q.headers.get('authorization')!='Bearer '+s.chiave or not s.ok: return s.risp(route,401,{'message':'Bad credentials'})
        if u=='/user': return s.risp(route,200,{'login':'io'})
        if u.lower()!=u and False: pass
        if u=='/repos/io/dati-spese': return s.risp(route,200,{'private':s.priv})
        if u=='/repos/io/dati-spese/contents/dati.json':
            if q.method=='GET':
                if s.file is None: return s.risp(route,404,{'message':'Not Found'})
                if 'raw' in q.headers.get('accept',''): return s.risp(route,200,s.file,True)
                b=base64.b64encode(s.file.encode()).decode(); grande=len(s.file)>1000000
                return s.risp(route,200,{'sha':s.sha,'encoding':'none' if grande else 'base64','content':'' if grande else '\n'.join(b[i:i+60] for i in range(0,len(b),60))})
            j=json.loads(q.post_data)
            if not s.scrivi: return s.risp(route,403,{'message':'Resource not accessible by personal access token'})
            if s.primaDiPut: f=s.primaDiPut; s.primaDiPut=None; f()
            if (s.sha or None)!=(j.get('sha') or None): return s.risp(route,409 if j.get('sha') else 422,{'message':'does not match'})
            s.metti(base64.b64decode(j['content']).decode()); s.msg.append(j['message'])
            return s.risp(route,200 if s.n>1 else 201,{'content':{'sha':s.sha}})
        if u.startswith('/repos/io/dati-spese/contents/') and q.method=='PUT':
            n=u.split('/')[-1]
            if n in s.altri: return s.risp(route,422,{'message':'sha missing'})
            s.altri[n]=base64.b64decode(json.loads(q.post_data)['content']).decode(); return s.risp(route,201,{})
        return s.risp(route,404,{'message':'Not Found'})
    def metti(s,t): s.n+=1; s.file=t; s.sha='sha%d'%s.n
    def dati(s): return json.loads(s.file)
class Disp:
    """un dispositivo: contesto separato, come telefono o PC"""
    def __init__(s,b,hub,tel=True,ora='2026-12-23T18:30:00+01:00',scuro=False):
        s.c=b.new_context(viewport={'width':390,'height':844} if tel else {'width':1280,'height':900},locale='it-IT',timezone_id='Europe/Rome',accept_downloads=True,device_scale_factor=1)
        s.p=s.c.new_page(); s.err=[]; s.hub=hub
        s.p.on('pageerror',lambda e:s.err.append(str(e)[:300])); s.p.on('console',lambda m:m.type=='error' and 'Failed to load resource' not in m.text and s.err.append(m.text[:300]))
        s.p.route('https://api.github.com/**',hub.gestisci); s.p.clock.install(time=datetime.datetime.fromisoformat(ora)); s.p.goto(APP); s.p.wait_for_timeout(200)
    def t(s): return s.p.locator('#app').inner_text().replace('\u00a0',' ')
    # le prove scritte per la 1.2.1 usano i nomi vecchi: qui diventano quelli della 1.3
    NOMI={'Home':'Mese','Strumenti':'Menu','Tasse':'Stipendio','+ Nuovo movimento':'Aggiungi','⇄ Giroconto':'Sposta','+ Entrata':'Entrata','− Spesa':'Spesa','Ricorrenze e scadenze':'Spese fisse e date','Finanziamenti':'Rate e prestiti','Conti, categorie e regole':'Categorie e limiti','Importa Excel o CSV':'Carica dalla banca','Copia dei dati':'Salva una copia','Collegamento a GitHub':'Telefono e PC insieme','Guida e glossario':'Guida','Prove':'Spendi meno in…','Pagata':'Sì, pagata','Rimanda a domani':'Chiedimelo domani','+ Nuovo finanziamento':'Aggiungi una rata o un prestito','Salva il finanziamento':'Salva','Elimina il finanziamento':'Elimina','Aggiungi ricorrenza':'Aggiungi la spesa fissa','Aggiungi scadenza':'Aggiungi la data','Categorie':'Limiti','Regole':'Parole','Verifica un saldo':'Confronta con la banca','Segna come verificato':'Tutto uguale: segna come controllato','Da rivedere':'Senza categoria','+ Aggiungi conto':'Aggiungi un conto','+ Aggiungi categoria':'Aggiungi una categoria','Giroconti':'Tra i miei conti'}
    ESATTI={'Mese','Menu','Stipendio','Aggiungi','Sposta','Entrata','Spesa','Guida','Spendi meno in…','Movimenti','Risparmi'}
    CAMPI={'Importo in euro':'Quanto, in euro','Dove hai speso':'Dove','Quota al mese':'Limite al mese'}
    def nuova(s): return s.p.evaluate("typeof VERSIONE==='string'&&VERSIONE>='1.3'")
    def tocca(s,nome,n=0,esatto=False):
        if not s.nuova(): s.p.get_by_role('button',name=nome,exact=esatto).nth(n).click(); return s.p.wait_for_timeout(60)
        if nome=='Altri dettagli': return
        if nome=='Analisi': s.barra('Movimenti'); nome='Andamento'; esatto=True
        elif nome in ('Home','Strumenti','Tasse','Movimenti','Risparmi','Menu','Stipendio','Mese') and (esatto or nome in('Home','Strumenti')) and n==0:
            return s.barra(s.NOMI.get(nome,nome))
        elif nome=='Salva' and s.p.locator('.salvag button').count(): s.p.locator('.salvag button').click(); return s.p.wait_for_timeout(60)
        else: nome=s.NOMI.get(nome,nome)
        if nome=='Aggiungi' and s.p.locator('.agg').count(): s.p.locator('.agg').click(); return s.p.wait_for_timeout(60)
        l=s.p.get_by_role('button',name=nome,exact=esatto or nome in s.ESATTI)
        # nel Menu la riga ha nome e spiegazione: prendo quella che inizia con il nome
        if s.p.locator('h1').count() and s.p.locator('h1').first.inner_text()=='Menu' and not l.count() or (nome in s.ESATTI and not l.count()): l=s.p.get_by_role('button',name=re.compile('^'+re.escape(nome)))
        l.nth(n).click(timeout=5000); s.p.wait_for_timeout(60)
    def fai(s,titolo,tasto=None):
        # un avviso di "Da fare": titolo e, se serve, quale tasto
        ok=s.p.evaluate('''([t,b])=>{const x=[...document.querySelectorAll('.gia>div')].find(x=>x.innerText.replace(/\\u00a0/g,' ').includes(t));if(!x)return 'manca '+t;const l=[...x.querySelectorAll('button')],y=b?l.find(z=>z.innerText.trim()===b):l[0];if(!y)return 'manca '+b;y.click();return ''}''',[titolo,tasto]); s.p.wait_for_timeout(100)
        if ok: raise Exception(ok+' | '+s.t()[:600])
    def barra(s,nome): s.p.locator('nav').first.get_by_role('button',name=nome,exact=True).click(timeout=5000); s.p.wait_for_timeout(60)
    def scrivi(s,et,v,n=0):
        if et=='Nome utente di GitHub' and not s.p.get_by_label(et).count(): s.tocca('Altre opzioni')
        s.p.get_by_label(s.CAMPI.get(et,et) if s.nuova() else et).nth(n).fill(v,timeout=5000); s.p.wait_for_timeout(40)
    def data(s,et,v,n=0):
        if et=='Data' and s.p.locator('.salvag').count(): et='Quando'
        e=s.p.get_by_label(et).nth(n); e.fill(v,timeout=5000); e.dispatch_event('change'); s.p.wait_for_timeout(40)
    def crea(s): s.scrivi('Password nuova',PW); s.scrivi('Ripeti la password',PW); s.tocca('Crea la password'); s.p.get_by_role('heading',name='Primo avvio').wait_for(timeout=15000)
    def D(s): return s.p.evaluate('JSON.parse(JSON.stringify(D))')
    def ev(s,js): return s.p.evaluate(js)
    def avanti(s,ms=2500): s.p.clock.run_for(ms); s.p.wait_for_timeout(250)
    def foto(s,n): s.p.screenshot(path='/tmp/app/'+n+'.png')
def verifica(nome,ok,det=''):
    print(('OK   ' if ok else 'ERRORE ')+nome+('' if ok else ' -> '+str(det)[:500])); verifica.no+=0 if ok else 1
verifica.no=0
