# CineVault 1.7.0 – anteprima italiana

Traduzione parziale di 347 messaggi; le altre stringhe restano inglesi. Filtri anno, genere sui primi 12 suggerimenti TMDB e ordinamento opzionale per marcatori italiani nei nomi dei file (non verifica audio). Nessuna modifica alle fonti, al database o alle impostazioni. Utilizzare per contenuti distribuiti legittimamente.

Il workflow Windows produce un installer NSIS e SHA256; nessuna pubblicazione automatica né firma digitale. Prima di installare, salvare la configurazione e la videoteca: l'identificativo resta quello originale e l'installer potrebbe sostituire la versione installata. I test originali che si aspettano stringhe inglesi non sono ancora adattati alla localizzazione; il workflow esegue il typecheck e i test mirati.

## Canale IT firmato

Per inizializzare il secret una sola volta: `node scripts/it-release.mjs setup-key` (Node e GitHub CLI autenticato con permesso di gestire secrets). Non ruotare la chiave senza migrazione. Eseguire il workflow Release Windows firmata, poi installare la release una volta; lasciare vuoti canale e chiave personalizzati nelle impostazioni. Per ogni nuova versione aggiornare i cinque file di versione e RELEASE-NOTES-IT.md. Il workflow firma e pubblica soltanto se build e test mirati passano. Il sorgente senza iniezione della chiave rifiuta manifest non verificabili.
