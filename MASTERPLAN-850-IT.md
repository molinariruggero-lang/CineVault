# CineVault — Masterplan 850

800 nuovi interventi numerati 51–850. I punti marcati CODICE sono stati implementati nel sorgente ma non ancora collaudati; gli altri sono backlog. Nessuna pretesa di 800 funzionalità già completate. Conservare grafica originale e dati utente. Cataloghi e fonti limitati a metadati ufficiali e contenuti distribuibili con autorizzazione.

## Regole di accettazione

Ogni punto richiede evidenza nel codice, prova automatica o procedura riproducibile, esito di build e, se serve, verifica su Windows. Non contare gli ID come completati finché il criterio non è verificato. Dare priorità a credenziale TMDB nativa, generi, stabilità del catalogo, fonti autorizzate e aggiornamento in-app. Nessuna build parallela non necessaria.

## Catalogo e serie TV — 200 interventi

### Combinazioni genere

51. **[CODICE, TEST PENDENTI]** Applicare più generi inclusi con AND.
52. **[CODICE, TEST PENDENTI]** Applicare più generi inclusi con OR.
53. **[CODICE, TEST PENDENTI]** Escludere generi dal catalogo.
54. **[CODICE, TEST PENDENTI]** Rimuovere ID genere duplicati.
55. **[CODICE, TEST PENDENTI]** Rifiutare ID genere non positivi o decimali.
56. **[CODICE, TEST PENDENTI]** Risolvere conflitti dando precedenza alle inclusioni.
57. **[CODICE, TEST PENDENTI]** Preservare il filtro singolo già presente.
58. **[CODICE, TEST PENDENTI]** Omettere i parametri genere incompatibili con ricerca testuale.
59. **[CODICE, TEST PENDENTI]** Mostrare il riepilogo della combinazione attiva.
60. **[CODICE, TEST PENDENTI]** Salvare e ripristinare combinazioni di generi.

### Credenziali TMDB

61. **[CODICE, TEST PENDENTI]** Riutilizzare la chiave dal portachiavi nativo.
62. **[CODICE, TEST PENDENTI]** Non esporre chiavi al frontend.
63. **[CODICE, TEST PENDENTI]** Validare la chiave tramite endpoint configuration.
64. **[CODICE, TEST PENDENTI]** Distinguere chiave assente da chiave rifiutata.
65. **[CODICE, TEST PENDENTI]** Aprire impostazioni TMDB dal messaggio di errore.
66. [DA SVILUPPARE] Aggiornare la sessione dopo sostituzione chiave.
67. [DA SVILUPPARE] Invalidare cache associata a credenziale rimossa.
68. **[CODICE, TEST PENDENTI]** Mostrare stato autenticazione senza valore segreto.
69. [DA SVILUPPARE] Verificare rifiuto della chiave scaduta con mock.
70. **[CODICE, TEST PENDENTI]** Eliminare il secondo campo chiave quando la credenziale nativa è valida.

### Novità cinematografiche

71. [DA SVILUPPARE] Creare corsia uscite ultimi 7 giorni.
72. [DA SVILUPPARE] Creare corsia uscite ultimi 30 giorni.
73. [DA SVILUPPARE] Creare corsia film in arrivo.
74. **[CODICE, TEST PENDENTI]** Limitare le novità a date non future.
75. **[CODICE, TEST PENDENTI]** Mostrare date di uscita italiane quando disponibili.
76. **[CODICE, TEST PENDENTI]** Separare uscita cinema e digitale.
77. [DA SVILUPPARE] Filtrare anteprime da uscite effettive.
78. **[CODICE, TEST PENDENTI]** Mostrare data aggiornamento catalogo.
79. **[CODICE, TEST PENDENTI]** Aprire la scheda da una novità.
80. **[CODICE, TEST PENDENTI]** Testare cambio mese e cambio anno.

### Scoperta film

81. [DA SVILUPPARE] Filtrare intervallo di anni.
82. [DA SVILUPPARE] Filtrare decenni.
83. [DA SVILUPPARE] Filtrare durata minima.
84. [DA SVILUPPARE] Filtrare durata massima.
85. [DA SVILUPPARE] Filtrare paese di produzione.
86. [DA SVILUPPARE] Filtrare classificazione età quando nota.
87. [DA SVILUPPARE] Filtrare parole chiave tematiche.
88. [DA SVILUPPARE] Filtrare film con almeno una recensione.
89. [DA SVILUPPARE] Mostrare risultati con data non nota separatamente.
90. [DA SVILUPPARE] Validare intervalli e valori incompatibili.

### Scoperta serie

91. [DA SVILUPPARE] Filtrare anno inizio trasmissione.
92. [DA SVILUPPARE] Filtrare serie concluse.
93. [DA SVILUPPARE] Filtrare serie in corso.
94. **[CODICE, TEST PENDENTI]** Mostrare numero stagioni.
95. **[CODICE, TEST PENDENTI]** Mostrare numero episodi disponibili nei metadati.
96. **[CODICE, TEST PENDENTI]** Distinguere miniserie e serie regolari.
97. **[CODICE, TEST PENDENTI]** Mostrare prossimo episodio annunciato.
98. **[CODICE, TEST PENDENTI]** Mostrare ultimo episodio pubblicato.
99. [DA SVILUPPARE] Filtrare emittente ufficiale.
100. **[CODICE, TEST PENDENTI]** Indicare metadati di programmazione non disponibili.

### Home catalogo

101. [DA SVILUPPARE] Creare corsia film popolari.
102. [DA SVILUPPARE] Creare corsia serie popolari.
103. [DA SVILUPPARE] Creare corsia film più votati con soglia voti.
104. [DA SVILUPPARE] Creare corsia serie più votate con soglia voti.
105. [DA SVILUPPARE] Creare corsia film italiani per paese.
106. [DA SVILUPPARE] Creare corsia cinema classico.
107. [DA SVILUPPARE] Creare corsia documentari.
108. [DA SVILUPPARE] Creare corsia animazione.
109. [DA SVILUPPARE] Mostrare conteggio reale di ogni corsia.
110. [DA SVILUPPARE] Caricare corsie singolarmente quando richieste.

### Scheda film

111. **[CODICE, TEST PENDENTI]** Mostrare titolo localizzato e originale.
112. **[CODICE, TEST PENDENTI]** Mostrare sinossi completa espandibile.
113. **[CODICE, TEST PENDENTI]** Mostrare durata in minuti.
114. **[CODICE, TEST PENDENTI]** Mostrare regista.
115. **[CODICE, TEST PENDENTI]** Mostrare cast principale.
116. **[CODICE, TEST PENDENTI]** Mostrare paesi produzione.
117. **[CODICE, TEST PENDENTI]** Mostrare certificazione con paese.
118. **[CODICE, TEST PENDENTI]** Mostrare collezione o saga ufficiale.
119. **[CODICE, TEST PENDENTI]** Mostrare collegamento alla scheda TMDB.
120. **[CODICE, TEST PENDENTI]** Segnalare campi non disponibili.

### Scheda serie

121. **[CODICE, TEST PENDENTI]** Mostrare stato produzione.
122. **[CODICE, TEST PENDENTI]** Mostrare elenco stagioni.
123. **[CODICE, TEST PENDENTI]** Separare speciali da stagione uno.
124. **[CODICE, TEST PENDENTI]** Mostrare locandine delle stagioni.
125. **[CODICE, TEST PENDENTI]** Mostrare sinossi stagione.
126. **[CODICE, TEST PENDENTI]** Mostrare date prima e ultima puntata.
127. **[CODICE, TEST PENDENTI]** Mostrare numero episodi per stagione.
128. **[CODICE, TEST PENDENTI]** Mostrare creatori.
129. **[CODICE, TEST PENDENTI]** Mostrare cast serie.
130. **[CODICE, TEST PENDENTI]** Aprire episodi senza perdere la posizione nel catalogo.

### Scheda episodio

