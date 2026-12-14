// L5: cifrele panoului se calculează în SQL (COUNT, SUM), pe server.
// O cerere la fiecare tastare: /api/statistici?prag=3&tara=...
import { useEffect, useState } from 'react'
import { getStatistici } from '../api/statistici.js'

export default function PanouStatistici() {
  const [prag, setPrag] = useState('3')
  const [tara, setTara] = useState('')
  const [statistici, setStatistici] = useState(null)
  const [eroare, setEroare] = useState(null)

  useEffect(() => {
    // un răspuns sosit după o tastare mai nouă se ignoră
    let ignorat = false

    async function incarca() {
      try {
        const date = await getStatistici(prag, tara.trim())
        if (ignorat) return
        setStatistici(date)
        setEroare(null)
      } catch (err) {
        if (!ignorat) setEroare(err.message)
      }
    }

    incarca()

    return () => {
      ignorat = true
    }
  }, [prag, tara])

  return (
    <section className="panou">
      <h2>Statistici</h2>

      <label>
        Cel puțin{' '}
        <input
          type="number"
          min="1"
          value={prag}
          onChange={(event) => setPrag(event.target.value)}
        />{' '}
        zile
      </label>{' '}
      <label>
        Țara{' '}
        <input
          className="panou-tara"
          type="text"
          placeholder="toate"
          value={tara}
          onChange={(event) => setTara(event.target.value)}
        />
      </label>

      {eroare && <p className="stare eroare">Statistici indisponibile: {eroare}</p>}

      {!eroare && statistici === null && <p className="stare">Se încarcă statisticile...</p>}

      {!eroare && statistici !== null && statistici.destinatii === 0 && (
        <p className="gol">Nicio destinație cu cel puțin {prag} zile.</p>
      )}

      {!eroare && statistici !== null && statistici.destinatii > 0 && (
        <ul>
          <li>Destinații: {statistici.destinatii}</li>
          <li>Total zile: {statistici.zile}</li>
          <li>Media: {statistici.medie} zile</li>
        </ul>
      )}
    </section>
  )
}
