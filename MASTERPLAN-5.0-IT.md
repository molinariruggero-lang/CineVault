# Dr.Lode Videoteca 5.0 – Ultimate Media Center
Base stabile: it-v4.0.0, commit 617b9bd9ddd15f3a460cfff78b7551fb70cbf4de. Branch di sviluppo separato; nessun rilascio automatico della major.
## Obiettivi e budget interventi (non equivalgono a interventi completati)
- 25 UI cinematografica; 20 cataloghi streaming per disponibilità verificabile; 20 videoteca intelligente; 15 Jellyfin; 15 player; 15 download autorizzati; 10 giochi/software da fonti autorizzate; 10 Android; 15 sicurezza/prestazioni; 5 aggiornamenti.
## Pacchetto 1 – codice presente, CI da verificare
- Analisi locale: conteggio e filtri 4K, HDR, qualità ignota e copie multiple già identificate.
- Ricerca per titolo o anno, accenti ignorati; risultati paginati senza taglio a 500.
- Deduplicazione per ID durante la scansione, conteggi in un passaggio, elaborazione limitata a sei richieste concorrenti.
- Mantiene la distinzione tra audio mancante e ignoto, nessuna modifica o cancellazione dei file.
- Test del modello e pipeline UI separata per il ramo 5.0.
## Gate per il rilascio
Typecheck, test mirati, build UI e nativa Windows, installazione pulita, prova su videoteca reale/Jellyfin/qBittorrent, verifica migrazione e manifest firmato con chiave stabile. Android richiede build e collaudo separati. Restanti obiettivi aperti.

## Pacchetto 2 – player e correzione CI
- Corretto errore TypeScript TS2345 nei test audit (accesso indicizzato). Nuova validazione necessaria.
- Player HTML5: volume/mute/velocità persistenti, ripresa dell'ultima parte, comandi ±10 secondi, ricomincia, fullscreen e tastiera; protezione dei salvataggi a fine riproduzione. Test puri per preferenze e ripresa. Codec e tracce avanzati restano da sviluppare; prova reale non effettuata.

## Pacchetto 3 – Premium
- CI precedente superata su Windows e Linux (run 46979235562).
- Generi completi film e serie, richieste solo per combinazioni compatibili; anno effettivo coerente tra interrogazione e filtro locale; aggiornamento anche ricliccando la stessa piattaforma; annullamento conserva risultati precedenti. Test mirati. Disponibilità dipendente da TMDB/JustWatch, non cataloghi proprietari completi.

## Pacchetto 4 – Jellyfin
- Aggiornamento periodico opzionale dello stato in pagina (30/60/120 s), non sovrapposto e sospeso su errore o finestra nascosta; mantiene l'ultima lettura, con timestamp e indicatore di dati precedenti.
- Validazione e deduplicazione delle risposte native, conteggi librerie/titoli, filtro ripresa, barra percentuale validata, link al client ufficiale. Nessuna scansione automatica, nessuna sincronizzazione bidirezionale dei file o scrittura dello stato di visione. Test del modello e prova con server reale ancora necessaria.

## Pacchetto 5 – cumulativo desktop
- CI del pacchetto 4 superata (46980308480).
- Download Center: raggruppamento stati, ordinamento, selezione e pausa/ripresa collettive esplicite fino a 100, pagine, aggiornamento regolabile, snapshot precedente su errore e blocco dei comandi obsoleti. Nessuna cancellazione automatica; cap nativo 2000 titoli dichiarato.
- Home: navigazione orizzontale delle locandine, indicazione HDR e versione dinamica; indicatore avanzamento update e suite esistente aggiunta alla CI; import programmi non lascia una conferma precedente dopo errore, filtri coerenti.
- Restano aperti APK Android, codec nativi e tracce avanzate, sincronizzazione Jellyfin bidirezionale, automazione backup/rollback, restyling completo e collaudo installazione/migrazione reale. Nessuna release stabile automatica.

## Verifica nativa cumulativa
- Aggiunta pipeline Windows in sola lettura (nessuna pubblicazione, nessun accesso alla chiave di firma, nessun installer pubblico), build UI, regressioni native, eseguibile senza bundle. Versione di sviluppo ancora 4.0.0 nei manifest; bump coordinato a 5.0.0 solo al gate di rilascio.
- Android: struttura attuale solo desktop, nessun progetto Android generato; dipendenze tray, single-instance, filesystem, credential store e MediaInfo richiedono separazione delle funzioni desktop. APK non ancora implementato. Non è stato eseguito alcun test sui dispositivi dell'utente.

## Pacchetto 6 – ripristino e player
- CI desktop precedente superata (46981069468); CI nativa precedente in corso al momento della modifica.
- Sottotitoli locali SRT/WebVTT selezionati dall'utente, conversione limitata e normalizzata, errori espliciti, rimozione e cambio parte; nessuna selezione automatica delle tracce audio incorporate.
- Backup raccolte: unione esplicita per sezione, anteprima, preserva dati esistenti, rifiuta raccolte ambigue e limiti superati. Non è un rollback binario dell'app.
- Aggiornamenti: impedisce avvii di installazione in stati non appropriati e durante verifica manuale. Test nuovi e suite update in CI. Rilascio stabile invariato.

## Cumulativo Windows 5.0.0
CI UI precedente superata (46983130385). Versione coordinata nei manifest e lock Cargo. Pipeline release con test UI/nativi, installazione pulita, manifest firmato, confronto chiave precedente e pubblicazione stabile soltanto dopo esito positivo. Pubblicazione autorizzata del cumulativo implementato; non tutti i 150 interventi completati. Limiti nelle note di rilascio.
