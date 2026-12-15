import { useState } from 'react'
import {
  X,
  Mail,
  Phone,
  MapPin,
  Search,
  Users,
  ChevronRight
} from 'lucide-react'

export default function ClientSelectionModal({
  showClientSelectionModal,
  setShowClientSelectionModal,
  users,
  onClientSelect,
}) {
  const [query, setQuery] = useState('')

  if (!showClientSelectionModal) return null

  const registeredClients = (users || []).filter(user => user.role === 'user')
  const filteredClients = registeredClients.filter((c) => {
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return (
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.address?.toLowerCase().includes(q)
    )
  })

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.42)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 11000,
        padding: '1rem',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
      onClick={() => setShowClientSelectionModal(false)}
    >
      <div
        className="client-animate-in"
        style={{
          background: '#fff',
          borderRadius: 24,
          maxWidth: 500,
          width: '100%',
          maxHeight: '85vh',
          boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.22)',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera limpia */}
        <div
          style={{
            padding: '1.5rem 1.5rem 1.15rem',
            borderBottom: '1px solid #f1f5f9',
            background: '#fff',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#17689d', marginBottom: '0.25rem' }}>
                Panel Administrativo
              </div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, margin: 0, color: '#0f172a', letterSpacing: '-0.02em' }}>
                Seleccionar Cliente
              </h3>
              <p style={{ color: '#64748b', fontSize: '0.88rem', margin: '0.25rem 0 0' }}>
                Elige el perfil para asignar la nueva reserva.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowClientSelectionModal(false)}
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
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Buscador rápido */}
          {registeredClients.length > 0 && (
            <div style={{ position: 'relative', marginTop: '1rem' }}>
              <Search
                size={16}
                color="#94a3b8"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por nombre, correo o teléfono..."
                style={{
                  width: '100%',
                  padding: '0.6rem 0.9rem 0.6rem 2.3rem',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  fontSize: '0.88rem',
                  color: '#0f172a',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}
        </div>

        {/* Lista de clientes */}
        <div style={{ padding: '1.15rem 1.5rem', overflowY: 'auto', flex: 1, background: '#f8fafc' }}>
          {filteredClients.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1.5rem', background: '#fff', borderRadius: 18, border: '1px solid #e2e8f0' }}>
              <Users size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
              <p style={{ color: '#64748b', fontSize: '0.92rem', fontWeight: 500, margin: 0 }}>
                {registeredClients.length === 0
                  ? 'No hay clientes registrados en el sistema'
                  : 'No se encontraron clientes con ese criterio'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.7rem' }}>
              {filteredClients.map((client) => (
                <div
                  key={client.id}
                  style={{
                    padding: '1rem 1.1rem',
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    cursor: 'pointer',
                    transition: 'transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#17689d'
                    e.currentTarget.style.transform = 'translateY(-1px)'
                    e.currentTarget.style.boxShadow = '0 8px 20px -8px rgba(15, 23, 42, 0.1)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#e2e8f0'
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                  onClick={() => {
                    onClientSelect(client)
                    setShowClientSelectionModal(false)
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 11,
                          background: '#f0f7ff',
                          color: '#17689d',
                          border: '1px solid #dbeafe',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1rem',
                          fontWeight: 700,
                        }}
                      >
                        {(client.name || 'C').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.98rem' }}>{client.name}</div>
                        {client.email && (
                          <div style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Mail size={12} /> {client.email}
                          </div>
                        )}
                      </div>
                    </div>
                    <ChevronRight size={16} color="#94a3b8" />
                  </div>

                  {(client.phone || client.address) && (
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.85rem',
                        fontSize: '0.82rem',
                        color: '#64748b',
                        paddingTop: '0.55rem',
                        borderTop: '1px solid #f1f5f9',
                      }}
                    >
                      {client.phone && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Phone size={13} /> {client.phone}
                        </span>
                      )}
                      {client.address && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <MapPin size={13} /> {client.address}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '1rem 1.5rem', background: '#fff', borderTop: '1px solid #f1f5f9' }}>
          <button
            type="button"
            onClick={() => setShowClientSelectionModal(false)}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: 12,
              border: '1px solid #e2e8f0',
              background: '#fff',
              color: '#334155',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
            }}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}
