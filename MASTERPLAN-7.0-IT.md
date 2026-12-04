# Dr. Lode Theatre 7.0 – Windows
Base stabile: it-v6.0.0 (5f81222ef20b7f06c84c541af659e5ed218f01b0). Ramo di lavoro: drlode-6-preview, mantenuto per compatibilità CI; nessuna modifica al tag stabile. Versione binaria 7.0 sul ramo di lavoro; rilascio stabile dopo gate.
## P0 – Affidabilità Premium e archivio (25)
- Separare piattaforme e tipi offerta IT, controllare evidenze anche durante paginazione e cambio sessione, evitare risultati obsoleti; test Netflix/Prime distinti e sovrapposti, errori parziali e cancellazione.
- Diagnostica leggibile per provider, filtri e data di verifica; confronto con fonte autorizzata, mai promettere cataloghi completi.
- Riconciliare titoli TMDB/tipo/anno con archivio locale e Jellyfin; distinguere identità confermata, file presente e tracce audio ignote.
## P1 – Cinema UI e accessibilità (20)
- Home con scaffali dinamici, navigazione per genere, ricerca globale, schede coerenti, layout adattivo, focus tastiera, contrasto e movimento ridotto.
- Ridurre interazioni inutili, stati vuoti/errore/annullamento; misurare rendering e memoria.
## P1 – Jellyfin e player (20)
- Riconciliazione ID e librerie, anteprima sincronizzazione progressi opt-in, conflitti, revoca; nessuna cancellazione automatica.
- Tracce audio/sottotitoli, ripresa multipart, capitoli, fallback VLC/MPV configurabile e test codec.
## P1 – Download autorizzati (10)
- Registro risorse con evidenza di distribuzione verificabile, supporto file torrent validati, deduplicazione locale e qBittorrent, limiti coda e riepilogo. Nessuna autorizzazione dedotta da abbonamenti. Fixture senza download reale.
## P1 – Prestazioni, backup, sicurezza e release (15)
- Benchmark avvio, scansioni, memoria e CPU; paginazione e annullamento; backup verificato e upgrade SQLite 6→7 con dati sintetici, firma Ed25519 e checksum invariati.
- Nessuna pubblicazione senza approvazione esplicita e gate verdi; nessuna build nativa duplicata, max una al giorno, budget runner.
## P0 – Chiusura esclusivamente Windows (10)
- Decisione proprietario del 2026-12-04 ore 22:11 CET: Android, smartphone, tablet e APK sospesi e rimossi dal perimetro attivo. Annullata la condizione del rilascio coordinato EXE/APK; nessun gate Android blocca Windows. Conservare il progetto Android già scritto senza svilupparlo o compilarlo ulteriormente.
- Consolidare le funzioni desktop esistenti prima di nuove feature: cataloghi Premium separati per provider, Jellyfin, player, libreria e audio italiano, UI, backup/ripristino, prestazioni e aggiornamento in-app.
- Gate Windows: test di regressione, installer, upgrade 6.0→7.0 con archivio sintetico preservato e rollback verificato, manifesto e firma aggiornamento verificati; collaudo con server reale e dispositivo fisico ove disponibile, senza dichiarare verifiche non eseguite. Pubblicazione dopo gate Windows e autorizzazione esplicita, senza attendere Android.
Totale: 100 obiettivi indicativi, ora esclusivamente desktop, non funzionalità consegnate. Conservare DB e identità app. Un pacchetto cumulativo; prima correggere CI falliti. Nessun test su dispositivi reali dichiarato senza esecuzione. Le registrazioni Android qui sotto sono storiche e non costituiscono requisiti attivi.
## Registro ciclo 1 – 2026-12-03
- Base CI UI 47173517778 e release 47173518312 riuscite; latest 6.0.0 verificata.
- Premium: scadenza verifiche mentre la pagina resta aperta, al focus e al cambio visibilità; paginazione conserva timestamp della prima verifica, non lo rinnova; append scaduto riparte da pagina 1; cache provider rifiuta timestamp futuri. Se un lotto termina dopo la finestra, non viene presentato come fresco.
- Tre test unitari aggiunti alla suite freshness esistente. CI nuovo da verificare. Nessuna modifica nativa, database, segreti, tag, build Windows o pubblicazione. Nessun test reale sui dispositivi dell'utente.

