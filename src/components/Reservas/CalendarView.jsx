import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../../supabaseClient'
import { servicesOptions, calendarStyles, responsiveModalStyles } from './constants'
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Clock,
  Calendar as CalendarIcon,
  ArrowRight,
  Ban
} from 'lucide-react'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export default function CalendarView({
  user,
  service,
  setService,
  events,
  loading,
  handleSelectSlot,
  calDate,
  setCalDate,
  openReservationDetail,
}) {
  const [availableServices, setAvailableServices] = useState([])
  const [focusedDate, setFocusedDate] = useState(null)

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const { data, error } = await supabase
          .from('service_available')
          .select('*')
          .order('display_order', { ascending: true })
          .order('name', { ascending: true })

        if (error) throw error

        if (data && data.length > 0) {
          const active = data.filter(s => s.is_active !== false)
          setAvailableServices(active)
          const defaultSrv = active.find(s => s.id === 8) || active[0]
          if (defaultSrv && !service) {
            setService(defaultSrv.id)
          }
        } else {
          const idMap = {
            'Limpieza de casas': 8,
            'Turismo & Airbnb': 1,
            'Servicios Forestales': 2,
            'Cristales Premium': 3,
            'Gestión de Terrenos': 4,
            'Limpiezas de Garajes': 5,
            'Limpieza de Cocinas': 6,
            'Comunidades': 7
          }
          setAvailableServices(
            servicesOptions.map(s => ({
              id: idMap[s.value] || s.value,
              name: s.label,
              description: s.description
            }))
          )
        }
      } catch (error) {
        console.error('Error fetching services:', error)
      }
    }
    fetchServices()
  }, [])

  const serviceIdNum = typeof service === 'number' ? service : parseInt(service, 10)
  const currentService =
    availableServices.find(s => s.id === serviceIdNum || s.id === service) ||
    availableServices.find(s => s.id === 8) ||
    availableServices[0] ||
    { id: null, name: typeof service === 'string' ? service : 'Cargando servicio...', description: '' }

  const isHouseCleaning =
    service === 'Limpieza de casas' ||
    serviceIdNum === 8 ||
    (typeof currentService?.name === 'string' && currentService.name.toLowerCase().includes('casa'))

  const viewDate = useMemo(() => (calDate ? new Date(calDate) : new Date()), [calDate])
  const year = viewDate.getFullYear()
  const month = viewDate.getMonth()

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1)
    const lastDayOfMonth = new Date(year, month + 1, 0)
    // Monday-based index (0 = Mon ... 6 = Sun)
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7
    const days = []

    for (let i = 0; i < startOffset; i++) {
      days.push(null)
    }
    for (let d = 1; d <= lastDayOfMonth.getDate(); d++) {
      days.push(new Date(year, month, d))
    }
    return days
  }, [year, month])

  const today = useMemo(() => {
    const t = new Date()
    t.setHours(0, 0, 0, 0)
    return t
  }, [])

  const getDayStatus = (dateObj) => {
    if (!dateObj) return { type: 'empty' }
    const checkDate = new Date(dateObj)
    checkDate.setHours(0, 0, 0, 0)

    if (checkDate < today) {
      return { type: 'past' }
    }

    const eventsOnDate = (events || []).filter((ev) => {
      const evDate = new Date(ev.start)
      evDate.setHours(0, 0, 0, 0)
      return evDate.getTime() === checkDate.getTime()
    })

    const myEvent = eventsOnDate.find(ev => ev.resource === 'my-reservation')
    const reservedCount = eventsOnDate.filter(ev => ev.resource === 'reserved').length

    const isOccupied = isHouseCleaning
      ? reservedCount >= 2
      : eventsOnDate.length > 0 && !myEvent

    if (myEvent) {
      return { type: 'mine', event: myEvent }
    }
    if (isOccupied) {
      return { type: 'occupied' }
    }
    return { type: 'available' }
  }

  const changeMonth = (delta) => {
    const next = new Date(year, month + delta, 1)
    if (setCalDate) setCalDate(next)
    setFocusedDate(null)
  }

  const handleDayClick = (dateObj, status) => {
    if (!dateObj || status.type === 'past' || status.type === 'occupied') return
    if (status.type === 'mine' && status.event?.reservationData) {
      openReservationDetail(status.event.reservationData)
      return
    }
    setFocusedDate(dateObj)
    handleSelectSlot({ start: new Date(dateObj) })
  }

  return (
    <div className="client-animate-in">
      <style>{calendarStyles + responsiveModalStyles + `
        .booking-shell {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 1.5rem;
          align-items: start;
        }
        @media (max-width: 900px) {
          .booking-shell {
            grid-template-columns: 1fr;
          }
        }
        .srv-item {
          width: 100%;
          text-align: left;
          padding: 0.8rem 0.95rem;
          border-radius: 12px;
          border: 1px solid transparent;
          background: transparent;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
        }
        .srv-item:hover {
          background: #f4f4f5;
        }
        .srv-item.active {
          background: #09090b;
          border-color: #09090b;
        }
        .cal-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 6px;
        }
        .cal-day-btn {
          position: relative;
          height: 52px;
          border-radius: 12px;
          border: 1px solid transparent;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-size: 0.92rem;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          transition: transform 0.16s cubic-bezier(0.2, 0, 0, 1), background-color 0.15s ease, border-color 0.15s ease;
        }
        .cal-day-btn.available {
          background: #f0fdf4;
          border-color: #bbf7d0;
          color: #15803d;
          cursor: pointer;
        }
        .cal-day-btn.available:hover {
          background: #dcfce7;
          border-color: #16a34a;
          transform: scale(1.03);
        }
        .cal-day-btn.available:active {
          transform: scale(0.97);
        }
        .cal-day-btn.occupied {
          background: #fef2f2;
          border-color: #fecaca;
          color: #dc2626;
          cursor: not-allowed;
          opacity: 0.85;
        }
        .cal-day-btn.mine {
          background: #eff6ff;
          border-color: #3b82f6;
          color: #1d4ed8;
          cursor: pointer;
        }
        .cal-day-btn.mine:hover {
          background: #dbeafe;
          transform: scale(1.03);
        }
        .cal-day-btn.past {
          background: #fafafa;
          color: #d4d4d8;
          cursor: not-allowed;
        }
        .cal-day-btn.is-today {
          box-shadow: inset 0 0 0 2px #09090b;
        }
        .cal-nav-btn {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: 1px solid #e4e4e7;
          background: #fff;
          color: #09090b;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
        }
        .cal-nav-btn:hover {
          background: #f4f4f5;
          border-color: #d4d4d8;
        }
        @media (max-width: 520px) {
          .cal-day-btn {
            height: 44px;
            font-size: 0.85rem;
            border-radius: 10px;
          }
          .cal-grid {
            gap: 5px;
          }
        }
      `}</style>

      <div className="booking-shell">
        {/* PANEL IZQUIERDO: Lista limpia de servicios */}
        <aside
          style={{
            background: '#fafafa',
            borderRadius: 20,
            border: '1px solid #e4e4e7',
            padding: '1.15rem',
          }}
        >
          <div style={{ marginBottom: '0.9rem', paddingBottom: '0.75rem', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: '0.2rem' }}>
              Paso 1
            </div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.015em' }}>
              Elige el servicio
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            {availableServices.map((option) => {
              const isSelected = String(option.id) === String(currentService?.id)
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setService(option.id)}
                  className={`srv-item ${isSelected ? 'active' : ''}`}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '0.92rem',
                        fontWeight: isSelected ? 700 : 600,
                        color: isSelected ? '#ffffff' : '#1e293b',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {option.name}
                    </div>
                    {option.price_per_hour && (
                      <div style={{ fontSize: '0.78rem', color: isSelected ? 'rgba(255,255,255,0.88)' : '#64748b', marginTop: '0.1rem' }}>
                        Desde {option.price_per_hour} {option.price_unit || '€/h'}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <span
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.25)',
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Check size={13} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {currentService?.description && (
            <div
              style={{
                marginTop: '1rem',
                paddingTop: '0.9rem',
                borderTop: '1px solid #f1f5f9',
                fontSize: '0.84rem',
                color: '#64748b',
                lineHeight: 1.5,
              }}
            >
              {currentService.description}
            </div>
          )}
        </aside>

        {/* PANEL DERECHO: Calendario tipo Cal.com / Linear */}
        <section
          style={{
            background: '#ffffff',
            borderRadius: 20,
            border: '1px solid #e4e4e7',
            padding: '1.35rem',
          }}
        >
          {/* Cabecera del mes */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginBottom: '0.15rem' }}>
                Paso 2 · {currentService?.name}
              </div>
              <h3
                style={{
                  margin: 0,
                  fontSize: '1.3rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  letterSpacing: '-0.02em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <CalendarIcon size={19} color="#17689d" />
                {MONTHS_ES[month]} {year}
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <button
                type="button"
                className="cal-nav-btn"
                onClick={() => changeMonth(-1)}
                aria-label="Mes anterior"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="cal-nav-btn"
                style={{ width: 'auto', padding: '0 0.8rem', fontSize: '0.82rem', fontWeight: 600 }}
                onClick={() => setCalDate && setCalDate(new Date())}
              >
                Hoy
              </button>
              <button
                type="button"
                className="cal-nav-btn"
                onClick={() => changeMonth(1)}
                aria-label="Mes siguiente"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '4rem 1rem', textAlign: 'center', color: '#64748b' }}>
              <Clock size={24} style={{ marginBottom: '0.5rem', opacity: 0.7 }} />
              <div style={{ fontSize: '0.92rem', fontWeight: 500 }}>Cargando disponibilidad...</div>
            </div>
          ) : (
            <>
              {/* Días de la semana */}
              <div className="cal-grid" style={{ marginBottom: '0.5rem' }}>
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    style={{
                      textAlign: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      padding: '0.25rem 0',
                    }}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Cuadrícula de días */}
              <div className="cal-grid">
                {calendarDays.map((dateObj, idx) => {
                  if (!dateObj) {
                    return <div key={`empty-${idx}`} />
                  }

                  const status = getDayStatus(dateObj)
                  const isTodayDate = isSameDay(dateObj, today)
                  const isFocused = focusedDate && isSameDay(dateObj, focusedDate)

                  return (
                    <button
                      key={dateObj.toISOString()}
                      type="button"
                      disabled={status.type === 'past' || status.type === 'occupied'}
                      onClick={() => handleDayClick(dateObj, status)}
                      title={
                        status.type === 'available'
                          ? 'Disponible — Toca para reservar'
                          : status.type === 'occupied'
                          ? 'Ocupado'
                          : status.type === 'mine'
                          ? 'Tu reserva — Toca para ver detalles'
                          : 'Fecha pasada'
                      }
                      className={`cal-day-btn ${status.type} ${isTodayDate ? 'is-today' : ''}`}
                      style={
                        isFocused
                          ? { boxShadow: '0 0 0 2px #16a34a' }
                          : undefined
                      }
                    >
                      <span>{dateObj.getDate()}</span>
                      {status.type === 'occupied' && (
                        <Ban size={10} style={{ marginTop: 2, opacity: 0.7 }} />
                      )}
                      {status.type === 'mine' && (
                        <span
                          style={{
                            width: 14,
                            height: 3,
                            borderRadius: 999,
                            background: '#2563eb',
                            marginTop: 3,
                          }}
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {/* Leyenda inferior limpia */}
          <div
            style={{
              marginTop: '1.25rem',
              paddingTop: '1rem',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.82rem', fontWeight: 600 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#15803d' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#16a34a' }} />
                Disponible
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#dc2626' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#ef4444' }} />
                Ocupado
              </span>
              {user && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#1d4ed8' }}>
                  <span style={{ width: 10, height: 10, borderRadius: 3, background: '#2563eb' }} />
                  Tu reserva
                </span>
              )}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#94a3b8' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: '#e2e8f0' }} />
                Pasado
              </span>
            </div>

            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              Toca un día verde para reservar <ArrowRight size={13} />
            </span>
          </div>
        </section>
      </div>
    </div>
  )
}
