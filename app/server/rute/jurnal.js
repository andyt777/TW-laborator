// Ex. 4b: raportul jurnalului, montat în index.js la /api/jurnal
import { Router } from 'express'
import { pool } from '../db.js'

const router = Router()

router.get('/raport', async (req, res) => {
  const metoda = req.query.metoda ?? ''

  // Ex. 4c, prima variantă (doar pentru măsurătoarea din fișă, NU se păstrează):
  //   if (metoda !== '') sql += ` WHERE metoda = '${metoda}'`
  // Pentru ?metoda=' OR '1'='1 condiția devine adevărată pentru orice rând,
  // deci filtrul nu mai filtrează nimic. Varianta corectă trimite valoarea separat:
  let sql = 'SELECT metoda, cale, COUNT(*) AS cereri, ROUND(AVG(durata_ms), 1) AS medie_ms FROM jurnal'
  const valori = []

  if (metoda !== '') {
    sql += ' WHERE metoda = ?'
    valori.push(metoda)
  }

  sql += ' GROUP BY metoda, cale ORDER BY cereri DESC LIMIT 10'

  const [randuri] = await pool.query(sql, valori)

  // COUNT ajunge ca număr, dar AVG ajunge ca șir (DECIMAL): se convertește aici
  res.json(randuri.map((r) => ({
    metoda: r.metoda,
    cale: r.cale,
    cereri: Number(r.cereri),
    medie_ms: Number(r.medie_ms),
  })))
})

export default router
