# Laboratorul 5: AI log

## Instrumente
- Claude (Claude Code), modelul Claude Opus 5.5; verificare cu curl, în DataGrip/consola MariaDB și în browser cu Playwright

## Conversații
- Sesiune Claude Code, 14 dec. 2026 (Claude Code nu are link de partajare): citirea enunțului din PDF, punctul de plecare, apoi exercițiile 1–5 cu verificare.

## Cereri principale
### 1. Punctul de plecare
- Am primit: `app/server/` cu `schema.sql`, `docker-compose.yml`, `package.json` (`express`, `mysql2`, `cors`, scriptul `dev` cu `--watch --env-file=.env`); `.env` adăugat în `.gitignore`.
- Ce am schimbat: portul 3306 era ocupat pe calculator (alt container MariaDB și un MySQL local), deci containerul folosește `"3307:3306"` (soluția din secțiunea 8). `server/.env.example` conține valorile; `.env` l-am creat eu, copiindu-l.

### 2. Exercițiul 1: serverul și citirea datelor
- Am primit: `db.js` (pool din `process.env`), `index.js` cu `cors()`, `express.json()`, `GET /api/destinatii` cu conversiile `id → String`, `vizitat → Boolean` (funcția `laInterfata`), ruta de ecou.

### 3. Exercițiul 2: POST cu validare
- `oras`/`tara` text nevid, `zile` întreg 1–30 (`Number.isInteger("3")` este `false`, deci `"zile":"3"` primește 400). `return` în fața fiecărui `res.status(400)`. Răspuns 201 cu `insertId`.

### 4. Exercițiul 3: PATCH și legarea interfeței
- `PATCH /api/destinatii/:id`: 400 dacă `vizitat` nu e boolean, 404 dacă `affectedRows === 0`, altfel rândul recitit.
- În plus față de enunț: `DELETE /api/destinatii/:id` (404 la id inexistent), ca butonul „Șterge” din L3–L4 să meargă în continuare.
- Interfața: `API_URL = 'http://localhost:3000/api'`; `getDestinatii` fără paginare (ruta întoarce un tablou), paginarea scoasă din `App.jsx`.
- Arhiva lucrării nu era în proiect, deci `PanouStatistici.jsx` a fost rescris după figura 1 și anexa A: câmpurile „Cel puțin … zile” și „Țara”, cifrele de la `/api/statistici`, o cerere la fiecare tastare. `api/statistici.js` și `rute/statistici.js` sunt din anexa A. Panoul stă sub `<Cautare />`. Stilul panoului readus la varianta corectată din L4.

### 5. Exercițiul 4: jurnalul
- `jurnal.js`: `req.originalUrl` și metoda se rețin înainte de `next()`, INSERT-ul în `res.on('finish')`, în `try/catch`.
- `rute/jurnal.js`: `GET /raport` cu `COUNT(*)`, `ROUND(AVG(durata_ms), 1)` convertit cu `Number`, `GROUP BY metoda, cale`, `ORDER BY cereri DESC LIMIT 10`, filtrul `?metoda=` cu `?`. Varianta lipită (pentru fișă) e lăsată ca comentariu.
- 4d: `app.use(jurnal)` mutat **înaintea** lui `cors()`: `cors()` răspunde singur la OPTIONS (204) și nu apelează `next()`.

### 6. Exercițiul 5: planul de execuție
- `GET /api/destinatii/caut?oras=` cu parametru; `tipuri.js` și `genereaza.js` din anexa A.

## Verificat
- curl: GET → 6 destinații, `"id":"1"`, `"vizitat":false`, „Brașov” corect; POST Sevilla → 201 `{"id":"7",...}`; `"oras":""` și `"zile":"3"` → 400 `{"eroare":"Date invalide."}`; PATCH 999 → 404; preflight OPTIONS → 204.
- Statistici: prag 3 → 4 / 18 / 4.5; prag 3 + Portugalia → 2 / 7 / 3.5; `prag=abc` → 400.
- Ecou: `params {id:"42"}`, `query {maxim:"400"}` (text), `body {zile:3}` (număr).
- Raport: `?metoda=' OR '1'='1` cu `?` → `[]` (valoarea e căutată ca text).
- Browser: rezumatul „6 destinații, 4 nevizitate, 18 zile”; clic pe Lisabona → `vizitat = 1` în bază; jurnalul după o reîncărcare: 2 × `/api/destinatii`, 2 × `/api/statistici?prag=3` (StrictMode), apoi `OPTIONS` + `PATCH` pentru clic.
- `tipuri.js`: `id`, `zile`, `vizitat` (0) și `COUNT` → number; `SUM` `"22"` și `AVG` `"3.6667"` → string.
- Ex. 5 (200 006 rânduri, „Gata in 0.9 s”):
  - fără index: EXPLAIN `type ALL`, `key NULL`, `rows 200006`; cererea de căutare ≈ 26–30 ms (curl);
  - cu `idx_oras`: `type ref`, `key idx_oras`, `rows 1`; ≈ 3–18 ms;
  - `GET /api/destinatii` cu toate rândurile: 15,9 MB, ≈ 0,28 s doar pe server; indexul nu ajută, trebuie `LIMIT`/`OFFSET` (paginare pe server).
- La final rândurile generate au fost șterse (`DELETE ... WHERE id > 6`), indexul a rămas.

### 7. Fișa de laborator
- Am cerut: completarea fișei `Laborator5_Nume_Prenume_Grupa.docx`. Asistentul a rulat măsurătorile și a completat „Valoare măsurată”, explicațiile, tabelul de la punctul 4 și concluziile, în `Laborator5_Nume_Prenume_Grupa_completata.docx`. Coloana Predicție, antetul cu numele și capturile au rămas de completat de mine.
- Măsurătorile au folosit variante temporare ale serverului (fără `express.json()`, cu filtrul lipit, `jurnal` după `cors()`, fără `cors()`), apoi `index.js` a fost readus la forma finală.
- Observații în plus: fără „Disable cache”, pagina merge și fără `cors()`, pentru că un răspuns 304 refolosește antetul din cache; POST-ul cu orașul gol nu pleacă din formular (validarea din interfață), doar din curl.
- Duratele din browser au fost citite cu Performance API (aceeași sursă ca Time din Network): căutarea 26.3 ms fără index, 4.7 ms cu index.

## Ce am învățat / ce nu a mers
- Ordinea middleware-urilor contează: `express.json()` după rute lasă `req.body` nedefinit; `cors()` înaintea jurnalului ascunde OPTIONS.
- `?` ține locul unei valori, nu al unui nume de coloană.
- `BOOLEAN` vine ca 0/1, iar agregatele `DECIMAL` vin ca șir; conversia se face o dată, pe server.
- Duratele din fișă se măsoară în fila Network din browser; cele de mai sus sunt din curl.
