from base import *
SEM='''(()=>{const c=k=>D.conti.find(x=>x.nome===k).id,A=c('Conto stipendio'),B=c('Conto spese'),K=c('Contanti');
D={...D,conti:D.conti.map(x=>({...x,dataSaldo:'2026-12-24'}))};
const M=(data,nome,i,categoria,conto,x={})=>({id:nuovoId('m'),data,tipo:'spesa',centesimi:Math.round(i*100),conto,versoConto:null,nome,descrizione:'',categoria,nota:'',origine:'manuale',impronta:null,ricorrenza:null,collegato:null,quotaPersonale:null,...x});
const Q={casa:600,cibo:300,auto:160,salute:50,ristoranti:160,sport:45,svago:130};
cambia({buste:metti('buste',...D.buste.map(b=>({...b,quota:Q[b.categoria]*100}))),salvadanai:metti('salvadanai',{id:'s1',nome:'Fondo di emergenza',obiettivo:300000,saldo:120000,scadenza:'2028-12-31'}),
ricorrenze:metti('ricorrenze',...[['Luce',58,2,'2026-12-27','casa'],['Telefono',9.99,1,'2026-12-30','casa'],['Assicurazione',42,1,'2027-01-02','auto'],['Internet',27.9,1,'2027-01-05','casa'],['Affitto',480,1,'2027-01-16','casa']].map(([nome,i,ogniMesi,prossima,categoria],n)=>({id:'k'+n,nome,tipo:'spesa',centesimi:Math.round(i*100),variabile:false,conto:B,categoria,ogniMesi,prossima,giorno:+prossima.slice(8),fine:null}))),
scadenze:metti('scadenze',{id:'d1',nome:'Fine offerta internet',data:'2027-01-20',preavviso:30}),
movimenti:metti('movimenti',M('2026-12-15','Stipendio',1650,'',A,{tipo:'entrata'}),M('2026-12-15','Quota ai salvadanai',150,'',A,{tipo:'giroconto',versoConto:'s1'}),M('2026-12-16','Affitto',480,'casa',A),M('2026-12-16','Regalo',35,'svago',B),M('2026-12-17','Palestra',39,'sport',B),M('2026-12-18','Supermercato',52.1,'cibo',B),M('2026-12-19','Farmacia',12.3,'salute',K),M('2026-12-20','POS 4471',18.9,'',B),M('2026-12-21','Pizzeria',24.5,'ristoranti',B),M('2026-12-21','Ricarica del conto spese',200,'',A,{tipo:'giroconto',versoConto:B}),M('2026-12-22','Distributore',45,'auto',B),M('2026-12-23','Bar',3.4,'ristoranti',B),M('2026-12-23','Supermercato',38.2,'cibo',B))},{},false);
D={...D,conti:D.conti.map(x=>({...x,dataSaldo:'2026-12-23',saldoIniziale:x.saldoIniziale+(x.nome==='Conto spese'?4160:0),mod:adesso()})),salvadanai:D.salvadanai.map(s=>({...s,saldo:105000}))};salva();ridisegna();return 1})()'''
def avvia(d):
    d.crea()
    for n,s,t in [('Conto stipendio','1.842,30','Conto corrente'),('Conto spese','412,65','Carta'),('Contanti','60','Contanti')]:
        d.scrivi('Nome del conto',n); d.scrivi('Saldo di oggi',s); d.tocca(t,0,True); d.tocca('Aggiungi conto')
    d.data('Ultimo stipendio arrivato il','2026-12-15'); d.scrivi('Entrate di un mese normale','1.650'); d.tocca("Inizia a usare l'app")
