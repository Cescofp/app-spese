from base import *
from prova_uso import avvia,semina
def collega(d,k=None,u='io'):
    d.p.locator('header').get_by_role('button',name='Telefono e PC insieme').click() if d.p.viewport_size['width']<900 else d.tocca('Collegamento a GitHub'); d.p.wait_for_timeout(80)
    d.scrivi('Nome utente di GitHub',u); d.scrivi('Chiave',k or d.hub.chiave); d.data('La chiave scade il','2027-03-15'); d.tocca('Collega GitHub'); d.p.wait_for_timeout(500)
def sync(d): d.avanti(2500); d.p.wait_for_timeout(300)
with sync_playwright() as pw:
    b=pw.chromium.launch(); h=Hub(); t=Disp(b,h); avvia(t); semina(t)
    # chiavi sbagliate
    collega(t,'ghp_'+'x'*36); verifica('chiave classica rifiutata','apre tutto il tuo GitHub' in t.t(),t.t()[-300:])
    t.scrivi('Chiave','github_pat_'+'B'*30); t.tocca('Collega GitHub'); t.p.wait_for_timeout(300); verifica('chiave non valida','La chiave non è valida' in t.t(),t.t()[-300:]); verifica('chiave non conservata',t.ev("memoria.leggi('github')") is None)
    h.priv=False; t.scrivi('Chiave',h.chiave); t.tocca('Collega GitHub'); t.p.wait_for_timeout(300); verifica('pubblica: rifiuta','La cartella è pubblica' in t.t() and h.file is None,t.t()[-300:]); h.priv=True
    h.scrivi=False; t.tocca('Collega GitHub'); t.p.wait_for_timeout(300); verifica('senza permesso','Manca il permesso di scrivere' in t.t(),t.t()[-300:]); h.scrivi=True
    t.scrivi('Nome utente di GitHub','altro'); t.tocca('Collega GitHub'); t.p.wait_for_timeout(300); verifica('cartella non trovata','Cartella non trovata' in t.t(),t.t()[-300:]); t.scrivi('Nome utente di GitHub','io')
    t.tocca('Collega GitHub'); t.p.wait_for_timeout(500); x=t.t(); verifica('collegato','Attivo' in x and 'La chiave scade tra 82 giorni' in x and x.count('✓')>=5,x[:700]); t.foto('gh1')
    verifica('dati su GitHub',h.dati()['formato']==2 and len(h.dati()['movimenti'])==13,h.msg); verifica('nessuna chiave nel file','github_pat' not in h.file)
    ls=t.ev("JSON.stringify(localStorage)"); verifica('memoria cifrata',h.chiave not in ls and 'Supermercato' not in ls and 'Pizzeria' not in ls,ls[:300])
    # PC: dispositivo nuovo
    p=Disp(b,h,tel=False); p.crea(); p.foto('pcavvio'); collega(p); p.p.wait_for_timeout(300); p.tocca('Home',0,True); x=p.t(); verifica('PC riceve i dati','2.314,95 €' in x and '528,60 €' in x,x[:600]); p.foto('pchome')
    verifica('nessun conflitto al primo collegamento','Quale versione' not in x and p.ev('CONFL.length')==0)
    # modifica da PC, arriva al telefono
    p.tocca('Aggiungi'); p.scrivi('Importo in euro','10'); p.scrivi('Dove hai speso','cinema'); p.p.keyboard.press('Enter'); p.p.wait_for_timeout(100); sync(p); verifica('PC: aggiunta con Invio','Salvato, anche su GitHub' in p.t(),p.t()[-300:]); verifica('su GitHub',any(m['nome']=='cinema' for m in h.dati()['movimenti']),h.msg)
    t.ev('sincronizza()'); t.p.wait_for_timeout(300); t.tocca('Home',0,True); verifica('telefono aggiornato','2.304,95 €' in t.t(),t.t()[:300])
    # modifiche diverse insieme: si uniscono
    h.giu=True; t.ev("window.dispatchEvent(new Event('offline'))"); t.tocca('+ Nuovo movimento'); t.scrivi('Importo in euro','5'); t.scrivi('Dove hai speso','bar'); t.tocca('Salva',0,True); verifica('senza internet','Parte appena torna internet' in t.t(),t.t()[-300:]); sync(t); verifica('stato in attesa','In attesa' in t.t(),t.t()[:100]); h.giu=False
    p.tocca('Aggiungi'); p.scrivi('Importo in euro','7'); p.scrivi('Dove hai speso','gelato'); p.tocca('Salva',0,True); sync(p)
    t.ev("sincronizza()"); t.p.wait_for_timeout(400); p.ev('sincronizza()'); p.p.wait_for_timeout(300)
    a=[m['nome'] for m in t.D()['movimenti'] if not m.get('via')]; c=[m['nome'] for m in p.D()['movimenti'] if not m.get('via')]; verifica('unione',sorted(a)==sorted(c) and 'bar' in a and 'gelato' in a and len(a)==len(set(a))+1,(a,c))
    # conflitto
    t.tocca('Movimenti',0,True); t.tocca('Pizzeria'); t.tocca('Svago e regali',0,True); 
    p.tocca('Movimenti',0,True); p.foto('pcmov'); p.tocca('Pizzeria'); p.tocca('Modifica',0,True); p.scrivi('Importo in euro','26'); p.foto('pcmod'); p.tocca('Salva',0,True); sync(p)
    sync(t); x=t.t(); verifica('conflitto mostrato','Quale versione tieni?' in x and '24,50 €' in x and '26,00 €' in x,x[-700:]); t.foto('conf')
    t.tocca('Tieni questa'); sync(t); p.ev('sincronizza()'); p.p.wait_for_timeout(300); z=[m for m in p.D()['movimenti'] if m['nome']=='Pizzeria'][0]; verifica('scelta arrivata al PC',z['centesimi']==2450 and z['categoria']=='svago',z)
    # scrittura contemporanea: sha cambiato durante il salvataggio
    def altro():
        d=h.dati(); d['movimenti'].append({**d['movimenti'][0],'id':'mz','nome':'Da altrove','mod':'2026-12-23T17:40:00.000Z'}); h.metti(json.dumps(d))
    h.primaDiPut=altro; t.tocca('Home',0,True); t.p.clock.run_for(9000); t.tocca('+ Nuovo movimento'); t.scrivi('Importo in euro','1'); t.scrivi('Dove hai speso','caffè'); t.tocca('Salva',0,True); sync(t); t.avanti(3000); n=[m['nome'] for m in h.dati()['movimenti']]; verifica('409: rilegge e riprova','Da altrove' in n and 'caffè' in n and t.ev('S.stato')=='attivo',(n,t.ev('S')))
    # elimina e annulla su due dispositivi
    p.ev('sincronizza()'); p.p.wait_for_timeout(300); p.p.clock.run_for(9000); p.tocca('Movimenti',0,True); p.tocca('caffè'); p.tocca('Elimina'); sync(p); t.ev('sincronizza()'); t.p.wait_for_timeout(300); verifica('eliminato ovunque','caffè' not in [m['nome'] for m in t.D()['movimenti'] if not m.get('via')])
    # dati di una versione più nuova
    d=h.dati(); d['formato']=3; tieni=(h.file,h.sha); h.metti(json.dumps(d)); t.ev('sincronizza()'); t.p.wait_for_timeout(300); verifica('app vecchia: non scrive',t.ev('S.errore')=='vecchia',t.ev('S')); h.file,h.sha=tieni
    h.metti('{rotto'); n=h.n; t.ev('sincronizza(true)'); t.p.wait_for_timeout(300); verifica('file rovinato: non sovrascrive',t.ev('S.errore')=='rovinato' and h.n==n,t.ev('S')); h.file,h.sha=tieni
    # file grande
    d=h.dati(); d['movimenti']+= [{**d['movimenti'][0],'id':'g%d'%i,'nome':'riga %d'%i,'data':'2026-0%d-1%d'%(1+i%9,i%9),'mod':'2026-12-23T17:40:00.000Z'} for i in range(4500)]; h.metti(json.dumps(d)); t.ev('sincronizza()'); t.p.wait_for_timeout(1500); verifica('file oltre 1 MB',len(h.file)>1000000 and len(t.D()['movimenti'])>4500,len(h.file)); 
    print('ms per disegno con 4500 movimenti',t.ev("(()=>{const a=performance.now();for(let i=0;i<5;i++)vista();return (performance.now()-a)/5})()"),'| memoria usata',t.ev("JSON.stringify(localStorage).length"))
    # blocco, password sbagliata, riapertura
    t.ev('fila'); t.p.wait_for_timeout(800); t.ev('blocca()'); t.p.wait_for_timeout(200); verifica('bloccata','Scrivi la password' in t.t() and t.ev('D')is None,t.t()); t.foto('blocco')
    t.scrivi('Password','sbagliata1234'); t.p.keyboard.press('Enter'); t.p.wait_for_timeout(1500); verifica('password sbagliata','Password sbagliata' in t.t(),t.t())
    t.scrivi('Password',PW); t.p.keyboard.press('Enter'); t.p.wait_for_timeout(2500); verifica('riaperta','Puoi ancora spendere' in t.t() and t.ev('S.stato')=='attivo',t.t()[:200])
    t.p.reload(); t.p.wait_for_timeout(300); verifica('ricarica pagina: chiede la password','Scrivi la password' in t.t())
    t.tocca('Ho dimenticato la password'); t.foto('persa'); t.tocca('Cancella i dati da questo dispositivo'); t.p.wait_for_timeout(300); verifica('cancellati',"Crea la password dell'app" in t.t() and t.ev("Object.keys(localStorage).filter(k=>/dati|github|cassa/.test(k)).length")==0,t.t())
    h.file,h.sha=tieni; t.crea(); collega(t); t.p.wait_for_timeout(300); verifica('i dati tornano da GitHub',len([m for m in t.D()['movimenti'] if not m.get('via')])>=15 and t.D()['impostazioni']['pronta'],t.t()[:200])
    print('messaggi',h.msg[:6]); verifica('nessun errore',not t.err and not p.err,(t.err,p.err)); b.close(); print('errori:',verifica.no)
