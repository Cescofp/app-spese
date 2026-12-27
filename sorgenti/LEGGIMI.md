# Sorgenti dell'app

Questa cartella serve a chi modifica l'app. Per usarla non ti serve niente di qui: basta la [guida](../README.md).

| Cartella | Che cosa contiene |
| --- | --- |
| `moduli` | Il codice diviso per argomento, le schermate e lo stile |
| `sito` | File per l'apertura senza internet e per l'icona |
| `avvisi` | Il file per le notifiche della sera |
| `font` | Il carattere Wix Madefor Text, con la sua licenza libera |
| `prove` | I controlli automatici. Usano dati inventati |

## Come si fa una versione nuova

1. Cambia i file in `moduli`. Alza `VERSIONE` in `01-06-moduli.js`. Alza `FORMATO` solo se cambia il modo di salvare i dati.
2. Lancia `python3 sorgenti/costruisci.py`: scrive `index.html` con dentro tutto.
3. Lancia `python3 sorgenti/prove/tutte.py`. Pubblica solo se finisce con "TUTTO A POSTO".
4. Scrivi che cosa cambia in `CHANGELOG.md` e aggiorna la guida.
5. Aggiorna la guida in `guida` e le immagini in `immagini`, sempre con dati inventati.
6. Metti in `archivio` lo zip della versione, poi pubblica.

## Regole da non rompere

- Qui non entrano mai dati, password o chiavi.
- L'app parla solo con `api.github.com`.
- Un'app vecchia non deve scrivere su dati più nuovi: si ferma e lo dice.
- Prima di cambiare il formato dei dati l'app ne conserva una copia.
