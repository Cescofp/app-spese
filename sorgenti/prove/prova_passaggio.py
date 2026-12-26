# passaggio dalla 1.1 alla 1.2: niente si perde, la copia vecchia resta, i dispositivi si aggiornano uno alla volta
from base import *
import base as BB, prova_uso, glob
V11=pathlib.Path(VECCHIA).resolve().as_uri() if VECCHIA else ''; V12=APP
def apri(d,url): d.p.goto(url); d.p.wait_for_timeout(500)
def entra(d): d.scrivi('Password',PW); d.p.keyboard.press('Enter'); d.p.wait_for_timeout(1800)
def collega(d):
    d.ev("set({screen:'github',foglio:''})"); d.p.wait_for_timeout(80); d.scrivi('Nome utente di GitHub','io'); d.scrivi('Chiave',d.hub.chiave); d.tocca('Collega GitHub'); d.p.wait_for_timeout(500)
def sync(d): d.avanti(2600); d.p.wait_for_timeout(300)
senza=lambda l:sorted(json.dumps({k:v for k,v in x.items()},sort_keys=True) for x in l)
if __name__=='__main__' and not VECCHIA: print('saltata: serve APP_VECCHIA, il file della versione 1.1'); print('errori: 0')
if __name__=='__main__' and VECCHIA:
  with sync_playwright() as pw:
      b=pw.chromium.launch(); h=Hub(); BB.APP=V11; t=Disp(b,h); prova_uso.avvia(t); t.ev(prova_uso.SEM); t.p.wait_for_timeout(200)
      # file veri della banca importati con la 1.1
      for f in [BANCA] if BANCA else []:
          t.tocca('Strumenti',0,True); t.tocca('Importa Excel o CSV'); t.tocca('Conto stipendio',0,True); t.p.locator('input[type=file]').set_input_files(f); t.p.wait_for_timeout(1200)
          if 'Che cosa contengono' in t.t(): t.tocca('Va bene, continua'); t.p.wait_for_timeout(500)
          t.p.locator('main button',has_text=re.compile(r'^Salva \d')).click(); t.p.wait_for_timeout(600)
      collega(t); sync(t); p=Disp(b,h,tel=False); p.crea(); collega(p); vecchi=h.dati(); print('formato',vecchi['formato'],'app',vecchi['app'],'movimenti',len(vecchi['movimenti']),{k:len(v) for k,v in vecchi.items() if isinstance(v,list) and v})
      # il PC resta sulla 1.1 e senza internet scrive una spesa
      p.tocca('Home',0,True); h.giu=True; p.scrivi('Importo in euro','11'); p.scrivi('Dove hai speso','scritta con la 1.1'); p.p.keyboard.press('Enter'); p.p.wait_for_timeout(200); p.ev('fila'); p.p.wait_for_timeout(300); h.giu=False
      # il telefono passa alla 1.2
      prima=t.D(); apri(t,V12); verifica('chiede la password','Scrivi la password' in t.t(),t.t()); n0=h.n; entra(t); dopo=t.D(); verifica('versione nuova',t.ev('VERSIONE')=='1.2.1' and dopo['formato']==2)
      for k,v in prima.items():
          if isinstance(v,list): 
              A={x['id']:x for x in v}; B={x['id']:x for x in dopo[k]}; manca=[i for i in A if i not in B]; cambiati=[i for i in A if i in B and {q:w for q,w in A[i].items() if q!='mod'}!={q:w for q,w in B[i].items() if q!='mod' and q in A[i]}]
              verifica('%s: tutto uguale (%d)'%(k,len(v)),not manca and not cambiati,(manca[:3],[ (A[i],B[i]) for i in cambiati[:2]]))
      verifica('impostazioni uguali',all((dopo['impostazioni'][k]==v if not isinstance(v,dict) else all(dopo['impostazioni'][k].get(a)==b for a,b in v.items())) for k,v in prima['impostazioni'].items() if k!='mod'),[(k,v,dopo['impostazioni'].get(k)) for k,v in prima['impostazioni'].items() if k!='mod' and dopo['impostazioni'].get(k)!=v]); verifica('copia sul dispositivo',bool(t.ev("memoria.leggi('copiavecchia')")))
      s0=t.ev("(()=>{const C=conti_();return [...C.saldi.values(),...C.salv.values()]})()"); t.p.wait_for_timeout(800); sync(t); verifica('su GitHub: copia vecchia identica','copia-prima-della-1.2.json' in h.altri and {k:v for k,v in json.loads(h.altri['copia-prima-della-1.2.json']).items()}==vecchi,list(h.altri)); verifica('su GitHub: formato nuovo',h.dati()['formato']==2 and h.dati()['app']=='1.2.1'); verifica('nessun movimento perso',len(h.dati()['movimenti'])>=len(vecchi['movimenti']))
      t.tocca('Home',0,True); t.foto('m1'); print(t.t()[:420].replace('\n',' | '))
      # il PC con la 1.1 si ferma senza rovinare niente
      n=h.n; p.ev('sincronizza(true)'); p.p.wait_for_timeout(500); verifica('1.1: si ferma e non scrive',p.ev('S.errore')=='vecchia' and h.n==n,p.ev('S')); p.ev("set({screen:'github'})"); p.p.wait_for_timeout(100); verifica('1.1: spiega che cosa fare','più vecchia dei tuoi dati' in p.t(),p.t()[:900])
      # poi si aggiorna: la spesa scritta senza internet arriva
      apri(p,V12); entra(p); p.p.wait_for_timeout(600); sync(p); nomi=[m['nome'] for m in h.dati()['movimenti'] if not m.get('via')]; verifica('la spesa scritta con la 1.1 non si perde',nomi.count('scritta con la 1.1')==1,p.ev('S')); verifica('nessuna domanda inutile',p.ev('CONFL.length')==0,p.ev('CONFL')); t.ev('sincronizza()'); t.p.wait_for_timeout(400); a={m['id'] for m in t.D()['movimenti'] if not m.get('via')}; c={m['id'] for m in p.D()['movimenti'] if not m.get('via')}; verifica('telefono e PC uguali',a==c,(len(a),len(c)))
      t.p.clock.run_for(9000)
      if BANCA:
        # stesso file della banca con la 1.2: li riconosce tutti
        p.ev("memoria.scrivi('x','1')"); t.p.clock.run_for(9000); t.tocca('Strumenti',0,True); t.tocca('Importa Excel o CSV'); t.tocca('Conto stipendio',0,True); t.p.locator('input[type=file]').set_input_files(BANCA); t.p.wait_for_timeout(1500)
        if 'Che cosa contengono' in t.t(): t.tocca('Va bene, continua'); t.p.wait_for_timeout(500)
        r=t.ev("({righe:U.imp.B.length,gia:U.imp.L.filter(l=>l&&l.come==='gia').length,come:U.imp.L.filter(l=>!l||l.come!=='gia').map(l=>l?l.come:'nuova')})"); verifica('import della 1.1 riconosciuto',r['righe']==r['gia'],r); T=t.ev("(()=>{const x=costruisci(U.imp);return [x.dif,x.colpe.map(m=>[m.nome,m.data,m.tipo])]})()"); print('differenza spiegabile',T)
      # la copia vecchia si scarica
      t.tocca('Strumenti',0,True); t.tocca('Copia dei dati'); 
      with t.p.expect_download() as f: t.tocca('Scarica la copia vecchia')
      f.value.save_as('/tmp/app/vecchia.json'); c=json.load(open('/tmp/app/vecchia.json')); verifica('copia vecchia scaricata',c['formato']==1 and len(c['movimenti'])==len(prima['movimenti']),c.get('formato')); t.foto('m2')
      # una copia della 1.1 si può ancora ricaricare
      t.p.locator('input[type=file]').set_input_files('/tmp/app/vecchia.json'); t.p.wait_for_timeout(400); verifica('copia 1.1 accettata','File valido' in t.t(),t.t()[-500:])
      t.tocca('Strumenti',0,True); t.tocca("Aggiorna l'app"); t.foto('m3'); verifica('novità scritte','Che cosa cambia nella 1.2.1' in t.t() and 'Ricopia il file degli avvisi' in t.t(),t.t())
      verifica('nessun errore',not t.err and not p.err,(t.err,p.err)); b.close(); print('errori:',verifica.no)
