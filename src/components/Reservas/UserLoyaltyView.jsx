import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import { servicesOptions } from './constants'
import {
  Gift,
  CheckCircle,
  Clock,
  Target,
  Sparkles
} from 'lucide-react'

export default function UserLoyaltyView({ user }) {
  const [discountConfigs, setDiscountConfigs] = useState([])
  const [completedServices, setCompletedServices] = useState({})
  const [serviceProgress, setServiceProgress] = useState([])
  const [loading, setLoading] = useState(true)
  const [availableServices, setAvailableServices] = useState([])

  useEffect(() => {
    if (user) {
      fetchDiscountConfigs()
      fetchCompletedServices()
      fetchAvailableServices()
    }
  }, [user])

  useEffect(() => {
    if (discountConfigs.length > 0 && availableServices.length > 0) {
      calculateServiceProgress()
    } else if (discountConfigs.length === 0) {
      setServiceProgress([])
    }
  }, [discountConfigs, completedServices, availableServices])

  const fetchDiscountConfigs = async () => {
    try {
      const { data, error } = await supabase
        .from('service_discount_config')
        .select(`
          *,
          service_available:service_type (name)
        `)
        .eq('active', true)
        .order('service_type', { ascending: true })
        .order('services_required', { ascending: true })

      if (error) throw error

      const transformedData = (data || []).map(item => ({
        ...item,
        service_name: item.service_available?.name || item.service_type
      }))
      setDiscountConfigs(transformedData)
    } catch (error) {
      console.error('Error fetching discount configs:', error)
      try {
        const { data } = await supabase
          .from('service_discount_config')
          .select('*')
          .eq('active', true)
          .order('services_required', { ascending: true })
        setDiscountConfigs(data || [])
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError)
      }
    }
  }

  const fetchCompletedServices = async () => {
    try {
      const { data: userServices, error } = await supabase
        .from('user_services')
        .select('service_name, status')
        .eq('user_id', user.id)

      if (error) throw error

      const servicesCount = {}
      ;(userServices || []).forEach(service => {
        if (service.status === 'completed') {
          const serviceType = service.service_name
          servicesCount[serviceType] = (servicesCount[serviceType] || 0) + 1
        }
      })
      setCompletedServices(servicesCount)
    } catch (error) {
      console.error('Error fetching completed services:', error)
      setCompletedServices({})
    } finally {
      setLoading(false)
    }
  }

  const fetchAvailableServices = async () => {
    try {
      const { data, error } = await supabase
        .from('service_available')
        .select('id, name')
        .order('name', { ascending: true })

      if (error) throw error
      setAvailableServices(data || [])
    } catch (error) {
      console.error('Error fetching available services:', error)
    }
  }

  const calculateServiceProgress = () => {
    const completedCounts = { ...completedServices }
    const serviceIdToName = {}

    availableServices.forEach(service => {
      serviceIdToName[service.id] = service.name
      serviceIdToName[service.id.toString()] = service.name
    })

    servicesOptions.forEach(opt => {
      serviceIdToName[opt.value] = opt.label
      serviceIdToName[opt.value.toString()] = opt.label
    })

    const progressData = discountConfigs.map(config => {
      let serviceName = config.service_name
      if (!serviceName && config.service_type) {
        serviceName = serviceIdToName[config.service_type] || config.service_type.toString()
      }

      let completedCount = completedCounts[serviceName] || 0
      if (completedCount === 0 && config.service_type) {
        completedCount =
          completedCounts[config.service_type] ||
          completedCounts[config.service_type.toString()] ||
          completedCounts[serviceIdToName[config.service_type]] ||
          0
      }

      const required = Math.max(1, config.services_required || 1)
      const progress = Math.min((completedCount / required) * 100, 100)
      const isCompleted = completedCount >= required

      return {
        id: config.id,
        serviceName,
        completedCount,
        servicesRequired: required,
        discountPercentage: config.discount_percentage,
        progress,
        isCompleted,
      }
    })

    setServiceProgress(progressData)
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 1.5rem', background: '#fff', borderRadius: 20, border: '1px solid #e2e8f0' }}>
        <Clock size={24} color="#17689d" style={{ marginBottom: '0.6rem' }} />
        <p style={{ color: '#64748b', fontWeight: 500, margin: 0 }}>Cargando tus bonificaciones...</p>
      </div>
    )
  }

  const activeCount = serviceProgress.filter(p => p.isCompleted).length
  const totalCompleted = Object.values(completedServices).reduce((sum, n) => sum + n, 0)

  return (
    <div className="client-animate-in" style={{ paddingBottom: '2rem' }}>
      {/* Cabecera compacta + resumen */}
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
            Tus Bonificaciones
          </h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.9rem', color: '#64748b' }}>
            Acumula servicios completados y obtén descuentos automáticos en tu próxima reserva.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div
            style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: '0.5rem 0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.85rem',
              color: '#334155',
              fontWeight: 600,
            }}
          >
            <Sparkles size={15} color="#17689d" />
            <span>{totalCompleted} servicios completados</span>
          </div>
          <div
            style={{
              background: activeCount > 0 ? '#ecfdf5' : '#fff',
              border: `1px solid ${activeCount > 0 ? '#a7f3d0' : '#e2e8f0'}`,
              borderRadius: 12,
              padding: '0.5rem 0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.85rem',
              color: activeCount > 0 ? '#15803d' : '#334155',
              fontWeight: 700,
            }}
          >
            <Gift size={15} />
            <span>{activeCount} descuentos activos</span>
          </div>
        </div>
      </div>

      {/* Lista de progreso */}
      {serviceProgress.length === 0 ? (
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
            <Target size={26} />
          </div>
          <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
            Sin bonificaciones configuradas aún
          </h3>
          <p style={{ margin: '0 auto', maxWidth: 380, fontSize: '0.92rem', color: '#64748b', lineHeight: 1.5 }}>
            Completa tus reservas para desbloquear descuentos exclusivos por fidelidad.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1rem',
          }}
        >
          {serviceProgress.map((item) => {
            const unlocked = item.isCompleted
            const remaining = Math.max(0, item.servicesRequired - item.completedCount)

            return (
              <div
                key={item.id}
                style={{
                  background: unlocked ? '#f0fdf4' : '#ffffff',
                  border: `1px solid ${unlocked ? '#86efac' : '#e4e4e7'}`,
                  borderRadius: 16,
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.85rem',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div>
                    <div style={{ fontSize: '1.02rem', fontWeight: 700, color: '#0f172a' }}>
                      {item.serviceName}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '0.15rem' }}>
                      Meta: {item.servicesRequired} {item.servicesRequired === 1 ? 'servicio' : 'servicios'}
                    </div>
                  </div>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: unlocked ? '#ecfdf5' : '#f1f5f9',
                      color: unlocked ? '#15803d' : '#334155',
                      border: `1px solid ${unlocked ? '#a7f3d0' : '#e2e8f0'}`,
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {unlocked && <CheckCircle size={13} />}
                    {item.discountPercentage}% dto.
                  </span>
                </div>

                {/* Barra de progreso */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem' }}>
                    <span style={{ color: '#0f172a', fontVariantNumeric: 'tabular-nums' }}>
                      {item.completedCount} / {item.servicesRequired} completados
                    </span>
                    <span style={{ color: unlocked ? '#16a34a' : '#64748b', fontVariantNumeric: 'tabular-nums' }}>
                      {Math.round(item.progress)}%
                    </span>
                  </div>
                  <div style={{ height: 8, background: '#f1f5f9', borderRadius: 999, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${item.progress}%`,
                        height: '100%',
                        background: unlocked ? '#16a34a' : '#17689d',
                        borderRadius: 999,
                        transition: 'width 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  </div>
                </div>

                <div style={{ fontSize: '0.84rem', fontWeight: 500, color: unlocked ? '#15803d' : '#64748b' }}>
                  {unlocked
                    ? `Descuento del ${item.discountPercentage}% listo para aplicar en tu próxima reserva.`
                    : `Te ${remaining === 1 ? 'falta' : 'faltan'} ${remaining} ${remaining === 1 ? 'servicio' : 'servicios'} para activar este descuento.`}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
