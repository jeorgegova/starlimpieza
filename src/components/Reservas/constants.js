export const servicesOptions = [
  { value: "Limpieza de casas", label: "Limpieza de Casas", description: "Limpieza completa de tu hogar" },
  { value: "Turismo & Airbnb", label: "Turismo & Airbnb", description: "Preparación para huéspedes" },
  { value: "Servicios Forestales", label: "Servicios Forestales", description: "Mantenimiento de áreas verdes" },
  { value: "Cristales Premium", label: "Cristales Premium", description: "Limpieza especializada de cristales" },
  { value: "Gestión de Terrenos", label: "Gestión de Terrenos", description: "Mantenimiento de propiedades" },
  { value: "Limpiezas de Garajes", label: "Limpieza de Garajes", description: "Limpieza y organización" },
  { value: "Limpieza de Cocinas", label: "Limpieza de Cocinas", description: "Limpieza profunda de cocinas" },
  { value: "Comunidades", label: "Comunidades", description: "Mantenimiento de áreas comunes" },
]

export const calendarStyles = `
  @keyframes slideDown {
    from {
      transform: translateX(-50%) translateY(-100%);
      opacity: 0;
    }
    to {
      transform: translateX(-50%) translateY(0);
      opacity: 1;
    }
  }

  @keyframes appleFadeSlide {
    from {
      opacity: 0;
      transform: translateY(14px) scale(0.97);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @keyframes gentleBob {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-4px); }
  }

  .client-animate-in {
    animation: appleFadeSlide 0.42s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  }

  .bob-icon {
    animation: gentleBob 3s ease-in-out infinite;
  }

  .rbc-calendar {
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    border-radius: 24px;
    box-shadow: 0 12px 40px -12px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95);
    padding: 1.5rem;
    border: 1px solid rgba(226, 232, 240, 0.85);
  }
  .rbc-month-view, .rbc-time-view {
    border-radius: 18px;
    overflow: hidden;
    border: 1px solid #e2e8f0 !important;
  }
  .rbc-header {
    padding: 0.75rem 0.5rem !important;
    font-weight: 700 !important;
    font-size: 0.8rem !important;
    color: #475569 !important;
    text-transform: capitalize;
    border-bottom: 1px solid #e2e8f0 !important;
    background: #f8fafc;
  }
  .rbc-day-bg {
    transition: background-color 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, transform 0.22s ease;
  }
  .rbc-day-bg.day-available:hover {
    background-color: rgba(34, 197, 94, 0.24) !important;
    box-shadow: inset 0 0 0 2px #16a34a !important;
    cursor: pointer;
  }
  .rbc-day-bg.day-occupied:hover {
    background-color: rgba(239, 68, 68, 0.2) !important;
    cursor: not-allowed;
  }
  .rbc-event.reserved {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
    border: none !important;
    color: #fff !important;
    border-radius: 10px;
    padding: 4px 10px;
    font-size: 0.78rem;
    cursor: not-allowed;
    font-weight: 700;
    box-shadow: 0 2px 6px rgba(239, 68, 68, 0.25);
  }
  .rbc-event.my-reservation {
    background: linear-gradient(135deg, #17689d 0%, #2563eb 100%) !important;
    border: none !important;
    color: #fff !important;
    border-radius: 10px;
    padding: 4px 10px;
    font-size: 0.78rem;
    font-weight: 700;
    box-shadow: 0 2px 8px rgba(37, 99, 235, 0.28);
  }
  .rbc-selected {
    background-color: rgba(34, 197, 94, 0.28) !important;
    box-shadow: inset 0 0 0 2px #16a34a !important;
  }
  .rbc-today {
    box-shadow: inset 0 0 0 2px rgba(23, 104, 157, 0.45);
  }
  .rbc-toolbar {
    margin-bottom: 1.5rem;
    font-size: 0.95rem;
    gap: 0.75rem;
  }
  .rbc-btn-group {
    background: rgba(15, 23, 42, 0.045);
    padding: 4px;
    border-radius: 14px;
    display: inline-flex;
    gap: 2px;
  }
  .rbc-btn-group button {
    border-radius: 10px !important;
    padding: 0.45rem 0.95rem !important;
    font-weight: 600 !important;
    font-size: 0.85rem !important;
    transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1) !important;
    border: none !important;
    background: transparent !important;
    color: #475569 !important;
    margin: 0 !important;
  }
  .rbc-btn-group button.rbc-active {
    background: #fff !important;
    color: #0f172a !important;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08) !important;
  }
  .rbc-btn-group button:hover:not(.rbc-active) {
    background-color: rgba(255, 255, 255, 0.6) !important;
    color: #0f172a !important;
  }
  .rbc-toolbar-label {
    font-weight: 700;
    color: #0f172a;
    font-size: 1.2rem;
    letter-spacing: -0.02em;
    text-transform: capitalize;
  }
`