## Registro ciclo 2 – 2026-12-03
- CI ciclo 1 47211332203 verde; latest it-v6.0.0 verificata.
- Correzione P0: conflitti nome/ID nelle offerte IT esclusi indipendentemente da ordine e tipo; una nuova verifica negativa o fallita invalida la precedente offerta positiva dello stesso film/serie durante la paginazione. Evidenze confermate sostituite integralmente, non sommate. Diagnostica UI chiarisce l'esclusione delle offerte non riconfermate. Tre test aggiunti alla suite richieste. Nuovo CI da verificare. Nessuna modifica alla release 6.0, DB, firma o APK; nessuna prova dispositivi reali o download reale.

## Registro ciclo 3 – 2026-12-04
- CI ciclo 2 47216069174 riuscito; latest 6.0.0 invariata. Jellyfin: filtro locale dei titoli caricati per parole, accenti e anno, distinto dalla ricerca server; conteggio risultati e stato vuoto, rendering iniziale limitato a 100 schede con espansione esplicita, reset filtro al cambio ricerca/libreria. Un test fixture aggiunto. Beneficio prestazionale non ancora misurato; CI nuovo da verificare. Nessuna modifica nativa, DB, release o dispositivi reali.

## Registro ciclo 4 – 2026-12-04
- CI ciclo 3 47232448338 riuscito; latest 6.0.0 invariata. Player: protezione salvataggio ripresa prima dei metadata, dopo fine video e durante cambio parte; rifiuto posizioni non valide, aggiornamento immediato timeline al riavvio. Due test unitari aggiunti. Nuovo CI da verificare; nessun test codec/dispositivo reale, nessuna modifica nativa, DB, firma o release.

## Registro ciclo 5 – 2026-12-04
- CI ciclo 4 47247964457 riuscito; tag it-v6.0.0 ancora 5f81222 e latest 6.0.0. Scaffali cinema: navigazione tastiera con frecce, Home/Fine limitata al contenitore focalizzato, senza intercettare pulsanti figli o scorciatoie con modificatori; rispetto movimento ridotto anche da tastiera; aggiornamento stato bordi senza render superflui quando invariato. Due test unitari del modello aggiunti. Nuovo CI da verificare; nessun benchmark o test accessibilità su dispositivo reale, nessuna build nativa, DB, firma o release modificati.

## Registro ciclo 6 – 2026-12-04
- CI ciclo 5 47255411538 riuscito; latest e tag 6.0.0 verificati. Download autorizzati: distinzione tra duplicati e risorse escluse per capienza, anche per titoli parzialmente inclusi; anteprima mostra i titoli interessati prima della conferma. Test fixture per limite e inclusione parziale. Registro risorse reali ancora vuoto; nessun trasferimento reale. Nuovo CI da verificare. Nessuna build nativa, modifica DB, firma o release.

## Registro ciclo 7 – 2026-12-04
- CI ciclo 6 47263524499 riuscito; latest 6.0.0 verificata. Jellyfin: explorer isolato per server, modalità e device; cambio scope rimonta la sessione, annulla richieste e scarta token web e titoli precedenti. Limite paginazione esplicito, invito a restringere ricerca. Backup: verifica UI valida 5 minuti, invalidata dopo nuova copia o scadenza, controllo prima di staging e al focus; verifica nativa esistente invariata. Tre test aggiunti nelle suite esistenti. Nuovo CI da verificare. Nessuna modifica DB reale, firma, release o APK; nessun test sul server reale.

