import {
  Calendar,
  Settings,
  Users,
  UserCog,
  Globe
} from 'lucide-react'

export default function TabNavigation({ user, activeTab, setActiveTab, userReservations }) {
  if (!user) return null

  let tabs = []

  // Admin tabs order: Gestión de Reservas, Hacer Reserva, CRM, Usuarios
  if (user.role === "admin") {
    tabs = [
      {
        id: "admin",
        label: "Gestión de Reservas",
        icon: <Settings size={20} />,
        color: "#6366f1",
        bg: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)"
      },
      {
        id: "calendar",
        label: "Hacer Reserva",
        icon: <Calendar size={20} />,
        color: "#22c55e",
        bg: "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)"
      },
      {
        id: "crm",
        label: "CRM Clientes",
        icon: <Users size={20} />,
        color: "#8b5cf6",
        bg: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
      },
      {
        id: "users",
        label: "Usuarios",
        icon: <UserCog size={20} />,
        color: "#0ea5e9",
        bg: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)"
      },
      {
        id: "webConfig",
        label: "Configuración Web",
        icon: <Globe size={20} />,
        color: "#0f766e",
        bg: "linear-gradient(135deg, #0f766e 0%, #115e59 100%)"
      },
    ]
  } else {
    // Non-admin users get these tabs
    tabs = [
      {
        id: "calendar",
        label: "Hacer Reserva",
        icon: <Calendar size={20} />,
        color: "#22c55e",
        bg: "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)"
      },
      {
        id: "myReservations",
        label: "Mis Reservas",
        icon: <Calendar size={20} />,
        color: "#3b82f6",
        bg: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
        count: userReservations.length
      },
      {
        id: "loyalty",
        label: "Bonificaciones",
        icon: <Users size={20} />,
        color: "#f59e0b",
        bg: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
      }
    ]
  }

  return (
    <div style={{ marginBottom: "2rem" }}>
      <div
        className="tab-cards-grid"
        style={{
          display: "flex",
          gap: "0.4rem",
          padding: "0.35rem",
          borderRadius: 20,
          background: "rgba(15, 23, 42, 0.045)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: "1px solid rgba(226, 232, 240, 0.7)",
          overflowX: "auto",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: "1",
                minWidth: "145px",
                padding: "0.7rem 1rem",
                borderRadius: 16,
                background: isActive ? "#ffffff" : "transparent",
                border: "none",
                cursor: "pointer",
                transition: "all 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.55rem",
                boxShadow: isActive
                  ? "0 4px 14px -2px rgba(15, 23, 42, 0.1), 0 1px 2px rgba(15, 23, 42, 0.04)"
                  : "none",
                position: "relative",
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.55)"
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.background = "transparent"
                }
              }}
            >
              <div style={{
                color: isActive ? tab.color : "#64748b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "color 0.25s ease"
              }}>
                {tab.icon}
              </div>

              <div
                style={{
                  color: isActive ? "#0f172a" : "#475569",
                  fontSize: "0.88rem",
                  fontWeight: isActive ? 700 : 600,
                  letterSpacing: "-0.01em",
                  whiteSpace: "nowrap",
                  transition: "color 0.25s ease"
                }}
              >
                {tab.label}
              </div>

              {tab.count > 0 && (
                <div
                  style={{
                    background: isActive ? tab.color : "rgba(15, 23, 42, 0.08)",
                    color: isActive ? "#fff" : "#475569",
                    borderRadius: "999px",
                    minWidth: "20px",
                    height: "20px",
                    padding: "0 6px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {tab.count}
                </div>
              )}
            </button>
          );
        })}
      </div>
      <style>{`
        .tab-cards-grid::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  )
}