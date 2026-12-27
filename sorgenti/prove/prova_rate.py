# finanziamenti (tutte le forme), rate, tasse e F24, seconda entrata, quote in percentuale, mese nuovo
from prova_stipendio import *
with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); prepara(d); M=d.p.locator('main')
    dx=lambda: d.D()
    fin=lambda n:[f for f in dx()['finanziamenti'] if f['nome']==n and not f.get('via')][0]
    # dettaglio della rata auto
    strum(d,'Finanziamenti'); ha(d,'elenco','Pesano ogni mese\n400,00 €','12 rate pagate di 36','Rata finale di 6.000,00 € a gennaio 2029'); d.foto('f1'); d.tocca('Rata auto'); ha(d,'dettaglio','Già pagato in rate','2.400,00 €','4.800,00 €','Per arrivarci metti via 200,00 € al mese'); d.foto('f2')
    d.tocca('Mostra le 12 pagate'); d.tocca('rata 12 di 36'); ha(d,'rata pagata: movimento','✓ Uguale al movimento del 15 dicembre'); d.scrivi('Importo','210'); ha(d,'rata pagata diversa','! Il movimento del 15 dicembre dice 200,00 €'); d.foto('f3'); d.tocca('Salva solo questa rata'); ha(d,'avviso rosso','il movimento dice 200,00 €','2.410,00 €'); d.tocca('Annulla')
    d.tocca('gennaio 2027 rata 13'.split(' rata')[0].capitalize(),1) if False else None
    M.get_by_role('button',name=re.compile('^Gennaio 2027')).click(); d.p.wait_for_timeout(80); d.scrivi('Importo','220'); d.tocca("Cambia l'importo da qui in poi"); ha(d,'cambia da qui in poi','5.280,00 €'); d.tocca('Annulla')
    M.get_by_role('button',name=re.compile('^Gennaio 2027')).click(); d.p.wait_for_timeout(80); d.tocca('Sposta in fondo'); f=fin('Rata auto'); verifica('posticipata',f['maxiData']=='2029-02-15' and max(r['data'] for r in f['rate'])=='2029-01-15' and [s for s in dx()['salvadanai'] if s['id']=='s2'][0]['scadenza']=='2029-01-31',f['maxiData']); d.tocca('Annulla')
    M.get_by_role('button',name=re.compile('^Gennaio 2027')).click(); d.p.wait_for_timeout(80); d.tocca('Anticipa a oggi'); m=[x for x in dx()['movimenti'] if x.get('finanziamento')=='f1' and not x.get('via')]; verifica('anticipata: movimento di oggi',len(m)==2 and any(x['data']=='2026-12-23' for x in m),m); ha(d,'13 pagate','13 pagate'); d.p.clock.run_for(9000)
    vai(d,'Home'); ha(d,'la rata anticipata pesa adesso','Soldi del mese\n500 €'); vai(d,'Movimenti'); d.tocca('Rata auto'); d.tocca('Elimina'); f=fin('Rata auto'); verifica('eliminata: la rata torna',sum(1 for r in f['rate'] if r['pagata'])==12); vai(d,'Home'); ha(d,'torna 700','Soldi del mese\n700 €')
    # restituisco: il salvadanaio si spegne
    strum(d,'Finanziamenti'); d.tocca('Rata auto'); d.tocca('Restituisco'); vai(d,'Home'); ha(d,'restituisco: soldi del mese su','Soldi del mese\n900 €'); strum(d,'Finanziamenti'); d.tocca('Rata auto'); d.tocca('Pago',0,True); vai(d,'Home'); ha(d,'pago: soldi del mese giù','Soldi del mese\n700 €')
    # nuovo, con maxi rata già in parte sul conto dell'app
    d.p.clock.run_for(9000); strum(d,'Finanziamenti'); d.tocca('Aggiungi una rata o un prestito'); d.tocca('Con rata finale alta'); d.scrivi('Nome','Moto'); d.data('Prima rata il','2026-10-10'); d.p.get_by_label(re.compile('^Rata')).first.fill('100'); d.scrivi('Quante rate','24'); d.scrivi('Importo','2400',0); d.scrivi('Già da parte','400'); d.tocca("Su un conto dell'app"); d.foto('f4'); t=d.t(); ha(d,'anteprima','24 rate da 100,00 €, da ottobre 2026 a settembre 2028','Rate pagate','3 di 24','Non li conto tra i soldi da spendere')
    d.p.locator('main').evaluate('e=>e.scrollTop=1100'); d.p.wait_for_timeout(60); d.foto('f5'); d.tocca('Salva',0,True); f=fin('Moto'); s=[x for x in dx()['salvadanai'] if x.get('finanziamento')==f['id']][0]; verifica('salvadanaio sul conto',s['dove']=='conto' and s['saldo']==40000 and s['saldoFermo']==40000 and s['mensile']>0,s)
    av=[x for x in dx()['movimenti'] if x['id'].startswith('av-') and x['versoConto']==s['id']]; verifica('la quota del mese si mette via da sola',len(av)==1 and av[0]['centesimi']==s['mensile'] and av[0]['fermo']=='entra',av)
    vai(d,'Home'); disp=1212.70+20-400-s['mensile']/100; # +20: la rata nuova riempie la quota auto, i 45 di benzina usano il fondo
    atteso=('%.2f'%disp).replace('.',','); ha(d,'liberi senza i soldi della moto',atteso if disp<1000 else atteso[0]+'.'+atteso[1:])
    # tutte le forme si salvano
    for tipo,forma in d.ev('FORME.map(f=>[f[0],f[2]])'):
        strum(d,'Finanziamenti'); d.tocca('Aggiungi una rata o un prestito'); d.tocca(tipo,0,True); M.get_by_role('button',name=forma,exact=True).click(); d.p.wait_for_timeout(40); d.scrivi('Nome','P '+forma)
        if forma=='Carta revolving': d.scrivi('Debito di oggi','900'); d.scrivi('Rata al mese','90'); d.data('Prossima rata il','2027-01-05')
        else:
            d.data('Prima rata il','2026-12-28'); d.p.get_by_label(re.compile('^(Rata|Canone)')).first.fill('50'); d.p.get_by_label(re.compile('^Quant')).first.fill('10')
            if d.p.get_by_label('Importo').count(): d.p.get_by_label('Importo').first.fill('1000')
        d.p.wait_for_timeout(40); d.tocca('Salva',0,True); verifica('forma '+forma,any(f['nome']=='P '+forma for f in dx()['finanziamenti']) and 'al mese' in d.t(),d.t()[-300:])
    q=fin('P Cessione del quinto'); verifica('quinto non pesa',d.ev("ripetute().some(x=>x.fin==='%s')"%q['id'])==False)
    strum(d,'Finanziamenti'); d.tocca('P Carta revolving'); d.tocca('Registra la prossima rata'); f=fin('P Carta revolving'); verifica('revolving: il debito scende',f['debito']==81000 and f['prossima']=='2027-02-05',f); d.foto('f6')
    # rate da file
    open('/tmp/app/rate.csv','w').write('Data;Importo;Pagata;Nota\n15/01/2027;200,00;No;Riga di esempio: cancellala\n10/11/2026;120,50;sì;\n10/12/2026;120,50;;\n10/01/2027;120,50;no;\n10/02/2027;1.500,00;;Maxi rata\n')
    strum(d,'Finanziamenti'); d.tocca('Aggiungi una rata o un prestito'); d.tocca('Con rata finale alta'); d.scrivi('Nome','Da file'); d.tocca('Lo carico da un file'); d.tocca('Scegli il file Excel o CSV'); d.p.locator('.foglio input[type=file]').set_input_files('/tmp/app/rate.csv'); d.p.wait_for_timeout(200); ha(d,'file delle rate','3 rate e una cifra finale','2 di 3','1.500,00 €'); d.foto('f7'); d.tocca('Usa questo elenco'); d.tocca('Salva',0,True); f=fin('Da file'); verifica('rate dal file',[r['centesimi'] for r in f['rate']]==[12050]*3 and f['maxi']==150000 and [bool(r['pagata']) for r in f['rate']]==[True,True,False],f)
    if MODELLO: d.tocca('Da Excel'); d.p.locator('.foglio input[type=file]').set_input_files(MODELLO); d.p.wait_for_timeout(400); print('modello excel:',d.t().split('File letto')[-1][:200].replace('\n',' | ')); d.tocca('Chiudi',0,True)
    verifica('nessun errore',not d.err,d.err)

    # ---- F24 della versione vecchia: non si perdono e si segnano pagati ----
    e=Disp(b,Hub()); prepara(e); M=e.p.locator('main')
    e.ev("cambia({f24:metti('f24',{id:'t9',nome:'TARI 2026, rata 2 di 3',scadenza:'2027-01-10',pagato:'',movimento:'',righe:[{s:'EL',c:'3944',e:'H501',x:'',n:'',r:'0203',a:'2026',centesimi:9000}],salvadanaio:''})},{},false)"); vai(e,'Home'); ha(e,'F24 vecchio tra le cose da fare','F24: TARI 2026, rata 2 di 3','90,00 €'); e.fai('F24: TARI','Apri'); ha(e,'F24 vecchio tra le date','F24: TARI 2026','Preparato con la versione vecchia'); e.tocca('Pagato',0,True); vai(e,'Home'); verifica('F24 pagato sparisce','F24' not in e.t()); verifica('F24 ancora nei dati',e.D()['f24'][0]['pagato']=='2026-12-23',e.D()['f24'])
    e.p.clock.run_for(9000)
    # mese nuovo con lo stipendio
    e.p.clock.set_fixed_time(datetime.datetime.fromisoformat('2027-01-15T10:00:00+01:00')); e.ev('ridisegna()'); e.p.wait_for_timeout(100); vai(e,'Home'); e.fai('Stipendio previsto'); e.scrivi('Importo in euro','1800'); e.p.get_by_role('option',name='Gennaio 2027').click(); e.p.wait_for_timeout(80); e.foto('t5'); ha(e,'stipendio scelto','Apre il mese nuovo'); e.tocca('Salva',0,True); ha(e,'mese nuovo','Dal 15 gennaio al 14 febbraio','Dicembre è finito'); mm=e.ev('mesiVeri()[1]'); verifica('quote conservate',mm['quote']['cibo']==25000 and mm['ogniGiorno']['auto']==10000,mm)
    # seconda entrata
    e.p.clock.run_for(9000); pot=e.ev('vista().sp.pot'); e.tocca('+ Nuovo movimento'); e.tocca('+ Entrata'); e.scrivi('Importo in euro','180'); e.tocca('Salva',0,True); ha(e,'tipo obbligatorio','Scegli che entrata è'); e.tocca('Seconda entrata'); e.scrivi('Descrizione','ripetizioni'); e.tocca('Salva',0,True); ha(e,'730 obbligatorio','Scegli se va dichiarata nel 730'); e.tocca('Sì',0,True); e.foto('t6'); e.tocca('Salva',0,True); vai(e,'Home'); M.get_by_role('button',name='Soldi del mese').click(); e.p.wait_for_timeout(100); ha(e,'fissi: da decidere','Dalla seconda entrata restano 180,00 €'); verifica('potenza uguale',e.ev('vista().sp.pot')==pot,(pot,e.ev('vista().sp.pot')))
    strum(e,'Impostazioni'); e.tocca('Salgono in percentuale'); e.foto('t7'); vai(e,'Home'); M.get_by_role('button',name='Soldi del mese').click(); e.p.wait_for_timeout(100); r=e.ev('(()=>{const q=quadroMese(mesiVeri()[0],conti_());return [q.kq,q.quotaG("cibo")]})()'); verifica('in percentuale +10%',abs(r[0]-1.1)<1e-9 and r[1]==27500,r); ha(e,'percentuale a schermo','Seconda entrata, parte nei limiti')
    verifica('nessun errore',not e.err,e.err); b.close(); print('errori:',verifica.no)