131. **[CODICE, TEST PENDENTI]** Mostrare numero stagione e puntata.
132. **[CODICE, TEST PENDENTI]** Mostrare titolo italiano quando presente.
133. [DA SVILUPPARE] Mostrare titolo originale in fallback.
134. **[CODICE, TEST PENDENTI]** Mostrare durata episodio.
135. **[CODICE, TEST PENDENTI]** Mostrare data trasmissione.
136. **[CODICE, TEST PENDENTI]** Mostrare trama con protezione spoiler.
137. **[CODICE, TEST PENDENTI]** Mostrare immagine episodio.
138. **[CODICE, TEST PENDENTI]** Segnalare episodio futuro.
139. [DA SVILUPPARE] Collegare episodio al file locale corrispondente.
140. **[CODICE, TEST PENDENTI]** Supportare episodi speciali con numerazione zero.

### Saghe

141. [DA SVILUPPARE] Raggruppare film per ID collezione.
142. [DA SVILUPPARE] Mostrare locandina saga.
143. [DA SVILUPPARE] Ordinare saga per data uscita.
144. [DA SVILUPPARE] Offrire ordinamento manuale di visione.
145. [DA SVILUPPARE] Indicare titoli non posseduti senza suggerire copie non autorizzate.
146. [DA SVILUPPARE] Separare remake dalla saga.
147. [DA SVILUPPARE] Mostrare conteggio posseduti.
148. [DA SVILUPPARE] Aprire saga da scheda film.
149. [DA SVILUPPARE] Memorizzare ordine personalizzato.
150. [DA SVILUPPARE] Esportare elenco saga come metadati.

### Persone

151. [DA SVILUPPARE] Aprire scheda regista.
152. [DA SVILUPPARE] Aprire scheda attore.
153. [DA SVILUPPARE] Mostrare foto ufficiale.
154. [DA SVILUPPARE] Mostrare filmografia film.
155. [DA SVILUPPARE] Mostrare filmografia serie.
156. [DA SVILUPPARE] Separare ruoli recitazione e regia.
157. [DA SVILUPPARE] Filtrare filmografia per anno.
158. [DA SVILUPPARE] Mostrare personaggio interpretato.
159. [DA SVILUPPARE] Gestire omonimie tramite ID persona.
160. [DA SVILUPPARE] Nascondere biografia assente invece di inventarla.

### Disponibilità legale

161. **[CODICE, TEST PENDENTI]** Mostrare provider autorizzati disponibili in Italia.
162. **[CODICE, TEST PENDENTI]** Separare abbonamento da noleggio e acquisto.
163. **[CODICE, TEST PENDENTI]** Separare servizi gratuiti autorizzati.
164. **[CODICE, TEST PENDENTI]** Mostrare paese di disponibilità.
165. **[CODICE, TEST PENDENTI]** Mostrare data ultimo controllo.
166. [DA SVILUPPARE] Aprire pagina ufficiale del provider.
167. **[CODICE, TEST PENDENTI]** Non dedurre disponibilità dalla sola presenza in TMDB.
168. **[CODICE, TEST PENDENTI]** Indicare se dati regionali sono mancanti.
169. **[CODICE, TEST PENDENTI]** Aggiornare disponibilità su richiesta.
170. **[CODICE, TEST PENDENTI]** Testare provider non più disponibile.

### Cataloghi esterni autorizzati

171. [DA SVILUPPARE] Importare CSV con intestazioni validate.
172. [DA SVILUPPARE] Importare JSON con schema dichiarato.
173. [DA SVILUPPARE] Importare file NFO locali.
174. [DA SVILUPPARE] Importare liste M3U di contenuti autorizzati come metadati.
175. [DA SVILUPPARE] Importare feed pubblici con licenza verificata.
176. [DA SVILUPPARE] Associare una fonte esplicita a ogni record.
177. [DA SVILUPPARE] Mostrare licenza quando fornita.
178. [DA SVILUPPARE] Disabilitare importatori con origine non autorizzata.
179. [DA SVILUPPARE] Importare senza scaricare il video.
180. [DA SVILUPPARE] Generare report di record accettati e scartati.

### Identità catalogo

181. [DA SVILUPPARE] Normalizzare ID IMDb con prefisso tt.
182. [DA SVILUPPARE] Validare ID TMDB numerici.
183. [DA SVILUPPARE] Separare namespace film e TV.
184. [DA SVILUPPARE] Unire alias con ID identico.
185. [DA SVILUPPARE] Mostrare potenziali duplicati senza ID.
186. [DA SVILUPPARE] Consentire unione manuale reversibile.
187. [DA SVILUPPARE] Conservare annotazioni nella fusione.
188. [DA SVILUPPARE] Registrare provenienza dei campi.
189. [DA SVILUPPARE] Separare remake con anno diverso.
190. [DA SVILUPPARE] Eseguire test contro collisioni di titoli omonimi.

### Lingue metadati

191. [DA SVILUPPARE] Richiedere italiano come lingua primaria.
192. [DA SVILUPPARE] Richiedere fallback inglese configurabile.
193. [DA SVILUPPARE] Indicare lingua effettiva della sinossi.
194. [DA SVILUPPARE] Preferire locandina italiana quando esiste.
195. [DA SVILUPPARE] Offrire locandina originale alternativa.
196. [DA SVILUPPARE] Memorizzare titolo internazionale distinto.
197. [DA SVILUPPARE] Normalizzare codici ISO delle lingue.
198. [DA SVILUPPARE] Tradurre etichette dei paesi.
199. [DA SVILUPPARE] Distinguere lingua originale da doppiaggio.
200. [DA SVILUPPARE] Testare titoli con alfabeti non latini.

### Paginazione catalogo

201. [DA SVILUPPARE] Caricare pagina senza cancellare quella precedente.
202. **[CODICE, TEST PENDENTI]** Accodare risultati con deduplicazione.
203. **[CODICE, TEST PENDENTI]** Mostrare limite ufficiale di pagine.
204. **[CODICE, TEST PENDENTI]** Offrire prima pagina.
205. **[CODICE, TEST PENDENTI]** Offrire ultima pagina consentita.
206. [DA SVILUPPARE] Ripristinare la pagina dopo dettaglio.
207. [DA SVILUPPARE] Saltare pagina vuota senza loop.
208. **[CODICE, TEST PENDENTI]** Mostrare totale riportato dal provider separato dai caricati.
209. [DA SVILUPPARE] Conservare filtri durante navigazione.
210. [DA SVILUPPARE] Annullare richiesta precedente quando si cambia pagina rapidamente.

### Preferenze esplorazione

211. **[CODICE, TEST PENDENTI]** Salvare tipo film o serie preferito.
212. **[CODICE, TEST PENDENTI]** Salvare dimensione locandina.
213. **[CODICE, TEST PENDENTI]** Salvare ordinamento preferito.
214. [DA SVILUPPARE] Salvare paese metadati.
215. **[CODICE, TEST PENDENTI]** Salvare anni preferiti.
216. **[CODICE, TEST PENDENTI]** Salvare soglia valutazione.
217. **[CODICE, TEST PENDENTI]** Salvare soglia numero voti.
218. **[CODICE, TEST PENDENTI]** Salvare lingua originale preferita.
219. [DA SVILUPPARE] Ripristinare default con un comando.
220. [DA SVILUPPARE] Esportare preferenze senza credenziali.

### Liste tematiche

221. [DA SVILUPPARE] Creare collezione manuale con nome.
222. [DA SVILUPPARE] Aggiungere titolo a più collezioni.
223. [DA SVILUPPARE] Rimuovere associazione senza rimuovere titolo.
224. [DA SVILUPPARE] Rinominare collezione.
225. [DA SVILUPPARE] Ordinare elementi manualmente.
226. [DA SVILUPPARE] Mostrare conteggio per collezione.
227. [DA SVILUPPARE] Generare collezione dinamica da filtri.
228. [DA SVILUPPARE] Esportare collezione come JSON.
229. [DA SVILUPPARE] Importare collezione con risoluzione ID.
230. [DA SVILUPPARE] Eliminare collezione con conferma.

### Calendario cinema

