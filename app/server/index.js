import express from 'express'
import cors from 'cors'
import { pool } from './db.js'
import { jurnal } from './jurnal.js'
import statistici from './rute/statistici.js'
import raportJurnal from './rute/jurnal.js'

const app = express()

// fișa, „Pregătirea instrumentelor”: terminalul arată tot ce ajunge la server
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl)
  next()
})

// Ex. 4d: jurnalul stă ÎNAINTEA lui cors(). La o cerere OPTIONS de verificare
// prealabilă, cors() răspunde singur (204) și nu mai apelează next(), deci un
// middleware scris după el nu ar vedea niciodată cererea OPTIONS.
app.use(jurnal)
app.use(cors()) // permite paginii de pe :5173 să folosească răspunsul
app.use(express.json()) // citește corpul cererilor POST și PATCH în req.body

// Ex. 1: datele aplicației trec prin aceleași conversii peste tot
function laInterfata(d) {
  return { ...d, id: String(d.id), vizitat: Boolean(d.vizitat) }
}

// Ex. 1b
app.get('/api/destinatii', async (req, res) => {
  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii ORDER BY id',
  )

  res.json(randuri.map(laInterfata))
})

// Ex. 5a: căutare exactă după oraș, cu parametru
app.get('/api/destinatii/caut', async (req, res) => {
  const oras = req.query.oras ?? ''

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE oras = ?',
    [oras],
  )

  res.json(randuri.map(laInterfata))
})

// Ex. 2: validare pe server, INSERT cu parametri, 201 cu obiectul complet
app.post('/api/destinatii', async (req, res) => {
  const { oras, tara, zile } = req.body ?? {}

  const textValid = (v) => typeof v === 'string' && v.trim() !== ''
  // Number.isInteger("3") este false: un șir nu trece, chiar dacă arată a număr
  if (!textValid(oras) || !textValid(tara) || !Number.isInteger(zile) || zile < 1 || zile > 30) {
    return res.status(400).json({ eroare: 'Date invalide.' })
  }

  const [rezultat] = await pool.query(
    'INSERT INTO destinatii (oras, tara, zile, vizitat) VALUES (?, ?, ?, ?)',
    [oras.trim(), tara.trim(), zile, false],
  )

  res.status(201).json({
    id: String(rezultat.insertId),
    oras: oras.trim(),
    tara: tara.trim(),
    zile,
    vizitat: false,
  })
})

// Ex. 3a: schimbă doar câmpul vizitat; 404 dacă identificatorul nu există
app.patch('/api/destinatii/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { vizitat } = req.body ?? {}

  if (typeof vizitat !== 'boolean') {
    return res.status(400).json({ eroare: 'Câmpul vizitat trebuie să fie true sau false.' })
  }

  const [rezultat] = await pool.query(
    'UPDATE destinatii SET vizitat = ? WHERE id = ?',
    [vizitat, id],
  )

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  const [randuri] = await pool.query(
    'SELECT id, oras, tara, zile, vizitat FROM destinatii WHERE id = ?',
    [id],
  )

  res.json(laInterfata(randuri[0]))
})

// în plus față de enunț: butonul „Șterge” din L3–L4 are nevoie de DELETE
app.delete('/api/destinatii/:id', async (req, res) => {
  const id = Number(req.params.id)

  const [rezultat] = await pool.query('DELETE FROM destinatii WHERE id = ?', [id])

  if (rezultat.affectedRows === 0) {
    return res.status(404).json({ eroare: 'Destinația nu există.' })
  }

  res.json({ id: String(id) })
})

// Ex. 3c: panoul de statistici; Ex. 4b: raportul jurnalului
app.use('/api/statistici', statistici)
app.use('/api/jurnal', raportJurnal)

// Ex. 1c: rută temporară pentru punctul 1 al fișei
app.all('/api/ecou/:id', (req, res) => {
  res.json({ params: req.params, query: req.query, body: req.body })
})

const port = Number(process.env.PORT) || 3000

app.listen(port, () => {
  console.log(`API pornit pe http://localhost:${port}`)
})
