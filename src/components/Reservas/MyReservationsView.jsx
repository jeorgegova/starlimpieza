import { useState } from 'react'
import {
  Calendar,
  MapPin,
  Phone,
  Home,
  CheckCircle,
  Clock,
  ChevronRight,
  History,
  Plus,
  Search
} from 'lucide-react'

const MONTHS_SHORT = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

export default function MyReservationsView({
  userReservations,
  setActiveTab,
  openReservationDetail,
  locationOptions,
  availableServices
}) {
  const [filterStatus, setFilterStatus] = useState(null)

  const getStatusInfo = (status) => {
    switch (status) {
      case 'confirmed':
        return {
          label: 'Confirmada',
          color: '#15803d',
          bg: '#ecfdf5',
          border: '#a7f3d0',
          dot: '#16a34a',
          icon: <CheckCircle size={13} />
        }
      case 'completed':
        return {
          label: 'Finalizada',
          color: '#1d4ed8',
          bg: '#eff6ff',
          border: '#bfdbfe',
          dot: '#2563eb',
          icon: <History size={13} />
        }
      case 'pending':
      default:
        return {
          label: 'Pendiente',
          color: '#b45309',
          bg: '#fffbeb',
          border: '#fde68a',
          dot: '#f59e0b',
          icon: <Clock size={13} />
        }
    }
  }

  const counts = {
    all: userReservations.length,
    pending: userReservations.filter(r => r.status === 'pending' || !r.status).length,
    confirmed: userReservations.filter(r => r.status === 'confirmed').length,
    completed: userReservations.filter(r => r.status === 'completed').length,
  }

  const filters = [
    { id: null, label: 'Todas', count: counts.all, dot: '#64748b' },
    { id: 'pending', label: 'Pendientes', count: counts.pending, dot: '#f59e0b' },
    { id: 'confirmed', label: 'Confirmadas', count: counts.confirmed, dot: '#16a34a' },
    { id: 'completed', label: 'Finalizadas', count: counts.completed, dot: '#2563eb' },
  ]

  const filteredReservations = filterStatus
    ? userReservations.filter(r =>
        filterStatus === 'pending' ? (r.status === 'pending' || !r.status) : r.status === filterStatus
      )
    : userReservations

  return (
    <div className="client-animate-in" style={{ paddingBottom: '2rem' }}>
      <style>{`
        .res-card {
          background: #ffffff;
          border: 1px solid #e4e4e7;
          border-radius: 16px;
          padding: 1.05rem 1.25rem;
          display: grid;
          grid-template-columns: 68px 1fr auto;
          gap: 1.15rem;
          align-items: center;
          cursor: pointer;
          transition: transform 0.16s cubic-bezier(0.2, 0, 0, 1), border-color 0.15s ease, background-color 0.15s ease;
        }
        .res-card:hover {
          border-color: #09090b;
          background: #fafafa;
        }
        @media (max-width: 640px) {
          .res-card {
            grid-template-columns: 60px 1fr;
            gap: 0.9rem;
            padding: 1rem;
          }
          .res-card-action {
            grid-column: 1 / -1;
            justify-content: space-between;
            padding-top: 0.75rem;
            border-top: 1px solid #f1f5f9;
          }
        }
      `}</style>

      {/* Cabecera compacta */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.025em' }}>
            Mis Reservas
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.9rem', color: '#64748b' }}>
            Consulta el estado y los detalles de tus citas programadas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.6rem 1.1rem',
            borderRadius: 12,
            border: 'none',
            background: '#17689d',
            color: '#fff',
            fontWeight: 600,
            fontSize: '0.88rem',
            cursor: 'pointer',
            boxShadow: '0 4px 12px -2px rgba(23, 104, 157, 0.3)',
            transition: 'background 0.2s ease',
          }}
        >
          <Plus size={16} /> Nueva reserva
        </button>
      </div>

      {userReservations.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '4rem 1.5rem',
            background: '#fff',
            borderRadius: 20,
            border: '1px solid #e2e8f0',
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              margin: '0 auto 1rem',
              borderRadius: 16,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
            }}
          >
            <Calendar size={26} />
          </div>
          <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
            Aún no tienes reservas
          </h3>
          <p style={{ margin: '0 auto 1.5rem', maxWidth: 360, fontSize: '0.92rem', color: '#64748b', lineHeight: 1.5 }}>
            Elige un servicio y selecciona un día disponible en el calendario para programar tu primera limpieza.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.7rem 1.35rem',
              borderRadius: 12,
              border: 'none',
              background: '#16a34a',
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.92rem',
              cursor: 'pointer',
            }}
          >
            Ir al calendario <ChevronRight size={16} />
          </button>
        </div>
      ) : (
        <>
          {/* Filtros de estado */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
            {filters.map((f) => {
              const active = filterStatus === f.id
              return (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => setFilterStatus(f.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.48rem 0.9rem',
                    borderRadius: 999,
                    border: active ? '1.5px solid #0f172a' : '1px solid #e2e8f0',
                    background: active ? '#0f172a' : '#fff',
                    color: active ? '#fff' : '#334155',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: active ? '#fff' : f.dot,
                    }}
                  />
                  <span>{f.label}</span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      opacity: active ? 0.85 : 0.65,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {f.count}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Lista de reservas */}
          {filteredReservations.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '3rem 1.5rem',
                background: '#fff',
                borderRadius: 18,
                border: '1px solid #e2e8f0',
                color: '#64748b',
              }}
            >
              <Search size={28} style={{ marginBottom: '0.6rem', opacity: 0.5 }} />
              <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                No hay reservas en esta categoría
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {filteredReservations.map((reservation) => {
                const statusInfo = getStatusInfo(reservation.status)
                const service = availableServices?.find(s => s.id === reservation.service_name)
                const serviceName = service?.name || `Servicio #${reservation.service_name}`
                const location = locationOptions?.find(l => l.id === reservation.location_id)
                const dateObj = new Date(reservation.assigned_date + 'T12:00:00')
                const dayNum = dateObj.getDate()
                const monthShort = MONTHS_SHORT[dateObj.getMonth()] || ''

                return (
                  <div
                    key={reservation.id}
                    className="res-card"
                    onClick={() => openReservationDetail(reservation)}
                  >
                    {/* Bloque de fecha compacto */}
                    <div
                      style={{
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: 14,
                        padding: '0.55rem 0.4rem',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em' }}>
                        {monthShort}
                      </div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>
                        {dayNum}
                      </div>
                    </div>

                    {/* Información principal */}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                        <h4 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700, color: '#0f172a' }}>
                          {serviceName}
                        </h4>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            padding: '2px 9px',
                            borderRadius: 999,
                            background: statusInfo.bg,
                            border: `1px solid ${statusInfo.border}`,
                            color: statusInfo.color,
                            fontSize: '0.75rem',
                            fontWeight: 700,
                          }}
                        >
                          {statusInfo.icon}
                          {statusInfo.label}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '0.85rem',
                          fontSize: '0.84rem',
                          color: '#64748b',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                          <MapPin size={14} /> {location?.location || `Ubicación #${reservation.location_id}`}
                        </span>
                        {reservation.address && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Home size={14} /> {reservation.address}
                          </span>
                        )}
                        {reservation.phone && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Phone size={14} /> {reservation.phone}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Acción */}
                    <div
                      className="res-card-action"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        color: '#17689d',
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span>Ver detalles</span>
                      <ChevronRight size={16} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}
