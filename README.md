# Le mie spese

App per tenere sotto controllo conti, spese e risparmi. Funziona su iPhone, Android e PC. È gratis.

Ogni persona usa **la sua copia dell'app**, sul suo account GitHub. Qui c'è solo il codice: i tuoi dati stanno in una cartella privata che vedi solo tu.

Versione di adesso: **1.2.1**. Le novità di ogni versione sono nel [registro delle modifiche](CHANGELOG.md).

<img src="immagini/novita-1.2.1.png" width="720" alt="Tre schermate con dati inventati: la Home con il disponibile, le spese quotidiane spiegate voce per voce, la busta paga con il netto previsto">

| Domanda | Dove lo vedi |
| --- | --- |
| Quanti soldi posso usare davvero? | **Home**, alla voce Disponibile |
| Quanto posso spendere questo mese, questa settimana, oggi? | **Home**, poi Potenza di spesa |
| L'app e la banca dicono la stessa cosa? | **Strumenti**, poi Importa Excel o CSV |
| Quante rate mi mancano? | **Strumenti**, poi Finanziamenti |
| Che cosa devo pagare e quando? | Avvisi in **Home**, due giorni prima |
| Come nasce un numero? | **Home**, pulsante Dettaglio sotto il numero |
| Quanto sarà il conguaglio? E il netto dei prossimi mesi? | **Tasse**, poi Buste paga |
| Come si compila un F24? | **Tasse**, poi F24 |

## Come iniziare