def semina(d): d.ev(SEM); d.p.wait_for_timeout(150)
if __name__=='__main__':
  with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); avvia(d); semina(d); t=d.t()
    for n,x in [('liberi','2.256,95 €'),('saldo','Soldi sui conti\n2.314,95 €'),('restano','Puoi ancora spendere\nCambia date\n528,60 €'),('soldi del mese','Soldi del mese\n1.437,11 €'),('previsto','va bene'),('a fine mese','Ti avanzano il 14 gennaio\n1.618,35 €'),('uscite','Bollette e rate da pagare\n− 79,89 €')]: verifica(n,x in t,t)
    verifica('nessuna ricarica (saldo basta)','Ricarica ' not in t,t); d.foto('home1')
    d.tocca('Come si calcola'); t=d.t(); verifica('come si calcola','Limiti del mese\n+ 758,00 €' in t and 'Già spesi\n− 229,40 €' in t,t); d.tocca('Come si calcola')
    # aggiungi con proposta e avviso
    d.tocca('+ Nuovo movimento'); d.scrivi('Importo in euro','62,50'); d.scrivi('Dove hai speso','pizzeria Da Gino'); verifica('proposta','Categoria proposta: Ristoranti e bar' in d.t(),d.t()); verifica('dice quanto resta','Ristoranti e bar: ti restano 132,10 €, poi 69,60 €' in d.t(),d.t()); d.foto('nuovo1')
    d.p.keyboard.press('Enter'); d.p.wait_for_timeout(200); t=d.t()
    verifica('salvato con Invio','Salvato su questo dispositivo' in t,t); verifica('saldo dopo','2.252,45 €' in t,t); verifica('sopra il previsto','Stai spendendo più del previsto' in t and '21,19 € al giorno' in t and 'Pesa di più' in t,t); d.foto('home2')
    d.tocca('Annulla'); t=d.t(); verifica('annulla','2.314,95 €' in t and '528,60 €' in t,t)
    # dividi e rimborso
    d.tocca('Movimenti',0,True); d.tocca('Pizzeria'); d.foto('mov1'); d.tocca('Dividi'); d.foto('dividi'); d.tocca('Salva la divisione'); t=d.t(); verifica('20 da ricevere','Da ricevere dagli altri\n12,25 €' in t,t)
    d.tocca('Home',0,True); verifica('20 restano','540,85 €' in d.t(),d.t())
    d.tocca('Movimenti',0,True); d.tocca('Pizzeria'); d.tocca('Rimborso',0,True); d.foto('rimborso'); d.tocca('Registra rimborso'); t=d.t(); verifica('21 rimborsati','rimborsati 12,25 €' in t and 'Da ricevere' not in t,t)
    d.tocca('Home',0,True); t=d.t(); verifica('21 restano uguale, saldo +12,25','540,85 €' in t and '2.327,20 €' in t,t)
    # spesa senza categoria e parola imparata
    d.tocca('Scegli',0,True); d.tocca('Cibo',0,True); verifica('categoria salvata','Categoria salvata' in d.t(),d.t()); verifica('regola imparata',any(r['testo']=='pos 4471' and r['categoria']=='cibo' for r in d.D()['regole']),d.D()['regole'])
    # modifica
    d.tocca('Tutti',0,True); d.tocca('Distributore'); d.tocca('Modifica',0,True); verifica('foglio modifica','Salva le modifiche' in d.t()); d.scrivi('Importo in euro','50'); d.tocca('Salva',0,True); t=d.t(); verifica('modificato','50,00 €' in t and 'Modifica salvata' in t,t)
    # data futura e senza importo
    d.tocca('+ Nuovo movimento'); d.tocca('Salva',0,True); verifica('senza importo','Scrivi un importo' in d.t()); d.scrivi('Importo in euro','5'); d.data('Data','2026-12-30'); d.tocca('Salva',0,True); verifica('data futura','Data futura' in d.t(),d.t()); d.foto('nuovo2'); d.p.keyboard.press('Escape'); d.p.wait_for_timeout(60); verifica('esc chiude','Da dove li prendi' not in d.t())
    # sposta verso il salvadanaio
    d.p.clock.run_for(9000); d.tocca('+ Nuovo movimento'); d.tocca('⇄ Giroconto'); d.scrivi('Importo in euro','100'); d.data('Data','2026-12-23'); d.tocca('Salva',0,True); verifica('sposta senza arrivo','Scegli dove vanno i soldi' in d.t()); d.p.get_by_role('button',name='Fondo di emergenza',exact=True).last.click(); d.foto('giro'); d.tocca('Salva',0,True); d.tocca('Risparmi',0,True); t=d.t(); verifica('salvadanaio','Fondo di emergenza\n1.300,00 €' in t,t); d.foto('risp')
    # spese fisse
    d.tocca('Strumenti',0,True); d.foto('strum'); d.tocca('Ricorrenze e scadenze'); t=d.t(); verifica('22 spese fisse','588,89 €' in t,t); d.foto('ricorr')
    # stipendio nuovo
    d.p.clock.set_fixed_time(datetime.datetime.fromisoformat('2027-01-15T10:00:00+01:00')); d.ev('ridisegna()'); d.p.wait_for_timeout(100); d.tocca('Home',0,True); t=d.t(); verifica('stipendio in ritardo','Stipendio previsto il 15 gennaio' in t,t); verifica('spese fisse in ritardo','Doveva uscire il 27 dicembre' in t,t); d.foto('tardi')
    d.ev("[...document.querySelectorAll('.gia>div')].find(x=>x.innerText.includes('Stipendio previsto')).querySelector('button').click()"); d.p.wait_for_timeout(100); d.scrivi('Importo in euro','1650'); d.tocca('Salva',0,True); verifica('mese obbligatorio','Scegli quale stipendio' in d.t(),d.t()); d.p.get_by_role('option',name='Gennaio 2027').click(); d.p.wait_for_timeout(80); d.foto('stip'); d.tocca('Salva',0,True); t=d.t(); verifica('mese nuovo','Dal 15 gennaio al 14 febbraio' in t and 'Busta paga di gennaio' in t,t); m=d.ev("mesiVeri()"); verifica('mese chiuso',m[1]['al']=='2027-01-14' and m[1]['quote']['cibo']==30000,m)
    d.tocca('Analisi',0,True); t=d.t(); verifica('andamento','Mese per mese' in t and 'Gennaio, fino a oggi' in t and 'Il mese è in equilibrio?' in t,t); d.p.get_by_role('button',name='Dicembre 2026').click(); d.p.wait_for_timeout(80); verifica('mese passato a confronto','Dicembre a confronto' in d.t(),d.t()); d.foto('analisi')
    verifica('nessun errore',not d.err,d.err); b.close(); print('errori:',verifica.no)
