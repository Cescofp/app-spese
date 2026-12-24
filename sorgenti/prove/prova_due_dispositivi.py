# due dispositivi con i dati nuovi: unione, scelte, accantonamenti fatti da tutti e due
from prova_stipendio import *
from prova_passaggio import collega,sync
with sync_playwright() as pw:
    b=pw.chromium.launch(); h=Hub(); t=Disp(b,h); prepara(t)
    t.ev("cambia({salvadanai:metti('salvadanai',{id:'s9',nome:'Vacanza',obiettivo:60000,saldo:0,saldoFermo:0,scadenza:'2027-06-30',acceso:true,dove:'conto',mensile:10000,nato:'2026-12-23'})},{},false)"); collega(t); sync(t); p=Disp(b,h,tel=False); p.crea(); collega(p); sync(p); verifica('PC uguale',p.ev('vista().di.disp')==t.ev('vista().di.disp'),(p.ev('vista().di.disp'),t.ev('vista().di.disp'))); verifica('sintesi su GitHub',h.dati()['sintesi']['budget']==70000 and any(x['nome']=='Affitto' for x in h.dati()['sintesi']['prossime']),h.dati().get('sintesi'))
    # nello stesso momento: rata segnata sul telefono, stessa rata cambiata sul PC
    h.giu=True
    for d,imp in ((t,'205'),(p,'207')): d.ev("(()=>{const f=D.finanziamenti[0];cambia({finanziamenti:metti('finanziamenti',{...f,rate:f.rate.map(r=>r.id==='r13'?{...r,centesimi:%s00}:r)})},{},false)})()"%imp)
    t.ev("rinvia('av-k1-2026-12-25','2026-12-24','x')"); p.ev("rinvia('av-k2-2026-12-25','9999-12-31','x')"); h.giu=False; sync(t); sync(p); verifica('conflitto sul finanziamento',p.ev('CONFL.length')==1 and 'Quale versione tieni?' in p.t(),p.ev('CONFL.map(c=>c.lista)')); p.foto('k1'); ha(p,'conflitto leggibile','12 pagate di 36'); p.tocca('Tieni questa'); sync(p); t.ev('sincronizza()'); t.p.wait_for_timeout(400); a=[x.ev("D.finanziamenti[0].rate.find(r=>r.id==='r13').centesimi") for x in (t,p)]; verifica('scelta ovunque',a==[20700,20700],a); verifica('avvisi rimandati uniti',len([x for x in t.D()['rinvii'] if not x.get('via')])==2 and len([x for x in p.D()['rinvii'] if not x.get('via')])==2)
    # mese nuovo registrato sul telefono, il PC era senza internet: gli accantonamenti non si raddoppiano
    for d in (t,p): d.p.clock.set_fixed_time(datetime.datetime.fromisoformat('2027-01-15T10:00:00+01:00')); d.ev('ridisegna()')
    t.ev("salvaMovimento({...F0(),t:'entrata',imp:'1800',chi:'Stipendio',g:'stip',k:D.conti[0].id,d:'2027-01-15'},{})"); t.ev('sincronizza()'); t.p.wait_for_timeout(500); p.ev('sincronizza()'); p.p.wait_for_timeout(500); p.ev('sistemaFondi(true)'); p.p.wait_for_timeout(200); p.ev('sincronizza()'); p.p.wait_for_timeout(400); t.ev('sincronizza()'); t.p.wait_for_timeout(400)
    for n,d in (('telefono',t),('PC',p)): av=[m for m in d.D()['movimenti'] if m['id'].startswith('av-') and m['versoConto']=='s9' and not m.get('via')]; verifica('accantonamenti %s'%n,sorted(m['id'] for m in av)==['av-2026-12-s9','av-2027-01-s9'],[m['id'] for m in av])
    verifica('nessuna domanda',p.ev('CONFL.length')==0 and t.ev('CONFL.length')==0); verifica('stesso disponibile',p.ev('vista().di.disp')==t.ev('vista().di.disp'),(p.ev('vista().di.disp'),t.ev('vista().di.disp'))); verifica('stesso resoconto',p.ev('vista().rs.invito')==t.ev('vista().rs.invito'))
    verifica('nessun errore',not t.err and not p.err,(t.err,p.err)); b.close(); print('errori:',verifica.no)
