# Dr. Lode Theatre 8.0 — Stabilità e cataloghi reali
Decisione proprietario: 4 dicembre 2026, 23:41 CET. Obiettivo di pubblicazione entro 5 dicembre ore 09:00 CET, subordinato a test verdi; nessuna garanzia di scadenza. Windows soltanto, un solo EXE cumulativo, Android fuori perimetro.
Base provvisoria: 5af464f2e65e8bc991badcaa745564f4635270ba; integrare tutte le correzioni e il tag stabile 7.0 prima della pubblicazione 8.0. Non modificare il ramo drlode-6-preview mentre la pipeline 7.0 è in corso. Non saltare la 7.0, non sovrascrivere tag, dati o chiavi.
## P0 — Cataloghi Premium italiani distinti
- Riprodurre il problema segnalato: catalogo generalizzato uguale su servizi distinti. Ispezionare PremiumPage, premiumModel, premiumRequests, premiumNavigationSession e catalogue_browse.rs; seguire richieste native, selezione provider e tipo offerta, cache, paginazione, risposte tardive e stato visibile.
- Verificare ID e denominazioni provider separatamente per film/serie, regione IT e tipo offerta. Distinguere abbonamento, acquisto, noleggio, pubblicità e gratis; niente fallback al catalogo generico quando mancano dati o chiavi. Le offerte sono dati TMDB/fornitori autorizzati, non cataloghi completi garantiti.
- Test di integrazione UI con fixture Netflix, Prime, Disney+: insiemi distinti e sovrapposizioni reali; cambio piattaforma veloce, ritorno dalla scheda, filtro, ricerca, scadenza cache, paginazione e guasti parziali. Testare stato renderizzato, non soltanto helper. Separare risultati confermati, sconosciuti e zero risultati; niente dati inventati.
- Se disponibile accesso autorizzato alla fonte reale, confrontare campioni IT attuali e registrare evidenze senza segreti; in assenza di accesso dichiarare limite.
## P1 — Stabilità delle funzioni esistenti
- Jellyfin: sessione per server/libreria, ricerca, paginazione, progressi, errori di connessione. Player: ripresa, seek, audio e sottotitoli, errori codec e fallback.
- Archivio multi-disco: percorsi Windows/USB, dischi offline non equivalgono a file cancellati, riconnessione, deduplicazione, capacità, scansioni annullabili. Nessuna cancellazione automatica; dati utente intatti.
- Filtri, selezione multipla, posizione scroll e ritorno alla ricerca; correggere giochi e programmi PC con fixture e fonti legittime, senza abilitare download non autorizzati.
- Backup/ripristino con verifica; prestazioni misurate su fixture (tempo, memoria, CPU se disponibili); caricare poster progressivamente. Pulizia UI e testi italiani senza nuove sezioni.
## P0 — Gate release
- Versione 8.0.0 coerente in tutti i manifest; conservare identificatore, nome eseguibile, chiave Ed25519 e percorso aggiornamenti. Nome e icona Dr. Lode Theatre.
- Dopo base 7.0 stabile, adattare workflow firmato Windows alla 8.0 con test UI/nativi, compilazione, installazione, upgrade 7→8 nel medesimo percorso, registro nome/versione e assenza duplicati, hash eseguibile cambiato, integrità SQLite e fixture conservate, chiave precedente verificata.
- Una sola release pubblica it-v8.0.0 con installer compatibile con updater e manifest/checksum/chiave. Nessun APK. Non pubblicare se P0 o gate falliscono; non dichiarare collaudi reali non eseguiti.
## Cicli notturni (CET)
00:00 verifica 7.0 e riproduzione catalogo; 01:00 correzione P0; 02:00 test integrazione e cache; 03:00 Jellyfin/player; 04:00 multi-HDD e filtri; 05:00 bug giochi/programmi e prestazioni; 06:00 regressioni e congelamento; 07:00 preparazione release firmata e build se gate; 08:00 controllo esiti/correzioni; 09:00 verifica finale e report con link o blocco esatto.
Ordine adattivo: prima correggere regressioni e attendere CI già in corso; nessuna nuova feature quando i gate sono rossi. Commit atomici, verificabili, su ramo dedicato. Ogni ciclo registra file modificati, test eseguiti, SHA e run. Fermarsi a release verificata o alla scadenza; non inventare successi.
## Registro
- Ramo 8.0 creato dalla correzione upgrade 7.0 mentre run 47438233710 in corso. Ultima release verificata 6.0.0. Nessuna funzionalità 8.0 ancora dichiarata completata.

- 05/12 00:01 CET: run 47438233710 fallito in installazione pulita: registro CineVault / 7.0.0. Causa identificata: tauri.windows.conf.json sovrascriveva installerHooks e titolo della configurazione comune. Commit 7.0 836c1e038a41c2dc61d2a8ebfb984d2789240beb integra branding nel hook effettivo preservando attesa chiusura app, refresh icone e protezione reinstallazione. Gate invariati. Nuova CI da verificare; nessun test Windows locale eseguito. Prossimo: verificare CI 7.0 e audit Premium sul ramo 8.0; integrare fix 7.0 prima della release.