231. [DA SVILUPPARE] Visualizzare prossime uscite ufficiali.
232. [DA SVILUPPARE] Raggruppare per settimana.
233. [DA SVILUPPARE] Raggruppare per mese.
234. [DA SVILUPPARE] Filtrare calendario per film o serie.
235. [DA SVILUPPARE] Mostrare data locale senza errore di fuso.
236. [DA SVILUPPARE] Contrassegnare uscite già trascorse.
237. [DA SVILUPPARE] Aprire dettaglio dal calendario.
238. [DA SVILUPPARE] Esportare date selezionate in ICS.
239. [DA SVILUPPARE] Gestire cambi di data comunicati dal provider.
240. [DA SVILUPPARE] Non aggiungere eventi con data sconosciuta.

### Qualità del catalogo

241. [DA SVILUPPARE] Segnalare sinossi mancante.
242. [DA SVILUPPARE] Segnalare genere mancante.
243. [DA SVILUPPARE] Segnalare anno incongruente.
244. [DA SVILUPPARE] Segnalare poster non raggiungibile.
245. [DA SVILUPPARE] Segnalare schede senza ID.
246. [DA SVILUPPARE] Esportare elenco problemi.
247. [DA SVILUPPARE] Rieseguire aggiornamento metadati su selezione.
248. [DA SVILUPPARE] Mostrare confronto prima e dopo aggiornamento.
249. [DA SVILUPPARE] Accettare modifiche campo per campo.
250. [DA SVILUPPARE] Registrare data ultima verifica per scheda.

## Ricerca, fonti e torrent autorizzati — 200 interventi

### Ricerca titoli

251. [DA SVILUPPARE] Supportare ricerca per ID IMDb.
252. [DA SVILUPPARE] Supportare ricerca per ID TMDB.
253. [DA SVILUPPARE] Riconoscere URL ufficiali TMDB.
254. [DA SVILUPPARE] Riconoscere URL IMDb.
255. [DA SVILUPPARE] Riconoscere anno tra parentesi.
256. [DA SVILUPPARE] Separare ricerca film e serie a scelta.
257. [DA SVILUPPARE] Ricercare alias già presenti nei metadati.
258. [DA SVILUPPARE] Mostrare punteggio di corrispondenza spiegabile.
259. [DA SVILUPPARE] Richiedere conferma per omonimie.
260. [DA SVILUPPARE] Non selezionare automaticamente corrispondenze ambigue.

### Ricerca locale rapida

261. [DA SVILUPPARE] Indicizzare titoli della videoteca.
262. [DA SVILUPPARE] Indicizzare titoli originali locali.
263. [DA SVILUPPARE] Indicizzare alias locali.
264. [DA SVILUPPARE] Indicizzare anno.
265. [DA SVILUPPARE] Indicizzare ID ufficiali.
266. [DA SVILUPPARE] Ricercare con accenti omessi.
267. [DA SVILUPPARE] Ricercare con trattini omessi.
268. [DA SVILUPPARE] Ordinare risultati esatti prima dei parziali.
269. [DA SVILUPPARE] Mostrare evidenziazione della parola trovata.
270. [DA SVILUPPARE] Misurare latenza su 10000 titoli sintetici.

### Torrenti autorizzati

271. [DA SVILUPPARE] Integrare cataloghi ufficiali di file distribuiti via BitTorrent.
272. [DA SVILUPPARE] Verificare licenza dichiarata del file.
273. [DA SVILUPPARE] Mostrare origine ufficiale del torrent.
274. [DA SVILUPPARE] Distinguere metadati da disponibilità verificata.
275. [DA SVILUPPARE] Accettare magnet fornito manualmente dall'utente.
276. [DA SVILUPPARE] Accettare file torrent locale scelto dall'utente.
277. [DA SVILUPPARE] Validare struttura torrent prima di inviarlo al client.
278. [DA SVILUPPARE] Mostrare dimensione dichiarata.
279. [DA SVILUPPARE] Mostrare hash di verifica ufficiale quando esiste.
280. [DA SVILUPPARE] Eseguire prova con file di test distribuibile legalmente.

### Connettori fonti

281. [DA SVILUPPARE] Definire interfaccia comune con capacità dichiarate.
282. [DA SVILUPPARE] Separare capacità ricerca da capacità feed.
283. [DA SVILUPPARE] Verificare compatibilità API di ogni connettore.
284. [DA SVILUPPARE] Aggiungere registro di connettori autorizzati.
285. [DA SVILUPPARE] Mostrare versione del connettore.
286. [DA SVILUPPARE] Disattivare connettore incompatibile.
287. [DA SVILUPPARE] Consentire configurazione endpoint di un proprio archivio autorizzato.
288. [DA SVILUPPARE] Validare formato risposta prima di accettarla.
289. [DA SVILUPPARE] Isolare errori di un connettore dagli altri.
290. [DA SVILUPPARE] Documentare ogni connettore con fixture di test.

### Torznab personale

291. [DA SVILUPPARE] Validare URL configurato.
292. [DA SVILUPPARE] Rifiutare schemi non HTTP e HTTPS.
293. [DA SVILUPPARE] Segnalare uso HTTP fuori loopback.
294. [DA SVILUPPARE] Testare caps senza ricerca di contenuti.
295. [DA SVILUPPARE] Mostrare categorie dichiarate dall'istanza.
296. [DA SVILUPPARE] Mostrare versione protocollo dichiarata.
297. [DA SVILUPPARE] Mostrare errore autenticazione distinto.
298. [DA SVILUPPARE] Rimuovere chiave dalla memoria del form dopo salvataggio.
299. [DA SVILUPPARE] Verificare riconnessione dopo riavvio.
300. [DA SVILUPPARE] Non esportare credenziali nella diagnostica.

### Stato motori

301. [DA SVILUPPARE] Mostrare ultima risposta positiva per fonte.
302. [DA SVILUPPARE] Mostrare durata dell'ultimo controllo.
303. [DA SVILUPPARE] Mostrare timeout separato da errore DNS.
304. [DA SVILUPPARE] Mostrare errore TLS separato da HTTP.
305. [DA SVILUPPARE] Mostrare HTTP 401 separato da 403.
306. [DA SVILUPPARE] Mostrare HTTP 429 con eventuale Retry-After.
307. [DA SVILUPPARE] Mostrare fonte non supportata separata da fonte disattivata.
308. [DA SVILUPPARE] Mostrare capacità della fonte.
309. [DA SVILUPPARE] Indicare quando una verifica non è mai avvenuta.
310. [DA SVILUPPARE] Esportare report sanitizzato di stato.

### Controllo fonti

311. [DA SVILUPPARE] Eseguire test connessione su singola fonte.
312. [DA SVILUPPARE] Annullare test in esecuzione.
313. [DA SVILUPPARE] Evitare controlli simultanei duplicati.
314. [DA SVILUPPARE] Limitare parallelismo controlli.
315. [DA SVILUPPARE] Impostare timeout di connessione.
316. [DA SVILUPPARE] Impostare timeout lettura.
317. [DA SVILUPPARE] Rispettare indicazioni Retry-After.
318. [DA SVILUPPARE] Non ripetere automaticamente errori di autenticazione.
319. [DA SVILUPPARE] Permettere verifica manuale dopo correzione impostazioni.
320. [DA SVILUPPARE] Misurare percentuale controlli completati su fixture.

### Diagnostica rete

321. [DA SVILUPPARE] Rilevare assenza di connessione prima di una richiesta.
322. [DA SVILUPPARE] Distinguere DNS irrisolto da host irraggiungibile.
323. [DA SVILUPPARE] Mostrare stato proxy senza password.
324. [DA SVILUPPARE] Mostrare supporto IPv4 e IPv6.
325. [DA SVILUPPARE] Mostrare data sistema se influisce sui certificati.
326. [DA SVILUPPARE] Controllare catena TLS senza disattivare verifica.
327. [DA SVILUPPARE] Indicare errore di certificato scaduto.
328. [DA SVILUPPARE] Indicare errore hostname certificato.
329. [DA SVILUPPARE] Esportare esiti senza IP privati.
330. [DA SVILUPPARE] Testare scenari di rete simulati.

### Risultati trasparenti

