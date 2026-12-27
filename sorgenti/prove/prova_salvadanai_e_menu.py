# 1.3: da dove li prendi, si ripete, imprevisti, il mese non si regge, Menu e ricerca, tasti in vista
from base import *
from prova_stipendio import prepara
num="(()=>{const s=U.screen;U.screen='home';const v=vista();U.screen=s;const c=t=>cent(String(t).replace('−','-'));return {resta:c(v.hq.num),disp:c(v.di.disp),tot:[...conti_().saldi.values()].reduce((a,b)=>a+b,0),sal:Object.fromEntries(conti_().salv)}})()"
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); prepara(d); d.p.clock.run_for(9000); M=d.p.locator('main'); F=d.p.locator('.foglio')
    def premi(l,n,ex=True): l.get_by_role('button',name=n,exact=ex).first.click(); d.p.wait_for_timeout(110)
    att=lambda:[m for m in d.D()['movimenti'] if not m.get('via')]
    def apri(): d.barra('Mese'); d.p.locator('.agg').click(); d.p.wait_for_timeout(150)
    a=d.ev(num); S=[k for k,v in a['sal'].items() if v>=20000][0]; nome=[s['nome'] for s in d.D()['salvadanai'] if s['id']==S][0]; print(nome,a)
    # 1 spesa presa da un salvadanaio
    apri(); F.locator('input').nth(0).fill('130'); d.p.wait_for_timeout(50); t=F.inner_text(); verifica('la domanda c’è','Da dove li prendi' in t and 'Soldi del mese' in t and nome in t,t); d.scrivi('Dove hai speso','dentista'); d.foto('c1'); F.locator('button',has_text=nome).first.click(); d.p.wait_for_timeout(100); d.foto('c2'); t=F.inner_text(); verifica('dice che il mese non cambia','Il mese non cambia' in t,t); F.locator('button',has_text=re.compile('^Salva')).last.click(); d.p.wait_for_timeout(200)
    n=d.ev(num); verifica('il mese non cambia',n['resta']==a['resta'],(a['resta'],n['resta'])); verifica('il salvadanaio scende',n['sal'][S]==a['sal'][S]-13000,(a['sal'],n['sal'])); verifica('i conti scendono',n['tot'] in (a['tot']-13000,a['tot']),(a['tot'],n['tot'])); q=[m for m in att() if m['nome']=='dentista'][0]; dd=[m for m in att() if m['id']=='ds-'+q['id']]; verifica('spostamento collegato',len(dd)==1 and dd[0]['centesimi']==13000 and dd[0]['collegato']==q['id'],dd)
    d.barra('Movimenti'); t=d.t(); verifica('in elenco una volta sola',t.count('dentista')==1,t[:1500]); verifica('e dice da dove',nome in t,t[:900])
    # 2 cambio importo
    def modi():
        d.ev("set({aperto:'',foglio:''})"); d.p.wait_for_timeout(60); M.locator('button',has_text='dentista').first.click(); d.p.wait_for_timeout(120)
        if not F.count(): premi(M,'Modifica',False)
    modi()
    F.locator('input').nth(0).fill('150'); F.locator('button',has_text=re.compile('^Salva')).last.click(); d.p.wait_for_timeout(200); n=d.ev(num); verifica('modifica: salvadanaio segue',n['sal'][S]==a['sal'][S]-15000 and n['resta']==a['resta'],n)
    # 3 torna ai soldi del mese
    modi(); F.locator('button',has_text='Soldi del mese').first.click(); d.p.wait_for_timeout(80); F.locator('button',has_text=re.compile('^Salva')).last.click(); d.p.wait_for_timeout(200); n=d.ev(num); una=[m for m in att() if m['nome']=='dentista'][0]; verifica('dai soldi del mese: scende il mese, torna il salvadanaio',n['sal'][S]==a['sal'][S] and n['resta']==a['resta']-15000 or una.get('una'),(n,una)); verifica('lo spostamento non c’è più',not [m for m in att() if m['id']=='ds-'+q['id']])
    # 4 di nuovo dal salvadanaio, poi elimina
    d.ev("(()=>{const m=D.movimenti.find(x=>x.nome==='dentista');salvaMovimento({...F0(),t:'spesa',imp:'150',chi:'dentista',c:'salute',k:m.conto,d:m.data,id:m.id,da:'%s'},{})})()"%S); d.p.wait_for_timeout(80); verifica('di nuovo dal salvadanaio',d.ev(num)['sal'][S]==a['sal'][S]-15000,d.ev(num))
    d.ev("set({screen:'movimenti',aperto:''})"); d.p.wait_for_timeout(80); M.locator('button',has_text='dentista').first.click(); d.p.wait_for_timeout(120); el=d.p.get_by_role('button',name=re.compile('^Elimina')); el.first.click(); d.p.wait_for_timeout(150)
    c=d.p.get_by_role('button',name=re.compile('^(Sì, elimina|Elimina)')); 
    if [m for m in att() if m['nome']=='dentista'] and c.count(): c.last.click(); d.p.wait_for_timeout(150)
    n=d.ev(num); verifica('eliminata: tutto come prima',n==a,(a,n)); 
    # 5 più soldi di quelli che ci sono
    apri(); F.locator('input').nth(0).fill('99999'); d.scrivi('Dove hai speso','troppo'); F.locator('button',has_text=nome).first.click(); d.p.wait_for_timeout(80); F.locator('button',has_text=re.compile('^Salva')).last.click(); d.p.wait_for_timeout(150); verifica('non si va sotto zero',not [m for m in att() if m['nome']=='troppo'],d.p.locator('#app').inner_text()[-300:]); d.foto('c3'); d.ev("set({foglio:'',toast:'',f:F0()})")
    # 6 si ripete
    apri(); F.locator('input').nth(0).fill('19,99'); d.scrivi('Dove hai speso','Telefono'); s=F.get_by_role('switch',name=re.compile('Si ripete')); s.first.click(); d.p.wait_for_timeout(100); d.foto('c4'); F.locator('button',has_text=re.compile('^Salva')).last.click(); d.p.wait_for_timeout(200); r=[x for x in d.D()['ricorrenze'] if x['nome']=='Telefono']; verifica('nasce la spesa fissa',len(r)==1 and r[0]['centesimi']==1999,r); m=[x for x in att() if x['nome']=='Telefono'][0]; verifica('la spesa è già collegata',m['ricorrenza']==r[0]['id'] and r[0]['prossima']>m['data'],(m,r)); n=d.ev(num); verifica('le spese fisse non toccano i soldi di ogni giorno',n['resta']<=a['resta'],(a['resta'],n['resta']))
    # 7 imprevisti
    d.ev("cambia({salvadanai:D.salvadanai.map(s=>/imprevist|emergenza/i.test(s.nome)?{...s,nome:'Riserva'}:s)},{},false)"); d.barra('Risparmi'); t=d.t(); verifica('Imprevisti da creare','Imprevisti' in t,t[:900]); premi(M,'Imprevisti',False); d.foto('c5'); t=d.t(); premi(M,'Salva il salvadanaio'); s=[x for x in d.D()['salvadanai'] if x['nome']=='Imprevisti']; verifica('creato',len(s)==1 and s[0]['obiettivo']>0 and s[0]['scadenza']>='2027-12',s)
    # 8 il mese non si regge: una spesa grossa dai soldi del mese
    d.ev("salvaMovimento({...F0(),t:'spesa',imp:'900',chi:'Riparazione',c:'casa',k:D.conti[0].id,d:oggi()},{})"); d.p.wait_for_timeout(80); d.barra('Mese'); t=d.t(); verifica('avviso sul mese','Il mese non si regge' in t,t[:1500]); d.foto('c6')
    # 9 Menu e ricerca, anche con i nomi vecchi
    d.barra('Menu'); t=d.t(); voci=['Soldi del mese','Conti','Spese fisse','Rate e prestiti','Chiudi il mese','Carica dalla banca','Andamento','Calendario','Rimborso del 730','Tasse a fine anno','Tutte le buste','Telefono e PC insieme','Salva una copia','Impostazioni','Guida',"Aggiorna l'app"]; verifica('Menu: tutte le funzioni',all(v in t for v in voci),[v for v in voci if v not in t]); d.foto('c7')
    for q,v in (('conguaglio','Tasse a fine anno'),('giroconto','Aggiungi una spesa'),('ricorrenti','Spese fisse'),('potenza','Soldi del mese'),('backup','Salva una copia'),('cedolino','Nuova busta paga'),('resoconto','Chiudi il mese'),('finanziamenti','Rate e prestiti'),('budget','limiti'),('impronta','Password e impronta'),('excel','Carica dalla banca'),('sincronizzazione','Telefono e PC insieme')):
        M.locator('input').first.fill(q); d.p.wait_for_timeout(60); t=M.inner_text(); verifica('cerca "%s"'%q,v.lower() in t.lower(),t[:300])
    M.locator('input').first.fill('zzz'); d.p.wait_for_timeout(60); verifica('niente trovato: lo dice','ness' in M.inner_text().lower() or 'non trovo' in M.inner_text().lower(),M.inner_text()[:300]); M.locator('input').first.fill('')
    # 10 ogni voce del Menu apre una pagina e il tasto indietro torna al Menu
    male=[]
    for g in d.ev("[...document.querySelectorAll('main button')].map(b=>b.innerText.split('\\n')[0])"):
        if g in("Blocca l'app adesso",'Tema scuro','Tema chiaro') or not g: continue
        d.ev("set({screen:'strumenti',foglio:'',scia:[]})"); d.p.wait_for_timeout(40); M.get_by_role('button',name=re.compile('^'+re.escape(g))).first.click(); d.p.wait_for_timeout(80); s=d.ev("U.screen+'|'+U.foglio")
        if s=='strumenti|': male.append(g)
    verifica('ogni voce apre qualcosa',not male,male)
    # 11 i tasti sotto il numero grande aprono la loro pagina
    for sez in ('Mese','Risparmi','Stipendio'):
        d.barra(sez); s0=d.ev('U.screen'); k=M.locator('.tasto').count(); 
        for i in range(k):
            d.barra(sez); e=M.locator('.tasto').nth(i); nm=e.inner_text().replace('\n',' '); e.click(); d.p.wait_for_timeout(80); verifica('%s: %s'%(sez,nm[:32]),d.ev("U.screen+U.foglio+(U.sf?'x':'')")!=s0); d.ev("set({foglio:'',sf:null})")
    verifica('nessun errore',not d.err,d.err); b.close(); print('errori:',verifica.no)
