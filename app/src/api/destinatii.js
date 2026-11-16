// Ex. 5: pe durata măsurătorilor cu db-mare.json, portul se schimbă temporar în 3002
const API_URL = 'http://localhost:3001'

// toate cererile verifică răspunsul la fel: un status de eroare oprește execuția
async function citesteRaspuns(response) {
  if (!response.ok) {
    throw new Error(`Serverul a răspuns cu ${response.status}`)
  }
  return response.json()
}

// Ex. 1a, modificată la Ex. 5c: cere o singură pagină și întoarce obiectul primit
// { first, prev, next, last, pages, items, data: [...] }, nu doar lista
export async function getDestinatii(pagina = 1) {
  const response = await fetch(`${API_URL}/destinatii?_page=${pagina}&_per_page=20`)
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