331. [DA SVILUPPARE] Separare zero risultati da zero fonti rispondenti.
332. [DA SVILUPPARE] Mostrare conteggio per fonte.
333. [DA SVILUPPARE] Mostrare conteggio righe scartate con motivo.
334. [DA SVILUPPARE] Mostrare risultati non ancora verificati distinti.
335. [DA SVILUPPARE] Mostrare ora di ricezione.
336. [DA SVILUPPARE] Indicare risultati provenienti da cache.
337. [DA SVILUPPARE] Marcare risultati con metadati incompleti.
338. [DA SVILUPPARE] Mostrare errore parziale senza svuotare righe valide.
339. [DA SVILUPPARE] Mantenere risultato selezionato al refresh.
340. [DA SVILUPPARE] Mostrare filtri che hanno nascosto tutte le righe.

### Qualità file locali

341. [DA SVILUPPARE] Leggere risoluzione effettiva con MediaInfo o ffprobe.
342. [DA SVILUPPARE] Leggere codec video effettivo.
343. [DA SVILUPPARE] Leggere bitrate effettivo.
344. [DA SVILUPPARE] Leggere HDR effettivo.
345. [DA SVILUPPARE] Leggere codec audio effettivo.
346. [DA SVILUPPARE] Leggere canali audio effettivi.
347. [DA SVILUPPARE] Leggere lingue audio effettive.
348. [DA SVILUPPARE] Leggere sottotitoli incorporati.
349. [DA SVILUPPARE] Mostrare metadati mancanti senza indovinare.
350. [DA SVILUPPARE] Confrontare nome del file e informazioni reali.

### Lingua audio

351. [DA SVILUPPARE] Riconoscere codice ISO 639-1 dai file locali.
352. [DA SVILUPPARE] Riconoscere codice ISO 639-2 dai file locali.
353. [DA SVILUPPARE] Distinguere traccia italiana da sottotitoli italiani.
354. [DA SVILUPPARE] Distinguere lingua sconosciuta da assente.
355. [DA SVILUPPARE] Mostrare traccia audio predefinita.
356. [DA SVILUPPARE] Mostrare numero tracce audio.
357. [DA SVILUPPARE] Filtrare videoteca per audio italiano verificato.
358. [DA SVILUPPARE] Mostrare indicazioni dal nome separate da dati tecnici.
359. [DA SVILUPPARE] Non trattare MULTI come prova audio italiana.
360. [DA SVILUPPARE] Testare file sintetici multitraccia.

### Filtri risultati

361. [DA SVILUPPARE] Filtrare contenuti autorizzati per dimensione dichiarata.
362. [DA SVILUPPARE] Filtrare risultati privi di hash quando richiesto.
363. [DA SVILUPPARE] Filtrare risultati con licenza nota.
364. [DA SVILUPPARE] Filtrare risultati per data pubblicazione dichiarata.
365. [DA SVILUPPARE] Filtrare per origine ufficiale.
366. [DA SVILUPPARE] Consentire reset individuale dei filtri.
367. [DA SVILUPPARE] Mostrare conteggio prima e dopo filtri.
368. [DA SVILUPPARE] Salvare filtri non sensibili.
369. [DA SVILUPPARE] Mostrare differenza tra assenza di metadati e filtro negativo.
370. [DA SVILUPPARE] Testare combinazione di filtri su fixture legali.

### Deduplicazione file

371. [DA SVILUPPARE] Normalizzare hash esadecimali.
372. [DA SVILUPPARE] Riconoscere hash identici in rappresentazioni consentite.
373. [DA SVILUPPARE] Non unire file con hash diversi solo per titolo.
374. [DA SVILUPPARE] Registrare origine dei risultati duplicati.
375. [DA SVILUPPARE] Gestire nome mancante.
376. [DA SVILUPPARE] Gestire dimensione mancante.
377. [DA SVILUPPARE] Segnalare conflitti di dimensione sullo stesso hash.
378. [DA SVILUPPARE] Preferire metadati con provenienza verificata.
379. [DA SVILUPPARE] Testare ordine di arrivo inverso.
380. [DA SVILUPPARE] Non perdere una fonte durante aggiornamento risultato.

### Sessioni ricerca

381. [DA SVILUPPARE] Annullare una ricerca quando si chiude pagina.
382. [DA SVILUPPARE] Annullare richieste se cambia tipo di contenuto.
383. [DA SVILUPPARE] Usare ID sessione per scartare risposte obsolete.
384. [DA SVILUPPARE] Impedire risultati di una ricerca precedente nella nuova.
385. [DA SVILUPPARE] Mantenere parametri della sessione corrente.
386. [DA SVILUPPARE] Mostrare stato completato solo a fine sessione.
387. [DA SVILUPPARE] Riconciliare risposte parziali senza duplicati.
388. [DA SVILUPPARE] Limitare numero di sessioni contemporanee.
389. [DA SVILUPPARE] Offrire riapertura di ricerca locale recente.
390. [DA SVILUPPARE] Cancellare cronologia su richiesta.

### Affidabilità API

391. [DA SVILUPPARE] Validare JSON di risposta tramite schema.
392. [DA SVILUPPARE] Imporre dimensione massima risposta.
393. [DA SVILUPPARE] Gestire campi nullabili.
394. [DA SVILUPPARE] Gestire campo numerico con tipo imprevisto.
395. [DA SVILUPPARE] Ignorare proprietà sconosciute non necessarie.
396. [DA SVILUPPARE] Distinguere risposta vuota da risposta malformata.
397. [DA SVILUPPARE] Gestire HTML di errore senza eseguirlo.
398. [DA SVILUPPARE] Impedire redirect verso host non autorizzato.
399. [DA SVILUPPARE] Testare HTTP 500 con mock.
400. [DA SVILUPPARE] Testare disconnessione a metà risposta.

### Client torrent autorizzati

401. [DA SVILUPPARE] Mostrare client configurato e stato connessione.
402. [DA SVILUPPARE] Validare presenza client prima di inviare file scelti.
403. [DA SVILUPPARE] Richiedere conferma prima di inviare un magnet manuale.
404. [DA SVILUPPARE] Mostrare destinazione download prima della conferma.
405. [DA SVILUPPARE] Distinguere richiesta inviata da download avviato.
406. [DA SVILUPPARE] Distinguere download terminato da file verificato.
407. [DA SVILUPPARE] Riconciliare file concluso solo dopo controllo disco.
408. [DA SVILUPPARE] Gestire client non avviato senza perdita dati.
409. [DA SVILUPPARE] Consentire rimozione associazione senza cancellare file.
410. [DA SVILUPPARE] Testare client con torrent di distribuzione libera.

### Importazione download locali

411. [DA SVILUPPARE] Rilevare file completato nella cartella autorizzata.
412. [DA SVILUPPARE] Ignorare file temporaneo o incompleto.
413. [DA SVILUPPARE] Controllare estensione supportata.
414. [DA SVILUPPARE] Attendere stabilità dimensione prima della scansione.
415. [DA SVILUPPARE] Mostrare proposta di associazione titolo.
416. [DA SVILUPPARE] Richiedere conferma per associazione ambigua.
417. [DA SVILUPPARE] Non spostare file senza autorizzazione.
418. [DA SVILUPPARE] Rispettare file bloccato dal client.
419. [DA SVILUPPARE] Evitare importazione duplicata al riavvio.
420. [DA SVILUPPARE] Mostrare log importazione sanitizzato.

### Report problemi fonti

421. [DA SVILUPPARE] Raggruppare errori per tipo.
422. [DA SVILUPPARE] Raggruppare errori per fonte.
423. [DA SVILUPPARE] Mostrare contatori per giorno locale.
424. [DA SVILUPPARE] Distinguere guasti persistenti da occasionali.
425. [DA SVILUPPARE] Offrire copia report senza token.
426. [DA SVILUPPARE] Nascondere query personali nel report.
427. [DA SVILUPPARE] Nascondere URL con parametri sensibili.
428. [DA SVILUPPARE] Offrire esportazione JSON strutturata.
429. [DA SVILUPPARE] Testare sanitizzazione con segreti fittizi.
430. [DA SVILUPPARE] Mostrare data inizio e fine report.

### Test motori

