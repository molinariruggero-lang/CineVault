# Dr.Lode Videoteca 3.0 — registro sviluppo
Baseline firmata 1.9.5. Il pacchetto non è ancora una release pubblica.
## Implementato nel primo commit cumulativo
- Premium: filtro locale titolo/originale/anno/provider, solo locandine, tre densità, visualizzazione progressiva, pulsante di espansione.
- Locandine: errore associato al singolo URL, un URL nuovo può essere caricato.
- Centro controllo: scaffali locali non visti, riproduzione esterna film, accesso rapido motori e ricerca.
- Jellyfin: token utente temporaneo, autenticazione moderna, solo HTTPS o loopback, lettura librerie, cancellazione e timeout; nessuna sincronizzazione o riproduzione interna.
- Giochi: importazione esplicita manifest Steam e merge conservativo; non verifica file eseguibili.
- Nove test unitari aggiunti, non ancora eseguiti.
## Ancora aperto
Paginazione automatica remota, cache provider, verifica automatica presenza locale, raccomandazioni personalizzate basate su valutazioni, player/resume e tracce, TV e transcodifica, sincronizzazione Jellyfin, rilevamento automatico giochi e software, monitor download, backup/rollback integrale, benchmark e collaudo Windows.
I 300 interventi proposti sono un obiettivo, non un conteggio di funzioni implementate. Non pubblicare 3.0 come completa prima del collaudo. Conservare database, impostazioni, nome e firma.

## Secondo pacchetto cumulativo
- Premium: scorrimento automatico opzionale, cache dei provider per dieci minuti, protezione da richieste concorrenti.
- Consigliati: ranking locale spiegabile per generi a partire da voti almeno 4/5, massimo 80 titoli votati e 200 candidati non visti; non un modello AI generativo.
- Backup: unico export di quattro raccolte, validazione e estrazione delle sezioni per importazione esplicita, nessuna modifica automatica del database.
- Software: riconciliazione delle versioni da esportazione WinGet senza sovrascrivere preferenze.
- Cinque nuovi test e workflow UI di anteprima senza build Windows o pubblicazione.
Restano aperti streaming reale, riproduzione integrata/resume, sincronizzazione Jellyfin, inventario automatico Windows, monitoraggio dei trasferimenti, rollback database, benchmark e test sul dispositivo. Nessun incremento versione finché il pacchetto non è completo.

## Ricerca giochi e serie
Modalità giochi nel motore Torrent, ricerca testuale indipendente da TMDB su Torznab/Jackett abilitati, diagnostica e risultati deduplicati. Sezione serie con pacchetti dichiarati completi o stagioni, invio esplicito cumulativo. Non verifica la copertura degli episodi, né esegue download senza scelta. Test UI aggiunti; compilazione Rust e prova con motori reali ancora da eseguire.

## Consolidamento 3.0.0
Registro invii e riproduzioni (non progresso reale), consultazione titoli Jellyfin paginata in sola lettura, cinque test nuovi, pipeline Windows con controlli nativi torrent aggiunti. Release candidata 3.0.0: non equivale a completamento di tutti i 300 requisiti. Rimangono aperti monitoraggio client esterno, resume, sincronizzazione bidirezionale, backup integrale database e benchmark sul PC.

## Correzione collaudo Windows
Risolti i conflitti di basename ActivityHistory/activityHistory e CollectionsBackup/collectionsBackup rilevati nel job 143474225337. Aggiunto controllo preventivo dei nomi e matrice UI Windows/Linux. Versione 3.0.0 invariata; nuovo collaudo richiesto.
