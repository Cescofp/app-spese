# dalla 1.2 alla 1.2.1, e un dispositivo che resta alla 1.2: niente si perde da nessuna delle due parti
from base import *
import base as BB
from prova_stipendio import prepara,ha,vai,strum
from prova_passaggio import apri,entra,collega,sync,senza
import zipfile
z=zipfile.ZipFile(RADICE/'archivio'/'app-spese-1.2.zip'); f=pathlib.Path('/tmp/app/v12.html'); f.write_bytes(z.read([n for n in z.namelist() if n.endswith('.html') and '/' not in n][0]))
V2=f.as_uri(); NU=APP
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); h=Hub(); BB.APP=V2; t=Disp(b,h); prepara(t); t.ev("cambia({bustePaga:metti('bustePaga',{id:'l-2026-11-mensile',mese:'2026-11',tipo:'Mensile',accredito:'2026-11-13',lordo:225000,contributi:21353,imponibile:203647,irpef:20500,addizionali:4800,netto:178347,imponibileAnno:2290000,irpefAnno:231000,giorni:334,ferie:12,permessi:4,tfr:0,premio:0}),impostazioni:{...D.impostazioni,dati730:{mediche:60000,altre:0,detrazioni:0,deduzioni:0},mancano:{mesi:1,extra:1}}},{},false)"); collega(t); sync(t); p=Disp(b,h,tel=False); p.crea(); collega(p); sync(p)
    verifica('PC sulla 1.2',p.ev('VERSIONE')=='1.2'); prima=t.D(); num=t.ev("[vista().sp.pot,vista().di.disp,vista().restano]"); t.ev('fila'); t.p.wait_for_timeout(300)
    apri(t,NU); entra(t); dopo=t.D(); verifica('versione nuova',t.ev('VERSIONE')=='1.2.1' and dopo['formato']==2)
    for l in ['conti','movimenti','categorie','buste','mesi','salvadanai','ricorrenze','finanziamenti','bustePaga','regole','resoconti']: verifica('uguale: '+l,senza(prima[l])==senza(dopo[l]),l)
    verifica('stessi numeri',t.ev("[vista().sp.pot,vista().di.disp,vista().restano]")==num,(num,t.ev("[vista().sp.pot,vista().di.disp,vista().restano]"))); verifica('la busta vecchia dà ancora la stima',t.ev("(()=>{U.screen='paga';const v=vista();U.screen='home';return [v.cg.num,v.z7.num]})()")==['151,37','89,47'],t.ev("(()=>{U.screen='paga';const v=vista();U.screen='home';return [v.cg.num,v.z7.num]})()"))
    # cose nuove scritte dalla 1.2.1
    t.ev("""(()=>{salvaMovimento({...F0(),t:'entrata',imp:'1500',g:'stip',sq:'t13',k:D.conti[0].id,d:'2026-12-20'},{});salvaMovimento({...F0(),t:'entrata',imp:'50',chi:'nonna',g:'reg',k:D.conti[0].id,d:'2026-12-21'},{});salvaMovimento({...F0(),t:'entrata',imp:'120',chi:'ripetizioni',g:'sec',dich:'si',k:D.conti[0].id,d:'2026-12-21'},{});
      cambia({categorie:metti('categorie',{...D.categorie.find(c=>c.id==='cibo'),cosa:'spesa grande'}),impostazioni:{...D.impostazioni,paga:{...D.impostazioni.paga,chi:'noipa',estesa:true},premio:{...D.impostazioni.premio,lordo:60000,m:'2027-09'}}},{},false)})()"""); potN=t.ev('vista().sp.pot'); sync(t); p.ev('sincronizza()'); p.p.wait_for_timeout(500)
    verifica('la 1.2 riceve tutto',len([m for m in p.D()['movimenti'] if not m.get('via')])==len([m for m in t.D()['movimenti'] if not m.get('via')]) and p.ev('S.stato')=='attivo'); verifica('stessa potenza sulla 1.2: la tredicesima resta fuori',p.ev('vista().sp.pot')==potN,(p.ev('vista().sp.pot'),potN))
    p.p.clock.run_for(60000) # gli orologi dei due dispositivi finti non sono uguali
    p.ev("""(()=>{const m=D.movimenti.find(x=>x.voce==='t13');salvaMovimento({t:'entrata',imp:'1510',chi:m.nome,c:'',k:m.conto,z:'',d:m.data,nota:'dal PC',q:'',id:m.id,det:true,g:'una',una:false},{});imposta({avvisoMese:20});cambia({categorie:metti('categorie',{...D.categorie.find(c=>c.id==='cibo'),essenziale:false})},{},false)})()"""); sync(p); t.ev('sincronizza()'); t.p.wait_for_timeout(500); D=t.D(); m=[x for x in D['movimenti'] if x.get('voce')=='t13']
    verifica('modifica dalla 1.2: la voce resta',len(m)==1 and m[0]['centesimi']==151000 and m[0]['nota']=='dal PC',m); verifica('modifica dalla 1.2: impostazioni nuove intatte',D['impostazioni']['avvisoMese']==20 and D['impostazioni']['paga']['chi']=='noipa' and D['impostazioni']['premio']['lordo']==60000,D['impostazioni']); c=[x for x in D['categorie'] if x['id']=='cibo'][0]; verifica('modifica dalla 1.2: che cosa ci va resta',c['cosa']=='spesa grande' and c['essenziale'] is False,c); verifica('nessun conflitto',t.ev('CONFL.length')==0 and p.ev('CONFL.length')==0)
    # anche il PC passa alla 1.2.1
    p.ev('fila'); p.p.wait_for_timeout(300); apri(p,NU); entra(p); p.p.wait_for_timeout(500); verifica('PC aggiornato, dati uguali',senza(p.D()['movimenti'])==senza(t.D()['movimenti']) and p.ev('vista().di.disp')==t.ev('vista().di.disp')); verifica('nessun errore',not t.err and not p.err,(t.err,p.err)); b.close(); print('errori:',verifica.no)
