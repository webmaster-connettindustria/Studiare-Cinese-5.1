# Statistiche di famiglia — installare il Worker

Venti minuti, una volta sola, tutto dal browser. Non serve un Mac, non serve la carta di credito.
Alla fine avrai un indirizzo e una frase segreta da incollare nell'app su ogni dispositivo.

---

## 1. Account Cloudflare
`dash.cloudflare.com` → `Sign up`. Email e password. Il piano gratuito basta e non chiede pagamenti.

## 2. Crea il magazzino dei dati (KV)
Nel pannello: `Storage & Databases` → `KV` → `Create a namespace`.
Nome: **statistiche** → `Add`.

## 3. Crea il Worker
`Compute (Workers)` → `Create` → `Worker`.
Nome: **famiglia-cinese** → `Deploy` (per ora pubblica quello di esempio, va bene).
Ti assegna un indirizzo: `https://famiglia-cinese.TUONOME.workers.dev` — **segnalo, serve nell'app.**

## 4. Metti il codice
Sul Worker appena creato: `Edit code` (o `< > Edit code`).
Cancella tutto quello che c'è nell'editor, incolla il contenuto di **`worker.js`**, poi `Deploy`.

## 5. Collega il KV al Worker
Sul Worker: `Settings` → `Bindings` → `Add` → `KV namespace`.
- Variable name: **STATS** (esattamente così, in maiuscolo)
- KV namespace: **statistiche**

`Deploy` / `Save`.

## 6. Metti la frase segreta
Sempre in `Settings` → `Variables and Secrets` → `Add`:
- Tipo: **Secret**
- Nome: **FAMILY_KEY**
- Valore: una frase che scegli tu, per esempio `casa-di-anji-2026`

Aggiungi anche, come variabile normale (non segreta):
- Nome: **ORIGIN**
- Valore: l'indirizzo del sito, per esempio `https://tuonome.github.io`

`ORIGIN` non è obbligatorio ma restringe l'accesso al tuo sito. Se lo sbagli, l'app dà errore di
connessione: in caso di dubbio lascialo vuoto all'inizio e compilalo quando il sito funziona.
Dopo ogni modifica: `Deploy`.

## 7. Verifica
Apri nel browser `https://famiglia-cinese.TUONOME.workers.dev/ping`.
Devi vedere: `{"ok":true,"version":"worker-1.0","keyRequired":true}`.
Se lo vedi, il Worker è in piedi.

## 8. Collega l'app
Sull'app, schermata **Profili** → `Statistiche condivise`:
- Indirizzo: `https://famiglia-cinese.TUONOME.workers.dev`
- Frase segreta: quella di `FAMILY_KEY`
- `Prova` (deve dire che il Worker risponde) → `Salva`

Ripeti su ogni dispositivo: iPad tuo, iPad di Anji, iPhone. Indirizzo e frase restano
in locale sul dispositivo, non finiscono nel repository.

---

## Cosa succede poi

- L'app scrive in locale sempre, anche senza rete. La sincronizzazione parte 4 secondi dopo la
  fine di un esercizio, quando chiudi l'app e quando apri la schermata Profili o Famiglia.
- Se il Worker è spento l'app funziona identica e lo dichiara in una riga: `SERVER NON RAGGIUNTO`.
- Nella schermata **Famiglia** vedi, per ciascuno: caratteri oggi, totale del periodo, esercizi
  puliti, percentuale di tratti giusti, giorni consecutivi e il grafico degli ultimi 14 giorni.

## Cosa c'è dentro il magazzino

```
u:ding                 -> { id, name, sub, emoji, seen }
d:ding:2026-08-14      -> { done, clean, ok, bad, items }
```

Solo numeri e nomi. Foto, adesivi e lista dei caratteri sbagliati **non escono dal dispositivo**.

Una riga per utente e per giorno: è la ragione per cui due dispositivi non si sovrascrivono, e per
cui la storia resta (puoi guardare settembre, non solo oggi). Quando arrivano due valori per lo
stesso giorno, il server tiene **il più alto**: i contatori giornalieri solo crescono, quindi
nessun dispositivo può far regredire l'altro.

## Limiti del piano gratuito

100.000 richieste al giorno sul Worker, 1.000 scritture al giorno sul KV. Con cinque utenti che
sincronizzano due volte al giorno siete a venti scritture. Non li sfiorerete.

## Rimuovere un utente dal server

L'app non lo fa dalla schermata (di proposito). Serve una chiamata diretta:

```
curl -X POST https://famiglia-cinese.TUONOME.workers.dev/forget \
  -H "x-family-key: LA-TUA-FRASE" -H "Content-Type: application/json" \
  -d '{"userId":"u3k2p"}'
```

Oppure, dal pannello Cloudflare, `KV` → `statistiche` → cancelli a mano le chiavi `u:<id>` e `d:<id>:*`.

## Diagnostica

| Sintomo | Causa quasi certa |
|---|---|
| `Non risponde` premendo Prova | indirizzo sbagliato, o manca `/` finale di troppo (l'app lo pulisce da sé) |
| `chiave di famiglia rifiutata` | `FAMILY_KEY` diverso da quello incollato, o Deploy non fatto dopo averlo aggiunto |
| Prova funziona, Salva no | `ORIGIN` non corrisponde all'indirizzo del sito |
| `errore 500` | il binding KV non si chiama esattamente `STATS` |
| Famiglia vuota | nessuno ha ancora scritto da quando hai collegato il server |

## Sicurezza, detta con precisione

La frase segreta è una serratura da casa, non autenticazione vera: chi la conosce può leggere e
scrivere le statistiche. Per dei contatori di caratteri scritti è la misura giusta. Se un giorno
ci mettessi dati di terzi o qualcosa di sensibile, quella serratura non basterebbe più.
