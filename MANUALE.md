# 字帖 · Quaderno di cinese — Manuale d'uso e manutenzione

Versione app: **v5** (A01–A10, coppe, maschera, dieci giocatori) · Vocabolario incluso: **2026-08-18-L1A10** (lezioni A01–A10, 131 esercizi, 43 carte)
Profili: **丁丁** (Dīngdīng, papà) e **安吉** (Ānjí), più utenti aggiunti fino a **dieci**

---

## 1. Che cosa fa, in una riga

Fa scrivere caratteri cinesi a mano e controlla **l'ordine e la direzione di ogni singolo tratto**
sui dati vettoriali reali del carattere, non su un font. Tiene due memorie separate e una
classifica di famiglia. Contiene 30 carte mnemoniche disegnate.

Non è un corso e non insegna a parlare: è la palestra della scrittura, più il ripasso visivo.

---

## 2. Installazione

### 2a. In locale (subito, senza niente)
1. Scarica la cartella e tienila intera: i file si chiamano fra loro.
2. Doppio clic su `index.html`.
3. Funziona tutto tranne l'icona sulla Home e la cache offline.

**Attenzione al salvataggio.** Aperta così, con indirizzo `file://`, alcuni browser vietano
la scrittura in memoria. Se succede, l'app **te lo scrive in una fascia arancione in alto**;
in quel caso usa `Memoria → Esporta su file` prima di chiudere. Safari e Firefox in genere
salvano, Chrome spesso no.

### 2b. Come app installata (consigliato)
1. Pubblica la cartella a un indirizzo **HTTPS**. Il più semplice: repository GitHub →
   Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
2. Apri `https://<utente>.github.io/<repo>/` **con Safari** (Chrome su iOS non installa PWA).
3. Condividi → **Aggiungi a Home**. Compare l'icona rossa 字.
4. Aprila dall'icona: a tutto schermo, funziona offline, memoria stabile.

Su iPad conviene la 2b anche se lo usi solo in casa: la memoria è più sicura.

---

## 3. Le schermate

### Profili
Si apre qui. Due carte, 丁丁 e 安吉. Sotto, la **classifica di famiglia**: caratteri scritti
oggi da ciascuno, la barra colorata e il totale di sempre. `Cambia foto` sostituisce
l'avatar disegnato con una foto vera presa dal dispositivo (viene ritagliata quadrata a
160 px e salvata in locale; non esce dal dispositivo).

### Scrivere
Il cuore. A sinistra la traccia, a destra il foglio con il 米字格.
Scrivi dentro il quadrato con la Apple Pencil: **lo spessore del tratto segue la pressione**.

Un tratto viene accettato solo se è quello giusto, nel posto giusto e nel verso giusto.
Se sbagli, il foglio trema, l'inchiostro lampeggia rosso e sotto ti dice cosa non va.
La distinzione che conta: *"Non è questo il tratto 3"* (tratto sbagliato) è diverso da
*"Direzione invertita"* (tratto giusto percorso al contrario).

Pulsanti:

| Pulsante | Cosa fa | Costo |
|---|---|---|
| **Ricomincia** | riavvia il carattere da zero | gli errori già fatti restano contati |
| **Aiuto** | lampeggia il tratto giusto | 1 aiuto |
| **Guarda** | anima tutto il carattere, poi riparte | 2 aiuti |
| **Salta** | passa al carattere dopo (solo 丁丁) | +2 sulla lista di ripasso |
| **Frase seguente** | esercizio nuovo | — |

Alla fine di ogni esercizio arriva il sigillo: **优** pulito (zero errori, zero aiuti),
**正** accettabile, **再** da rifare.

### Carte 图
Griglia di 30 caratteri disegnati. Tocca una carta: vedi il disegno, `Vedi i tratti` lo
sostituisce con il carattere vero animato, l'altoparlante pronuncia il carattere e la
frase breve in cinese. `Scrivilo ora` porta quel carattere nel foglio.
Le storielle scritte compaiono **solo nel profilo di 丁丁**; nel profilo di 安吉 restano
disegno, tratti e voce.

### Memoria
Totali del profilo aperto, lista completa dei caratteri sbagliati, i tre pulsanti della
memoria e lo stato della voce cinese.

---

## 4. Impostazioni: i due interruttori che contano

