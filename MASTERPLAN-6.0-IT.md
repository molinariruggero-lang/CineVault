# Dr.Lode Videoteca 6.0 – Connected Cinema
Base: stable it-v5.0.0 (b7783e831220b02332b3a5fa88f8b73b72f83063). Development branch: drlode-6-preview.
Budget indicativo: 180 interventi da dettagliare in issue/criteri verificabili, NON completati.
## P0 – Stabilità e dati (30)
- Riprodurre segnalazioni della 5.0, controllare aggiornamento Home, installazione in-place, migrazione DB, ripresa multipart, import, blocco password.
- Misurare avvio, memoria, CPU, scansioni grandi; migliorare caching, paginazione, annullamento, accessibilità.
- Backup verificati, ripristino annullabile, compatibilità schema, rollback solo dopo verifica compatibilità e snapshot. Nessun downgrade automatico.
## P1 – Android (25)
- Client mobile separato e leggero, HTTPS o rete locale consapevole, credenziali protette, compatibilità Jellyfin.
- Librerie, ricerca, generi, ripresa visione e player; test dispositivo, APK release verificabile. Nessuna esposizione automatica di porte.
## P1 – Jellyfin (25)
- Esplorazione librerie e metadati, stato di scansione, riconciliazione ID; test con server simulato e reale.
- Sincronizzazione progressi opzionale con regole conflitti e anteprima, scrittura esplicita, nessuna cancellazione automatica, credenziali protette.
## P1 – Player (25)
- Selezione audio e sottotitoli incorporati ove supportati, sottotitoli locali e sincronizzazione, capitoli, ripresa, fallback VLC/MPV configurabile.
- Test codec/container; non dichiarare riproduzione universale. Player integrato nativo solo con dipendenze e licenze verificate.
## P2 – UI cinema (25)
- Home con scaffali dinamici, locandine, anteprime autorizzate, generi, ricerca rapida, focus e tastiera, layout adattivo, temi e animazioni ridotte.
## P2 – Cataloghi e videoteca (20)
- Copertura distinta piattaforme italiane, timestamp e offerte verificate, cache e filtri, qualità/audio ignoti distinti, duplicati e statistiche.
- Nessuna promessa di cataloghi proprietari completi; fonti e contenuti autorizzati.
## P2 – Download e PC (15)
- Dashboard trasferimenti legittimi, notifiche, errori, categorie, gestione selezione e risorse; cataloghi ufficiali giochi/software, inventario WinGet.
## P2 – Release e QA (15)
- Verificare update da Home, firma Ed25519 e checksum invariati, backup e migrazione, test installazione upgrade e pulita, release notes, report regressioni.
## Regole esecuzione
- Un commit cumulativo per ciclo, solo dopo ispezione e modifiche concrete. Aggiornare questo registro con commit, esiti e blocchi.
- Non avviare build native duplicate o modificare la release stabile. CI UI Windows/Linux su ramo 6; max una build nativa al giorno se necessaria e non già in corso. Controllare budget runner.
- Nessuna pubblicazione automatica della 6.0 prima dei gate e approvazione esplicita del proprietario. Non ruotare chiavi o inserire segreti.
- Non dichiarare test su PC/TV/telefono reali se non eseguiti. Android resta separato finché non esiste APK verificato.
- Stato iniziale: roadmap aperta, 5.0.0 pubblicata; problemi residui documentati nelle release notes 5.0.

## P0 urgente – segnalazione utente Netflix/Prime e grafica
- Primo intervento: verifica ID e nome servizio, evidenza di offerte italiane condivise, filtro solo titoli non rilevati altrove, test di regressione; nuova testata Premium con colori piattaforma e contatori. Non costituisce prova del bug sul PC reale né esclusività commerciale. CI da verificare. Restyling dell'intera app e funzionalità avanzate rimangono prioritari.