431. [DA SVILUPPARE] Creare fixture risultato singolo autorizzato.
432. [DA SVILUPPARE] Creare fixture risposta senza risultati.
433. [DA SVILUPPARE] Creare fixture duplicati.
434. [DA SVILUPPARE] Creare fixture risultato incompleto.
435. [DA SVILUPPARE] Creare fixture timeout.
436. [DA SVILUPPARE] Creare fixture HTTP 429.
437. [DA SVILUPPARE] Creare fixture errore autenticazione.
438. [DA SVILUPPARE] Creare fixture risposta malformata.
439. [DA SVILUPPARE] Creare fixture annullamento.
440. [DA SVILUPPARE] Eseguire suite senza contattare siti esterni.

### Controllo provenienza

441. [DA SVILUPPARE] Registrare fonte metadati e fonte file separatamente.
442. [DA SVILUPPARE] Mostrare licenza del contenuto ove nota.
443. [DA SVILUPPARE] Non mostrare badge verificato senza verifica effettiva.
444. [DA SVILUPPARE] Mostrare collegamento ufficiale della licenza.
445. [DA SVILUPPARE] Segnalare licenza sconosciuta senza dedurre autorizzazione.
446. [DA SVILUPPARE] Consentire annotazione personale sulla provenienza.
447. [DA SVILUPPARE] Esportare provenienza nei backup.
448. [DA SVILUPPARE] Non importare link di riproduzione non autorizzati.
449. [DA SVILUPPARE] Rifiutare importatori che richiedono elusione di protezioni.
450. [DA SVILUPPARE] Verificare che un feed di test conservi la provenienza.

## Videoteca e riproduzione — 140 interventi

### Scansione videoteca

451. [DA SVILUPPARE] Scansione incrementale per timestamp e dimensione.
452. [DA SVILUPPARE] Scansione manuale completa.
453. [DA SVILUPPARE] Escludere cartelle temporanee.
454. [DA SVILUPPARE] Escludere cartelle configurate.
455. [DA SVILUPPARE] Mostrare progresso per directory.
456. [DA SVILUPPARE] Annullare scansione senza corrompere indice.
457. [DA SVILUPPARE] Evitare loop con junction.
458. [DA SVILUPPARE] Gestire file nascosto secondo preferenza.
459. [DA SVILUPPARE] Gestire percorso con caratteri Unicode.
460. [DA SVILUPPARE] Mostrare motivo file ignorato.

### File locali

461. [DA SVILUPPARE] Rilevare spostamento tramite identità file quando possibile.
462. [DA SVILUPPARE] Rilevare rinomina senza duplicare scheda.
463. [DA SVILUPPARE] Rilevare file mancante.
464. [DA SVILUPPARE] Distinguere disco scollegato da file cancellato.
465. [DA SVILUPPARE] Verificare esistenza al momento della riproduzione.
466. [DA SVILUPPARE] Mostrare percorso copiabile.
467. [DA SVILUPPARE] Aprire cartella contenente file.
468. [DA SVILUPPARE] Consentire aggiornamento percorso con selettore nativo.
469. [DA SVILUPPARE] Non cancellare schede su un singolo errore di disco.
470. [DA SVILUPPARE] Aggiornare dimensione dopo sostituzione file.

### Associazione film

471. [DA SVILUPPARE] Leggere NFO prima di interrogare provider.
472. [DA SVILUPPARE] Associare ID esplicito da nome cartella.
473. [DA SVILUPPARE] Associare anno da nome file.
474. [DA SVILUPPARE] Offrire confronto fra tre candidati.
475. [DA SVILUPPARE] Consentire correzione manuale ID.
476. [DA SVILUPPARE] Conservare modifica manuale a scansione successiva.
477. [DA SVILUPPARE] Mostrare differenze di anno tra candidati.
478. [DA SVILUPPARE] Segnalare file non associato.
479. [DA SVILUPPARE] Consentire associazione senza rete.
480. [DA SVILUPPARE] Testare titoli omonimi con anno differente.

### Associazione serie

481. [DA SVILUPPARE] Riconoscere S01E02.
482. [DA SVILUPPARE] Riconoscere episodi 1x02.
483. [DA SVILUPPARE] Riconoscere file multi episodio.
484. [DA SVILUPPARE] Gestire stagione zero.
485. [DA SVILUPPARE] Supportare numerazione assoluta con mappatura manuale.
486. [DA SVILUPPARE] Rilevare file episodio duplicato.
487. [DA SVILUPPARE] Mostrare stagioni con episodi mancanti.
488. [DA SVILUPPARE] Mostrare puntate future separate.
489. [DA SVILUPPARE] Conservare mappatura manuale.
490. [DA SVILUPPARE] Testare serie con stagioni non consecutive.

### Versioni del film

491. [DA SVILUPPARE] Raggruppare versioni dello stesso ID.
492. [DA SVILUPPARE] Mostrare edizione cinematografica.
493. [DA SVILUPPARE] Mostrare edizione estesa quando identificata.
494. [DA SVILUPPARE] Mostrare lingua e risoluzione di ogni file.
495. [DA SVILUPPARE] Consentire scelta versione predefinita.
496. [DA SVILUPPARE] Confrontare durata tra copie.
497. [DA SVILUPPARE] Confrontare dimensione tra copie.
498. [DA SVILUPPARE] Mostrare percorso per ogni copia.
499. [DA SVILUPPARE] Rimuovere associazione di una copia senza toccare le altre.
500. [DA SVILUPPARE] Testare due edizioni dello stesso titolo.

### Stato visione locale

501. [DA SVILUPPARE] Salvare stato visto per file effettivo.
502. [DA SVILUPPARE] Propagare stato episodio alla serie con regole esplicite.
503. [DA SVILUPPARE] Salvare progresso in secondi.
504. [DA SVILUPPARE] Mostrare durata e percentuale vista.
505. [DA SVILUPPARE] Offrire riprendi riproduzione.
506. [DA SVILUPPARE] Marcare visto manualmente.
507. [DA SVILUPPARE] Marcare non visto manualmente.
508. [DA SVILUPPARE] Non confondere catalogo online e file posseduti.
509. [DA SVILUPPARE] Importare stato visione da backup.
510. [DA SVILUPPARE] Conservare progresso dopo rinomina.

### Valutazioni personali

511. [DA SVILUPPARE] Collegare voto a ID film locale.
512. [DA SVILUPPARE] Collegare voto a ID serie locale.
513. [DA SVILUPPARE] Supportare voto 1–5 con tastiera.
514. [DA SVILUPPARE] Separare voto personale da voto TMDB.
515. [DA SVILUPPARE] Offrire annullamento modifica voto.
516. [DA SVILUPPARE] Mostrare media personale per collezione.
517. [DA SVILUPPARE] Ordinare videoteca per voto personale.
518. [DA SVILUPPARE] Esportare voti con ID e timestamp.
519. [DA SVILUPPARE] Riconciliare conflitti tra backup.
520. [DA SVILUPPARE] Non sovrascrivere voto con scraping.

### Riproduzione

521. [DA SVILUPPARE] Aprire player predefinito Windows.
522. [DA SVILUPPARE] Offrire scelta player installato.
523. [DA SVILUPPARE] Validare eseguibile selezionato.
524. [DA SVILUPPARE] Passare argomenti senza concatenazione shell.
525. [DA SVILUPPARE] Gestire percorso con spazi.
526. [DA SVILUPPARE] Gestire video non supportato.
527. [DA SVILUPPARE] Mostrare errore apertura file.
528. [DA SVILUPPARE] Non avviare eseguibili importati come media.
529. [DA SVILUPPARE] Testare riproduzione con file campione libero.
530. [DA SVILUPPARE] Gestire chiusura player senza crash.

### Audio e sottotitoli

531. [DA SVILUPPARE] Mostrare elenco tracce nel dettaglio locale.
532. [DA SVILUPPARE] Mostrare lingua sottotitoli esterni.
533. [DA SVILUPPARE] Riconoscere file SRT adiacente.
534. [DA SVILUPPARE] Riconoscere file ASS adiacente.
535. [DA SVILUPPARE] Riconoscere file VTT adiacente.
536. [DA SVILUPPARE] Mostrare sottotitoli forzati quando identificati.
537. [DA SVILUPPARE] Aprire cartella sottotitoli.
538. [DA SVILUPPARE] Consentire preferenza traccia audio locale.
539. [DA SVILUPPARE] Consentire preferenza sottotitoli locali.
540. [DA SVILUPPARE] Non modificare file media per cambiare preferenze.