Sono **indipendenti**, ed è il punto: `traccia` è cosa ti viene dato, `contorno` è quanto
aiuto hai nel quadrato. Le combinazioni difficili sono quelle senza contorno.

**Traccia (cosa vedi/senti)**

| Traccia | Cosa compare |
|---|---|
| Cinese + italiano + pinyin | tutto: è copiatura, per imparare un carattere nuovo |
| Solo italiano | devi recuperare il carattere dal significato |
| Italiano + pinyin | come sopra, con la pronuncia come indizio |
| Solo cinese | vedi il carattere, niente pronuncia né traduzione |
| Solo parlato | l'app pronuncia, tu scrivi. Se la voce manca → **pinyin** |

**Nel quadrato**: `Con contorno` (ricalchi) oppure `Vuoto` (ricostruisci la forma).

**Severità**: `Normale` perdona la direzione, `Severa` la conta come errore.

**Modalità**: `Esercizi` (il mazzo filtrato) o `Ripasso errori` (i caratteri su cui hai
sbagliato più volte, in ordine di gravità).

**Disegno mnemonico accanto al foglio**: acceso, mostra la carta del carattere corrente.

**Lezioni** e **Tipo di esercizio** (caratteri, parole, testi, strutture 句式): questi sono
i comandi che userai tu quando aggiungi lezioni nuove.

Ogni profilo ricorda le proprie impostazioni.

---

## 4bis. Frase sui riquadri (v4)

`Impostazioni → Come scrivi`:

- **Un quadrato grande** — un carattere alla volta, il quadrato più grande possibile. Meglio per imparare un carattere nuovo e per Anji.
- **Frase sui riquadri** — una fila di caselle 田字格, una per carattere, e scrivi la frase di seguito. Il carattere finito resta nella sua casella: vedi la frase crescere.

Il controllo tratto per tratto è identico nelle due modalità: cambia solo la superficie. Quello che aggiunge la striscia è il **ritmo della frase** e la spaziatura — cioè le due cose che il quadrato grande non può insegnare, perché ti interrompe a ogni carattere.

La punteggiatura ha la sua casella, più stretta, e viene saltata automaticamente.

---

## 4ter. Fogli stampabili e correzione su foto

