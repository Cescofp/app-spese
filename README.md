# Le mie spese

App per tenere sotto controllo conti, spese e risparmi. Funziona su iPhone, Android e PC. È gratis.

Ogni persona usa **la sua copia dell'app**, sul suo account GitHub. Qui c'è solo il codice: i tuoi dati stanno in una cartella privata che vedi solo tu.

Versione di adesso: **1.3.1**. Le novità di ogni versione sono nel [registro delle modifiche](CHANGELOG.md).

**Vuoi sapere a che cosa serve ogni voce?** C'è la [guida completa in PDF](guida/Guida-Le-mie-spese.pdf): ogni pagina con la sua immagine, ogni voce spiegata, le eccezioni.

<img src="immagini/novita-1.3.png" width="720" alt="Tre schermate con dati inventati: Questo mese con quanto puoi ancora spendere, Stipendio con la previsione, la busta paga con una domanda sola">

| Domanda | Dove lo vedi |
| --- | --- |
| Quanto posso ancora spendere, e quanto al giorno? | **Mese**, il numero in alto |
| Come si divide il mio stipendio? | **Mese**, tasto **Soldi del mese** |
| Che cosa devo pagare e quando? | **Mese**, riquadro **Da fare** |
| Quante rate mi mancano? | **Mese**, tasto **Rate e prestiti** |
| Quanti soldi ho sui conti, e quanti sono liberi? | **Mese**, tasto **Conti** |
| L'app e la banca dicono la stessa cosa? | **Movimenti**, tasto **Carica dalla banca** |
| Quanto prenderò nei prossimi tre mesi? | **Stipendio**, poi **Previsione** |
| Quante tasse mi tornano o devo ancora pagare? | **Stipendio**, tasti **Tasse a fine anno** e **Rimborso del 730** |
| Come carico tutti i dati che ho già? | **Menu**, poi **Carica i tuoi dati** |
| Dove sta una cosa che non trovo? | **Menu**: scrivila nella ricerca |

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

Vuoi entrare con l'impronta o il volto? Dentro l'app apri **Menu**, poi **Password e impronta**. Sono tre passi: password, registrazione, prova. Vale per un dispositivo alla volta e la password resta.

| Dispositivo | Che cosa serve | Dove salvare la passkey |
| --- | --- | --- |
| iPhone | iOS 18.4 o più nuovo | Password, l'app di Apple |
| Android | Chrome aggiornato | Gestore delle password di Google |
| Windows 11 | Windows aggiornato, Chrome o Edge 147 o più nuovo | Windows Hello o Google Password Manager |

Se il dispositivo ti riconosce ma non basta, l'app propone una protezione semplice: è meno forte e la scegli tu.

<img src="immagini/icona-e-password.png" width="640" alt="Due schermate: la pagina per creare la password e l'apertura con impronta o volto">

## Parte 3. Dentro l'app

### Primo avvio

1. **I tuoi conti:** scrivi nome e saldo di oggi, poi premi **Aggiungi conto**. Uno per ogni banca, carta o app che usi.
2. **Il tuo mese:** scegli se va da stipendio a stipendio o dal giorno 1.
3. **Entrate e limiti:** scrivi quanto entra in un mese normale. L'app propone i limiti. Puoi cambiare tutto dopo.

### Hai già i tuoi dati da un'altra parte?

Non riscriverli uno per uno. Dal primo avvio, o da **Menu**, apri **Carica i tuoi dati**.

1. **Scarica il modello vuoto.** È un file Excel con un foglio per ogni cosa: conti, movimenti, spese fisse, rate, buste paga e altro.
2. **Compilalo.** Bastano i fogli che ti servono. Oppure premi **Copia la richiesta**, incollala in una chat con Claude e allega il modello con le tue schermate. Prima copri nome, codice fiscale e IBAN.
3. **Caricalo.** L'app ti mostra che cosa cambia prima di salvare. I dati si aggiungono a quelli che hai.

<img src="immagini/carica-i-tuoi-dati.png" width="720" alt="Tre schermate con dati inventati: scarica il modello, l'anteprima con le righe nuove e diverse, il risultato con Annulla">

### Collega GitHub

Apri **Menu**, poi **Telefono e PC insieme**. I pulsanti aprono pagine già compilate.

| Punto | Che cosa premi | Che cosa controlli |
| --- | --- | --- |
| 1. Cartella dei dati | **Crea dati-spese su GitHub**, poi **Create repository** | C'è scritto **Private** |
| 2. Chiave | **Crea la chiave su GitHub**, poi **Generate token** | Hai scelto **Only select repositories** e solo **dati-spese** |
| 3. Collegamento | Incolla la chiave, poi **Collega GitHub** | Compare **Attivo** |

La chiave si vede una volta sola: copiala prima di chiudere la pagina.

**Controllo:** registra una spesa da 1 € e aspetta la conferma del salvataggio. Poi eliminala: hai finito.

