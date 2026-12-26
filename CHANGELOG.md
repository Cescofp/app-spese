# Registro delle modifiche

Qui trovi che cosa cambia in ogni versione, che cosa è stato corretto e che cosa manca ancora. La cartella [archivio](archivio) conserva ogni versione: il file dell'app e i suoi sorgenti. Ogni riga cambiata si vede in **Commits**, in alto nella prima pagina.

| Versione | Data | In breve | Formato dei dati |
| --- | --- | --- | --- |
| [1.2.1](#121) | 26 dicembre 2026 | Home spiegata, tipi di entrata, buste paga nuove anche per NoiPA, sblocco con impronta | 2 |
| [1.2](#12) | 24 dicembre 2026 | Potenza di spesa, finanziamenti, confronto con la banca, tasse | 2 |
| [1.1](#11) | 23 dicembre 2026 | L'app funziona anche su iPhone, da un indirizzo web | 1 |
| [1.0](#10) | 23 dicembre 2026 | Prima versione completa, in un solo file | 1 |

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