| Parte | Che cosa ottieni | Quando si fa |
| --- | --- | --- |
| [1. Crea la tua copia](#parte-1-crea-la-tua-copia) | L'indirizzo della tua app | Una volta sola, meglio dal PC |
| [2. Metti l'app sul dispositivo](#parte-2-metti-lapp-sul-dispositivo) | L'icona e la password | Su ogni telefono e PC |
| [3. Collega i dati](#parte-3-dentro-lapp) | Spese salvate e uguali ovunque | Su ogni telefono e PC |
| [4. Aggiorna l'app](#parte-4-aggiorna-lapp) | La versione nuova | Quando esce |

Per le prime tre parti servono circa 15 minuti.

## Parte 1. Crea la tua copia

1. **Entra in GitHub.** Se non hai un account, [crealo qui](https://github.com/signup). Poi attiva la [verifica in due passaggi](https://github.com/settings/security).
2. **Copia l'app.** [Apri la pagina della copia](../../fork) e premi **Create fork**. Il nome deve restare `app-spese`.
3. **Continua dalla tua copia.** Ora in alto a sinistra c'è il tuo nome utente. Scorri fino a questa guida e vai al punto 4.

> [!IMPORTANT]
> I link dei punti 4, 5 e 6 funzionano solo dalla tua copia. Se in alto non c'è il tuo nome, torna al punto 2.

4. **Accendi la pubblicazione.** [Apri le impostazioni Pages](../../settings/pages). In **Source** scegli **Deploy from a branch**. In **Branch** scegli **main** e **/ (root)**. Premi **Save**.
5. **Falla partire.** [Apri il file di avvio](../../new/main?filename=avvio.txt&value=ok): è già compilato. Premi **Commit changes** e conferma. Senza questo file l'indirizzo dà errore 404.
6. **Prendi l'indirizzo.** Aspetta fino a 10 minuti e riapri le [impostazioni Pages](../../settings/pages). In alto c'è l'indirizzo della tua app: `https://TUO-NOME.github.io/app-spese/`.

**Controllo:** apri l'indirizzo. Se vedi una pagina dell'app, la parte 1 è finita.

## Parte 2. Metti l'app sul dispositivo

1. Apri l'indirizzo della tua app con il browser giusto e metti l'icona.

   | Dispositivo | Browser | Che cosa premi |
   | --- | --- | --- |
   | iPhone | Safari | **Condividi**, poi **Aggiungi alla schermata Home**, poi **Aggiungi** |
   | Android | Chrome | **Metti l'icona sulla schermata Home**, oppure il menu ⋮ |
   | PC | Chrome o Edge | Salva la pagina tra i preferiti |

2. Chiudi il browser e apri l'app dall'icona. Da ora usa solo quella.
3. Crea la password e scrivila su un foglio. Nessuno può recuperarla.

Su iPhone crea la password solo dopo aver aperto l'icona. Safari e l'icona hanno memorie separate.

Vuoi entrare con l'impronta o il volto? Dentro l'app apri **Strumenti**, poi **Impostazioni**, poi **Password e sblocco**. Vale per un dispositivo alla volta e la password resta. Serve un telefono aggiornato: Android con Chrome, oppure iPhone con iOS 18.4 o più nuovo.

<img src="immagini/icona-e-password.png" width="640" alt="Due schermate: le istruzioni per l'icona su iPhone e la pagina per creare la password">

## Parte 3. Dentro l'app

### Primo avvio

1. **I tuoi conti:** scrivi nome e saldo di oggi, poi premi **Aggiungi conto**. Uno per ogni banca, carta o app che usi.
2. **Il tuo mese:** scegli se va da stipendio a stipendio o dal giorno 1.
3. **Soglie e risparmio:** scrivi quanto entra in un mese. Puoi cambiare tutto dopo.

### Collega GitHub

Apri **Strumenti**, poi **Collegamento a GitHub**. I pulsanti aprono pagine già compilate.

| Punto | Che cosa premi | Che cosa controlli |
| --- | --- | --- |
| 1. Cartella dei dati | **Crea dati-spese su GitHub**, poi **Create repository** | C'è scritto **Private** |
| 2. Chiave | **Crea la chiave su GitHub**, poi **Generate token** | Hai scelto **Only select repositories** e solo **dati-spese** |
| 3. Collegamento | Incolla la chiave, poi **Collega GitHub** | Compare **Attivo** |

La chiave si vede una volta sola: copiala prima di chiudere la pagina.

**Controllo:** registra una spesa da 1 € e aspetta la conferma del salvataggio. Poi eliminala: hai finito.

<img src="immagini/primo-avvio-e-github.png" width="640" alt="Due schermate: il primo avvio con i conti e i tre punti per collegare GitHub">

## Parte 4. Aggiorna l'app

La versione che usi è scritta nell'app: **Strumenti**, poi **Aggiorna l'app**. Lì trovi anche questi passaggi.

1. **Apri la [prima pagina della tua copia](../../).** In alto a sinistra deve esserci il tuo nome utente.
2. **Premi Sync fork, poi Update branch.** Sync fork sta sopra l'elenco dei file. Se compare anche **Discard commits**, non premerlo.
3. **Aspetta qualche minuto.** Possono servire fino a 10 minuti.
4. **Chiudi l'app e riaprila** con internet acceso. Fallo su ogni telefono e PC.

**Controllo:** in **Aggiorna l'app** il numero della versione è cambiato. Password, dati e collegamento restano al loro posto.

### Se passi dalla 1.2 alla 1.2.1

- **I dati restano uguali.** Non c'è niente da copiare e niente da ricaricare.
- **"Allo stipendio" può scendere.** Prima contava come soldi rimasti anche le quote non spese di casa, sport e simili.
- **Le entrate chiedono il tipo.** Quelle già scritte restano come sono.
- **Usi le buste paga?** Apri **Tasse**, poi **Buste paga**, e scegli chi ti paga in **La tua situazione**.

### Se passi dalla 1.0 o dalla 1.1

- **I tuoi dati vecchi restano.** Prima di cambiarli l'app ne fa una copia. La trovi in **Strumenti**, poi **Copia dei dati**. Sta anche in `dati-spese`, nel file `copia-prima-della-1.2.json`.
- **Aggiorna tutti i dispositivi.** Quello rimasto alla versione vecchia smette di sincronizzare. Non perde niente: riparte quando lo aggiorni.
- **Usi le notifiche?** Ricopia il file degli avvisi: **Strumenti**, poi **Collegamento a GitHub**, passo 4 in fondo.
- **Controlla le quote.** Adesso comprendono anche le spese fisse. In **Conti, categorie e regole** vedi quanto è fisso e quanto resta per ogni giorno.

<img src="immagini/aggiorna-app.png" width="640" alt="Due schermate: la voce Aggiorna l'app in Strumenti e i quattro passaggi">

## Altre cose utili

| Vuoi | Che cosa fai |
| --- | --- |
| Usare un altro dispositivo | Fai la parte 2. Poi premi **Collega GitHub**, salta il punto 1 e crea una chiave nuova. I dati arrivano da soli |
| Passare l'app a un amico | Mandagli il link di questa pagina: farà la sua copia |
| Sapere che cosa è cambiato | Apri il [registro delle modifiche](CHANGELOG.md) |
| Riavere una versione vecchia | Apri la cartella [archivio](archivio) e scarica il file di quella versione |
| Riavere i dati com'erano un giorno | In `dati-spese` apri `dati.json`, poi **History**: ogni salvataggio resta |

## Se qualcosa non va

| Che cosa vedi | Che cosa fai |
| --- | --- |
| 404 aprendo le impostazioni Pages | Non sei nella tua copia. Torna al punto 2 della parte 1 |
| 404 aprendo l'app | Aspetta 10 minuti. Poi ricontrolla i punti 4 e 5 della parte 1 |
| Su iPhone si apre l'app GitHub | Tieni premuto il link e aprilo in Safari |
| Non c'è Sync fork | Non sei nella tua copia. Controlla il nome in alto a sinistra |
| Dopo l'aggiornamento il numero non cambia | Aspetta altri 10 minuti. Poi chiudi l'app del tutto e riaprila |
| La chiave non è valida | È scaduta o copiata a metà. Creane un'altra |
| Cartella non trovata | Crea la cartella. Se c'è già, crea una chiave che la includa |
| Manca il permesso di scrivere | Nella chiave, **Contents** deve essere **Read and write** |
| Un dispositivo dice che l'app è più vecchia dei dati | Aggiornalo con la parte 4 |
| L'app è vuota | L'hai aperta da un altro punto. Usa l'icona, oppure ricollega GitHub |
| Impronta o volto non si accende | Aggiorna sistema e browser. Se non basta, continua con la password: l'app funziona uguale |
| Lo sblocco non vale più | Entra con la password e riaccendilo in Impostazioni |
| Password dimenticata | L'app cancella i dati dal dispositivo. Ricollega GitHub e tornano |

## Tre regole di sicurezza

- La cartella `dati-spese` resta privata. Non invitare nessuno.
- La chiave non si manda a nessuno, nemmeno in chat.
- Non mettere mai i tuoi dati in `app-spese`: è pubblica.
