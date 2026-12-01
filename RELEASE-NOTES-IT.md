# CineVault 1.7.6 IT

- Catalogo multigenere (AND/OR, esclusioni, riepilogo, preferenze).
- Windows: riuso della chiave TMDB già salvata, verifica credenziale, accesso alle impostazioni Provider. La chiave rimane nel backend.
- Paginazione: prima/ultima, carica altri con deduplicazione, totale dichiarato distinto dai titoli caricati, ultimo caricamento.
- Preferenze di esplorazione senza credenziali, salvate localmente.
- 14 nuovi test frontend e cinque test Rust specifici.

30 punti del Masterplan 850 con codice (inclusi 8 del commit precedente), ancora da collaudare. Nessun nuovo motore nativo e nessun import automatico da CB01 o StreamingCommunity. La cancellazione delle richieste native ignora la risposta nella UI; il lavoro nativo può concludersi separatamente. La grafica originale e i dati esistenti della videoteca non sono stati modificati intenzionalmente.
