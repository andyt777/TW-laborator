export const getNevizitate = (list) => list.filter((d) => !d.vizitat)

export const totalZile = (list) => list.reduce((total, d) => total + d.zile, 0)

export const marcheazaVizitat = (list, id) =>
  list.map((d) => (d.id === id ? { ...d, vizitat: !d.vizitat } : d))

export const adaugaDestinatie = (list, destinatie) => [...list, destinatie]

// acordul numeralului: de la 20 în sus apare „de” (18 zile, dar 21 de zile)
export const nr = (n, cuvant) =>
  (n % 100 >= 20 ? `${n} de ${cuvant}` : `${n} ${cuvant}`)

// în plus față de anexa A: folosită de butonul „Șterge” din lucrarea 3
export const stergeDestinatie = (list, id) => list.filter((d) => d.id !== id)