<img src="immagini/primo-avvio-e-github.png" width="640" alt="Due schermate: il primo avvio con i conti e i tre punti per collegare GitHub">

## Parte 4. Aggiorna l'app

La versione che usi è scritta nell'app: **Menu**, poi **Aggiorna l'app**. Lì trovi anche questi passaggi. Nelle versioni prima della 1.3 il Menu si chiama **Strumenti**.

1. **Apri la [prima pagina della tua copia](../../).** In alto a sinistra deve esserci il tuo nome utente.
2. **Premi Sync fork, poi Update branch.** Sync fork sta sopra l'elenco dei file. Se compare anche **Discard commits**, non premerlo.
3. **Aspetta qualche minuto.** Possono servire fino a 10 minuti.
4. **Chiudi l'app e riaprila** con internet acceso. Fallo su ogni telefono e PC.

**Controllo:** in **Aggiorna l'app** il numero della versione è cambiato. Password, dati e collegamento restano al loro posto.

### Se passi dalla 1.3 alla 1.3.1

- **I dati restano uguali.** Non c'è niente da copiare e niente da ricaricare.
- **Impronta e volto già accesi continuano a funzionare.** Se prima non si accendevano, riprova: **Menu**, poi **Password e impronta**.
- **Trovi una voce nuova nel Menu:** **Carica i tuoi dati**.

### Se passi dalla 1.2 o dalla 1.2.1 alla 1.3 o a una più nuova

- **I dati restano uguali.** Non c'è niente da copiare e niente da ricaricare. Password, impronta e collegamento restano.
- **Aggiorna i dispositivi quando vuoi.** Quello rimasto alla versione vecchia continua a scambiare i dati e non perde le voci nuove.
- **Molti nomi sono cambiati.** Home è **Mese**, Potenza di spesa è **Soldi del mese**, quota è **limite**, Strumenti è **Menu**, Tasse è **Stipendio**. L'elenco intero è nel [registro delle modifiche](CHANGELOG.md#nomi-nuovi).
- **L'F24 non c'è più.** Quelli già salvati restano nei dati. Se sono da pagare li vedi tra le date da ricordare.
- **Usi le buste paga?** Le buste già scritte restano. Apri **Stipendio** e controlla **Il tuo lavoro**. Se manca un mese, l'app lo dice.
- **Usi le notifiche?** Il file che hai già continua a funzionare.

### Se passi dalla 1.0 o dalla 1.1

- **I tuoi dati vecchi restano.** Prima di cambiarli l'app ne fa una copia. La trovi in **Menu**, poi **Salva una copia**. Sta anche in `dati-spese`, nel file `copia-prima-della-1.2.json`.
- **Aggiorna tutti i dispositivi.** Quello rimasto alla versione vecchia smette di sincronizzare. Non perde niente: riparte quando lo aggiorni.
- **Usi le notifiche?** Ricopia il file degli avvisi: **Menu**, poi **Telefono e PC insieme**, punto 4 in fondo.
- **Controlla i limiti.** Adesso comprendono anche le spese fisse. In **Menu**, poi **Categorie e limiti**, vedi quanto è fisso e quanto resta per ogni giorno.

<img src="immagini/aggiorna-app.png" width="640" alt="Due schermate: il Menu con tutte le funzioni e i quattro passaggi di Aggiorna l'app">

## Altre cose utili

| Vuoi | Che cosa fai |
| --- | --- |
| Usare un altro dispositivo | Fai la parte 2. Poi premi **Collega GitHub**, salta il punto 1 e crea una chiave nuova. I dati arrivano da soli |
| Passare l'app a un amico | Mandagli il link di questa pagina: farà la sua copia |
| Sapere a che cosa serve una voce | Apri la [guida completa in PDF](guida/Guida-Le-mie-spese.pdf) |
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
| Impronta o volto non si accende | Segui il consiglio che scrive l'app. Se la prova non riesce scegli la protezione semplice, oppure continua con la password |
| Su Windows manca l'interruttore | Accendi Windows Hello: Impostazioni di Windows, Account, Opzioni di accesso. Basta il PIN |
| Il modello Excel ha righe da correggere | L'app scrive foglio, riga e motivo. Correggi e ricarica: quello che c'è già non si ripete |
| Lo sblocco non vale più | Entra con la password e riaccendilo in **Menu**, poi **Password e impronta** |
| Non trovo una funzione che avevo prima | Apri **Menu** e cercala con il nome vecchio: compare con quello nuovo |
| Password dimenticata | L'app cancella i dati dal dispositivo. Ricollega GitHub e tornano |

## Tre regole di sicurezza

- La cartella `dati-spese` resta privata. Non invitare nessuno.
- La chiave non si manda a nessuno, nemmeno in chat.
- Non mettere mai i tuoi dati in `app-spese`: è pubblica. Vale anche per il modello Excel compilato.
