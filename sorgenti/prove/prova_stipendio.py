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
    # soldi messi via: assicurazione 5/6 di 300 = 250, cibo 20, salute 15, auto 20, sport 60, svago 30 = 395; ristoranti -15
    ha(d,'conti e soldi messi via','Soldi sui conti\n1.607,70 €','Già messi da parte\n− 395,00 €','Liberi adesso, tolti i soldi già messi da parte: 1.212,70 €','Bollette e rate da pagare\n− 472,10 €','Spese del mese che restano\n− 543,80 €','Ti avanzano il 14 gennaio\n196,80 €'); ha(d,'soldi del mese','Soldi del mese\n700 €','Sono 24,72 € al giorno fino al 14 gennaio')
    ha(d,'avviso pago io','Da pagare dopodomani, 25 dicembre','Chiedimelo domani','Sì, pagata'); ha(d,'avviso banca','Esce da sola dopodomani, 25 dicembre. Su Conto stipendio i soldi bastano.','Ho capito')
    ha(d,'chiudi il mese aspetta','Novembre è finito','Ti sono avanzati 286,80 €')
    d.tocca('Vedi i conti'); d.foto('n2'); ha(d,'dove sono i soldi','Totale sul conto','Assicurazione auto','− 250,00 €','− 20,00 €','Liberi adesso\n1.212,70 €'); d.tocca('Chiudi',0,True)
    # soldi del mese
    d.p.locator('main').get_by_role('button',name='Soldi del mese').click(); d.p.wait_for_timeout(100); d.foto('n3'); ha(d,'come si divide','+ 1.800,00 €','Spese fisse\naffitto, musica, luce e internet\n500 €','Rate\nRata auto\n200 €','− 50,00 €','− 150,00 €','158,06 €','22,58 € al giorno','Hai diviso tutti i soldi del mese')
    d.tocca('Abbassa Cibo di 10 euro'); d.tocca('Abbassa Cibo di 10 euro'); ha(d,'soldi senza un posto','Restano 20 € senza un posto','Mettili in un salvadanaio','Decido a fine mese'); verifica('limite abbassato',[x for x in d.D()['buste'] if x['categoria']=='cibo'][0]['quota']==23000); vai(d,'Home'); ha(d,'avviso nel mese','20 € senza un posto'); d.fai('20 € senza un posto','Decido a fine mese'); verifica('avviso chiuso','senza un posto' not in d.t()); d.p.clock.run_for(9000)
    d.p.locator('main').get_by_role('button',name='Soldi del mese').click(); d.p.wait_for_timeout(80); [d.tocca('Alza Cibo di 10 euro') for _ in range(3)]; ha(d,'limiti troppo alti','I limiti superano i soldi del mese di 10 €'); d.tocca('Abbassa Cibo di 10 euro'); ha(d,'di nuovo pari','Hai diviso tutti'); d.tocca('Abbassa Casa di 10 euro'); verifica('un limite non scende sotto la parte fissa',d.ev("quadroMese(mesiVeri()[0],conti_()).quotaG('casa')")==0)
    d.ev("cambia(nuovaQuota('casa',50000),{},false)")
    # chiudi il mese: una domanda sola
    vai(d,'Home'); d.fai('Novembre è finito'); d.foto('n5'); ha(d,'chiudi il mese','Ti sono avanzati\n286,80 €','196,80 € sul conto, 60 € da Sport e 30 € da Svago e regali.','Spesi 165 € su 150 €','55,00 € avanzati da Cibo, Auto e trasporti e Salute restano nelle loro categorie')
    r=d.ev("fondiCategorie(conti_(),vivi(D.categorie)).ultimo"); verifica('resta: conti',r['resta']==r['conto']-20000-5500-9000,r) # assicurazione a novembre 4/6
    d.tocca('Dividili'); d.scrivi('Fondo di emergenza','130'); d.scrivi('Rata finale auto','20'); ha(d,'divisi','Restano sul conto\n136,80 €'); d.scrivi('Rata finale auto','500'); ha(d,'troppi','Troppi, di'); d.tocca('Chiudi novembre'); ha(d,'non salva se sono troppi','Hai diviso più soldi'); d.scrivi('Rata finale auto','20'); d.foto('n6')
    d.p.clock.run_for(9000); d.tocca('Chiudi novembre'); gg=lambda: sorted((m['versoConto'],m['centesimi'],m.get('fermo')) for m in d.D()['movimenti'] if m.get('origine')=='resoconto' and not m.get('via')); verifica('due spostamenti',gg()==[('s1',13000,None),('s2',2000,None)],gg()); ha(d,'novembre chiuso','Novembre è chiuso','In Fondo di emergenza\n130,00 €','Rimasti sul conto\n136,80 €'); d.foto('n7')
    vai(d,'Home'); ha(d,'conti dopo','Soldi sui conti\n1.457,70 €','Già messi da parte\n− 305,00 €','Novembre è chiuso'); verifica('avviso sparito','è finito' not in d.t())
    vai(d,'Risparmi'); ha(d,'salvadanai con l\'avanzo','Fondo di emergenza\n1.330,00 €','Rata finale auto\n1.220,00 €'); d.foto('n8'); ha(d,'la quota del mese resta ferma','Pieno a','con 150 € al mese')
    # cambia la risposta: tutto in uno, poi tutto sul conto
    vai(d,'Home'); d.p.locator('main').get_by_role('button',name='Chiudi il mese').click(); d.p.wait_for_timeout(80); d.tocca('Cambia la risposta'); d.tocca('In un salvadanaio'); d.tocca('Rata finale auto',0,True); d.tocca('Salva la risposta nuova'); verifica('tutto in uno',gg()==[('s2',28680,None)],gg())
    d.tocca('Cambia la risposta'); d.tocca('Lasciali sul conto'); d.tocca('Salva la risposta nuova'); verifica('tutto sul conto',gg()==[],gg()); vai(d,'Home'); ha(d,'sul conto restano liberi','Soldi sui conti\n1.607,70 €','Già messi da parte\n− 305,00 €')
    d.ev("D={...D,resoconti:D.resoconti.map(x=>({...x,via:true})),movimenti:D.movimenti};salva();ridisegna()"); d.p.wait_for_timeout(80)
    # avvisi
    d.fai('Affitto','Chiedimelo domani'); verifica('rimandato','Affitto\n\n− 400' not in d.t() and 'Affitto\n− 400' not in d.t()); d.tocca('Annulla'); d.fai('Musica','Ho capito'); verifica('chiuso','Musica' not in d.t().split('Quanto resta')[0]); d.p.clock.run_for(9000)
    d.fai('Affitto','Sì, pagata'); t=d.t(); ha(d,'affitto pagato','Affitto: registrata','Soldi sui conti\n1.207,70 €','700 €'); r=[x for x in d.D()['ricorrenze'] if x['id']=='k1'][0]; verifica('prossima data',r['prossima']=='2027-01-25',r)
    verifica('non cambia quello che puoi spendere','543,80 €' in t,t[:900]); vai(d,'Movimenti'); ha(d,'segnata fissa','Casa, spesa fissa'); d.foto('n9'); d.tocca('Affitto'); d.tocca('Elimina'); r=[x for x in d.D()['ricorrenze'] if x['id']=='k1'][0]; verifica('eliminata: la scadenza torna',r['prossima']=='2026-12-25',r)
    # spesa simile già scritta
    d.p.clock.run_for(9000); d.tocca('+ Nuovo movimento'); d.scrivi('Importo in euro','400'); d.scrivi('Dove hai speso','Bonifico casa'); d.p.locator('.foglio').get_by_role('button',name='Conto stipendio',exact=True).click(); d.p.locator('.foglio').get_by_role('button',name='Casa',exact=True).click(); d.tocca('Salva',0,True); d.p.clock.run_for(9000); vai(d,'Home'); d.fai('Affitto'); ha(d,'chiede se è la stessa','C\'è già una spesa simile','Bonifico casa'); d.foto('n10'); d.tocca('È la stessa'); r=[m for m in d.D()['movimenti'] if m['centesimi']==40000 and not m.get('via')]; verifica('una sola',len(r)==1 and r[0]['ricorrenza']=='k1',r)
    # spese fisse: foglio
    strum(d,'Ricorrenze e scadenze'); d.foto('n11'); ha(d,'spese fisse','In media al mese\n550,00 €'); d.p.locator('main').get_by_role('button',name=re.compile('^Assicurazione auto')).click(); d.p.wait_for_timeout(80); d.foto('n12'); ha(d,'soldi messi via spiegati','Ogni mese metto via 50,00 €'); d.tocca('Chiudi',0,True)
    verifica('nessun errore',not d.err,d.err); b.close(); print('errori:',verifica.no)