export const responsiveModalStyles = `
   @media (max-width: 768px) {
     .reservation-modal {
       padding: 1rem !important;
       min-width: 95vw !important;
       max-width: 95vw !important;
       max-height: 95vh !important;
       margin: 1rem !important;
     }
     .reservation-modal-buttons {
       flex-direction: column !important;
       gap: 0.5rem !important;
     }
     .reservation-modal-buttons button {
       width: 100% !important;
       min-width: unset !important;
     }

      /* AuthModal Responsive Styles */
      .auth-modal-container {
        padding: 1rem !important;
        border-radius: 24px !important;
        margin: 0.5rem !important;
        width: 100% !important;
        max-width: 100% !important;
        max-height: 95vh !important;
      }

      .auth-modal-description {
        display: none !important;
      }

      .auth-modal-title {
        font-size: 1.35rem !important;
        margin-bottom: 0 !important;
      }

      .auth-modal-header {
        margin-bottom: 0.75rem !important;
      }

      .auth-modal-close-button {
        top: 0.75rem !important;
        right: 0.75rem !important;
        width: 32px !important;
        height: 32px !important;
      }

      .auth-modal-icon-container {
        width: 36px !important;
        height: 36px !important;
        margin-bottom: 0.5rem !important;
      }

      .auth-modal-icon-container svg {
        width: 18px !important;
        height: 18px !important;
      }

      .auth-modal-form-group {
        margin-bottom: 0.5rem !important;
      }

      .auth-modal-input {
        padding: 0.75rem 0.75rem 0.75rem 2.5rem !important;
        font-size: 0.95rem !important;
      }

      .auth-modal-input-icon {
        left: 0.75rem !important;
        width: 18px !important;
        height: 18px !important;
      }

      .auth-modal-label {
        font-size: 0.75rem !important;
        margin-bottom: 0.25rem !important;
      }

      .auth-modal-forgot-password {
        margin-top: -0.25rem !important;
        margin-bottom: 0.75rem !important;
      }

      .auth-modal-submit-button {
        padding: 0.75rem !important;
        font-size: 0.95rem !important;
      }

      .auth-modal-footer {
        margin-top: 0.75rem !important;
        padding-top: 0.75rem !important;
      }

      .auth-modal-p {
        font-size: 0.85rem !important;
        margin-bottom: 0.1rem !important;
      }
    }

   @media (max-width: 1024px) {
     .info-cards-grid {
       grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)) !important;
     }
     .tab-cards-grid {
       grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)) !important;
     }
     .legend-grid {
       grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)) !important;
     }
     .stats-grid {
       grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)) !important;
     }
   }

   @media (max-width: 768px) {
     .info-cards-grid {
       grid-template-columns: 1fr !important;
     }
     .tab-cards-grid {
       grid-template-columns: 1fr !important;
     }
     .legend-grid {
       grid-template-columns: repeat(2, 1fr) !important;
     }
     .stats-grid {
       grid-template-columns: repeat(3, 1fr) !important;
     }
   }
`