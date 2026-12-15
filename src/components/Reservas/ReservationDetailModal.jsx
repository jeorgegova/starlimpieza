import { servicesOptions } from './constants'
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Phone,
  CreditCard,
  CheckCircle,
  History
} from 'lucide-react'

export default function ReservationDetailModal({
  showReservationDetailModal,
  setShowReservationDetailModal,
  reservationDetail,
  locationOptions,
  availableServices,
}) {
  if (!showReservationDetailModal || !reservationDetail) return null

  const serviceObj = availableServices?.find(s => s.id === reservationDetail.service_name)
  const serviceName =
    serviceObj?.name ||
    servicesOptions.find(s => s.value === reservationDetail.service_name)?.label ||
    `Servicio #${reservationDetail.service_name}`

  const locationObj = locationOptions?.find(l => l.id === reservationDetail.location_id)
  const locationLabel = locationObj?.location || `Ubicación #${reservationDetail.location_id}`

  const statusConfig =
    reservationDetail.status === 'confirmed'
      ? { label: 'Confirmada', color: '#15803d', bg: '#ecfdf5', border: '#a7f3d0', icon: <CheckCircle size={13} /> }
      : reservationDetail.status === 'completed'
      ? { label: 'Finalizada', color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe', icon: <History size={13} /> }
      : { label: 'Pendiente', color: '#b45309', bg: '#fffbeb', border: '#fde68a', icon: <Clock size={13} /> }

  const formattedDate = new Date(reservationDetail.assigned_date + 'T12:00:00').toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 11000,
        padding: '1rem',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
      onClick={() => setShowReservationDetailModal(false)}
    >
      <div
        className="client-animate-in"
        style={{
          background: '#fff',
          borderRadius: 24,
          maxWidth: 460,
          width: '100%',
          boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.2)',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera limpia */}
        <div
          style={{
            padding: '1.5rem 1.5rem 1.25rem',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b', fontVariantNumeric: 'tabular-nums' }}>
                Reserva #{reservationDetail.id.toString().slice(-6)}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '2px 9px',
                  borderRadius: 999,
                  background: statusConfig.bg,
                  border: `1px solid ${statusConfig.border}`,
                  color: statusConfig.color,
                  fontSize: '0.74rem',
                  fontWeight: 700,
                }}
              >
                {statusConfig.icon}
                {statusConfig.label}
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em' }}>
              {serviceName}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setShowReservationDetailModal(false)}
            aria-label="Cerrar"
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              border: '1px solid #e2e8f0',
              background: '#fff',
              color: '#64748b',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'background 0.15s ease, color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#f8fafc'
              e.currentTarget.style.color = '#0f172a'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#fff'
              e.currentTarget.style.color = '#64748b'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Cuerpo de detalles */}
        <div style={{ padding: '1.35rem 1.5rem 1.5rem' }}>
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: 16,
              padding: '1.1rem',
              display: 'grid',
              gap: '0.95rem',
            }}
          >
            <DetailItem
              icon={<Calendar size={16} />}
              label="Fecha programada"
              value={formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1)}
            />

            {(reservationDetail.shift || reservationDetail.hours) && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.95rem' }}>
                {reservationDetail.shift && (
                  <DetailItem
                    icon={<Clock size={16} />}
                    label="Jornada"
                    value={reservationDetail.shift === 'mañana' ? 'Mañana' : 'Tarde'}
                  />
                )}
                {reservationDetail.hours && (
                  <DetailItem
                    icon={<Clock size={16} />}
                    label="Duración"
                    value={`${reservationDetail.hours} horas`}
                  />
                )}
              </div>
            )}

            <DetailItem
              icon={<MapPin size={16} />}
              label="Ubicación"
              value={reservationDetail.address ? `${locationLabel} · ${reservationDetail.address}` : locationLabel}
            />

            <DetailItem
              icon={<Phone size={16} />}
              label="Teléfono de contacto"
              value={reservationDetail.phone || 'No especificado'}
            />

            {reservationDetail.hours && (
              <DetailItem
                icon={<CreditCard size={16} />}
                label="Precio estimado"
                value={`${Math.round(reservationDetail.hours * 20)} €`}
                highlight
              />
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowReservationDetailModal(false)}
            style={{
              marginTop: '1.25rem',
              width: '100%',
              padding: '0.8rem',
              borderRadius: 12,
              border: 'none',
              background: '#0f172a',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.92rem',
              cursor: 'pointer',
              transition: 'opacity 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}

function DetailItem({ icon, label, value, highlight }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem' }}>
      <div style={{ color: '#64748b', marginTop: 2, flexShrink: 0 }}>{icon}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.1rem' }}>
          {label}
        </div>
        <div
          style={{
            fontSize: '0.92rem',
            fontWeight: highlight ? 700 : 600,
            color: highlight ? '#17689d' : '#0f172a',
            lineHeight: 1.4,
            wordBreak: 'break-word',
          }}
        >
          {value}
        </div>
      </div>
    </div>
  )
}