## P0 – Download rapido dal catalogo Premium
Richiesta utente: selezionare un film/serie o più titoli dal catalogo di un servizio e avviare i trasferimenti con un unico pulsante, senza aprire manualmente ogni ricerca.
- Sviluppare pulsante per scheda e selezione multipla "Scarica contenuti autorizzati", limitato a sorgenti e file torrent/magnet con diritto di distribuzione verificabile; la presenza in un abbonamento streaming non conferisce diritto al download via torrent.
- Collegare titoli tramite identità e anno a risorse autorizzate, separare film e serie, mostrare anteprima delle corrispondenze e consentire una singola conferma per l'intero lotto. Modalità un file per titolo predefinita e tutte le risorse autorizzate uniche opzionale; evitare copie duplicate per infohash, riconoscere file già presenti.
- Inviare in sequenza controllata al qBittorrent locale autenticato, categorie e cartelle configurate Film/Serie TV, limiti coda, annullamento, errori per titolo e riepilogo degli invii; nessuna eliminazione/spostamento automatico e nessun fallback silenzioso. Se non esistono risorse autorizzate, mostrare indisponibilità e link ufficiale alla visione.
- Test: titoli omonimi, serie, duplicati, mancata autorizzazione, client offline, errori parziali, annullamento, destinazioni e stato reale. Nessun download effettivo durante i test.
- Stato: requisito inserito, implementazione ancora aperta. Questa priorità rientra nei 15 interventi download/PC e non modifica il canale stabile.

## Registro pacchetto P0 – 2026-12-03
- Base del pacchetto: 2f75a8e. CI precedente b2d4407: successo Windows/Linux (run 46992875175); ultimo commit documentale senza run push.
- Verifica finale anche per nome del provider; estrazione del percorso di richiesta nativa e verifica asincrona con fixture separate/condivise, IT/US, errori e annullamento. Nessuna prova del bug sul PC reale.
- Anteprima singola e multipla dei download autorizzati, corrispondenza TMDB/tipo/anno, deduplicazione hash, controllo elenco qBittorrent, invio sequenziale nelle cartelle configurate e riepilogo. Registro delle risorse revisionate volutamente vuoto finché non esistono prove reali; nessun download possibile da abbonamento. Supporto iniziale magnet BTIH esadecimale; file torrent e verifica file locali ancora aperti.
- Miglioramento visivo della testata e schede Premium. Restyling globale, Jellyfin, player, backup e Android rimangono aperti.
- Nuovi test inclusi in preview-validation; risultato CI del pacchetto ancora da verificare. Nessuna build nativa o pubblicazione richiesta.

## Registro P0 – isolamento sessione, 2026-12-03
- Base 489a319: CI Windows/Linux riuscito (47046261899).
- Ripristino sessione Premium limitato a evidenze native fresche (10 minuti); in modalità browser non ripristina risultati legati alla credenziale non conservata. Filtri e navigazione conservati. Cache provider aggiornata solo dalla richiesta ancora attiva; cambio tipo offerta ricarica il catalogo selezionato.
- Test fixture per scadenza, orologio arretrato e credenziali browser. CI nuovo da verificare; nessuna prova sul dispositivo reale, nessuna build nativa o release.

## Registro correzione CI – 2026-12-03
- CI 47063075063 fallito su Windows/Linux: il test di ripristino precedente non forniva il timestamp di verifica ora obbligatorio (Linux 137/138 test superati; typecheck riuscito).
- Fixture aggiornata con timestamp deterministico e controllo esplicito di scadenza, mantenendo le asserzioni di ripristino fresco e scroll. Nessuna modifica alla protezione di freschezza, nessun test rimosso. Nuovo CI da verificare prima di ulteriori funzionalità.

## Registro P0 – sicurezza invii, 2026-12-03
- CI 47072024168 riuscito Windows/Linux. Controllo hash immediatamente prima dell’invio; nessun secondo tentativo dello stesso hash nel lotto dopo errore ambiguo, con messaggio esplicito. Test simulati per timeout e magnet modificato dopo anteprima. Registro autorizzato ancora vuoto; nessun trasferimento reale. Nuovo CI da verificare.

## Registro UI cinema – 2026-12-03
- CI base 3437ab2 riuscito (47101878077). Nuova navigazione a tre gruppi Cinema e TV, Download e PC, Gestione archivio, condivisa da pannello e drawer. Mantiene destinazioni, conteggi, esclusioni native e modalità metadata-only; nessuna modifica alle route o ai dati.
- Scaffali cinema con controlli direzionali basati sullo scroll reale, aggiornamento al resize, focus da tastiera, contatori mostrati/totali e layout adattivo. Stili su token esistenti, rispetto del movimento ridotto.
- Sei test unitari aggiunti al CI UI; risultato del pacchetto da verificare. Nessuna prova visuale sul PC reale. Nessuna release/build nativa. Registro sorgenti autorizzate ancora vuoto.