### Locandine locali

541. [DA SVILUPPARE] Importare poster locale senza rete.
542. [DA SVILUPPARE] Importare fanart locale.
543. [DA SVILUPPARE] Mostrare fallback grafico coerente.
544. [DA SVILUPPARE] Validare formato immagine.
545. [DA SVILUPPARE] Limitare dimensione immagine.
546. [DA SVILUPPARE] Rigenerare miniatura su modifica.
547. [DA SVILUPPARE] Mostrare origine poster.
548. [DA SVILUPPARE] Consentire sostituzione poster manuale.
549. [DA SVILUPPARE] Ripristinare poster precedente.
550. [DA SVILUPPARE] Evitare riscrittura poster manuale dopo refresh.

### Spazio disco

551. [DA SVILUPPARE] Mostrare spazio libero delle unità monitorate.
552. [DA SVILUPPARE] Mostrare dimensione totale videoteca.
553. [DA SVILUPPARE] Mostrare dimensione per cartella.
554. [DA SVILUPPARE] Mostrare file più grandi.
555. [DA SVILUPPARE] Distinguere dimensione logica da dimensione effettiva quando nota.
556. [DA SVILUPPARE] Mostrare spazio occupato dalla cache.
557. [DA SVILUPPARE] Mostrare avviso soglia spazio configurabile.
558. [DA SVILUPPARE] Esportare report spazio senza percorsi personali.
559. [DA SVILUPPARE] Non cancellare file per liberare spazio automaticamente.
560. [DA SVILUPPARE] Verificare disco rimovibile assente.

### Rinominazione sicura

561. [DA SVILUPPARE] Mostrare anteprima nomi prima di applicare.
562. [DA SVILUPPARE] Rifiutare caratteri Windows non validi.
563. [DA SVILUPPARE] Rilevare collisioni destinazione.
564. [DA SVILUPPARE] Preservare estensione.
565. [DA SVILUPPARE] Preservare file sottotitoli associati.
566. [DA SVILUPPARE] Rispettare file bloccati.
567. [DA SVILUPPARE] Mostrare operazioni non riuscite.
568. [DA SVILUPPARE] Offrire undo registrato.
569. [DA SVILUPPARE] Verificare destinazione dopo spostamento.
570. [DA SVILUPPARE] Testare rollback con collisione simulata.

### Backup videoteca

571. [DA SVILUPPARE] Esportare indice locale con versione schema.
572. [DA SVILUPPARE] Esportare associazioni e rating.
573. [DA SVILUPPARE] Esportare stato visione.
574. [DA SVILUPPARE] Esportare preferenze non sensibili.
575. [DA SVILUPPARE] Generare checksum backup.
576. [DA SVILUPPARE] Validare backup prima di importare.
577. [DA SVILUPPARE] Mostrare anteprima differenze.
578. [DA SVILUPPARE] Consentire ripristino selettivo.
579. [DA SVILUPPARE] Conservare copia prima di migrazione.
580. [DA SVILUPPARE] Testare ripristino su directory temporanea.

### Integrazioni media server

581. [DA SVILUPPARE] Esportare NFO compatibile Kodi.
582. [DA SVILUPPARE] Esportare NFO compatibile Jellyfin.
583. [DA SVILUPPARE] Esportare NFO compatibile Emby.
584. [DA SVILUPPARE] Validare XML e caratteri speciali.
585. [DA SVILUPPARE] Conservare tag sconosciuti già esistenti.
586. [DA SVILUPPARE] Mostrare differenze NFO prima di scrivere.
587. [DA SVILUPPARE] Non sovrascrivere file manuali senza conferma.
588. [DA SVILUPPARE] Supportare poster naming configurabile.
589. [DA SVILUPPARE] Supportare fanart naming configurabile.
590. [DA SVILUPPARE] Testare fixture di compatibilità.

## Interfaccia e personalizzazione — 80 interventi

### Navigazione

591. [DA SVILUPPARE] Mantenere layout originale della shell.
592. [DA SVILUPPARE] Aggiungere breadcrumb per schede catalogo.
593. [DA SVILUPPARE] Conservare posizione scroll al ritorno.
594. [DA SVILUPPARE] Conservare filtro quando si apre dettaglio.
595. [DA SVILUPPARE] Offrire scorciatoia ritorno alla vista precedente.
596. [DA SVILUPPARE] Gestire avanti e indietro coerentemente.
597. [DA SVILUPPARE] Mostrare sezione attiva.
598. [DA SVILUPPARE] Ridurre clic per passare film a serie.
599. [DA SVILUPPARE] Supportare apertura dettagli da tastiera.
600. [DA SVILUPPARE] Evitare perdita selezione dopo refresh.

### Accessibilità

601. [DA SVILUPPARE] Associare label ai campi senza etichetta.
602. [DA SVILUPPARE] Rendere focus tastiera visibile.
603. [DA SVILUPPARE] Rendere ordine tab logico.
604. [DA SVILUPPARE] Supportare Escape per chiudere pannelli.
605. [DA SVILUPPARE] Supportare Enter nei form.
606. [DA SVILUPPARE] Annunciare caricamento con aria-busy.
607. [DA SVILUPPARE] Annunciare errore con aria-live.
608. [DA SVILUPPARE] Aggiungere testo alternativo alle locandine.
609. [DA SVILUPPARE] Verificare contrasto testo secondario.
610. [DA SVILUPPARE] Testare navigazione senza mouse.

### Layout adattivo

611. [DA SVILUPPARE] Supportare finestra minima dichiarata.
612. [DA SVILUPPARE] Evitare sovrapposizione filtri in larghezza ridotta.
613. [DA SVILUPPARE] Consentire scroll verticale pannello.
614. [DA SVILUPPARE] Evitare scroll orizzontale indesiderato.
615. [DA SVILUPPARE] Mostrare menu overflow per azioni secondarie.
616. [DA SVILUPPARE] Ridimensionare griglia per larghezza disponibile.
617. [DA SVILUPPARE] Gestire zoom Windows 125 percento.
618. [DA SVILUPPARE] Gestire zoom Windows 150 percento.
619. [DA SVILUPPARE] Gestire monitor ad alta densità.
620. [DA SVILUPPARE] Verificare finestra su monitor secondario.

### Dettagli e filtri

621. [DA SVILUPPARE] Mostrare chip dei filtri applicati.
622. [DA SVILUPPARE] Consentire rimozione singolo chip.
623. [DA SVILUPPARE] Mostrare numero filtri attivi.
624. [DA SVILUPPARE] Collassare filtri avanzati.
625. [DA SVILUPPARE] Offrire comando reset contestuale.
626. [DA SVILUPPARE] Mostrare motivi di disabilitazione controlli.
627. [DA SVILUPPARE] Conservare stato pannello aperto.
628. [DA SVILUPPARE] Non nascondere risultati senza spiegazione.
629. [DA SVILUPPARE] Mostrare campo input non valido vicino al campo.
630. [DA SVILUPPARE] Testare filtri con zero risultati.

### Traduzione UI

631. [DA SVILUPPARE] Tradurre navigazione residua.
632. [DA SVILUPPARE] Tradurre impostazioni provider residue.
633. [DA SVILUPPARE] Tradurre impostazioni media residue.
634. [DA SVILUPPARE] Tradurre messaggi aggiornamento residui.
635. [DA SVILUPPARE] Tradurre schermata iniziale residua.
636. [DA SVILUPPARE] Tradurre schermate errori residue.
637. [DA SVILUPPARE] Tradurre tooltip residui.
638. [DA SVILUPPARE] Tradurre testi di accessibilità residui.
639. [DA SVILUPPARE] Tradurre messaggi di stato residui.
640. [DA SVILUPPARE] Generare report chiavi mancanti rispetto alla base.

### Formati italiani

