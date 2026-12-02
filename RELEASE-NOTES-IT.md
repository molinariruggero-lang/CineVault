# Dr.Lode Videoteca 4.0.0 IT

Candidata cumulativa Windows: interfaccia cinema rinnovata con palette scura rosso corallo, scaffali orizzontali, navigazione più spaziosa e dashboard aggiornata. Rimane il tema chiaro.

- Cataloghi Premium: verifica della disponibilità italiana per piattaforma e tipo di offerta; non sono copie complete dei cataloghi proprietari.
- Jellyfin locale: connessione, librerie, ripresa e scansione esplicita; sincronizzazione bidirezionale completa non inclusa.
- Videoteca: audit delle tracce audio italiane (presente, assente, ignota); il risultato dipende dai metadati dei file.
- Player HTML5 integrato con fallback esterno; compatibilità codec dipendente da WebView2.
- qBittorrent locale: monitoraggio, pausa/ripresa, instradamento configurabile dei nuovi download; nessuno spostamento dei file esistenti.
- Backup e ripristino SQLite verificato al riavvio; conservare comunque una copia indipendente prima dell'aggiornamento.

Il collaudo con il server Jellyfin e la videoteca reali dell'utente non è eseguito dalla CI. Il candidato non sostituisce il canale stabile senza approvazione dopo il collaudo pratico. L'installer mantiene l'identità dell'app e la firma del manifest di aggiornamento esistente.
