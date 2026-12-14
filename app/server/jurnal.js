// Ex. 4a: scrie în tabela jurnal câte un rând pentru fiecare cerere terminată.
import { pool } from './db.js'

export function jurnal(req, res, next) {
  const inceput = process.hrtime.bigint()
  // calea se reține aici: în interiorul unui router, req.path devine relativ
  // (ar fi „/” pentru toate rutele din rute/statistici.js)
  const cale = req.originalUrl
  const metoda = req.method

  // codul de stare și durata se cunosc abia după ce răspunsul a plecat
  res.on('finish', async () => {
    const durata = Number(process.hrtime.bigint() - inceput) / 1e6
    try {
      await pool.query(
        'INSERT INTO jurnal (metoda, cale, status, durata_ms) VALUES (?, ?, ?, ?)',
        [metoda, cale.slice(0, 255), res.statusCode, Math.round(durata)],
      )
    } catch (error) {
      // răspunsul a plecat deja: eroarea nu mai poate deveni 500, doar se raportează
      console.error('Jurnalul nu a putut fi scris:', error.message)
    }
  })

  next()
}