641. [DA SVILUPPARE] Usare data italiana gg/mm/aaaa.
642. [DA SVILUPPARE] Usare separatore decimale italiano.
643. [DA SVILUPPARE] Usare separatore migliaia italiano.
644. [DA SVILUPPARE] Mostrare orari 24 ore.
645. [DA SVILUPPARE] Tradurre unità di tempo relative.
646. [DA SVILUPPARE] Mostrare byte in unità coerenti.
647. [DA SVILUPPARE] Formattare voti con una cifra decimale.
648. [DA SVILUPPARE] Ordinare parole con collator italiano.
649. [DA SVILUPPARE] Gestire plurali ICU italiani.
650. [DA SVILUPPARE] Testare valori zero uno e molti.

### Notifiche

651. [DA SVILUPPARE] Mostrare conferma salvataggio locale.
652. [DA SVILUPPARE] Mostrare errore salvataggio persistente.
653. [DA SVILUPPARE] Distinguere operazione annullata da fallita.
654. [DA SVILUPPARE] Non ripetere identiche notifiche di polling.
655. [DA SVILUPPARE] Consentire chiusura manuale.
656. [DA SVILUPPARE] Mostrare azione di recupero pertinente.
657. [DA SVILUPPARE] Mostrare dettaglio tecnico espandibile.
658. [DA SVILUPPARE] Non includere segreti nelle notifiche.
659. [DA SVILUPPARE] Annunciare aggiornamento disponibile una volta per versione.
660. [DA SVILUPPARE] Testare coda notifiche concorrenti.

### Preferenze grafiche

661. [DA SVILUPPARE] Salvare dimensione schede per vista.
662. [DA SVILUPPARE] Salvare densità elenco locale.
663. [DA SVILUPPARE] Salvare larghezza colonne tabella.
664. [DA SVILUPPARE] Salvare ordinamento colonne per vista.
665. [DA SVILUPPARE] Salvare finestra massimizzata.
666. [DA SVILUPPARE] Ripristinare posizione finestra valida.
667. [DA SVILUPPARE] Consentire tema originale senza modifiche.
668. [DA SVILUPPARE] Rispettare riduzione animazioni di sistema.
669. [DA SVILUPPARE] Ripristinare default grafici senza cancellare dati.
670. [DA SVILUPPARE] Esportare solo preferenze grafiche.

## Prestazioni, sicurezza e affidabilità — 100 interventi

### Database catalogo

671. [DA SVILUPPARE] Sostituire localStorage con database dedicato.
672. [DA SVILUPPARE] Definire schema versione uno.
673. [DA SVILUPPARE] Migrare dati esistenti in transazione.
674. [DA SVILUPPARE] Conservare copia sorgente durante migrazione.
675. [DA SVILUPPARE] Creare indice su tipo e ID TMDB.
676. [DA SVILUPPARE] Creare indice su anno.
677. [DA SVILUPPARE] Creare indice su titolo normalizzato.
678. [DA SVILUPPARE] Impedire duplicati con vincolo univoco.
679. [DA SVILUPPARE] Verificare integrità prima di apertura.
680. [DA SVILUPPARE] Gestire rollback se migrazione fallisce.

### Cache metadati

681. [DA SVILUPPARE] Definire TTL per dettagli film.
682. [DA SVILUPPARE] Definire TTL per dettagli serie.
683. [DA SVILUPPARE] Definire TTL per generi.
684. [DA SVILUPPARE] Definire TTL per pagine catalogo.
685. [DA SVILUPPARE] Separare cache per lingua.
686. [DA SVILUPPARE] Separare cache per parametri filtro.
687. [DA SVILUPPARE] Limitare dimensione cache.
688. [DA SVILUPPARE] Rimuovere elementi meno recenti.
689. [DA SVILUPPARE] Mostrare cache scaduta come tale.
690. [DA SVILUPPARE] Offrire refresh che ignora cache.

### Cache immagini

691. [DA SVILUPPARE] Caricare miniatura invece di poster originale per griglia.
692. [DA SVILUPPARE] Scaricare immagini solo quando necessarie.
693. [DA SVILUPPARE] Limitare richieste contemporanee.
694. [DA SVILUPPARE] Memorizzare etag quando fornito.
695. [DA SVILUPPARE] Riusare immagine già presente.
696. [DA SVILUPPARE] Gestire risposta immagine 404.
697. [DA SVILUPPARE] Evitare richieste ripetute su immagine fallita.
698. [DA SVILUPPARE] Rimuovere cache immagini non usate.
699. [DA SVILUPPARE] Mostrare spazio cache immagini.
700. [DA SVILUPPARE] Testare offline con locandine già in cache.

### Prestazioni UI

701. [DA SVILUPPARE] Virtualizzare elenchi di 10000 elementi.
702. [DA SVILUPPARE] Misurare tempo prima schermata.
703. [DA SVILUPPARE] Ridurre rendering schede fuori viewport.
704. [DA SVILUPPARE] Memoizzare filtri costosi.
705. [DA SVILUPPARE] Evitare ordinamenti ripetuti senza modifica.
706. [DA SVILUPPARE] Debounce input ricerca locale.
707. [DA SVILUPPARE] Spostare elaborazione import grande fuori thread UI.
708. [DA SVILUPPARE] Limitare aggiornamenti progresso.
709. [DA SVILUPPARE] Misurare memoria con libreria sintetica grande.
710. [DA SVILUPPARE] Confrontare misure con baseline 1.7.5.

### Prestazioni backend

711. [DA SVILUPPARE] Limitare numero task simultanei.
712. [DA SVILUPPARE] Riutilizzare client HTTP per origine.
713. [DA SVILUPPARE] Limitare pool connessioni.
714. [DA SVILUPPARE] Impostare deadline per operazioni aggregate.
715. [DA SVILUPPARE] Annullare job abbandonati.
716. [DA SVILUPPARE] Limitare code in memoria.
717. [DA SVILUPPARE] Gestire backpressure senza perdita dei dati salvati.
718. [DA SVILUPPARE] Profilare query database lente.
719. [DA SVILUPPARE] Misurare utilizzo CPU in idle.
720. [DA SVILUPPARE] Evitare polling quando pagina non visibile.

### Sicurezza credenziali

721. [DA SVILUPPARE] Salvare segreti nel portachiavi sistema.
722. [DA SVILUPPARE] Non registrare segreti nei log.
723. [DA SVILUPPARE] Redigere header Authorization nei report.
724. [DA SVILUPPARE] Redigere parametri api_key nelle URL.
725. [DA SVILUPPARE] Validare origine prima di aggiungere credenziali.
726. [DA SVILUPPARE] Non inviare credenziali a redirect.
727. [DA SVILUPPARE] Limitare lifetime del token temporaneo.
728. [DA SVILUPPARE] Svuotare token quando si chiude vista.
729. [DA SVILUPPARE] Testare credenziali fittizie nei log.
730. [DA SVILUPPARE] Mostrare stato presenza senza visualizzare valore.

### Sicurezza contenuti

731. [DA SVILUPPARE] Validare JSON importato prima di renderizzarlo.
732. [DA SVILUPPARE] Renderizzare trama come testo non HTML.
733. [DA SVILUPPARE] Rifiutare URL javascript.
734. [DA SVILUPPARE] Rifiutare URL file esterni nelle locandine remote.
735. [DA SVILUPPARE] Limitare URL immagini a origini autorizzate.
736. [DA SVILUPPARE] Rifiutare path traversal negli import.
737. [DA SVILUPPARE] Limitare profondità strutture JSON.
738. [DA SVILUPPARE] Limitare numero record import.
739. [DA SVILUPPARE] Limitare dimensione singola stringa.
740. [DA SVILUPPARE] Testare payload HTML e JSON malformati.

### Sicurezza rete

741. [DA SVILUPPARE] Mantenere verifica certificati TLS.
742. [DA SVILUPPARE] Impedire disattivazione TLS in produzione.
743. [DA SVILUPPARE] Rifiutare downgrade HTTPS verso HTTP.
744. [DA SVILUPPARE] Gestire proxy tramite impostazioni esplicite.
745. [DA SVILUPPARE] Non esporre servizi locali su tutte le interfacce.
746. [DA SVILUPPARE] Limitare accesso amministrativo al loopback.
747. [DA SVILUPPARE] Validare porta servizio locale.
748. [DA SVILUPPARE] Mostrare avviso se endpoint privato è remoto.
749. [DA SVILUPPARE] Non eseguire script restituiti da provider.
750. [DA SVILUPPARE] Verificare comportamento con certificati sintetici non validi.

