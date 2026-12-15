import { LogOut, User, Shield, ExternalLink } from 'lucide-react'

export default function UserInfo({ user, handleLogout }) {
  if (!user) return null;

  const isAdmin = user.role === "admin";
  const firstLetter = user.name ? user.name[0].toUpperCase() : (user.email ? user.email[0].toUpperCase() : "U");

  return (
    <div
      style={{
        background: "rgba(255, 255, 255, 0.85)",
        backdropFilter: "blur(18px) saturate(180%)",
        WebkitBackdropFilter: "blur(18px) saturate(180%)",
        padding: "0.9rem 1.35rem",
        borderRadius: 22,
        marginBottom: "1.5rem",
        border: "1px solid rgba(226, 232, 240, 0.85)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 6px 24px -8px rgba(15, 23, 42, 0.07)",
        flexWrap: "wrap",
        gap: "1rem"
      }}
    >
      {/* User Information */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
        {/* Apple Squircle Avatar */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: isAdmin
              ? "linear-gradient(145deg, #f59e0b 0%, #d97706 100%)"
              : "linear-gradient(145deg, #17689d 0%, #2563eb 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: 700,
            fontSize: "1.15rem",
            boxShadow: isAdmin
              ? "0 6px 16px -4px rgba(245,158,11,0.4)"
              : "0 6px 16px -4px rgba(23,104,157,0.35)",
          }}
        >
          {firstLetter}
        </div>

        <div>
          <div
            style={{
              fontSize: "1.05rem",
              fontWeight: 700,
              color: "#0f172a",
              letterSpacing: "-0.02em",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem"
            }}
          >
            {user.name || user.email.split('@')[0]}
            {isAdmin && (
              <span style={{
                background: "rgba(245, 158, 11, 0.12)",
                color: "#b45309",
                fontSize: "0.7rem",
                padding: "2px 9px",
                borderRadius: "999px",
                fontWeight: 700,
              }}>
                Admin
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: "0.82rem",
              color: "#64748b",
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: "0.3rem"
            }}
          >
            {isAdmin ? <Shield size={12} /> : <User size={12} />}
            {isAdmin ? "Panel de Gestión Administrativa" : user.email}
          </div>
        </div>
      </div>

      {/* Logout Action */}
      <button
        onClick={handleLogout}
        style={{
          background: "rgba(239, 68, 68, 0.06)",
          color: "#dc2626",
          border: "1px solid rgba(239, 68, 68, 0.14)",
          borderRadius: 999,
          padding: "0.5rem 1.05rem",
          fontSize: "0.85rem",
          fontWeight: 600,
          cursor: "pointer",
          transition: "all 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
          display: "flex",
          alignItems: "center",
          gap: "0.45rem"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "rgba(239, 68, 68, 0.12)"
          e.currentTarget.style.transform = "translateY(-1px)"
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "rgba(239, 68, 68, 0.06)"
          e.currentTarget.style.transform = "translateY(0)"
        }}
      >
        Cerrar sesión <LogOut size={15} />
      </button>
    </div>
  );
}
