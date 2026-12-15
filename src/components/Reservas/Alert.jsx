import { CheckCircle2, AlertCircle } from 'lucide-react'

export default function Alert({ alertMessage, alertType, setAlertMessage }) {
  if (!alertMessage) return null

  const isSuccess = alertType === 'success'

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.4)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 13000,
        padding: '1rem',
      }}
      onClick={() => setAlertMessage('')}
    >
      <div
        className="client-animate-in"
        style={{
          background: '#fff',
          borderRadius: 22,
          border: '1px solid #e2e8f0',
          padding: '2rem 1.75rem 1.75rem',
          maxWidth: 380,
          width: '100%',
          textAlign: 'center',
          boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.2)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            width: 56,
            height: 56,
            margin: '0 auto 1rem',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isSuccess ? '#ecfdf5' : '#fef2f2',
            border: `1px solid ${isSuccess ? '#a7f3d0' : '#fecaca'}`,
            color: isSuccess ? '#16a34a' : '#dc2626',
          }}
        >
          {isSuccess ? <CheckCircle2 size={28} /> : <AlertCircle size={28} />}
        </div>

        <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
          {isSuccess ? 'Listo' : 'Atención'}
        </h3>

        <p style={{ margin: '0 0 1.4rem', fontSize: '0.92rem', color: '#475569', lineHeight: 1.5 }}>
          {alertMessage}
        </p>

        <button
          type="button"
          onClick={() => setAlertMessage('')}
          style={{
            width: '100%',
            background: isSuccess ? '#16a34a' : '#0f172a',
            color: '#fff',
            border: 'none',
            borderRadius: 12,
            padding: '0.78rem 1.5rem',
            fontSize: '0.92rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Aceptar
        </button>
      </div>
    </div>
  )
}