`Fogli_Scrittura_L1.pdf` (22 pagine, nella cartella dell'app):

- **Sezione Dingding** — riquadri da 17 mm, una frase per riga: modello nella prima casella, copie sbiadite nelle successive, poi caselle vuote per riscriverla a memoria.
- **Sezione Anji** — riquadri da 26 mm, caratteri e parole, con i modelli da ricalcare.

I modelli non sono un font: sono disegnati dagli stessi vettori che l'app usa per validare i tratti. Quello che ricalchi sulla carta e quello che scrivi sullo schermo sono la stessa forma.

**La correzione della foto avviene in chat, non nell'app.** Scrivi sul foglio, fotografalo dall'alto con luce piana, e mandami l'immagine: ti dico cosa non torna.

**Cosa posso vedere in una foto e cosa no.** Dalla foto valuto la forma, le proporzioni dentro il quadrato, la spaziatura, l'inclinazione, i tratti mancanti o in più, e se il carattere è quello giusto. **L'ordine dei tratti non è visibile in una foto** — a scrittura finita non c'è modo di sapere da dove sei partito. Per quello serve l'app. Sono due controlli diversi e servono entrambi: l'app per il come, la carta per il risultato.

---

## 4quater. Novità della v5

### Materiale: dieci lezioni
A01 (识数), A04 (山上山下), A09 (手指歌) e A10 (我家的农场) sono entrate nel vocabolario:
131 esercizi, 172 caratteri con i vettori reali, 43 carte mnemoniche.
Caratteri nuovi: 山石田土 · 手足男女 · 牛羊马鸟虫.

### Le mnemotecniche vengono dal corso
Dove il materiale fornisce il **甲骨文** — la forma su ossa oracolari — la carta lo mostra come
secondo pannello: **oggetto reale → forma antica → carattere di oggi**. Sono i quattordici
caratteri per cui il corso la dà: 日月水火人目耳口舌山石田土女. Le forme sono ridisegnate a
mano dalle immagini delle lezioni. Per gli altri caratteri il corso non fornisce niente, e lì
la storiella è scritta da zero.

### Coppa e fanfara (modalità bambino)
Se una parola esce **pulita al primo colpo** — zero errori e zero aiuti — compare una coppa a
schermo pieno con quattro note di fanfara sintetizzata dal browser (nessun file audio, funziona
offline). Le coppe si contano nella giornata e nel totale di sempre. Usare "Aiuto" o "Guarda"
annulla la coppa per quella parola: altrimenti il premio non significherebbe nulla.

Quando esce dal profilo compare il **riepilogo di fine partita** con le coppe vinte.

### Tasto Nascondi/Mostra (modalità adulto)
Accanto alla frase cinese. Nasconde **insieme** il testo cinese e i contorni nel quadrato: è
l'interruttore unico fra "sto copiando" e "sto ricordando". Lo stato resta anche negli esercizi
successivi, finché non lo premi di nuovo. Nel profilo di un bambino il tasto non compare.

### Contorni: tutta la frase o niente
In modalità striscia, spegnere il contorno lo spegne su **tutte** le caselle, comprese quelle
che devi ancora scrivere. I caratteri già completati restano visibili: quelli sono lavoro fatto,
non un aiuto.

### Fino a dieci giocatori
`+ Nuovo utente` fino a dieci profili, ognuno con memoria, impostazioni, avatar e coppe proprie.

---

## 5. Il profilo di 安吉: cosa cambia e perché

| | 丁丁 | 安吉 |
|---|---|---|
| Traccia iniziale | cinese + italiano + pinyin | **solo parlato** |
| Se manca la voce | pinyin | pinyin (letto dall'adulto accanto) |
| Contorno | a scelta | acceso |
| Severità | severa | normale |
| Nomi dei tratti (横, 竖…) | mostrati | nascosti |
| Aiuto automatico | dopo 4 errori | dopo **2** errori |
| Disegno mnemonico | a scelta | sempre |
| Pulsante Salta | c'è | non c'è |
| Premio | sigillo | sigillo + adesivo + coriandoli + **coppa e fanfara** |
| Esercizi | tutto | caratteri e parole (non i testi lunghi) |
| Tasto Nascondi/Mostra | c'è | non c'è |

Il ragionamento: a cinque anni non legge, quindi il testo scritto non è uno stimolo ma
rumore; capisce il cinese parlato, quindi la voce è lo stimolo giusto. E un rifiuto secco a
ogni tratto storto la fa smettere in tre minuti, per questo l'aiuto arriva presto.
Non le viene mai chiesto di parlare: sente e scrive.

Se vuoi cambiare qualcosa nel suo profilo, entra come 安吉 e apri Impostazioni: sono le
stesse leve.

---

## 6. Memoria

### Cos'è e dove sta
Nella memoria locale del browser (`localStorage`), sul dispositivo, con una chiave per
profilo (`zt2:p:ding`, `zt2:p:anji`). Contiene: statistiche di oggi, totali di sempre,
conteggio errori per carattere, adesivi, foto e impostazioni. **Non esce dal dispositivo**
e **non si sincronizza** fra iPad e iPhone: sono due memorie diverse.

### I tre livelli
1. Salvataggio automatico dopo ogni tratto (con mezzo secondo di ritardo, per non scrivere troppo).
2. `Esporta su file` → un `.json` con entrambi i profili. Fallo una volta a settimana.
3. `Importa da file` → ripristina. Utile anche per **portare i progressi da un dispositivo all'altro**.

### Cancellare
`Memoria → Cancella memoria` azzera **solo il profilo aperto**, chiede conferma, e conserva
le impostazioni (traccia, severità, lezioni). L'altro profilo non viene toccato.
Non c'è annullamento: se hai dubbi, esporta prima.

### Quando la memoria si perde da sola
- Cancelli i dati di Safari per quel sito.
- Modalità Navigazione privata.
- iOS pulisce i dati dei siti non visitati per **7 giorni** (non capita alle app aggiunte alla Home: motivo in più per installarla).
- Apri il file in locale e il browser blocca la scrittura (fascia arancione in alto).

---

## 6bis. Statistiche condivise e utenti multipli (v3)

### Come è fatto
La memoria di lavoro resta **locale**: l'app scrive sul dispositivo, sempre, anche senza rete.
Il server (un Worker Cloudflare tuo) riceve solo un travaso di contatori. Se è spento, l'app
funziona identica e lo dichiara: `SERVER NON RAGGIUNTO`. Non è mai la fonte della verità
durante una sessione — è la ragione per cui questa aggiunta non peggiora l'affidabilità.

Installazione del server: **`worker/ISTRUZIONI-WORKER.md`**. Venti minuti, una volta sola.
Poi, su ogni dispositivo: Profili → `Statistiche condivise` → indirizzo e frase segreta.

### Quando sincronizza
Quattro secondi dopo la fine di un esercizio, quando chiudi o metti in background l'app, e
quando apri Profili o Famiglia. Mai durante la scrittura di un carattere.

### Cosa esce dal dispositivo
Solo: identificativo, nome, sottotitolo, emoji, e per ogni giorno `done, clean, ok, bad, items`.
**Non escono**: foto, adesivi, lista dei caratteri sbagliati, impostazioni.

### Schermata Famiglia
Per ciascuno: caratteri oggi, totale del periodo, esercizi puliti, percentuale di tratti giusti,
**giorni consecutivi** e il grafico degli ultimi 14 giorni. Ordinata per caratteri scritti.

Sul perché guardare i giorni consecutivi e non i numeri assoluti: sui caratteri scritti un adulto
batte una bambina di cinque anni quando vuole, semplicemente decidendo di stare seduto venti
minuti. Una classifica che lei perde sempre la fa smettere. La colonna dei giorni di fila è
l'unica dove la gara è onesta.

### Utenti multipli
Profili → `+ Nuovo utente`: nome, sottotitolo, emoji e il tipo di partenza —
`Adulto` (testo e severità) o `Bambino` (voce e disegni, aiuto dopo due errori). Massimo sei.
Ogni utente ha memoria, impostazioni e avatar propri. `Rimuovi` cancella l'utente **da questo
dispositivo**; per togliere anche i suoi dati dal server serve la chiamata `/forget`
(§ ISTRUZIONI-WORKER, "Rimuovere un utente dal server").

### Due dispositivi, stesso utente
I contatori giornalieri solo crescono e il server tiene il valore più alto per ogni giorno: nessun
dispositivo può far regredire l'altro. Quello che **non** si sincronizza è la lista dei caratteri
sbagliati: se scrivi dall'iPad e dall'iPhone, il ripasso è diverso sui due. Per allinearli si usa
`Esporta`/`Importa`.

---

## 7. Voce cinese

L'app usa la voce di sistema. Se non ne trova una cinese, mostra il pinyin al posto del
parlato e lo dichiara in alto. `Memoria → Prova la voce` dice 你好: se lo senti, funziona.

- **iPhone/iPad**: Impostazioni → Accessibilità → Contenuto pronunciato → Voci → Cinese (mandarino) → scarica **Tingting**. Poi chiudi e riapri l'app.
- **Mac**: Impostazioni di Sistema → Accessibilità → Contenuto pronunciato → Voce di sistema → Gestisci voci → Cinese (Cina). Riavvia Safari.
- **Windows**: Impostazioni → Data/ora e lingua → Lingua → aggiungi 中文 (简体，中国) col pacchetto vocale. Meglio Edge di Chrome.
- **Android**: Impostazioni → Sistema → Lingue → Sintesi vocale → motore Google → installa 中文 (中国).

La voce di sistema è sintetica: buona per riconoscere una parola, non un modello di
pronuncia fine. Per quello serve un umano.

---

## 8. Aggiornamento settimanale (la procedura)

Ogni settimana ricevi **`vocabolario.js`**. Contiene tutto in modo cumulativo: non si aggiunge,
si **sostituisce**.

1. Metti il nuovo `vocabolario.js` nella cartella, sovrascrivendo il vecchio.
2. Apri `sw.js` e alza la versione della cache: `const CACHE = 'zitie-v2'` → `'zitie-v3'`.
   **Questo passaggio non è opzionale**: senza, l'app installata continua a servire i file vecchi.
3. Carica i due file nel repository.
4. Sull'iPad: chiudi completamente l'app (non solo in background) e riaprila. In alto nella
   schermata Profili leggi la versione del vocabolario: se è quella nuova, è fatta.
5. Se resta la vecchia: dalla Home elimina l'icona, riapri l'indirizzo in Safari e
   riaggiungila. La memoria **non si perde** (è legata al sito, non all'icona) — ma se hai
   fretta e vuoi essere tranquillo, esporta prima.

`index.html`, `app.js` e `hanzi-writer.min.js` cambiano solo quando cambia l'app, non ogni settimana.

---

## 9. Diagnostica

| Sintomo | Causa | Rimedio |
|---|---|---|
| Fascia arancione "il browser non salva" | apertura in `file://` | pubblica online, o esporta a mano |
| Fascia arancione "voce assente" | manca la voce cinese | § 7 |
| Il quadrato non reagisce alla Pencil | tocco fuori dal foglio, o pagina zoomata | scrivi dentro il bordo nero; non fare pinch |
| Tratti rifiutati anche se sembrano giusti | severità `Severa` + verso invertito | guarda il messaggio: se dice "direzione invertita" il tracciato era giusto |
| Tocchi involontari contati come errori | il palmo appoggiato sul foglio | tieni il palmo fuori dal quadrato; l'app non distingue palmo e Pencil |
| Il carattere non compare | carattere assente dal vocabolario | mandamelo: manca nel `vocabolario.js` |
| Versione vecchia dopo l'aggiornamento | cache del service worker | § 8 punto 2 |
| Statistiche azzerate stamattina | è il conteggio *del giorno*: i totali restano | guarda `Memoria → Totali` |
| `SERVER NON RAGGIUNTO` | Worker spento, indirizzo o frase sbagliati | `worker/ISTRUZIONI-WORKER.md`, Diagnostica |
| Famiglia mostra solo te | gli altri dispositivi non hanno ancora sincronizzato | apri l'app sull'altro iPad e scrivi un carattere |
| Ripasso diverso su iPad e iPhone | la lista errori è locale per scelta | `Esporta`/`Importa` |
| Niente disegno accanto al foglio | quel carattere non ha una carta | normale: le carte sono 30 (i caratteri nuovi), non 126 |

---

## 10. I file

| File | Cosa è | Si aggiorna |
|---|---|---|
| `index.html` | struttura e grafica | con l'app |
| `app.js` | logica: profili, memoria, quiz, voce | con l'app |
| `vocabolario.js` | **contenuti**: esercizi, tratti, carte | ogni settimana |
| `Fogli_Scrittura_L1.pdf` | fogli 田字格 da stampare | quando arrivano lezioni nuove |
| `hanzi-writer.min.js` | motore di validazione dei tratti (libreria) | mai |
| `sync.js` | travaso verso il Worker | con l'app |
| `worker/worker.js` | il server delle statistiche (si incolla in Cloudflare) | raramente |
| `sw.js` | cache offline | numero da alzare a ogni aggiornamento |
| `manifest.webmanifest`, `icon-*.png` | icona e avvio a tutto schermo | mai |

Dentro `vocabolario.js`: `version`, `corpus` (87 esercizi con lezione, tipo, cinese, pinyin,
italiano), `chars` (tratti e mediane reali di 126 caratteri), `names` (nomi dei tratti dove
il programma li ha già introdotti: 22 caratteri), `mnem` (30 carte: pinyin, significato,
storiella, frase cinese, disegno SVG).

---

## 11. Limiti noti, dichiarati

- **Non si annulla un tratto già accettato.** Si ricomincia il carattere.
- **Si sincronizzano i contatori, non tutto.** Caratteri sbagliati, adesivi e foto restano locali: per quelli serve esporta/importa.
- **La frase segreta è una serratura da casa**, non autenticazione vera. Adeguata a dei contatori, non a dati di terzi.
- **Su iPhone non c'è la Pencil**: si scrive col dito in un quadrato piccolo. Va bene per il ripasso, non per la calligrafia.
- **I nomi dei tratti sono solo 22 caratteri**, quelli in cui il tuo programma li ha davvero introdotti. Dove non li so con certezza non li invento.
- **La correzione è geometrica, non estetica**: l'app verifica ordine, direzione e posizione, non l'eleganza del tratto.
- **La voce è sintetica.**
- **A01 e A04 non esistono come lezioni separate**: i loro contenuti sono distribuiti nelle altre.
