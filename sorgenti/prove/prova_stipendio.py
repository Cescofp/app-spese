# novità della 1.2: disponibile, potenza di spesa, avvisi, ricorrenze, finanziamenti, tasse, resoconto
from base import *
SEM='''(()=>{const c=k=>D.conti.find(x=>x.nome===k).id,A=c('Conto stipendio'),B=c('Conto spese'),K=c('Contanti');
D={...D,conti:D.conti.map(x=>({...x,dataSaldo:'2026-11-13'}))};
const M=(data,nome,i,categoria,conto,x={})=>({id:nuovoId('m'),data,tipo:'spesa',centesimi:Math.round(i*100),conto,versoConto:null,nome,descrizione:'',categoria,nota:'',origine:'manuale',impronta:null,ricorrenza:null,collegato:null,quotaPersonale:null,...x});
const Q={casa:500,cibo:250,auto:350,salute:40,ristoranti:150,sport:60,svago:100},G={casa:0,cibo:250,auto:100,salute:40,ristoranti:150,sport:60,svago:100};
const Ric=(id,nome,i,ogniMesi,prossima,categoria,chi,genere,x={})=>({id,nome,tipo:'spesa',centesimi:Math.round(i*100),variabile:false,conto:A,categoria,ogniMesi,prossima,giorno:+prossima.slice(8),fine:null,chi,genere,...x});
const rate=pianoRate('2026-01-15',36,20000,12);
cambia({impostazioni:{...D.impostazioni,fondiDal:'2026-11-13',fondiMese:'2026-11'},
categorie:metti('categorie',...D.categorie.map(x=>({...x,quotidiana:x.id!=='casa'}))),
buste:metti('buste',...D.buste.map(b=>({...b,quota:Q[b.categoria]*100}))),
mesi:metti('mesi',{id:'2026-11',nome:'Novembre 2026',dal:'2026-11-13',al:'2026-12-14',movimento:null,quote:Object.fromEntries(Object.entries(Q).map(([k,v])=>[k,v*100])),ogniGiorno:Object.fromEntries(Object.entries(G).map(([k,v])=>[k,v*100]))}),
salvadanai:metti('salvadanai',{id:'s1',nome:'Fondo di emergenza',obiettivo:300000,saldo:105000,scadenza:'2027-12-31',acceso:true,dove:'altro',mensile:15000},{id:'s2',nome:'Rata finale auto',obiettivo:600000,saldo:100000,scadenza:'2028-12-31',acceso:true,dove:'altro',mensile:20000},{id:'s3',nome:'Crociera',obiettivo:120000,saldo:0,scadenza:'2027-08-31',acceso:false,dove:'altro',mensile:15000}),
finanziamenti:metti('finanziamenti',{id:'f1',nome:'Rata auto',forma:'maxi',conto:A,categoria:'auto',chi:'banca',anticipo:200000,rate:rate.map(r=>r.data==='2026-12-15'?{...r,movimento:'mrata'}:r),rata:20000,debito:0,maxi:600000,maxiData:'2029-01-15',fine:'pago',salvadanaio:'s2'}),
ricorrenze:metti('ricorrenze',Ric('k1','Affitto',400,1,'2026-12-25','casa','io','fissa'),Ric('k2','Musica',10,1,'2026-12-25','casa','banca','abb'),Ric('k3','Luce',62.1,1,'2027-01-05','casa','banca','fissa'),Ric('k4','Internet',27.9,1,'2027-01-17','casa','banca','fissa'),Ric('k5','Assicurazione auto',300,6,'2027-01-20','auto','io','assic',{fondoDal:'2026-08-15'})),
movimenti:metti('movimenti',M('2026-11-14','Supermercato',230,'cibo',B),M('2026-11-15','Farmacia',25,'salute',B),M('2026-11-16','Distributore',80,'auto',B),M('2026-11-17','Cinema',70,'svago',B),M('2026-11-18','Trattoria',165,'ristoranti',B),
M('2026-12-15','Stipendio',1800,'',A,{tipo:'entrata',genere:'stip'}),M('2026-12-15','Rata auto',200,'auto',A,{id:'mrata',finanziamento:'f1',origine:'import',impronta:'x1',scadenza:'2026-12-15'}),M('2026-12-15','Al fondo',150,'',A,{tipo:'giroconto',versoConto:'s1'}),M('2026-12-15','Alla maxi rata',200,'',A,{tipo:'giroconto',versoConto:'s2'}),
M('2026-12-17','Internet',27.9,'casa',A,{ricorrenza:'k4',scadenza:'2026-12-17'}),M('2026-12-18','Supermercato',52.1,'cibo',B),M('2026-12-19','Farmacia',12.3,'salute',K),M('2026-12-20','POS 4471',18.9,'',B),M('2026-12-21','Pizzeria',24.5,'ristoranti',B),M('2026-12-22','Distributore',45,'auto',B),M('2026-12-23','Bar',3.4,'ristoranti',B))},{},false);
const vuole={[A]:128770,[B]:26000,[K]:6000},C=conti_();D={...D,conti:D.conti.map(x=>({...x,saldoIniziale:x.saldoIniziale+vuole[x.id]-C.saldi.get(x.id),mod:adesso()}))};salva();ridisegna();return 1})()'''
def prepara(d):
    from prova_uso import avvia
    avvia(d); d.ev(SEM); d.p.wait_for_timeout(200)
