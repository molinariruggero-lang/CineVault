# CineVault 1.8.1 IT — pacchetto unico

Comprende il lavoro precedente di 1.7.9 e 1.8.0, più le nuove sezioni Programmi PC e Sicurezza. Giochi PC ora ha una voce dedicata nel menu laterale. Programmi PC: catalogo iniziale di 12 progetti liberi con pagine ufficiali, ricerca, categorie, produttore, licenza, raccolta manuale, versione annotata, voto, note, backup JSON e importazione con conferma. Nessuna installazione automatica.

Accesso desktop: configurazione obbligatoria di password (12–256 caratteri), hash Argon2id e salt tramite il componente nativo esistente, stato sbloccato solo in memoria, blocco IPC applicativo, blocco dopo 15 minuti inattività, ritardo dopo errori, cambio password, pulsante blocco nella sezione Sicurezza. Credenziale separata dall'accesso browser. Non cifra i file e non protegge da amministratori del sistema. Recupero e Windows Hello non implementati. Conservare la password.

Nove nuovi test (cinque software e quattro native access). Il collaudo effettivo è ancora necessario. Non sono stati implementati tutti i 115 punti: WinGet, rilevamento automatico applicazioni/giochi, nuovi motori, traduzione completa e altre attività rimangono aperti. Il workflow 1.7.9 ha fallito la pubblicazione perché il token Actions non poteva creare il tag con file workflow modificati; nessuna rimozione o riscrittura di release esistenti.

Jellyfin: aggiunto al catalogo software e al menu laterale. Indirizzo configurabile, verifica pubblica del server con timeout, nome/versione e apertura client web ufficiale. Tre nuovi test. Nessun server installato, nessuna sincronizzazione o riproduzione integrata. La verifica può fallire per CORS/rete; non memorizza password o token.
