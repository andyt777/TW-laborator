export default function Cautare({ valoare, onChange }) {
  return (
    <div className="cautare">
      {/* câmp controlat: textul stă în starea lui App */}
      <input
        type="search"
        placeholder="Caută după oraș sau țară"
        value={valoare}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