## Registro Jellyfin – 2026-12-03
- CI base f32bbb7 riuscito Windows/Linux (47102704582).
- Esplorazione librerie tramite token utente con ricerca server-side, filtri Film/Serie e ordinamento titolo/anno/data aggiunta; paginazione su righe effettivamente ricevute, deduplicazione, arresto su pagina vuota, totale ignoto esplicito, protezione contro richieste annullate e filtri non ancora applicati.
- Interfaccia a schede e testata cinema; nessuna modifica alle credenziali protette, agli endpoint nativi, al database o al server. Quattro test fixture aggiunti al CI.
- Funziona sul percorso autenticato via token, ancora soggetto a CORS; browsing nativo e riconciliazione ID restano aperti. Nessun test su ROGER o dispositivi reali, nessuna build nativa o pubblicazione. Registro autorizzato Premium invariato e vuoto.

## Registro correzione CI Jellyfin – 2026-12-03
- Run 47150454287 fallito Windows/Linux. Linux: 149/150 test; tutti e quattro i nuovi test Jellyfin riusciti. Typecheck superato. Regressione nel contratto di readJellyfinTitles (campo aggiuntivo received).
- Ripristinato il contratto originario {rows,total}; estratto readJellyfinPage per la nuova paginazione con conteggio delle righe raw. Esploratore e fixture aggiornati; aggiunto test di compatibilità esplicito, test storico ultimateRelease invariato. Nuovo CI da verificare.
- Roadmap Evolution approvata come budget residuo indicativo di 150 interventi, non un conteggio di funzionalità consegnate: stabilità 20, grafica 25, Premium 20, videoteca 15, download 15, Jellyfin 15, player 15, Android 15, backup/sicurezza/release 10. Sostituisce il budget indicativo iniziale; restano validi i gate P0 e le regole di pubblicazione. Prima del nuovo sviluppo il CI deve tornare verde; nessuna release, build nativa o modifica alla base stabile.

## Registro Evolution – pacchetto cumulativo funzionale 2026-12-03
- CI correttivo 24ab91a riuscito Windows/Linux (47151275065). Nuovo pacchetto dopo gate verde.
- Premium: rivalidazione identità/anno/diritti dichiarati/evidenza HTTPS senza credenziali e destinazione prima dell'invio; avanzamento del lotto, riepilogo per esito, limite esplicito, annullamento senza falsa promessa di interrompere invii già partiti. Nessuna risorsa reale aggiunta al registro.
- Player: timeline accessibile con posizione, durata e tempo residuo, seek limitato alla durata, reset cambio parte e ritorno focus. Compatibilità codec e tracce native non dimostrate.
- Videoteca: ordinamento analisi per titolo, anno o copie, percentuale di copertura esplicita solo con totale noto. Nessuna modifica ai file o al DB.
- Quattro test aggiuntivi nelle suite esistenti; nuovo CI da verificare. Pacchetto parziale rispetto al budget 150, Android, backup e integrazioni native ancora aperti. Nessuna nuova build nativa, release, download reale o test dispositivi.

## Registro Evolution – integrazione nativa e archivio 2026-12-03
- Base 0146b4d: CI 47151912840 Windows/Linux riuscito; Linux 155/155.
- Jellyfin: nuovo comando nativo di sola lettura per sfogliare librerie autorizzate usando sessione già autenticata, parametri limitati, loopback, nessun token restituito, verifica appartenenza libreria, proiezione campi. UI riusa l'esploratore con ricerca e paginazione. Annullamento UI ignora la risposta, non interrompe la richiesta nativa già in corso. Test Rust per URL e scope aggiunto, non ancora eseguito.
- Backup: verifica nativa di candidato riconosciuto con dimensione e stato richiesta pendente, prima di abilitare staging; verifica ripetuta dal comando di staging esistente. Nessun ripristino o cancellazione reale. Annullamento del ripristino programmato ancora aperto.
- Premium: esclusione omonimi con ID TMDB conflittuale, precedenza corrispondenze confermate e annullamento ricerca; non confonde identità con presenza file online. Non ancora indice globale o associazione Jellyfin.
- Stile condiviso del frame e delle superfici cinema, nessuna modifica alle route o tema. Restyling integrale ancora aperto. Quattro test UI nuovi e un test Rust, CI UI da verificare. Binding generati e compilazione nativa da verificare prima di release; nessun test reale su ROGER. Nessuna modifica alla 5.0, chiavi o DB. Pacchetto parziale rispetto a 150 interventi, Android ancora separato.