## Registro ciclo 8 – 2026-12-04
- CI ciclo 7 47277516448 verde; latest 6.0.0 verificata. Archivio: audit audio distingue offline, lettura fallita e metadati non determinati dai film senza italiano; filtri e contatori separati, ricerca combinata per parole/anno, riepilogo visuale, copertura non dichiarata completa quando il numero non coincide. Identità TMDB conflittuali o non valide escluse dalla ricerca della trama. Tre test aggiunti; suite libraryOverview già usata dal progetto ma non nel CI preview corrente: aggiunta al workflow. Nessuna modifica DB reale, firma, release, build nativa o APK. Nuovo CI da verificare; nessun benchmark o prova dispositivi reali.

## Registro ciclo 9 – 2026-12-04
- CI ciclo 8 47281124195 verde; latest e tag 6.0.0 verificati. Premium/archivio: ID TMDB locali multipli incompatibili o malformati esclusi anziché degradati a possibili corrispondenze; ricerca locale isolata per tipo, ID, titolo e anno, con annullamento logico al cambio scheda. Due fixture aggiunte. Nuovo CI da verificare. Nessuna modifica DB reale, release, firma, build nativa o APK; nessuna prova dispositivi reali.

## Registro ciclo 10 – 2026-12-04
- CI ciclo 9 47285477908 verde, latest 6.0.0. Cambio requisito: Windows e Android (anche tablet) rilascio coordinato. Nessun progetto Android rilevato nell'albero del ramo: APK ancora da implementare. Primo adattamento UI web condivisa: drawer compatto sui dispositivi touch fino a 1366 CSS px anche in orizzontale; desktop invariato. Test tablet aggiunto alla suite compactLayout e inserito nel CI preview. Nuovo CI da verificare. Nessuna build nativa, APK o pubblicazione.

## Registro correzione ciclo 10 – 2026-12-04
- CI 47298576210 fallito su Windows/Linux: Linux 209/213 test, quattro asserzioni del test compactLayout storico cercavano etichette inglesi (Main, Back e successive) nell'interfaccia localizzata. Nuovo test landscape e touch riusciti. Aggiornate le asserzioni ai messaggi del catalogo italiano, mantenute le verifiche di navigazione, focus e chiusura del drawer. Nessuna nuova funzionalità sul ramo prima del CI verde. Automazione sospesa su richiesta del proprietario. Release 6.0 invariata; APK non ancora compilato.

## Registro ciclo 11 – 2026-12-04
- Correzione ciclo 10: CI Windows/Linux 47298947082 riuscito. Automazione sospesa su richiesta proprietario.
- Primo progetto Android implementato: client WebView autenticato per endpoint HTTPS scelto dall'utente, controllo origine navigazione principale, blocco TLS non valido, mixed content, file e content URI; nessun bridge JS nativo. Rimozione sessione locale su cambio server, player fullscreen delegato al client web, layout adattivo. Nuovo applicationId Android, nessuna modifica a quello Windows.
- Test Java ServerOrigin eseguiti localmente su implementazione equivalente: 15 asserzioni passate. Progetto Gradle e workflow Android preview con JDK 17, SDK 35, Gradle 8.9 verificato tramite SHA256, build debug, verifica firma APK e checksum, artefatto non pubblicato. Esito CI Android ancora da verificare. Non è un client nativo a parità completa: endpoint HTTPS attendibile da configurare per server locale, test installazione/rotazione/login/playback su emulatore e firma release ancora aperti. Il normale indirizzo HTTP 8787 non viene accettato.
- Nessuna modifica alla release 6.0, DB, firma Windows o tag; nessuna build Windows nativa in questo ciclo. Nessun APK definitivo o rilascio 7.0 autorizzato.

