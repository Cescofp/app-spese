# Registro delle modifiche

Qui trovi che cosa cambia in ogni versione, che cosa è stato corretto e che cosa manca ancora. La cartella [archivio](archivio) conserva ogni versione: il file dell'app e i suoi sorgenti. Ogni riga cambiata si vede in **Commits**, in alto nella prima pagina.

| Versione | Data | In breve | Formato dei dati |
| --- | --- | --- | --- |
| [1.3.1](#131) | 28 dicembre 2026 | Modello Excel per caricare tutti i dati insieme, impronta e volto rifatti per Windows e iPhone | 2 |
| [1.3](#13) | 27 dicembre 2026 | Tutto in vista, nomi chiari, busta paga in una domanda, previsione a tre mesi, 730 rifatto | 2 |
| [1.2.1](#121) | 26 dicembre 2026 | Home spiegata, tipi di entrata, buste paga nuove anche per NoiPA, sblocco con impronta | 2 |
| [1.2](#12) | 24 dicembre 2026 | Potenza di spesa, finanziamenti, confronto con la banca, tasse | 2 |
| [1.1](#11) | 23 dicembre 2026 | L'app funziona anche su iPhone, da un indirizzo web | 1 |
| [1.0](#10) | 23 dicembre 2026 | Prima versione completa, in un solo file | 1 |

## 1.3.1

### Novità

| Dove | Che cosa fa |
| --- | --- |
| Carica i tuoi dati | Scarichi dall'app un modello Excel, lo compili e carichi tutto insieme. Sta in **Menu**. Ci arrivi anche dal primo avvio, da "Tutte le buste", da "Carica dalla banca" e da "Salva una copia" |
| Il modello | 13 fogli: conti, salvadanai, categorie, movimenti, spese fisse, rate e prestiti, rate una per una, date da ricordare, lavoro e mese, buste paga, spese del 730, parole, inizio dei mesi. Ogni colonna è spiegata nel foglio "Leggimi" |
| Con i tuoi dati dentro | Lo stesso file già pieno: correggi tante cose insieme e lo ricarichi |
| Fallo compilare a Claude | L'app ti dà il testo da incollare in una chat, insieme al modello e alle tue schermate |
| Anteprima | Prima di salvare vedi che cosa è nuovo, già presente, diverso o sbagliato, e come cambiano i saldi. Le righe sbagliate restano fuori, con il loro numero in Excel |
| Unione | I dati si aggiungono. Una casella vuota non cancella niente. Se una cosa è diversa scegli tu: "Tieni i miei" o "Usa il file". Lo stesso file caricato due volte non crea doppioni |
| Annulla | Finché resti nella pagina togli tutto quello che hai caricato |
| Impronta o volto | Tre passi: password, registrazione, prova. Si accende solo se la prova riesce. Se no l'app dice perché e che cosa puoi fare |
| Protezione semplice | Per i dispositivi che ti riconoscono ma non sanno proteggere la chiave dei dati. È meno forte: la scegli tu, sapendolo |
| Codice per l'aiuto | Una riga con browser, sistema ed errore, senza dati tuoi. Si copia con un tocco |

### Correzioni

| Problema | Adesso |
| --- | --- |
| Su Windows e iPhone impronta e volto potevano non accendersi, anche se il dispositivo ne era capace | L'app non si fida più di quello che il browser dichiara: fa una prova vera |
| Tra il tocco e la richiesta passava il calcolo della password, e alcuni browser la rifiutavano | Ogni richiesta parte subito dal tocco |
| Lo sblocco si accendeva senza sapere se avrebbe funzionato alla prossima apertura | Si accende solo dopo la prova |
| Ripetendo la registrazione si creavano più passkey uguali | Ne resta una sola |
| Nella prima busta un giorno di festa o di assenza valeva un po' troppo: si calcolava sul lordo già cambiato | Si calcola sul lordo di un mese normale |

### Dati

- Il formato resta 2. Non cambia niente nei dati che hai.
- Un dispositivo ancora alla 1.2, alla 1.2.1 o alla 1.3 continua a sincronizzare e riceve anche i dati caricati con il modello.
- Impronta o volto già accesi con la versione vecchia continuano a funzionare.
- Il modello Excel non è cifrato. Quando hai finito, cancellalo.

### Che cosa non fa ancora

- Dal modello non si caricano password, chiave di GitHub, impostazioni degli avvisi e prove di investimento.
- Togliere una riga dal file non cancella niente nell'app: per eliminare si usa l'app.
- Impronta e volto: abbiamo provato il comportamento di ogni caso con dispositivi simulati. Su un PC o un iPhone particolare può servire ancora la password.
- Regole IRPEF del 2027: si aggiungono quando la legge è pubblicata. Fino ad allora l'app usa quelle del 2026 e lo scrive.

## 1.3

### Novità

| Dove | Che cosa fa |
| --- | --- |
| Navigazione | Cinque sezioni sempre in vista, con il nome: Mese, Movimenti, Risparmi, Stipendio, Menu. Sotto il numero grande ci sono i tasti di tutte le funzioni di quella sezione |
| Menu | L'elenco di tutto quello che c'è, con la ricerca. Trova anche i nomi vecchi |
| Grafica | Scritte più grandi, tasti facili da toccare, un'icona e un colore per ogni categoria, tema chiaro e scuro |
| Questo mese | Un numero solo: quanto puoi ancora spendere, e quanto al giorno. La riga arancione dice dove dovresti essere oggi |
| Soldi del mese | Lo stipendio diviso in colonna: spese fisse, rate, spese non mensili, salvadanai, limiti. Se dei soldi non hanno un posto, lo dice prima |
| Da dove li prendi | Una spesa si paga con i soldi del mese o con un salvadanaio. Con il salvadanaio il mese non cambia |
| Chiudi il mese | Una domanda sola su tutto quello che è avanzato |
| Imprevisti | Salvadanaio già pronto, e un avviso quando il mese non si regge |
| Busta paga | L'app propone i numeri e tu rispondi "Sì, sono questi". Se qualcosa è diverso, tocchi solo quello |
| Il tuo lavoro | Otto tipi: azienda privata, NoiPA, altri enti pubblici, edile, agenzia, colf e badante, collaborazione, pensione. Ognuno ha le sue voci e le sue regole |
| Stipendio, Presente | Le buste passate in un grafico, con il motivo quando un mese è diverso dagli altri |
| Stipendio, Previsione | I prossimi tre mesi, che cosa li cambia, e di quanto l'app può sbagliare |
| Soldi a tassa ridotta | 1, 5 e 15%, anche per NoiPA. Stanno in un conto a parte e non cambiano tasse a fine anno e 730 |
| Rimborso del 730 | Una voce per ogni spesa, anno per anno. Entra nella previsione solo se arriva in busta |
| TFR | Si scrive il totale oppure solo la quota del mese. C'è la rivalutazione |
| Ferie e permessi | Le ferie in giorni, i permessi in ore. Si può cambiare |
| Buste mancanti | Se tra gennaio e oggi manca un mese, l'app lo dice prima di mostrare le tasse a fine anno |
| Guida | Dentro l'app per ogni sezione, e [completa in PDF](guida/Guida-Le-mie-spese.pdf) |

### Nomi nuovi

| Prima | Adesso |
| --- | --- |
| Home | Mese, "Questo mese" |
| Potenza di spesa | Soldi del mese |
| Quota | Limite |
| Ritmo, tacca | Il previsto, la riga arancione |
| Disponibile | Liberi adesso |
| Allo stipendio | Ti avanzano |
| Fondi | Già messi da parte |
| Resoconto | Chiudi il mese |
| Giroconto | Sposta |
| Ricorrenze e scadenze | Spese fisse, Date da ricordare |
| Finanziamenti, maxi rata | Rate e prestiti, rata finale |
| Analisi | Andamento, dentro Movimenti |
| Import | Carica dalla banca |
| Conflitti | Doppioni |
| Regole | Parole riconosciute |
| Tasse | Stipendio |
| Conguaglio | Tasse a fine anno |
| Strumenti | Menu |
| Collegamento a GitHub | Telefono e PC insieme |
| Copia dei dati | Salva una copia |
| Prove | Spendi meno in… |

### Correzioni

| Problema | Adesso |
| --- | --- |
| La busta nuova proponeva la data di oggi, e la previsione usciva sbagliata | Propone la data giusta per quel mese |
| La previsione non contava le feste di domenica e i giorni diversi di ogni mese | Li conta |
| Nel 730 le spese di anni diversi si mescolavano | Ogni spesa sta nel suo anno |
| Con la quattordicesima non inserita il conto delle tasse era sbagliato senza dirlo | C'è l'avviso "Manca una busta" |
| Senza internet poteva aprirsi l'ultimo file visto nella cartella invece dell'app | Si apre sempre l'app |

### Tolto

- **F24.** La costruzione e il calendario degli F24 non ci sono più. Quelli già salvati restano nei dati e, se sono da pagare, tra le date da ricordare.

### Dati

- Il formato resta 2. I dati della 1.2 e della 1.2.1 si leggono senza cambiare niente.
- Un dispositivo ancora alla 1.2 o alla 1.2.1 continua a sincronizzare. Non mostra le voci nuove, ma non le perde.
- Il file degli avvisi della 1.2 continua a funzionare: cambiano solo le parole.

### Che cosa non fa ancora

- Regole IRPEF del 2027: si aggiungono quando la legge è pubblicata. Fino ad allora l'app usa quelle del 2026 e lo scrive.
- Tasse a fine anno e 730 sono stime: non sostituiscono il cedolino né il CAF.
- Investimenti veri: c'è solo una prova con cifre a scelta.

## 1.2.1

### Novità

| Dove | Che cosa fa |
| --- | --- |
| Home, numeri | Ogni numero ha una riga che dice da dove viene. "Dettaglio" apre le voci che lo compongono: la somma torna sempre |
| Home, pulsanti | Ogni riquadro apre la sua sezione. Quando torni indietro, ritrovi lo stesso punto della pagina |
| Home, elenchi | Tutti chiusi. Si aprono con un tocco, e ogni voce mostra di che cosa è fatta |
| Barrette | Dicono quanto hai speso, quanto resta e dove dovresti essere oggi. Valgono per Home, Analisi e Risparmi |
| Nuova entrata | Il tipo si sceglie sempre: Stipendio, Seconda entrata, Regalo, Una volta sola |
| Stipendio | Un menu con mesi, tredicesima, quattordicesima, rimborso 730, arretrati, premi. Se dentro uno stipendio c'è altro, scrivi quanto è |
| Potenza di spesa | Tredicesima, 730, arretrati e premi restano fuori. A fine mese decidi dove vanno |
| Avviso "Completa la busta paga" | Arriva in Home dopo uno stipendio. "Più tardi" lo riduce a una riga |
| Buste paga | Bastano cinque numeri. I giorni li conta l'app. Regole per azienda privata, NoiPA e altri enti pubblici |
| Netto dei prossimi 12 mesi | Facoltativo. Conta addizionali, conguaglio, 730, tredicesima e premi |
| 730 | Toglie le spese mediche rimborsate e conta gli altri redditi |
| Risparmi | "Modifica" si apre sotto il salvadanaio che tocchi. Gli spenti stanno in fondo, chiusi, e non compaiono in Home |
| Categorie | Riga facoltativa "Che cosa ci va". La rivedi quando scegli la categoria e in Analisi |
| Import | Chiede il tipo solo per le entrate che non riconosce, e lo ricorda |
| Sblocco | Impronta o volto, su un dispositivo alla volta. La password funziona sempre |

### Correzioni

| Problema | Adesso |
| --- | --- |
| "Allo stipendio" era troppo alto: contava come soldi rimasti le quote non spese di casa, sport e simili | Le toglie, e le mostra nel dettaglio |
| Con una sola busta e i giorni vuoti il conguaglio era molto sbagliato | I giorni non si chiedono più: li conta l'app |
| A gennaio la stima passava subito all'anno nuovo | Chi ha il conguaglio a febbraio vede ancora l'anno chiuso. Si può scegliere l'anno |
| Una paga arrivata il mese dopo contava nel mese sbagliato | Per le tasse conta il mese in cui arriva |
| Un'entrata con un nome non previsto diventava "una volta sola" senza dirlo | Il tipo lo scegli tu |
| Sotto 20.000 € la stima non contava i bonus | Conta la somma aggiuntiva e il trattamento integrativo |

### Dati

- Il formato resta 2. I dati della 1.2 si leggono senza cambiare niente.
- Un dispositivo ancora alla 1.2 continua a sincronizzare. Non mostra le voci nuove, ma non le perde.
- Chi usa le notifiche e arriva dalla 1.2 non deve ricopiare il file degli avvisi.

### Che cosa non fa ancora

- Regole IRPEF del 2027: si aggiungono quando la legge è definitiva. Fino ad allora l'app usa quelle del 2026 e lo scrive.
- Conguaglio di colf, badanti e contratti particolari.
- Restano i limiti della 1.2 su F24 e investimenti.

## 1.2

### Novità

| Dove | Che cosa fa |
| --- | --- |
| Home, Disponibile | Mostra i soldi che puoi usare: quelli sul conto, tolti quelli già destinati. Con un tocco vedi dove sono |
| Home, avvisi | Due giorni prima di una spesa che si ripete. Se paghi tu: "Pagata" o "Rimanda a domani". Se paga la banca: un promemoria, con l'avviso se i soldi non bastano |
| Stipendio | Potenza di spesa del mese, della settimana e del giorno. Mostra come si divide lo stipendio e se le quote ci stanno |
| Seconda entrata | Conta solo quando la segni tu. Le quote restano ferme in euro o salgono in percentuale: lo scegli in Impostazioni |
| Resoconto di fine mese | Arriva quando si apre il mese nuovo. Decidi dove vanno i soldi avanzati. Le risposte si possono cambiare |
| Fondi | Le categorie essenziali tengono quello che avanza, fino a un tetto. Le spese ogni 2, 3, 6 o 12 mesi si preparano un po' al mese |
| Finanziamenti | 15 forme divise per tipo. Rate create dall'app o caricate da Excel e CSV. Ogni rata si cambia, anche se è già pagata. Alla fine paghi o restituisci |
| Import | Quattro passi: anteprima, conflitti, confronto, salva. Si salva solo quando app e banca coincidono |
| Import, spese grosse | L'app chiede se sono una volta sola o se si ripetono. La soglia è il 10% delle entrate e si cambia |
| Ricorrenze | Proposte dopo due pagamenti con lo stesso ritmo. Decidi sempre tu. Si modificano e possono avere una fine |
| Tasse | Sezione nuova con buste paga, 730 e F24. L'F24 si prepara per IMU, IRPEF, cedolare secca, TARI e altri codici. Avviso 30 e 2 giorni prima |
| Salvadanai | Si accendono e si spengono. Dici dove sono i soldi: in un altro conto o su un conto dell'app |
| Colori | Uscite in rosso con il meno, entrate in verde con il più |
| Aggiorna l'app | I passaggi stanno nell'app e nella guida |

### Correzioni

| Problema | Adesso |
| --- | --- |
| Una spesa registrata a mano e poi trovata nel file si salvava due volte | L'app la riconosce, o chiede se è la stessa. Ogni scadenza si paga una volta sola |
| Una rata in una categoria di ogni giorno era tolta due volte dalla previsione | La quota separa la parte fissa da quella di ogni giorno |
| Pagare una rata faceva scattare l'avviso di spesa eccessiva | Le spese fisse non entrano nel ritmo |
| I bonifici avevano tutti lo stesso nome | Resta il motivo, per esempio "Affitto". Il nome della persona non si salva mai |
| Le spese fisse si riconoscevano solo con lo stesso nome | L'app impara il nome usato dalla banca |
| I soldi già messi da parte restavano nel totale | Se stanno su un conto dell'app, escono da Disponibile |
| Le quote potevano superare le entrate senza avviso | L'app lo dice nella pagina Stipendio |
| Una entrata isolata cambiava le percentuali | Le entrate "una volta sola" non contano nelle percentuali |

### Dati

- Il formato passa da 1 a 2. La versione nuova legge i dati vecchi e non cambia i movimenti.
- Prima del primo salvataggio l'app conserva una copia dei dati com'erano, sul dispositivo e in `dati-spese`.
- Un dispositivo con la 1.0 o la 1.1 smette di sincronizzare finché non lo aggiorni. Non perde le modifiche fatte senza internet.
- Il file degli avvisi della sera è nuovo: va ricopiato da chi usa le notifiche.

### Che cosa non fa ancora

- F24 pagati in ritardo: sanzioni e interessi non sono calcolati.
- F24 a rate e crediti in compensazione.
- Regole IRPEF dal 2027: si aggiungono dopo la verifica sulle fonti ufficiali.
- Collegamento degli investimenti veri: per ora c'è solo il simulatore.

## 1.1

- L'app funziona da un indirizzo web con GitHub Pages. Su iPhone si apre dall'icona, come le altre app.
- Si apre anche senza internet, dopo la prima volta.
- Istruzioni per mettere l'icona sulla schermata Home, su iPhone e Android.
- I dati restano dov'erano: password, cifratura e collegamento a GitHub non cambiano.

## 1.0

- Prima versione completa in un solo file HTML, per Android e PC.
- Conti, movimenti, giroconti, rimborsi e spese divise.
- Mese da stipendio a stipendio, con la data vera, oppure dal giorno 1.
- Quote per categoria, ritmo di spesa, previsione fino allo stipendio.
- Import da Excel e CSV senza doppioni.
- Salvadanai, ricorrenze, scadenze, calendario, analisi e simulatore di investimento.
- Buste paga con stima del conguaglio e del rimborso da 730.
- Dati cifrati con password. Sincronizzazione con una cartella GitHub privata.
- Notifiche della sera con GitHub Actions.