def vai(d,s): d.tocca(s,0,True)
def strum(d,n): d.tocca('Strumenti',0,True); d.tocca(n)
def ha(d,nome,*x):
    t=d.t(); m=[y for y in x if y not in t]; verifica(nome,not m,(m,t[:1500]))
def linea(d,n,v,nome=None): t=d.t().replace('\n',' | '); verifica(nome or n, (n+' | '+v) in t,(n,v,t[:2200]))
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); prepara(d); t=d.t(); d.foto('n1')
    # fondi: assicurazione 5/6 di 300 = 250, cibo 20, salute 15, auto 20, sport 60, svago 30 = 395; ristoranti -15
    ha(d,'disponibile','1.212,70 €','Sul conto 1.607,70 €, di cui 395,00 € già destinati'); ha(d,'potenza','700,00 €','22,58 € al giorno')
    ha(d,'avviso pago io','Da pagare dopodomani, 25 dicembre','Rimanda a domani','Pagata'); ha(d,'avviso banca','Esce da sola dopodomani, 25 dicembre. Su Conto stipendio i soldi bastano.','Ho capito')
    ha(d,'resoconto aspetta','Novembre è chiuso: rispondi a tre domande')
    d.tocca('Vedi dove sono i soldi'); d.foto('n2'); ha(d,'dove sono i soldi','Totale sul conto','Assicurazione auto','− 250,00 €','− 20,00 €','Risparmi, in altri conti'); d.tocca('Chiudi',0,True)
    # potenza
    d.p.get_by_role('button',name='Potenza di spesa').click(); d.p.wait_for_timeout(100); d.foto('n3'); ha(d,'stipendio: righe','+ 1.800,00 €','− 500,00 €','− 200,00 €','− 50,00 €','− 150,00 €','158,06 €','Le quote di ogni giorno sommano 700,00 € e ci stanno')
    d.p.locator('main').evaluate('e=>e.scrollTop=900'); d.p.wait_for_timeout(60); d.foto('n4')
    # resoconto
    d.tocca('Resoconto di novembre'); d.foto('n5'); ha(d,'resoconto: domande','Ti avanzano 30,00 € di Svago e regali','Non hai speso 60,00 € di Sport','spesi 165 di 150 €: li tolgo da quello che resta')
    r=d.ev("fondiCategorie(conti_(),vivi(D.categorie)).ultimo"); resta=r['resta']; verifica('resta da decidere: conti',resta==r['conto']-20000-5500-9000,r) # assicurazione a novembre 4/6
    d.p.locator('main').get_by_role('button',name='Mettili nei risparmi').nth(1).click(); d.p.wait_for_timeout(60); d.scrivi('Nei risparmi','100'); d.p.wait_for_timeout(60)
    d.p.locator('main').evaluate('e=>e.scrollTop=700'); d.p.wait_for_timeout(60); d.foto('n6')
    d.tocca('Chiudi novembre'); D=d.D(); g=[m for m in D['movimenti'] if m.get('origine')=='resoconto' and not m.get('via')]; verifica('un solo giroconto da 130',len(g)==1 and g[0]['centesimi']==13000 and not g[0].get('fermo'),g); ha(d,'novembre a posto','✓ Novembre è a posto'); d.foto('n7')
    vai(d,'Home'); ha(d,'disponibile dopo il resoconto','1.112,70 €','di cui 365,00 €'); verifica('avviso sparito','rispondi a' not in d.t())
    vai(d,'Risparmi'); ha(d,'salvadanaio con l\'avanzo','1.330,00 € di 3.000,00 €'); d.foto('n8'); ha(d,'la quota del mese resta ferma','Ogni mese: 150,00 €')
    # cambia le risposte: sullo stesso conto
    vai(d,'Home'); d.p.get_by_role('button',name='Potenza di spesa').click(); d.p.wait_for_timeout(80); d.tocca('Resoconto di novembre'); d.tocca('Cambia le risposte'); d.tocca('Sullo stesso conto'); d.tocca('Salva le risposte nuove'); vai(d,'Home'); ha(d,'risparmi sullo stesso conto','Sul conto 1.607,70 €, di cui 495,00 €','1.112,70 €')
    g=[m for m in d.D()['movimenti'] if m.get('origine')=='resoconto' and not m.get('via')]; verifica('sempre un solo giroconto',len(g)==1 and g[0].get('fermo')=='entra',g)
    vai(d,'Risparmi'); d.tocca('Li ho spostati'); vai(d,'Home'); ha(d,'spostati davvero','Sul conto 1.477,70 €, di cui 365,00 €')
    # avvisi
    d.tocca('Rimanda a domani'); verifica('rimandato','Affitto' not in d.t().split('Allo stipendio')[0]); d.tocca('Annulla'); d.tocca('Ho capito'); verifica('chiuso','Musica' not in d.t().split('Allo stipendio')[0]); d.p.clock.run_for(9000)
    d.tocca('Pagata'); t=d.t(); ha(d,'affitto pagato','Affitto: registrata','Sul conto 1.077,70 €','700,00 €'); r=[x for x in d.D()['ricorrenze'] if x['id']=='k1'][0]; verifica('prossima data',r['prossima']=='2027-01-25',r)
    verifica('non cambia il ritmo','Speso 156,20 € di 700 €' in t,t[:900]); vai(d,'Movimenti'); ha(d,'segnata fissa','Casa, spesa fissa'); d.foto('n9'); d.tocca('Affitto'); d.tocca('Elimina'); r=[x for x in d.D()['ricorrenze'] if x['id']=='k1'][0]; verifica('eliminata: la scadenza torna',r['prossima']=='2026-12-25',r)
    # spesa simile già scritta
    d.p.clock.run_for(9000); d.tocca('+ Nuovo movimento'); d.scrivi('Importo in euro','400'); d.scrivi('Dove hai speso','Bonifico casa'); d.tocca('Conto stipendio',0,True); d.tocca('Casa',0,True); d.tocca('Salva',0,True); d.p.clock.run_for(9000); vai(d,'Home'); d.tocca('Pagata'); ha(d,'chiede se è la stessa','C\'è già una spesa simile','Bonifico casa'); d.foto('n10'); d.tocca('È la stessa'); r=[m for m in d.D()['movimenti'] if m['centesimi']==40000 and not m.get('via')]; verifica('una sola',len(r)==1 and r[0]['ricorrenza']=='k1',r)
    # ricorrenze: foglio
    strum(d,'Ricorrenze e scadenze'); d.foto('n11'); linea(d,'Spese fisse','750,00 €','spese fisse al mese con rate'); d.tocca('Assicurazione auto'); d.foto('n12'); ha(d,'fondo spiegato','Nel mese pesa 50,00 €'); d.tocca('Chiudi',0,True)
    verifica('nessun errore',not d.err,d.err); b.close(); print('errori:',verifica.no)
