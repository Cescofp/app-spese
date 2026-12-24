# finanziamenti (tutte le forme), rate, tasse e F24, seconda entrata, quote in percentuale, mese nuovo
from prova_stipendio import *
with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); prepara(d); M=d.p.locator('main')
    dx=lambda: d.D()
    fin=lambda n:[f for f in dx()['finanziamenti'] if f['nome']==n and not f.get('via')][0]
    # dettaglio della rata auto
    strum(d,'Finanziamenti'); ha(d,'elenco','Pesano ogni mese\n400,00 €','12 rate pagate di 36','Maxi rata di 6.000,00 € a gennaio 2029'); d.foto('f1'); d.tocca('Rata auto'); ha(d,'dettaglio','Già pagato in rate','2.400,00 €','4.800,00 €','Per arrivarci metti via 200,00 € al mese'); d.foto('f2')
    d.tocca('Mostra le 12 pagate'); d.tocca('rata 12 di 36'); ha(d,'rata pagata: movimento','✓ Uguale al movimento del 15 dicembre'); d.scrivi('Importo','210'); ha(d,'rata pagata diversa','! Il movimento del 15 dicembre dice 200,00 €'); d.foto('f3'); d.tocca('Salva solo questa rata'); ha(d,'avviso rosso','il movimento dice 200,00 €','2.410,00 €'); d.tocca('Annulla')
    d.tocca('gennaio 2027 rata 13'.split(' rata')[0].capitalize(),1) if False else None
    M.get_by_role('button',name=re.compile('^Gennaio 2027')).click(); d.p.wait_for_timeout(80); d.scrivi('Importo','220'); d.tocca("Cambia l'importo da qui in poi"); ha(d,'cambia da qui in poi','5.280,00 €'); d.tocca('Annulla')
    M.get_by_role('button',name=re.compile('^Gennaio 2027')).click(); d.p.wait_for_timeout(80); d.tocca('Posticipa in fondo'); f=fin('Rata auto'); verifica('posticipata',f['maxiData']=='2029-02-15' and max(r['data'] for r in f['rate'])=='2029-01-15' and [s for s in dx()['salvadanai'] if s['id']=='s2'][0]['scadenza']=='2029-01-31',f['maxiData']); d.tocca('Annulla')
    M.get_by_role('button',name=re.compile('^Gennaio 2027')).click(); d.p.wait_for_timeout(80); d.tocca('Anticipa a oggi'); m=[x for x in dx()['movimenti'] if x.get('finanziamento')=='f1' and not x.get('via')]; verifica('anticipata: movimento di oggi',len(m)==2 and any(x['data']=='2026-12-23' for x in m),m); ha(d,'13 pagate','13 pagate'); d.p.clock.run_for(9000)
    vai(d,'Home'); ha(d,'la rata anticipata pesa adesso','500,00 €'); vai(d,'Movimenti'); d.tocca('Rata auto'); d.tocca('Elimina'); f=fin('Rata auto'); verifica('eliminata: la rata torna',sum(1 for r in f['rate'] if r['pagata'])==12); vai(d,'Home'); ha(d,'torna 700','700,00 €')
    # restituisco: il salvadanaio si spegne
    strum(d,'Finanziamenti'); d.tocca('Rata auto'); d.tocca('Restituisco'); vai(d,'Home'); ha(d,'restituisco: potenza su','900,00 €'); strum(d,'Finanziamenti'); d.tocca('Rata auto'); d.tocca('Pago',0,True); vai(d,'Home'); ha(d,'pago: potenza giù','700,00 €')
    # nuovo, con maxi rata già in parte sul conto dell'app
    d.p.clock.run_for(9000); strum(d,'Finanziamenti'); d.tocca('Nuovo finanziamento'); d.tocca('Con maxi rata finale'); d.scrivi('Nome','Moto'); d.data('Prima rata il','2026-10-10'); d.p.get_by_label(re.compile('^Rata')).first.fill('100'); d.scrivi('Quante rate','24'); d.scrivi('Importo','2400',0); d.scrivi('Già da parte','400'); d.tocca("Su un conto dell'app"); d.foto('f4'); t=d.t(); ha(d,'anteprima','24 rate da 100,00 €, da ottobre 2026 a settembre 2028','Rate pagate','3 di 24','Li tolgo da "Disponibile"')
    d.p.locator('main').evaluate('e=>e.scrollTop=1100'); d.p.wait_for_timeout(60); d.foto('f5'); d.tocca('Salva il finanziamento'); f=fin('Moto'); s=[x for x in dx()['salvadanai'] if x.get('finanziamento')==f['id']][0]; verifica('salvadanaio sul conto',s['dove']=='conto' and s['saldo']==40000 and s['saldoFermo']==40000 and s['mensile']>0,s)
    av=[x for x in dx()['movimenti'] if x['id'].startswith('av-') and x['versoConto']==s['id']]; verifica('la quota del mese si mette via da sola',len(av)==1 and av[0]['centesimi']==s['mensile'] and av[0]['fermo']=='entra',av)
    vai(d,'Home'); disp=1212.70+20-400-s['mensile']/100; # +20: la rata nuova riempie la quota auto, i 45 di benzina usano il fondo
    atteso=('%.2f'%disp).replace('.',','); ha(d,'disponibile senza i soldi della moto',atteso if disp<1000 else atteso[0]+'.'+atteso[1:])
    # tutte le forme si salvano
    for tipo,forma in d.ev('FORME.map(f=>[f[0],f[2]])'):
        strum(d,'Finanziamenti'); d.tocca('Nuovo finanziamento'); d.tocca(tipo,0,True); M.get_by_role('button',name=forma,exact=True).click(); d.p.wait_for_timeout(40); d.scrivi('Nome','P '+forma)
        if forma=='Carta revolving': d.scrivi('Debito di oggi','900'); d.scrivi('Rata al mese','90'); d.data('Prossima rata il','2027-01-05')
        else:
            d.data('Prima rata il','2026-12-28'); d.p.get_by_label(re.compile('^(Rata|Canone)')).first.fill('50'); d.p.get_by_label(re.compile('^Quant')).first.fill('10')
            if d.p.get_by_label('Importo').count(): d.p.get_by_label('Importo').first.fill('1000')
        d.p.wait_for_timeout(40); d.tocca('Salva il finanziamento'); verifica('forma '+forma,any(f['nome']=='P '+forma for f in dx()['finanziamenti']) and 'al mese' in d.t(),d.t()[-300:])
    q=fin('P Cessione del quinto'); verifica('quinto non pesa',d.ev("ripetute().some(x=>x.fin==='%s')"%q['id'])==False)
    strum(d,'Finanziamenti'); d.tocca('P Carta revolving'); d.tocca('Registra la prossima rata'); f=fin('P Carta revolving'); verifica('revolving: il debito scende',f['debito']==81000 and f['prossima']=='2027-02-05',f); d.foto('f6')
    # rate da file
    open('/tmp/app/rate.csv','w').write('Data;Importo;Pagata;Nota\n15/01/2027;200,00;No;Riga di esempio: cancellala\n10/11/2026;120,50;sì;\n10/12/2026;120,50;;\n10/01/2027;120,50;no;\n10/02/2027;1.500,00;;Maxi rata\n')
    strum(d,'Finanziamenti'); d.tocca('Nuovo finanziamento'); d.tocca('Con maxi rata finale'); d.scrivi('Nome','Da file'); d.tocca('Lo carico da un file'); d.tocca('Scegli il file Excel o CSV'); d.p.locator('.foglio input[type=file]').set_input_files('/tmp/app/rate.csv'); d.p.wait_for_timeout(200); ha(d,'file delle rate','3 rate e una cifra finale','2 di 3','1.500,00 €'); d.foto('f7'); d.tocca('Usa questo elenco'); d.tocca('Salva il finanziamento'); f=fin('Da file'); verifica('rate dal file',[r['centesimi'] for r in f['rate']]==[12050]*3 and f['maxi']==150000 and [bool(r['pagata']) for r in f['rate']]==[True,True,False],f)
    if MODELLO:
        d.tocca('Da Excel'); d.p.locator('.foglio input[type=file]').set_input_files(MODELLO); d.p.wait_for_timeout(400); print('modello excel:',d.t().split('File letto')[-1][:200].replace('\n',' | ')); d.tocca('Chiudi',0,True)
    verifica('nessun errore',not d.err,d.err)

    # ---- tasse ----
    e=Disp(b,Hub()); prepara(e); M=e.p.locator('main'); vai(e,'Tasse'); e.tocca('IMU',0,True); ha(e,'scadenze IMU','16 giugno','16 dicembre','tra 175 giorni'); e.foto('t1')
    M.get_by_role('button',name=re.compile('^F24')).click(); e.p.wait_for_timeout(60); e.tocca('Prepara un F24'); e.tocca("Salva l'F24"); ha(e,'senza importi','Scrivi gli importi')
    e.scrivi('Codice del Comune','h501'); e.scrivi('Rendita catastale','300'); e.scrivi('Aliquota','1'); ha(e,'IMU: conto','300,00 × 1,05 × 160 × 1% = 504,00 € all\'anno','252,00 €','3918','Seconda casa'); e.p.get_by_role('switch',name='Metti via un po').click(); e.p.wait_for_timeout(60); ha(e,'fondo','42,00 € per 6 mesi'); e.p.locator('main').evaluate('x=>x.scrollTop=1000'); e.p.wait_for_timeout(50); e.foto('t2'); e.tocca("Salva l'F24"); ha(e,'F24 salvato','Da pagare entro il 16 giugno 2027','Nel fondo: 42,00 € di 252,00 €','H501'); e.foto('t3')
    vai(e,'Home'); ha(e,'potenza con il fondo F24','658,00 €','1.170,70 €')
    # IRPEF
    vai(e,'Tasse'); M.get_by_role('button',name=re.compile('^F24')).click(); e.p.wait_for_timeout(60); e.tocca('Prepara un F24'); e.tocca('IRPEF dalla dichiarazione')
    for k,v in {'Saldo 2026':'300','Acconto 2027, totale':'500','Addizionale regionale':'120','Codice Regione':'08','Addiz. comunale, saldo':'40','Addiz. comunale, acconto':'12'}.items(): e.scrivi(k,v)
    e.scrivi('Codice del Comune','H501'); ha(e,'IRPEF: totale','672,00 €','Acconto diviso in due: 200,00 € a giugno (40%) e 300,00 € a novembre (60%)','4001','4033','3801','3844','3843'); e.tocca('Entro il 30 luglio, +0,40%'); ha(e,'più 0,40%','674,69 €'); e.tocca('Secondo acconto'); ha(e,'novembre','300,00 €','4034','30 novembre 2027'); e.scrivi('Acconto 2027, totale','200'); ha(e,'sotto 257,52','si paga tutto a novembre','200,00 €'); e.scrivi('Acconto 2027, totale','51,65'); ha(e,'fino a 51,65','non si paga')
    e.tocca('Cedolare secca'); e.tocca('Saldo e primo acconto'); e.tocca('Entro il 30 giugno'); e.scrivi('Saldo 2026','100'); e.scrivi('Acconto 2027, totale','1000'); ha(e,'cedolare','1842','1840','500,00 €')
    e.tocca('TARI',0,True); e.scrivi('Importo','90'); e.scrivi('Rata numero','2'); e.scrivi('Su quante rate','3'); ha(e,'tari','3944','0203'); e.tocca("Salva l'F24"); ha(e,'tari senza scadenza','Scrivi la scadenza'); e.data('Scadenza','2027-01-10'); e.tocca("Salva l'F24")
    vai(e,'Home'); ha(e,'avviso F24 a 18 giorni','F24: TARI 2026, rata 2 di 3','Da pagare entro il 10 gennaio, tra 18 giorni','Ricordamelo dopo'); e.foto('t4'); e.tocca('Ricordamelo dopo'); verifica('avviso rimandato',"Apri l'F24" not in e.t()); e.p.clock.set_fixed_time(datetime.datetime.fromisoformat('2027-01-09T09:00:00+01:00')); e.ev('ridisegna()'); e.p.wait_for_timeout(120); ha(e,'torna a due giorni','F24: TARI 2026','domani'); e.p.clock.set_fixed_time(datetime.datetime.fromisoformat('2027-01-12T09:00:00+01:00')); e.ev('ridisegna()'); e.p.wait_for_timeout(120); ha(e,'scaduto','È scaduto il 10 gennaio')
    e.tocca("Apri l'F24"); prima=e.ev("vista().di.disp"); e.tocca('Segna pagato'); ha(e,'pagato','✓ Pagato il 12 gennaio 2027'); vai(e,'Movimenti'); ha(e,'movimento tassa','F24 TARI 2026','Tasse, una volta sola'); vai(e,'Home'); verifica('tassa fuori dal ritmo','Speso 156,20 €' in e.t(),e.t()[:900]); verifica('tassa non da rivedere','1 senza categoria' in e.t())
    vai(e,'Tasse'); M.get_by_role('button',name=re.compile('^F24')).click(); e.p.wait_for_timeout(60); ha(e,'elenco F24','Da pagare','Pagati'); e.tocca('IMU 2027'); e.p.get_by_label('Pagato il').fill('2027-01-12'); e.p.get_by_label('Pagato il').dispatch_event('change'); e.tocca('Segna pagato'); verifica('il fondo F24 si chiude',not [s for s in e.D()['salvadanai'] if s.get('f24') and not s.get('via')])
    e.tocca('Copia tutto')
    # mese nuovo con lo stipendio
    e.p.clock.set_fixed_time(datetime.datetime.fromisoformat('2027-01-15T10:00:00+01:00')); e.ev('ridisegna()'); e.p.wait_for_timeout(100); vai(e,'Home'); e.tocca('Stipendio previsto'); e.scrivi('Importo in euro','1800'); e.foto('t5'); ha(e,'stipendio scelto','La sua data apre il mese nuovo'); e.tocca('Salva',0,True); ha(e,'mese nuovo','Dal 15 gennaio al 14 febbraio','Dicembre è chiuso'); mm=e.ev('mesiVeri()[1]'); verifica('quote conservate',mm['quote']['cibo']==25000 and mm['ogniGiorno']['auto']==10000,mm)
    # seconda entrata
    e.p.clock.run_for(9000); pot=e.ev('vista().sp.pot'); e.tocca('+ Nuovo movimento'); e.tocca('+ Entrata'); e.scrivi('Importo in euro','180'); e.scrivi('Descrizione','ripetizioni'); ha(e,'una volta sola di partenza','entra nel saldo, non nella potenza'); e.tocca('Seconda entrata'); e.foto('t6'); e.tocca('Salva',0,True); e.p.get_by_role('button',name='Potenza di spesa').click(); e.p.wait_for_timeout(100); ha(e,'fisse: da decidere',"Dalla seconda entrata restano 180,00 €"); verifica('potenza uguale',e.ev('vista().sp.pot')==pot,(pot,e.ev('vista().sp.pot')))
    strum(e,'Impostazioni'); e.tocca('Salgono in percentuale'); e.foto('t7'); vai(e,'Home'); e.p.get_by_role('button',name='Potenza di spesa').click(); e.p.wait_for_timeout(100); r=e.ev('(()=>{const q=quadroMese(mesiVeri()[0],conti_());return [q.kq,q.quotaG("cibo")]})()'); verifica('in percentuale +10%',abs(r[0]-1.1)<1e-9 and r[1]==27500,r); ha(e,'percentuale a schermo','Seconda entrata, parte nelle quote')
    verifica('nessun errore',not e.err,e.err); b.close(); print('errori:',verifica.no)