## Registro correzione CI Android – 2026-12-04
- Run 47299620244 fallito: 15 asserzioni Java riuscite, checksum Gradle 8.9 OK; errore 127 `sdkmanager: command not found` su ubuntu-latest (26.04). Nessun APK prodotto. Correzione mirata: runner Ubuntu 24.04 esplicito, SDK individuato tramite variabili runner e percorso standard, riuso pacchetti già presenti, altrimenti invocazione assoluta di sdkmanager e verifica file richiesti. Firma debug, checksum Gradle e verifica APK invariati. Nuovo CI da verificare. Nessuna nuova funzionalità prima del gate verde, nessun rilascio, build Windows, modifica DB o riattivazione automazione.

## Registro ciclo 12 – 2026-12-04
- CI Android 47300109916 verde: APK debug prodotto, firma/checksum verificati, artefatto 15822733532. Latest 6.0.0 invariata. Proprietario richiede completamento e pubblicazione coordinata EXE/APK dopo i gate. Automazione ChatGPT sospesa.
- Android: modulo connessione scrollabile per tastiera/tablet, ricorda solo endpoint HTTPS senza credenziali nell'URL, comando per dimenticarlo, pulsante ricarica e toolbar adattiva. Sessioni ancora pulite a ogni avvio; nessuna password salvata dall'app.
- Nuovo gate CI emulatore tablet Android 35: installazione debug, avvio, rotazione e controllo UI, disinstallazione; esito ancora da verificare. Non verifica login/playback e non è un test sul tablet del proprietario. Chiave Android persistente da predisporre; l'API connessa non consente lettura/configurazione segreti. Nessuna pubblicazione né modifica al tag o DB. Nessuna build Windows nativa in questo ciclo.

## Registro correzione CI Android tablet – 2026-12-04
- Run 47302198501: test Java e compilazione debug completati; verifica firma APK e SHA256 riuscita. Il job si è fermato prima dell'avvio dell'emulatore: `avdmanager create avd` è rimasto sul prompt interattivo del profilo hardware fino al timeout di 240 secondi. Nessuna installazione APK, apertura app o prova rotazione è avvenuta in quel run.
- Correzione del test: profilo hardware Pixel Tablet esplicito (`pixel_tablet`), timeout separato per creazione AVD e boot, log di AVD/emulatore/ADB raccolti in caso di errore. Restano invariati package Android, contenuto APK e criteri di verifica UI.
- Nuovo CI avviato dal commit di correzione; risultato da verificare. Nessuna pubblicazione APK, release 7.0, modifica alla release 6.0, database o chiavi di firma.

## Seconda correzione CI Android tablet – 2026-12-04
- Run 47393519092: le 15 asserzioni URL/security, la build Gradle, la verifica firma APK e SHA256 sono riuscite. Il smoke test è uscito prima della creazione AVD perché verificava la presenza di `emulator` prima che `sdkmanager` installasse il relativo pacchetto; non è arrivato all'installazione o all'avvio dell'app.
- Controlli degli eseguibili spostati dopo l'installazione dei pacchetti SDK; trap diagnostico attivato prima dei controlli. Nuovo CI da verificare. Nessuna distribuzione APK o pubblicazione 7.0.

## Terza correzione CI Android tablet – 2026-12-04
- Run 47393852944: 15 test URL/security, build debug, verifica firma APK e SHA256 riusciti; AVD creato ma emulator non lo rilevava (`Unknown AVD name`) perché il file `.ini` non era nella directory cercata dall'emulatore. ADB è rimasto senza dispositivo e il timeout è scattato prima di installazione, avvio app o rotazione.
- Impostata una cartella `ANDROID_AVD_HOME` unica per creazione e avvio, con verifica preventiva del file `.ini` e della directory `.avd`; diagnostica estesa al registro AVD. Nuovo CI da verificare. Nessuna distribuzione APK o pubblicazione 7.0.