## Registro Evolution – consolidamento candidato cumulativo 2026-12-03
- Base eaeb65d: CI 47153769975 Windows/Linux completato con successo. Pacchetto unico aggiuntivo: cancellazione del ripristino programmato tramite spostamento della sola richiesta in archivio separato, serializzazione staging/annullamento, stato pendente leggibile, conferma esplicita, test Rust su directory temporanea. Nessuna cancellazione del database o backup originale.
- Premium: etichette di disponibilità locale da metadati archivio, cartella serie distinta da file film, stati offline/mancante/ignoto; identità TMDB e disponibilità restano separati. Jellyfin: scarto risposte annullate, obsolete o relative a librerie revocate e pulizia selezione.
- Aggiunti due test UI e uno Rust. Workflow Windows 6.0 dedicato alla compilazione nativa e ai test, generazione binding sul runner con artefatto separato; nessun bundle, firma, pubblicazione o modifica automatica del ramo. Prima build nativa 6.0 richiesta oggi; nessun'altra build nativa attiva rilevata nei run recenti. Esito e budget effettivo ancora da verificare.
- Il candidato è cumulativo rispetto ai commit precedenti, ma i 150 interventi non sono tutti implementati. Android, restyling completo, prestazioni misurate e collaudo reale restano aperti. Registro Premium autorizzato vuoto; nessun download reale.

## Registro Evolution – consolidamento successivo alla build nativa 2026-12-03
- Base 790db01: CI UI 47154500576 e CI nativo Windows 47154500785 completati con successo, inclusi test Rust, generazione binding sul runner e compilazione eseguibile senza bundle. Nessun installer firmato. Binding dell'artefatto non ancora sincronizzati nel repository.
- Integrata patch preparata nello ZIP Evolution 150: configurazione qBittorrent vincolata alla generazione del lotto, verifica prima/dopo snapshot, nessun invio su nuova destinazione dopo riconfigurazione UI; invalidazione anticipata durante configurazione e dettaglio titoli esclusi. Non può annullare una richiesta già accettata né rilevare modifiche esterne al client.
- Backup: unico lock UI per lettura stato, creazione, elenco, verifica, staging e annullamento; stato riletto dopo staging/cancellazione, etichette specifiche di operazione. Nessuna modifica al motore Rust.
- Premium/archivio: ricerca candidati fino a tre pagine per nome, deduplicazione, cancellazione e segnalazione scansioni parziali. Resta il limite di 12 verifiche ID per titolo, non è un indice esaustivo.
- Sei test UI aggiunti (fixture); nuovo CI da verificare. Nessuna seconda build nativa oggi, nessun download reale, nessuna pubblicazione stabile. Pacchetto 150 ancora parziale, Android e restyling completo aperti.

## Registro P0 – identità provider e richieste duplicate, 2026-12-03
- Base 2179b32: CI 47160112329 riuscito. Esclusione degli ID provider con nomi conflittuali sia in decodifica sia nella selezione; nessuna scelta arbitraria dell'ultimo nome. Deduplicazione delle richieste disponibilità per tipo media e ID prima delle verifiche, preservando la distinzione film/serie.
- Tre test fixture: conflitti indipendenti dall'ordine, richieste duplicate, noleggio IT e abbonamento US non equivalenti ad abbonamento IT. Nuovo CI da verificare. Nessuna prova del catalogo reale, nessuna nuova build nativa o pubblicazione; registro download autorizzati ancora vuoto.

## Registro rilascio Windows 6.0.0 – 2026-12-03
- Approvazione esplicita del proprietario alla pubblicazione dopo i gate. Base f02ea18: CI Windows/Linux 47168565549 verde; precedente build nativa 47154500785 verde. Pacchetto release coordinato nei manifest e lock Cargo, pipeline derivata dalla 5.0 con suite P0 aggiornata, test Rust e rigenerazione binding sul runner, installazione e upgrade da installer 5.0 verificato con fixture SQLite. Firma Ed25519 e confronto chiave invariati. Build firmata distinta dalla precedente validazione nativa; richiesta esplicita di rilascio immediato. Nessuna modifica alla release 5.0. Pubblicazione 6.0 condizionata a tutti i gate e al ramo immutato. Test sul PC reale, APK e risorse autorizzate reali ancora aperti. Esito da verificare.

## Chiusura 6.0 – 2026-12-03
- CI 47173517778 e release firmata 47173518312 riuscite; tag it-v6.0.0 e latest verificati, installazione e upgrade con fixture SQLite riusciti. Sviluppo successivo in MASTERPLAN-7.0-IT.md; tag stabile immutato.
