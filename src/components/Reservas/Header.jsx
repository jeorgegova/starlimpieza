export default function Header({ user }) {
  if (user) return null

  const steps = [
    { num: '01', label: 'Elige servicio' },
    { num: '02', label: 'Toca un día verde' },
    { num: '03', label: 'Confirma cita' },
  ]

  return (
    <div
      className="client-animate-in"
      style={{
        marginBottom: '1.5rem',
        padding: '1.75rem',
        background: '#fafafa',
        borderRadius: 20,
        border: '1px solid #e4e4e7',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.25rem',
      }}
    >
      <div>
        <h1
          style={{
            fontWeight: 700,
            fontSize: 'clamp(1.6rem, 3vw, 2.1rem)',
            margin: '0 0 0.35rem',
            color: '#09090b',
            letterSpacing: '-0.04em',
            lineHeight: 1.1,
          }}
        >
          Programa tu limpieza
        </h1>
        <p
          style={{
            fontSize: '0.94rem',
            color: '#71717a',
            margin: 0,
            lineHeight: 1.45,
          }}
        >
          Disponibilidad en tiempo real. Reserva en menos de un minuto.
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {steps.map((s) => (
          <div
            key={s.num}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.45rem 0.85rem',
              borderRadius: 10,
              background: '#ffffff',
              border: '1px solid #e4e4e7',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#18181b',
            }}
          >
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: s.num === '02' ? '#16a34a' : '#71717a',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {s.num}
            </span>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