## Gate Android tablet superato – 2026-12-04
- Run Android preview 47395123897 sul commit `9e71ebe8c8a9976ae3b12bfefe1c3dd7dba9c887`: esito verde. 15 asserzioni URL/security, build Gradle debug, firma APK v2 e SHA256 verificati.
- Smoke test su emulatore Pixel Tablet Android 35: AVD creato nella directory condivisa `ANDROID_AVD_HOME`, APK installato, MainActivity avviata con esito `Status: ok`, UI verificata in orientamento 0° e 90° con etichette attese, app disinstallata. Non è un test sul tablet fisico; login al server reale, playback, audio/video e continuità sessione non sono stati verificati.
- Artefatto CI `drlode-7-android-preview-debug`, ID `15873510729`, retention fino al 2026-12-11. APK `DrLode-Videoteca-7.0-preview-debug.apk` (15.113 byte), SHA256 `a27a05224639a13186a9021043f6e4f27e64e3cd65e95b6409a8b00c46d121de`; checksum ricontrollato localmente. Firma di debug, non chiave release.
- Nessuna release 7.0 pubblicata; nessuna modifica a release/tag 6.0 o al ramo stabile. Prossimo gate coordinato: installer Windows preview, quindi collaudo integrazione server e tablet fisico prima di una release.

## Preparazione candidato Windows 7.0.0 preview – 2026-12-04
- Allineata la versione desktop da 6.0.0 a 7.0.0 solo nel branch di anteprima: Tauri, Cargo workspace e lockfile (20 pacchetti locali), package root/UI e ARG Docker. Application identifier Windows invariato; nessuna modifica al DB, alle chiavi, al manifest firmato o alle release esistenti.
- Workflow Windows preview configurato sul push dei sorgenti del branch, senza publish/tag/release: controllo versione, test UI regressione, installer NSIS, installazione/avvio/disinstallazione pulita sul runner e upload artefatto per 7 giorni. Run in attesa di esito.
- La build è un candidato preview, non un aggiornamento distribuito. Upgrade da una libreria 6.0 reale e prova su PC fisico ancora da verificare.

## Cambio perimetro – 2026-12-04, 22:11 CET
- Windows 7.0 preview: run 47396767858 riuscito, installer CI disponibile; UI run 47396766252 riuscito. L'upgrade dalla 6.0 e la pubblicazione definitiva restano da verificare. Release pubblicata ancora it-v6.0.0.
- Sospensione Android su richiesta proprietario: rimosso il workflow automatico Android dal ramo di lavoro, mantenuti i sorgenti e la cronologia per un eventuale futuro ripristino. Nessuna riattivazione delle automazioni ChatGPT, nessuna modifica al ramo main o al tag stabile. Priorità: chiudere il pacchetto Windows senza altri rinvii legati ad APK.

## Consolidamento Windows e rebranding – 2026-12-04
- Proprietario autorizza un unico pacchetto cumulativo Windows 7.0 con nome Dr. Lode Theatre e nuova icona. Nessun APK, nessuna ulteriore preview automatica. Conservata identità tecnica CineVault per compatibilità con installazione, dati e canale firmato; nome visibile aggiornato in UI e registro applicazioni Windows. Nuova icona SVG generata in formati desktop dal CI.
- Workflow release 7.0: test, firma, installer, verifica chiave precedente e upgrade 6.0→7.0 con database sintetico; pubblicazione solo dopo esito positivo. Nessun collaudo reale o completamento integrale dei punti ancora aperti dichiarato.

## Correzione gate upgrade Windows 7.0
- Run 47427805489: firma, icona, test UI/native, build NSIS, installazione pulita e verifica installer precedente riusciti. Gate upgrade fermato sul controllo nome/versione nel registro Windows prima della verifica database; release non pubblicata. Il log non mostrava i valori effettivi.
- Correzione: prova upgrade con /P /UPDATE /D= come updater reale (senza /R per controllare l'avvio), registrazione marchio esplicita nella chiave HKCU esistente, diagnostica prima/dopo, verifica marchio anche in installazione pulita e controllo assenza seconda chiave. Nessun controllo di integrità, hash, firma o conservazione dati rimosso. Nuovo CI da verificare.
