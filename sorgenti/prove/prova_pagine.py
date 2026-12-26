from base import *
from prova_uso import avvia,semina
with sync_playwright() as pw:
    b=pw.chromium.launch(); d=Disp(b,Hub()); avvia(d); semina(d)
    def strum(n): d.tocca('Strumenti',0,True); d.tocca(n)
    # copia
    strum('Copia dei dati'); d.foto('copia1')
    with d.p.expect_download() as f: d.tocca('Scarica la copia')
    f.value.save_as('/tmp/app/copia.json'); c=json.load(open('/tmp/app/copia.json')); verifica('copia',f.value.suggested_filename=='dati-spese-2026-12-23.json' and len(c['movimenti'])==13 and 'github_pat' not in json.dumps(c),f.value.suggested_filename)
    d.tocca('Movimenti',0,True); d.tocca('Farmacia'); d.tocca('Elimina'); d.p.clock.run_for(9000); d.tocca('+ Nuovo movimento'); d.scrivi('Importo in euro','9'); d.scrivi('Dove hai speso','edicola'); d.tocca('Salva',0,True)
    strum('Copia dei dati'); inp=d.p.locator('input[type=file]'); inp.set_input_files('/tmp/app/copia.json'); d.p.wait_for_timeout(200); t=d.t(); verifica('31 confronto','Mancano su questo dispositivo\n1' in t and 'Solo qui, non nella copia\n1' in t,t); d.foto('copia2')
    d.tocca('Unisci ai dati di adesso'); n=[m['nome'] for m in d.D()['movimenti'] if not m.get('via')]; verifica('31 unione',n.count('Farmacia')==1 and 'edicola' in n and 'Movimenti recuperati: 1' in d.t(),n)
    d.p.locator('input[type=file]').set_input_files('/tmp/app/copia.json'); d.p.wait_for_timeout(200); d.tocca('Sostituisci tutto'); verifica('chiede conferma','Perdi 1 movimenti' in d.t(),d.t()); d.tocca('Sì, sostituisci'); n=[m['nome'] for m in d.D()['movimenti'] if not m.get('via')]; verifica('sostituito',len(n)==13 and 'edicola' not in n,n); d.tocca('Annulla'); verifica('sostituzione annullata','edicola' in [m['nome'] for m in d.D()['movimenti'] if not m.get('via')])
    open('/tmp/app/no.json','w').write('{"a":1}'); d.p.locator('input[type=file]').set_input_files('/tmp/app/no.json'); d.p.wait_for_timeout(150); verifica('file sbagliato','non è una copia' in d.t())
    # buste paga
    d.tocca('Tasse',0,True); d.foto('tasse0'); d.p.locator('main').get_by_role('button',name='Buste paga').click(); d.p.wait_for_timeout(80); d.foto('paga0'); d.tocca('Aggiungi busta paga')
    def busta(m,acc,tipo,v):
        d.p.get_by_label('Mese di riferimento').fill(m); d.p.get_by_label('Mese di riferimento').dispatch_event('change'); d.data('Data di accredito',acc); d.tocca(tipo,0,True)
        for k,x in v.items(): d.scrivi(k,x)
    busta('2026-11','2026-11-13','Mensile',{'Imponibile fiscale del mese':'2.036,47','IRPEF del mese':'205','Imponibile da gennaio':'22.900','IRPEF da gennaio':'2.310','Bonus avuti da gennaio':'0'}); verifica('numeri insieme','✓ I numeri stanno insieme.' in d.t(),d.t()); d.foto('busta'); d.tocca('Salva busta paga'); t=d.t(); verifica('24 conguaglio a schermo','151,37 €' in t and 'Da pagare' in t and 'dicembre 2026' in t,t)
    d.tocca('Dettaglio'); d.tocca('IRPEF dovuta'); verifica('voci del conguaglio','26.972,94' in d.t() and '3.134,76' in d.t(),d.t()); d.foto('paga')
    d.tocca('Tasse',0,True); d.p.locator('main').get_by_role('button',name='730').first.click(); d.p.wait_for_timeout(80); d.scrivi("Pagate nell'anno",'600'); verifica('25 a schermo','89,47 €' in d.t(),d.t()[-500:]); d.foto('s730')
    # prove, impostazioni, conti
    strum('Prove'); d.scrivi('Che cosa vuoi provare','Caffè a casa'); d.tocca('Inizia la prova'); t=d.t(); verifica('prova','giorno 1 di 28' in t and 'Prima, al giorno' in t,t); d.foto('prove'); d.tocca('Tengo la regola'); verifica('prova chiusa','Regola tenuta' in d.t(),d.t())
    strum('Impostazioni'); d.scrivi('Spesa del mese oltre il ritmo','20'); verifica('soglia',d.D()['impostazioni']['avvisoMese']==20); d.foto('imp1'); d.p.get_by_role('switch',name='Calendario').click(); d.p.wait_for_timeout(80); verifica('funzione spenta',d.D()['impostazioni']['funzioniSpente']==['calendario']); d.p.get_by_role('switch',name='Calendario').click(); d.p.wait_for_timeout(80)
    d.p.get_by_role('switch',name='Mostra gli importi').click(); d.p.wait_for_timeout(60); verifica('esempio notifica','+26%' in d.t())
    d.tocca('Cambia la password'); d.scrivi('Password di adesso','sbagliata'); d.scrivi('Password nuova','cometa violino lana riso',0); d.scrivi('Ripeti la password nuova','cometa violino lana riso'); d.foto('pwd'); d.tocca('Salva la password nuova'); d.p.wait_for_timeout(1200); verifica('cambio: vecchia sbagliata','di adesso è sbagliata' in d.t()); d.scrivi('Password di adesso',PW); d.tocca('Salva la password nuova'); d.p.wait_for_timeout(2500); verifica('password cambiata','Password cambiata' in d.t(),d.t()[:300]); d.ev('fila'); d.tocca('Blocca adesso'); d.p.wait_for_timeout(200); d.scrivi('Password',PW); d.tocca('Apri',0,True); d.p.wait_for_timeout(1200); verifica('la vecchia non apre','Password sbagliata' in d.t()); d.scrivi('Password','cometa violino lana riso'); d.tocca('Apri',0,True); d.p.wait_for_timeout(1500); verifica('la nuova apre','Disponibile' in d.t(),d.t()[:200]); verifica('dati intatti',len([m for m in d.D()['movimenti'] if not m.get('via')])==14,len(d.D()['movimenti']))
    strum('Conti, categorie e regole'); d.foto('conti'); d.tocca('Modifica',2,True); d.foto('conti2'); d.scrivi('Nome del conto','Portafoglio'); d.tocca('Salva',0,True); verifica('conto rinominato','Portafoglio' in d.t()); d.p.get_by_role('switch',name='Portafoglio').click(); d.p.wait_for_timeout(80); d.tocca('Categorie',0,True); d.foto('cat'); d.tocca('Cibo'); d.foto('cat2'); q=d.p.get_by_label('Quota al mese').nth(0); q.click(); q.fill('62,'); d.p.wait_for_timeout(50); verifica('scrittura con virgola',q.input_value()=='62,',q.input_value()); q.fill('62,50'); d.p.get_by_role('heading',name='Conti e categorie').click(); d.p.keyboard.press('Tab'); d.p.wait_for_timeout(100); verifica('quota salvata',[x for x in d.D()['buste'] if x['categoria']=='cibo'][0]['quota']==6250 and q.input_value()=='62,50',q.input_value())
    d.tocca('+ Aggiungi categoria'); d.scrivi('Nome della categoria','Animali'); d.tocca('Salva la categoria'); verifica('categoria nuova',any(c['nome']=='Animali' for c in d.D()['categorie'])); d.tocca('Regole',0,True); d.foto('regole'); d.scrivi('Se il nome contiene','pos 44'); d.tocca('Aggiungi regola'); verifica('regola applicata ai da rivedere',[m for m in d.D()['movimenti'] if m['nome']=='POS 4471'][0]['categoria']=='cibo')
    d.tocca('Home',0,True); verifica('conto fuori dal saldo','2.245,95' in d.t() or '2.254,95' in d.t(),d.t()[:200])
    # calendario, guida, investimenti, saldo, mese
    d.tocca('Analisi',0,True); d.tocca('Calendario'); t=d.t(); d.tocca('21 dicembre'); t=d.t(); verifica('calendario','Pizzeria' in t and '− 24,50 €' in t,t[-400:]); d.foto('cal'); d.tocca('Mese successivo'); d.tocca('5 gennaio'); verifica('uscita prevista','Internet' in d.t() and 'Uscita prevista' in d.t(),d.t()[-300:])
    strum('Guida e glossario'); d.scrivi('Cerca una parola','ritmo'); t=d.t(); verifica('glossario','Con i tuoi numeri di oggi' in t,t); d.foto('guida')
    d.tocca('Risparmi',0,True); d.tocca('Apri e personalizza'); verifica('19 a schermo','25.347,62 €' in d.t() and '3,54%' in d.t()); d.tocca('Mostra anno per anno'); d.foto('inv'); d.tocca('Salva',0,True); verifica('simulazione',len(d.D()['simulazioni'])==1)
    d.tocca('Home',0,True); d.tocca('Vedi i conti'); d.foto('saldo'); d.tocca('Verifica un saldo'); d.scrivi('Saldo che leggi in banca','1.800'); verifica('differenza','Differenza di 42,30 €' in d.t(),d.t()[-400:]); d.foto('saldo2'); d.tocca('Non trovo'); verifica('saldo allineato','Saldo allineato: − 42,30 €' in d.t(),d.t()[-200:]); d.tocca('Chiudi',0,True)
    d.tocca('Cambia'); d.foto('mese'); d.data('Inizio','2026-12-17'); verifica('9 inizio spostato','Dal 17 dicembre' in d.t(),d.t()[:200]); d.data('Fine prevista','2026-12-20'); verifica('10 rifiutata','Date non valide' in d.t()); d.tocca('Fatto')
    # indietro del telefono
    d.tocca('Strumenti',0,True); d.tocca('Impostazioni'); d.p.go_back(); d.p.wait_for_timeout(150); verifica('indietro',d.ev('U.screen')=='strumenti',d.ev('U.screen'))
    d.tocca('Passa al tema scuro'); d.tocca('Home',0,True); d.foto('scuro'); d.tocca('Analisi',0,True); d.foto('scuro2')
    # inattività
    d.p.clock.run_for(16*60000); d.p.wait_for_timeout(200); verifica('blocco da sola','Scrivi la password' in d.t())
    verifica('nessun errore',not d.err,d.err); b.close(); print('errori:',verifica.no)