### Affidabilità dati

751. [DA SVILUPPARE] Usare scrittura transazionale per modifica multipla.
752. [DA SVILUPPARE] Gestire disco pieno senza perdita versione precedente.
753. [DA SVILUPPARE] Gestire database bloccato con timeout.
754. [DA SVILUPPARE] Rilevare file indice corrotto.
755. [DA SVILUPPARE] Non inizializzare catalogo vuoto sopra dati corrotti.
756. [DA SVILUPPARE] Offrire recupero da backup verificato.
757. [DA SVILUPPARE] Mostrare stato sola lettura in recupero.
758. [DA SVILUPPARE] Verificare checksum di export.
759. [DA SVILUPPARE] Registrare migrazioni applicate.
760. [DA SVILUPPARE] Testare spegnimento durante scrittura.

### Privacy e log

761. [DA SVILUPPARE] Definire livelli di log configurabili.
762. [DA SVILUPPARE] Ruotare log per dimensione.
763. [DA SVILUPPARE] Limitare giorni conservazione.
764. [DA SVILUPPARE] Permettere cancellazione log.
765. [DA SVILUPPARE] Nascondere percorsi home nei report condivisi.
766. [DA SVILUPPARE] Nascondere titoli personali nel report standard.
767. [DA SVILUPPARE] Non raccogliere telemetria senza consenso.
768. [DA SVILUPPARE] Offrire anteprima report prima di copia.
769. [DA SVILUPPARE] Documentare dati trasmessi a provider.
770. [DA SVILUPPARE] Testare redazione dei campi sensibili.

## Aggiornamenti e collaudo — 80 interventi

### Versioni e release

771. [DA SVILUPPARE] Incrementare versione in tutti i manifest.
772. [DA SVILUPPARE] Verificare coerenza Cargo.lock.
773. [DA SVILUPPARE] Generare changelog da commit verificati.
774. [DA SVILUPPARE] Bloccare tag già esistente.
775. [DA SVILUPPARE] Impedire pubblicazione versione inferiore.
776. [DA SVILUPPARE] Verificare commit esatto della build.
777. [DA SVILUPPARE] Separare ramo stabile da sviluppo.
778. [DA SVILUPPARE] Conservare precedente installer stabile.
779. [DA SVILUPPARE] Pubblicare checksum SHA256.
780. [DA SVILUPPARE] Documentare differenza tra firma manifest e Authenticode.

### Aggiornamento in-app

781. [DA SVILUPPARE] Mostrare versione installata e disponibile.
782. [DA SVILUPPARE] Mostrare canale aggiornamento effettivo.
783. [DA SVILUPPARE] Verificare firma manifest prima di mostrare installazione.
784. [DA SVILUPPARE] Verificare hash installer prima di esecuzione.
785. [DA SVILUPPARE] Verificare dimensione installer.
786. [DA SVILUPPARE] Gestire download interrotto.
787. [DA SVILUPPARE] Consentire annullamento download.
788. [DA SVILUPPARE] Non installare release non firmata.
789. [DA SVILUPPARE] Mostrare note release in italiano.
790. [DA SVILUPPARE] Testare passaggio reale da versione precedente.

### Installazione Windows

791. [DA SVILUPPARE] Testare installer su Windows 10 supportato.
792. [DA SVILUPPARE] Testare installer su Windows 11.
793. [DA SVILUPPARE] Testare installazione per utente senza admin.
794. [DA SVILUPPARE] Testare aggiornamento sopra installazione esistente.
795. [DA SVILUPPARE] Verificare conservazione database.
796. [DA SVILUPPARE] Verificare conservazione chiave TMDB.
797. [DA SVILUPPARE] Verificare collegamento menu Start.
798. [DA SVILUPPARE] Verificare disinstallazione senza cancellare dati non richiesti.
799. [DA SVILUPPARE] Testare macchina con WebView2 assente.
800. [DA SVILUPPARE] Documentare procedura di recupero installer.

### CI controlli

801. [DA SVILUPPARE] Eseguire lint TypeScript.
802. [DA SVILUPPARE] Eseguire controllo tipi frontend.
803. [DA SVILUPPARE] Eseguire test unitari frontend completi.
804. [DA SVILUPPARE] Eseguire cargo fmt check.
805. [DA SVILUPPARE] Eseguire clippy su target supportato.
806. [DA SVILUPPARE] Eseguire test Rust rilevanti.
807. [DA SVILUPPARE] Eseguire test schema i18n.
808. [DA SVILUPPARE] Bloccare build su test falliti.
809. [DA SVILUPPARE] Pubblicare report test come artefatto.
810. [DA SVILUPPARE] Registrare commit e versioni toolchain.

### Test interfaccia

811. [DA SVILUPPARE] Testare passaggio tra catalogo locale e online.
812. [DA SVILUPPARE] Testare selezione combinata generi.
813. [DA SVILUPPARE] Testare rimozione filtro singolo.
814. [DA SVILUPPARE] Testare errore credenziale TMDB mock.
815. [DA SVILUPPARE] Testare salvataggio visto e voto.
816. [DA SVILUPPARE] Testare annullamento rimozione scheda.
817. [DA SVILUPPARE] Testare stato fonti non disponibile.
818. [DA SVILUPPARE] Testare navigazione tastiera.
819. [DA SVILUPPARE] Testare ripristino scroll.
820. [DA SVILUPPARE] Testare import senza record validi.

### Test integrazione

821. [DA SVILUPPARE] Testare provider metadati con server mock.
822. [DA SVILUPPARE] Testare paginazione con risposte fuori ordine.
823. [DA SVILUPPARE] Testare persistenza tra riavvii.
824. [DA SVILUPPARE] Testare migrazione da catalogo 1.7.5.
825. [DA SVILUPPARE] Testare export e reimport.
826. [DA SVILUPPARE] Testare perdita connessione durante richiesta.
827. [DA SVILUPPARE] Testare client locale con file libero di test.
828. [DA SVILUPPARE] Testare scansione disco rimovibile simulata.
829. [DA SVILUPPARE] Testare verifica firma con chiave errata.
830. [DA SVILUPPARE] Testare aggiornamento con hash errato.

### Controllo regressioni

831. [DA SVILUPPARE] Creare baseline screenshot shell originale.
832. [DA SVILUPPARE] Confrontare schermata videoteca dopo modifiche.
833. [DA SVILUPPARE] Confrontare schermata impostazioni dopo modifiche.
834. [DA SVILUPPARE] Controllare che ricerca locale continui a funzionare.
835. [DA SVILUPPARE] Controllare che la scansione continui a funzionare.
836. [DA SVILUPPARE] Controllare che i voti esistenti non spariscano.
837. [DA SVILUPPARE] Controllare che i percorsi esistenti non cambino.
838. [DA SVILUPPARE] Controllare che il tema non cambi.
839. [DA SVILUPPARE] Controllare che l'aggiornamento non azzeri preferenze.
840. [DA SVILUPPARE] Richiedere evidenza per chiudere ogni punto.

### Gestione progetto

841. [DA SVILUPPARE] Assegnare ID stabile a ogni punto 51–850.
842. [DA SVILUPPARE] Registrare priorità e dipendenze.
843. [DA SVILUPPARE] Collegare ogni punto implementato a commit.
844. [DA SVILUPPARE] Collegare test pertinente a ogni punto.
845. [DA SVILUPPARE] Distinguere codice da build pubblicata.
846. [DA SVILUPPARE] Distinguere test CI da test Windows reale.
847. [DA SVILUPPARE] Riaprire punto se regressione rilevata.
848. [DA SVILUPPARE] Pubblicare elenco punti non completati.
849. [DA SVILUPPARE] Limitare build ridondanti con una coda.
850. [DA SVILUPPARE] Bloccare dichiarazioni di completamento senza evidenza.

