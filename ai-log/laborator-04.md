# Laboratorul 4: AI log

## Instrumente
- Claude (Claude Code), modelul Claude Opus 5.5; verificare în browser cu Playwright

## Conversații
- Sesiune Claude Code, 16 nov. 2026 (Claude Code nu are link de partajare): citirea enunțului din PDF, punctul de plecare, apoi rezolvarea exercițiilor 1–5 cu verificare în browser.

## Cereri principale
### 1. Mod de lucru
- Am cerut: rezolvarea laboratorului 4 pornind de la PDF.
- Am ales: păstrarea butonului „Șterge” din L3, mutat pe server cu `DELETE`; rezolvare explicată la Ex. 4. După punctul de plecare am cerut ca restul să fie terminat și verificat de asistent.

### 2. Secțiunea 2: punctul de plecare
- Am primit: `main.jsx`, `utils/destinatii.js` (cu `nr`) și `Rezumat.jsx` din anexa A; `db.json`; `json-server` instalat ca devDependency.
- Ce am schimbat: în `utils` a rămas și `stergeDestinatie`.

### 3. Secțiunile 4–5: exemplele
- Am primit: `api/orase.js` (`getOrase`, `postOras` pe `localhost:3001`, în locul variantei din L2), `ListaOrase.jsx`, `FormularBuget.jsx`. Verificate montate temporar, apoi scoase din `App`.

### 4. Exercițiul 1: datele de la server
- Am primit: `api/destinatii.js` cu `getDestinatii`, `postDestinatie`, `patchVizitat` și, în plus, `deleteDestinatie`; în `App.jsx` stările `destinatii`, `incarcare`, `eroare`, încărcate într-un `useEffect`; marcarea trimite întâi PATCH, apoi pune în stare obiectul întors de server.
- În plus față de enunț: o stare `eroareActiune` pentru eșecurile la POST/PATCH/DELETE (lista deja încărcată nu dispare) și un indicator `ignorat` în efect, ca un răspuns vechi să nu suprascrie pagina curentă.

### 5. Exercițiul 2: formularul cu validare
- Am primit: valorile într-un singur obiect, un singur `handleChange` după `name`, `valideaza(valori)`, clasele `invalid` și `eroare-camp`, butonul dezactivat cu `seTrimite`.
- În plus față de enunț: zilele trebuie să fie număr întreg; câmpurile se golesc doar dacă serverul a salvat destinația.

### 6. Exercițiul 3: căutarea și lista goală
- Am primit: `Cautare.jsx`, filtrarea doar a listei afișate și cele două mesaje cu clasa `gol`; cele 6 reguli CSS de la 3d.

### 7. Exercițiul 4: depanare
- Cele 7 greșeli și corecturile (marcate cu numărul simptomului în `PanouStatistici.jsx` și `App.css`):
  1. `totalZile` aduna toată lista, nu `filtrate` → media și totalul erau greșite.
  2. `{filtrate.length && ...}` → mesajul „gol” apărea lângă listă; la 0 s-ar fi afișat cifra 0. Corect: `filtrate.length === 0 &&`.
  3. `d.zile > prag` → Porto (3 zile) lipsea; „cel puțin” înseamnă `>=`.
  4. `onChange={setPrag}` → în stare ajungea evenimentul, nu textul. Corect: `(e) => setPrag(e.target.value)`.
  5. `setIncarcare(false)` doar în `try` → fără server, panoul rămânea pe „Se încarcă”. Mutat în `finally`.
  6. `border-radius: 10` fără unitate → declarație invalidă, ignorată. Corect: `10px`.
  7. o a doua regulă `.panou h2 { margin: 0 }` anula `margin-bottom` → ștearsă.

### 8. Exercițiul 5: optimizare
- Am primit: `genereaza.js` (2000 de destinații în `db-mare.json`, ignorat în git), `getDestinatii(pagina)` cu `_page`/`_per_page=20`, stările `pagina` și `totalPagini`, butoanele Înapoi/Înainte. Portul a fost pus înapoi pe 3001.
- Bara de paginare apare doar când există mai mult de o pagină.

## Verificat în browser
- Rezumatul inițial „6 destinații, 4 nevizitate, 18 zile de vizitat”; marcarea Lisabonei → „3 nevizitate, 14 zile”, salvată pe server; al doilea clic readuce valorile.
- `S`, țară goală, `99` → trei mesaje; Sevilla, Spania, 3 → „7 destinații, 5 nevizitate, 21 de zile de vizitat”, câmpuri golite, salvată pe server; ștearsă apoi cu „Șterge”.
- `portug` → Lisabona și Porto; `berlin` → „Niciun rezultat pentru „berlin”.”; server oprit → caseta roșie „Failed to fetch”.
- Panoul corectat: pragul 3 → 4 destinații, 18 zile, media 4.5; pragul 99 → mesajul pentru lista goală.
- Paginarea pe 3002: 20 de carduri, „pagina 1 din 100”, Înainte → „pagina 2 din 100”.

## Ce am învățat / ce nu a mers
- `useEffect` rulează după desenare; cu `[]` o singură dată, cu `[pagina]` la fiecare schimbare de pagină. În dezvoltare, `StrictMode` îl rulează de două ori, deci în Network apar 2 cereri.
- Funcția dată lui `useEffect` nu poate fi `async`; se declară una în interior și se apelează.
- `finally` este locul pentru oprirea indicatorului de încărcare, pentru că rulează și la eroare.
- În stare intră obiectul întors de server (cu `id`), nu cel trimis. `json-server` v1 generează id-uri text aleatoare.
- Valoarea unui `<input>` este mereu text; `Number(...)` înainte de comparații și de trimitere.
- `{n && ...}` cu un număr afișează `0`; condițiile din JSX trebuie să fie booleene.
- O declarație CSS invalidă (`border-radius: 10`) nu dă eroare, apare tăiată în fila Elements.
- Paginarea micșorează cererea și numărul de carduri, dar rezumatul și căutarea lucrează acum doar pe pagina curentă.

## Rămâne de făcut de mine
- Fișa de laborator nr. 4: predicțiile, măsurătorile din fila Network / `performance.now()` și capturile de ecran (punctele 1, 2, 4, 5) și concluzia (punctul 6).
