// L5, Ex. 3b: datele vin acum de la serverul Express, nu de la json-server
const API_URL = 'http://localhost:3000/api'

// toate cererile verifică răspunsul la fel: un status de eroare oprește execuția
async function citesteRaspuns(response) {
  if (!response.ok) {
    throw new Error(`Serverul a răspuns cu ${response.status}`)
  }
  return response.json()
}

// L5: ruta GET /api/destinatii întoarce un tablou simplu, fără paginare
export async function getDestinatii() {
  const response = await fetch(`${API_URL}/destinatii`)
  return citesteRaspuns(response)
}

export async function postDestinatie(destinatie) {
  const response = await fetch(`${API_URL}/destinatii`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(destinatie),
  })
  return citesteRaspuns(response)
}

// PATCH schimbă doar câmpurile trimise; restul obiectului rămâne pe server
export async function patchVizitat(id, vizitat) {
  const response = await fetch(`${API_URL}/destinatii/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vizitat }),
  })
  return citesteRaspuns(response)
}

// în plus față de enunț: ștergerea din lucrarea 3 ajunge acum pe server
export async function deleteDestinatie(id) {
  const response = await fetch(`${API_URL}/destinatii/${id}`, { method: 'DELETE' })
  return citesteRaspuns(response)
}
