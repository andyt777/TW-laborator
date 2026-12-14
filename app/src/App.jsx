import { useEffect, useState } from 'react'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import {
  getDestinatii, postDestinatie, patchVizitat, deleteDestinatie,
} from './api/destinatii.js'
import Rezumat from './components/Rezumat.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Cautare from './components/Cautare.jsx'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import './App.css'

export default function App() {
  // Ex. 1b: cele trei stări ale cererii
  const [destinatii, setDestinatii] = useState([])
  const [incarcare, setIncarcare] = useState(true)
  const [eroare, setEroare] = useState(null)

  // Ex. 2c: butonul formularului e dezactivat cât timp POST-ul e în curs
  const [seTrimite, setSeTrimite] = useState(false)
  // eroarea unei acțiuni (POST, PATCH, DELETE) nu ascunde lista deja încărcată
  const [eroareActiune, setEroareActiune] = useState(null)

  // Ex. 3a: textul căutat
  const [cautare, setCautare] = useState('')

  useEffect(() => {
    // dacă componenta dispare înainte să vină răspunsul, răspunsul se ignoră
    let ignorat = false

    async function incarca() {
      setIncarcare(true)
      setEroare(null)
      try {
        // L5: serverul Express întoarce un tablou simplu, fără paginare
        const lista = await getDestinatii()
        if (ignorat) return
        setDestinatii(lista)
      } catch (error) {
        if (!ignorat) setEroare(error.message)
      } finally {
        if (!ignorat) setIncarcare(false)
      }
    }

    incarca()

    return () => {
      ignorat = true
    }
  }, [])

  // Ex. 1c: întâi serverul, apoi starea, cu obiectul întors de server
  async function handleToggle(id) {
    const destinatie = destinatii.find((d) => d.id === id)
    try {
      setEroareActiune(null)
      const salvata = await patchVizitat(id, !destinatie.vizitat)
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
    } catch (error) {
      setEroareActiune(`Nu am putut salva modificarea: ${error.message}`)
    }
  }

  // Ex. 2c: întoarce true dacă destinația a ajuns pe server
  async function handleAdd(destinatie) {
    setSeTrimite(true)
    setEroareActiune(null)
    try {
      // în stare intră obiectul salvat, cu id-ul generat de server
      const salvata = await postDestinatie(destinatie)
      setDestinatii((curent) => [...curent, salvata])
      return true
    } catch (error) {
      setEroareActiune(`Nu am putut adăuga destinația: ${error.message}`)
      return false
    } finally {
      setSeTrimite(false)
    }
  }

  async function handleDelete(id) {
    try {
      setEroareActiune(null)
      await deleteDestinatie(id)
      setDestinatii((curent) => curent.filter((d) => d.id !== id))
    } catch (error) {
      setEroareActiune(`Nu am putut șterge destinația: ${error.message}`)
    }
  }

  if (incarcare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare">Se încarcă destinațiile...</p>
      </main>
    )
  }

  if (eroare) {
    return (
      <main>
        <h1>City Explorer</h1>
        <p className="stare eroare">Nu am putut încărca datele: {eroare}</p>
      </main>
    )
  }

  // rezumatul descrie aplicația, deci se calculează din starea completă
  const nevizitate = getNevizitate(destinatii)

  // Ex. 3b: doar lista afișată se filtrează
  const text = cautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) => d.oras.toLowerCase().includes(text) ||
      d.tara.toLowerCase().includes(text),
  )

  // Ex. 3c: întâi „aplicația e goală?”, abia apoi „căutarea a găsit ceva?”
  let continut
  if (destinatii.length === 0) {
    continut = (
      <p className="gol">Nu există nicio destinație. Adaugă prima din formular.</p>
    )
  } else if (afisate.length === 0) {
    continut = <p className="gol">Niciun rezultat pentru „{cautare.trim()}”.</p>
  } else {
    continut = (
      <ListaDestinatii
        destinatii={afisate}
        onToggle={handleToggle}
        onDelete={handleDelete}
      />
    )
  }

  return (
    <main>
      <h1>City Explorer</h1>
      <Rezumat
        total={destinatii.length}
        nevizitate={nevizitate.length}
        zile={totalZile(nevizitate)}
      />
      <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
      {eroareActiune && <p className="stare eroare">{eroareActiune}</p>}
      <Cautare valoare={cautare} onChange={setCautare} />
      {/* L5: cifrele panoului vin de la /api/statistici, calculate în SQL */}
      <PanouStatistici />
      {continut}
    </main>
  )
}
