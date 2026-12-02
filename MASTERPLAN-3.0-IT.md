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
