import { useState, useEffect, useCallback } from 'react';
import {
  Globe,
  Briefcase,
  Info,
  Landmark,
  MessageSquare,
  Plus,
  Save,
  Trash2,
  Upload,
  ChevronDown,
  ChevronUp,
  Edit3,
  X,
  GripVertical,
} from 'lucide-react';
import { supabase } from '../../supabaseClient';
import { useSiteContent, DEFAULT_SITE_SETTINGS } from '../../context/SiteContentContext';

const SUB_TABS = [
  { id: 'services', label: 'Servicios y Costos', icon: Briefcase },
  { id: 'about', label: 'Sobre Nosotros y Hero', icon: Info },
  { id: 'contact', label: 'Info Página y Contacto', icon: Globe },
  { id: 'banks', label: 'Cuentas Bancarias', icon: Landmark },
  { id: 'community', label: 'FAQs y Testimonios', icon: MessageSquare },
];

const cardStyle = {
  background: '#fff',
  borderRadius: '16px',
  border: '1px solid #e2e8f0',
  padding: '1.5rem',
  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
  marginBottom: '1.5rem',
  width: '100%',
  maxWidth: '100%',
  boxSizing: 'border-box',
  display: 'block',
  marginLeft: 0,
  marginRight: 0,
};

const inputStyle = {
  width: '100%',
  padding: '0.65rem 0.85rem',
  borderRadius: '10px',
  border: '1px solid #cbd5e1',
  fontSize: '0.92rem',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
};

const labelStyle = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: 600,
  color: '#334155',
  marginBottom: '0.35rem',
};

const btnPrimary = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.45rem',
  padding: '0.65rem 1.2rem',
  borderRadius: '10px',
  border: 'none',
  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
  color: '#fff',
  fontWeight: 600,
  fontSize: '0.9rem',
  cursor: 'pointer',
};

const btnSecondary = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.4rem',
  padding: '0.5rem 0.9rem',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  background: '#f8fafc',
  color: '#334155',
  fontWeight: 600,
  fontSize: '0.85rem',
  cursor: 'pointer',
};

const btnDanger = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.35rem',
  padding: '0.45rem 0.8rem',
  borderRadius: '8px',
  border: '1px solid #fecaca',
  background: '#fef2f2',
  color: '#dc2626',
  fontWeight: 600,
  fontSize: '0.82rem',
  cursor: 'pointer',
};

function darkenHex(hex, amount = 22) {
  if (!hex || !hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) return '#0f4c75';
  const full = hex.length === 4
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
  const num = parseInt(full.slice(1), 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0x00ff) - amount);
  const b = Math.max(0, (num & 0x0000ff) - amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

async function uploadToSiteMedia(file, folder) {
  const ext = file.name.split('.').pop();
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from('site-media')
    .upload(fileName, file, { upsert: true });
  if (uploadError) throw uploadError;
  const { data } = supabase.storage.from('site-media').getPublicUrl(fileName);
  return data.publicUrl;
}

export default function WebConfigView({ showAlert, onServicesUpdated }) {
  const { refreshSiteContent } = useSiteContent();
  const [subTab, setSubTab] = useState('services');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Settings state
  const [settingsForm, setSettingsForm] = useState(DEFAULT_SITE_SETTINGS);

  // Services + subservices state
  const [services, setServices] = useState([]);
  const [draggedServiceIdx, setDraggedServiceIdx] = useState(null);
  const [dragOverServiceIdx, setDragOverServiceIdx] = useState(null);
  const [expandedServiceId, setExpandedServiceId] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [editingSubservice, setEditingSubservice] = useState(null); // { serviceId, data }

  // Values, Banks, FAQs, Testimonials
  const [values, setValues] = useState([]);
  const [newValue, setNewValue] = useState({ title: '', description: '', color: '#17689d', display_order: 0 });
  const [banks, setBanks] = useState([]);
  const [newBank, setNewBank] = useState({
    bank_name: '',
    account_holder: '',
    iban: '',
    swift_bic: '',
    concept_hint: '',
    show_on_web: true,
    is_active: true,
    display_order: 0,
  });
  const [faqs, setFaqs] = useState([]);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', display_order: 0, is_active: true });
  const [testimonials, setTestimonials] = useState([]);
  const [newTestimonial, setNewTestimonial] = useState({
    author_name: '',
    text: '',
    rating: 5,
    review_date: new Date().toISOString().split('T')[0],
    display_order: 0,
    is_active: true,
  });

  const notify = (msg, type = 'success') => {
    if (showAlert) showAlert(msg, type);
  };

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        settingsRes,
        servicesRes,
        subservicesRes,
        valuesRes,
        banksRes,
        faqsRes,
        testimonialsRes,
      ] = await Promise.all([
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('service_available').select('*').order('display_order').order('id'),
        supabase.from('service_subservices').select('*').order('display_order'),
        supabase.from('site_values').select('*').order('display_order'),
        supabase.from('bank_accounts').select('*').order('display_order'),
        supabase.from('faqs').select('*').order('display_order'),
        supabase.from('testimonials').select('*').order('display_order'),
      ]);

      if (settingsRes.data) setSettingsForm({ ...DEFAULT_SITE_SETTINGS, ...settingsRes.data });

      const subsByService = {};
      (subservicesRes.data || []).forEach((sub) => {
        if (!subsByService[sub.service_id]) subsByService[sub.service_id] = [];
        subsByService[sub.service_id].push(sub);
      });
      setServices(
        (servicesRes.data || []).map((s) => ({
          ...s,
          subservices: subsByService[s.id] || [],
        }))
      );

      setValues(valuesRes.data || []);
      setBanks(banksRes.data || []);
      setFaqs(faqsRes.data || []);
      setTestimonials(testimonialsRes.data || []);
    } catch (err) {
      console.error('Error loading admin CMS data:', err);
      notify('Error cargando configuración web. Verifica que ejecutaste cms_migration.sql', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const syncAll = async (message) => {
    await Promise.all([loadAllAdminData(), refreshSiteContent()]);
    if (onServicesUpdated) onServicesUpdated();
    notify(message, 'success');
  };

  // ==================== SETTINGS HANDLERS ====================
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { id, created_at, updated_at, ...payload } = settingsForm;
      const { error } = await supabase
        .from('site_settings')
        .upsert({ id: 1, ...payload }, { onConflict: 'id' });
      if (error) throw error;
      await syncAll('Información de la página guardada correctamente');
    } catch (err) {
      console.error(err);
      notify('Error al guardar la configuración: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (file, folder, onSuccess) => {
    if (!file) return;
    setSaving(true);
    try {
      const url = await uploadToSiteMedia(file, folder);
      onSuccess(url);
      notify('Imagen subida correctamente', 'success');
    } catch (err) {
      console.error(err);
      notify('Error al subir imagen: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // ==================== SERVICES HANDLERS ====================
  const openNewService = () => {
    setEditingService({
      name: '',
      description: '',
      tag: 'Servicio',
      color: '#17689d',
      gradient: 'linear-gradient(135deg, #17689d 0%, #0f4c75 100%)',
      image_url: '',
      price_per_hour: '',
      base_price: '',
      price_unit: '€/hora',
      price_note: 'Presupuesto sin compromiso',
      modal_title: '',
      display_order: services.length + 1,
      is_active: true,
      show_on_web: true,
    });
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!editingService?.name?.trim()) return;
    setSaving(true);
    try {
      const chosenColor = editingService.color || '#17689d';
      const payload = {
        name: editingService.name.trim(),
        description: editingService.description || '',
        tag: editingService.tag || 'Servicio',
        color: chosenColor,
        gradient: `linear-gradient(135deg, ${chosenColor} 0%, ${darkenHex(chosenColor, 24)} 100%)`,
        image_url: editingService.image_url || null,
        price_per_hour:
          editingService.price_per_hour !== '' && editingService.price_per_hour !== null
            ? Number(editingService.price_per_hour)
            : null,
        base_price:
          editingService.base_price !== '' && editingService.base_price !== null
            ? Number(editingService.base_price)
            : null,
        price_unit: editingService.price_unit || '€/hora',
        price_note: editingService.price_note || '',
        modal_title: editingService.modal_title || editingService.name.trim(),
        display_order: Number(editingService.display_order) || 0,
        is_active: editingService.is_active !== false,
        show_on_web: editingService.show_on_web !== false,
      };

      if (editingService.id) {
        const { error } = await supabase
          .from('service_available')
          .update(payload)
          .eq('id', editingService.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('service_available').insert(payload);
        if (error) throw error;
      }

      setEditingService(null);
      await syncAll('Servicio guardado correctamente');
    } catch (err) {
      console.error(err);
      notify('Error al guardar servicio: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('¿Eliminar este servicio? Si tiene reservas asociadas, es mejor desactivarlo.')) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('service_available').delete().eq('id', id);
      if (error) throw error;
      await syncAll('Servicio eliminado');
    } catch (err) {
      console.error(err);
      notify('No se pudo eliminar (puede tener reservas asociadas). Desactívalo en su lugar.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // ==================== SUBSERVICES HANDLERS ====================
  const handleSaveSubservice = async (e) => {
    e.preventDefault();
    if (!editingSubservice?.data?.title?.trim()) return;
    setSaving(true);
    try {
      const d = editingSubservice.data;
      const featuresArray =
        typeof d.featuresText === 'string'
          ? d.featuresText
              .split('\n')
              .map((f) => f.trim())
              .filter(Boolean)
          : Array.isArray(d.features)
          ? d.features
          : [];

      const payload = {
        service_id: editingSubservice.serviceId,
        title: d.title.trim(),
        description: d.description || '',
        image_url: d.image_url || null,
        features: featuresArray,
        price: d.price !== '' && d.price !== null ? Number(d.price) : null,
        price_unit: d.price_unit || '€',
        display_order: Number(d.display_order) || 0,
        is_active: d.is_active !== false,
      };

      if (d.id) {
        const { error } = await supabase.from('service_subservices').update(payload).eq('id', d.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('service_subservices').insert(payload);
        if (error) throw error;
      }
      setEditingSubservice(null);
      await syncAll('Subservicio guardado');
    } catch (err) {
      console.error(err);
      notify('Error al guardar subservicio: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubservice = async (id) => {
    if (!window.confirm('¿Eliminar este subservicio?')) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('service_subservices').delete().eq('id', id);
      if (error) throw error;
      await syncAll('Subservicio eliminado');
    } catch (err) {
      notify('Error al eliminar subservicio: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDropService = async (targetIdx) => {
    if (draggedServiceIdx === null || draggedServiceIdx === targetIdx) {
      setDraggedServiceIdx(null);
      setDragOverServiceIdx(null);
      return;
    }

    const reordered = [...services];
    const [moved] = reordered.splice(draggedServiceIdx, 1);
    reordered.splice(targetIdx, 0, moved);

    const withOrder = reordered.map((s, idx) => ({ ...s, display_order: idx + 1 }));
    setServices(withOrder);
    setDraggedServiceIdx(null);
    setDragOverServiceIdx(null);

    try {
      const updates = withOrder.map((s) =>
        supabase
          .from('service_available')
          .update({ display_order: s.display_order })
          .eq('id', s.id)
      );
      const results = await Promise.all(updates);
      const failed = results.find((r) => r.error);
      if (failed?.error) throw failed.error;

      await refreshSiteContent();
      if (onServicesUpdated) onServicesUpdated();
    } catch (err) {
      console.error(err);
      notify('Error al guardar el nuevo orden: ' + err.message, 'error');
      loadAllAdminData();
    }
  };

  // ==================== GENERIC CRUD HELPERS ====================
  const saveRecord = async (table, record, msg) => {
    setSaving(true);
    try {
      const { id, created_at, updated_at, ...payload } = record;
      const { error } = id
        ? await supabase.from(table).update(payload).eq('id', id)
        : await supabase.from(table).insert(payload);
      if (error) throw error;
      await syncAll(msg);
      return true;
    } catch (err) {
      console.error(err);
      notify('Error: ' + err.message, 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const deleteRecord = async (table, id, msg) => {
    if (!window.confirm('¿Seguro que deseas eliminar este registro?')) return;
    setSaving(true);
    try {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      await syncAll(msg);
    } catch (err) {
      notify('Error al eliminar: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
        Cargando configuración de la plataforma...
      </div>
    );
  }

  return (
    <div className="web-config-root" style={{ width: '100%', maxWidth: '100%', margin: '0 auto' }}>
      <style>{`
        .web-config-root form {
          width: 100% !important;
          max-width: 100% !important;
          margin: 0 0 1.5rem 0 !important;
          display: block !important;
        }
        .web-config-root form input,
        .web-config-root form textarea,
        .web-config-root form label {
          margin-bottom: 0.35rem;
        }
      `}</style>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
          Administración de la Web (CMS)
        </h2>
        <p style={{ color: '#64748b', marginTop: '0.25rem', fontSize: '0.92rem' }}>
          Edita servicios, costos, imágenes, información de empresa, cuentas bancarias y contenido público.
        </p>
      </div>

      {/* Sub-tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.5rem' }}>
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.6rem 1rem',
                borderRadius: '12px',
                border: active ? 'none' : '1px solid #e2e8f0',
                background: active ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' : '#fff',
                color: active ? '#fff' : '#475569',
                fontWeight: 600,
                fontSize: '0.88rem',
                cursor: 'pointer',
              }}
            >
              <Icon size={16} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: SERVICES ==================== */}
      {subTab === 'services' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#0f172a' }}>
                Servicios ({services.length})
              </h3>
              <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                Arrastra las tarjetas desde el icono de puntos para cambiar el orden en la web.
              </span>
            </div>
            <button style={btnPrimary} onClick={openNewService}>
              <Plus size={18} /> Nuevo Servicio
            </button>
          </div>

          {services.map((srv, idx) => {
            const isExpanded = expandedServiceId === srv.id;
            const isDragging = draggedServiceIdx === idx;
            const isDragOver = dragOverServiceIdx === idx && draggedServiceIdx !== idx;
            return (
              <div
                key={srv.id}
                draggable
                onDragStart={() => setDraggedServiceIdx(idx)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverServiceIdx !== idx) setDragOverServiceIdx(idx);
                }}
                onDragLeave={() => {
                  if (dragOverServiceIdx === idx) setDragOverServiceIdx(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDropService(idx);
                }}
                onDragEnd={() => {
                  setDraggedServiceIdx(null);
                  setDragOverServiceIdx(null);
                }}
                style={{
                  ...cardStyle,
                  opacity: isDragging ? 0.5 : 1,
                  border: isDragOver ? '2px dashed #2563eb' : cardStyle.border,
                  background: isDragOver ? '#eff6ff' : '#fff',
                  transition: 'opacity 0.15s ease, border-color 0.15s ease, background-color 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <div
                    title="Arrastra para reordenar"
                    style={{
                      cursor: 'grab',
                      color: '#94a3b8',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.25rem',
                    }}
                  >
                    <GripVertical size={20} />
                  </div>
                  {srv.image_url ? (
                    <img
                      src={srv.image_url}
                      alt={srv.name}
                      style={{ width: 72, height: 72, borderRadius: 12, objectFit: 'cover', border: '1px solid #e2e8f0' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 72,
                        height: 72,
                        borderRadius: 12,
                        background: srv.gradient || '#e2e8f0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.8rem',
                      }}
                    >
                      Sin img
                    </div>
                  )}

                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>{srv.name}</strong>
                      <span
                        style={{
                          padding: '0.15rem 0.55rem',
                          borderRadius: 999,
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          background: `${srv.color || '#17689d'}18`,
                          color: srv.color || '#17689d',
                        }}
                      >
                        {srv.tag || 'Servicio'}
                      </span>
                      {!srv.is_active && (
                        <span style={{ fontSize: '0.75rem', color: '#dc2626', fontWeight: 700 }}>INACTIVO</span>
                      )}
                      {srv.show_on_web === false && (
                        <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 700 }}>OCULTO EN WEB</span>
                      )}
                    </div>
                    <p style={{ margin: '0.35rem 0', fontSize: '0.88rem', color: '#475569' }}>
                      {srv.description || 'Sin descripción'}
                    </p>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      Costo:{' '}
                      <strong>
                        {srv.price_per_hour
                          ? `${srv.price_per_hour} ${srv.price_unit || '€/hora'}`
                          : srv.base_price
                          ? `${srv.base_price} ${srv.price_unit || '€'}`
                          : srv.price_unit || 'A consultar'}
                      </strong>{' '}
                      · Orden: {srv.display_order ?? 0} · Subservicios: {srv.subservices?.length || 0}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      style={btnSecondary}
                      onClick={() => setExpandedServiceId(isExpanded ? null : srv.id)}
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      Subservicios ({srv.subservices?.length || 0})
                    </button>
                    <button style={btnSecondary} onClick={() => setEditingService({ ...srv })}>
                      <Edit3 size={15} /> Editar
                    </button>
                    <button style={btnDanger} onClick={() => handleDeleteService(srv.id)}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px dashed #cbd5e1' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <strong style={{ fontSize: '0.92rem', color: '#334155' }}>
                        Subservicios / Detalles del modal
                      </strong>
                      <button
                        style={btnSecondary}
                        onClick={() =>
                          setEditingSubservice({
                            serviceId: srv.id,
                            data: {
                              title: '',
                              description: '',
                              image_url: '',
                              featuresText: '',
                              price: '',
                              price_unit: '€',
                              display_order: (srv.subservices?.length || 0) + 1,
                              is_active: true,
                            },
                          })
                        }
                      >
                        <Plus size={15} /> Agregar Subservicio
                      </button>
                    </div>

                    {(srv.subservices || []).length === 0 ? (
                      <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        No hay subservicios configurados para este servicio aún.
                      </p>
                    ) : (
                      <div style={{ display: 'grid', gap: '0.75rem' }}>
                        {srv.subservices.map((sub) => (
                          <div
                            key={sub.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '1rem',
                              padding: '0.75rem',
                              borderRadius: '10px',
                              background: '#f8fafc',
                              border: '1px solid #e2e8f0',
                            }}
                          >
                            <div>
                              <strong style={{ fontSize: '0.9rem' }}>{sub.title}</strong>
                              {sub.price && (
                                <span style={{ marginLeft: '0.5rem', color: '#2563eb', fontWeight: 600, fontSize: '0.82rem' }}>
                                  ({sub.price} {sub.price_unit || '€'})
                                </span>
                              )}
                              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '0.2rem' }}>
                                {sub.description}
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <button
                                style={btnSecondary}
                                onClick={() =>
                                  setEditingSubservice({
                                    serviceId: srv.id,
                                    data: {
                                      ...sub,
                                      featuresText: Array.isArray(sub.features) ? sub.features.join('\n') : '',
                                    },
                                  })
                                }
                              >
                                <Edit3 size={14} />
                              </button>
                              <button style={btnDanger} onClick={() => handleDeleteSubservice(sub.id)}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 2: ABOUT US & HERO ==================== */}
      {subTab === 'about' && (
        <div>
          <form onSubmit={handleSaveSettings} style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>Portada (Hero) y Sobre Nosotros</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Título Hero</label>
                <input
                  style={inputStyle}
                  value={settingsForm.hero_title || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, hero_title: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Etiqueta Sobre Nosotros</label>
                <input
                  style={inputStyle}
                  value={settingsForm.about_badge || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, about_badge: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Descripción Hero</label>
                <textarea
                  rows={3}
                  style={inputStyle}
                  value={settingsForm.hero_description || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, hero_description: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Título Principal Sobre Nosotros</label>
                <input
                  style={inputStyle}
                  value={settingsForm.about_title || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, about_title: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Título "Quiénes somos"</label>
                <input
                  style={inputStyle}
                  value={settingsForm.about_who_title || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, about_who_title: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Texto "Quiénes somos" (separa párrafos con doble Enter)</label>
                <textarea
                  rows={6}
                  style={inputStyle}
                  value={settingsForm.about_who_text || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, about_who_text: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Misión</label>
                <textarea
                  rows={3}
                  style={inputStyle}
                  value={settingsForm.about_mission_text || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, about_mission_text: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Visión</label>
                <textarea
                  rows={3}
                  style={inputStyle}
                  value={settingsForm.about_vision_text || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, about_vision_text: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Frase Destacada (About Highlight)</label>
                <input
                  style={inputStyle}
                  value={settingsForm.about_highlight_text || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, about_highlight_text: e.target.value })}
                />
              </div>
            </div>
            <div style={{ marginTop: '1.25rem' }}>
              <button type="submit" style={btnPrimary} disabled={saving}>
                <Save size={17} /> {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </form>

          {/* Valores Corporativos */}
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>Nuestros Valores ({values.length})</h3>
            <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1.25rem' }}>
              {values.map((val) => (
                <div
                  key={val.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 2fr 90px auto',
                    gap: '0.6rem',
                    alignItems: 'center',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <input
                    style={inputStyle}
                    value={val.title}
                    onChange={(e) =>
                      setValues(values.map((v) => (v.id === val.id ? { ...v, title: e.target.value } : v)))
                    }
                  />
                  <input
                    style={inputStyle}
                    value={val.description}
                    onChange={(e) =>
                      setValues(values.map((v) => (v.id === val.id ? { ...v, description: e.target.value } : v)))
                    }
                  />
                  <input
                    type="color"
                    value={val.color || '#17689d'}
                    onChange={(e) =>
                      setValues(values.map((v) => (v.id === val.id ? { ...v, color: e.target.value } : v)))
                    }
                    style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1' }}
                  />
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      style={btnSecondary}
                      onClick={() => saveRecord('site_values', val, 'Valor actualizado')}
                    >
                      <Save size={15} />
                    </button>
                    <button
                      style={btnDanger}
                      onClick={() => deleteRecord('site_values', val.id, 'Valor eliminado')}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 90px auto', gap: '0.6rem', alignItems: 'center' }}>
              <input
                style={inputStyle}
                placeholder="Nuevo valor (título)"
                value={newValue.title}
                onChange={(e) => setNewValue({ ...newValue, title: e.target.value })}
              />
              <input
                style={inputStyle}
                placeholder="Descripción"
                value={newValue.description}
                onChange={(e) => setNewValue({ ...newValue, description: e.target.value })}
              />
              <input
                type="color"
                value={newValue.color}
                onChange={(e) => setNewValue({ ...newValue, color: e.target.value })}
                style={{ width: '100%', height: 38, borderRadius: 8, border: '1px solid #cbd5e1' }}
              />
              <button
                style={btnPrimary}
                onClick={async () => {
                  if (!newValue.title.trim()) return;
                  const ok = await saveRecord(
                    'site_values',
                    { ...newValue, display_order: values.length + 1, is_active: true },
                    'Valor agregado'
                  );
                  if (ok) setNewValue({ title: '', description: '', color: '#17689d', display_order: 0 });
                }}
              >
                <Plus size={16} /> Agregar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: CONTACT & GENERAL INFO ==================== */}
      {subTab === 'contact' && (
        <form onSubmit={handleSaveSettings} style={cardStyle}>
          <h3 style={{ marginTop: 0, color: '#0f172a' }}>Información de la Empresa, Contacto y Redes</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>Nombre de la empresa</label>
              <input
                style={inputStyle}
                value={settingsForm.company_name || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, company_name: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Logo URL (o subir imagen)</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  style={inputStyle}
                  value={settingsForm.logo_url || ''}
                  onChange={(e) => setSettingsForm({ ...settingsForm, logo_url: e.target.value })}
                  placeholder="https://..."
                />
                <label style={{ ...btnSecondary, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  <Upload size={15} /> Subir
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) =>
                      handleImageUpload(e.target.files?.[0], 'logos', (url) =>
                        setSettingsForm((prev) => ({ ...prev, logo_url: url }))
                      )
                    }
                  />
                </label>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Teléfono visible</label>
              <input
                style={inputStyle}
                value={settingsForm.phone || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Número de WhatsApp (con código país)</label>
              <input
                style={inputStyle}
                value={settingsForm.whatsapp || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                placeholder="+34643513174"
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Mensaje predeterminado de WhatsApp</label>
              <input
                style={inputStyle}
                value={settingsForm.whatsapp_message || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp_message: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Email de contacto</label>
              <input
                type="email"
                style={inputStyle}
                value={settingsForm.email || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Dirección</label>
              <input
                style={inputStyle}
                value={settingsForm.address || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Ciudad</label>
              <input
                style={inputStyle}
                value={settingsForm.city || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, city: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Provincia</label>
              <input
                style={inputStyle}
                value={settingsForm.province || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, province: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Código Postal</label>
              <input
                style={inputStyle}
                value={settingsForm.postal_code || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, postal_code: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Facebook URL</label>
              <input
                style={inputStyle}
                value={settingsForm.facebook_url || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, facebook_url: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Instagram URL</label>
              <input
                style={inputStyle}
                value={settingsForm.instagram_url || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, instagram_url: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Horario Entre Semana</label>
              <input
                style={inputStyle}
                value={settingsForm.schedule_weekdays || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, schedule_weekdays: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Horario Sábados</label>
              <input
                style={inputStyle}
                value={settingsForm.schedule_saturday || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, schedule_saturday: e.target.value })}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Google Maps URL (enlace al hacer clic)</label>
              <input
                style={inputStyle}
                value={settingsForm.google_maps_url || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, google_maps_url: e.target.value })}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Google Maps Embed URL (iframe)</label>
              <input
                style={inputStyle}
                value={settingsForm.google_maps_embed_url || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, google_maps_embed_url: e.target.value })}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Descripción en Footer</label>
              <textarea
                rows={2}
                style={inputStyle}
                value={settingsForm.footer_description || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, footer_description: e.target.value })}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Título SEO (Home)</label>
              <input
                style={inputStyle}
                value={settingsForm.seo_title || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, seo_title: e.target.value })}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Descripción SEO (Home)</label>
              <textarea
                rows={2}
                style={inputStyle}
                value={settingsForm.seo_description || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, seo_description: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginTop: '1.25rem' }}>
            <button type="submit" style={btnPrimary} disabled={saving}>
              <Save size={17} /> {saving ? 'Guardando...' : 'Guardar Información'}
            </button>
          </div>
        </form>
      )}

      {/* ==================== TAB 4: BANK ACCOUNTS ==================== */}
      {subTab === 'banks' && (
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, color: '#0f172a' }}>Cuentas Bancarias ({banks.length})</h3>
          <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '1rem' }}>
            Configura las cuentas para transferencias. Si marcas "Mostrar en web", aparecerán en el pie de página.
          </p>

          <div style={{ display: 'grid', gap: '0.9rem', marginBottom: '1.5rem' }}>
            {banks.map((acc) => (
              <div
                key={acc.id}
                style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '0.7rem',
                  alignItems: 'end',
                }}
              >
                <div>
                  <label style={labelStyle}>Banco</label>
                  <input
                    style={inputStyle}
                    value={acc.bank_name}
                    onChange={(e) =>
                      setBanks(banks.map((b) => (b.id === acc.id ? { ...b, bank_name: e.target.value } : b)))
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>Titular</label>
                  <input
                    style={inputStyle}
                    value={acc.account_holder}
                    onChange={(e) =>
                      setBanks(banks.map((b) => (b.id === acc.id ? { ...b, account_holder: e.target.value } : b)))
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>IBAN / Número de cuenta</label>
                  <input
                    style={inputStyle}
                    value={acc.iban}
                    onChange={(e) =>
                      setBanks(banks.map((b) => (b.id === acc.id ? { ...b, iban: e.target.value } : b)))
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>SWIFT / BIC</label>
                  <input
                    style={inputStyle}
                    value={acc.swift_bic || ''}
                    onChange={(e) =>
                      setBanks(banks.map((b) => (b.id === acc.id ? { ...b, swift_bic: e.target.value } : b)))
                    }
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
                    <input
                      type="checkbox"
                      checked={acc.show_on_web !== false}
                      onChange={(e) =>
                        setBanks(banks.map((b) => (b.id === acc.id ? { ...b, show_on_web: e.target.checked } : b)))
                      }
                    />
                    Mostrar en web
                  </label>
                  <button
                    style={btnSecondary}
                    onClick={() => saveRecord('bank_accounts', acc, 'Cuenta bancaria actualizada')}
                  >
                    <Save size={15} />
                  </button>
                  <button
                    style={btnDanger}
                    onClick={() => deleteRecord('bank_accounts', acc.id, 'Cuenta eliminada')}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <h4 style={{ marginBottom: '0.6rem', color: '#334155' }}>Agregar Nueva Cuenta</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.7rem', alignItems: 'end' }}>
            <div>
              <label style={labelStyle}>Banco</label>
              <input
                style={inputStyle}
                placeholder="Ej: CaixaBank"
                value={newBank.bank_name}
                onChange={(e) => setNewBank({ ...newBank, bank_name: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>Titular</label>
              <input
                style={inputStyle}
                placeholder="Nombre del titular"
                value={newBank.account_holder}
                onChange={(e) => setNewBank({ ...newBank, account_holder: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>IBAN</label>
              <input
                style={inputStyle}
                placeholder="ES00 0000 0000..."
                value={newBank.iban}
                onChange={(e) => setNewBank({ ...newBank, iban: e.target.value })}
              />
            </div>
            <div>
              <label style={labelStyle}>SWIFT / BIC</label>
              <input
                style={inputStyle}
                placeholder="Opcional"
                value={newBank.swift_bic}
                onChange={(e) => setNewBank({ ...newBank, swift_bic: e.target.value })}
              />
            </div>
            <div>
              <button
                style={btnPrimary}
                onClick={async () => {
                  if (!newBank.bank_name.trim() || !newBank.iban.trim()) {
                    notify('Banco e IBAN son obligatorios', 'error');
                    return;
                  }
                  const ok = await saveRecord(
                    'bank_accounts',
                    { ...newBank, display_order: banks.length + 1 },
                    'Cuenta bancaria agregada'
                  );
                  if (ok) {
                    setNewBank({
                      bank_name: '',
                      account_holder: '',
                      iban: '',
                      swift_bic: '',
                      concept_hint: '',
                      show_on_web: true,
                      is_active: true,
                      display_order: 0,
                    });
                  }
                }}
              >
                <Plus size={16} /> Agregar Cuenta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 5: FAQS & TESTIMONIALS ==================== */}
      {subTab === 'community' && (
        <div>
          {/* FAQs */}
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>Preguntas Frecuentes (FAQs)</h3>
            <div style={{ display: 'grid', gap: '0.8rem', marginBottom: '1.25rem' }}>
              {faqs.map((faq) => (
                <div key={faq.id} style={{ padding: '0.85rem', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <input
                    style={{ ...inputStyle, marginBottom: '0.5rem', fontWeight: 600 }}
                    value={faq.question}
                    onChange={(e) =>
                      setFaqs(faqs.map((f) => (f.id === faq.id ? { ...f, question: e.target.value } : f)))
                    }
                  />
                  <textarea
                    rows={2}
                    style={inputStyle}
                    value={faq.answer}
                    onChange={(e) =>
                      setFaqs(faqs.map((f) => (f.id === faq.id ? { ...f, answer: e.target.value } : f)))
                    }
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', justifyContent: 'flex-end' }}>
                    <button style={btnSecondary} onClick={() => saveRecord('faqs', faq, 'FAQ actualizada')}>
                      <Save size={14} /> Guardar
                    </button>
                    <button style={btnDanger} onClick={() => deleteRecord('faqs', faq.id, 'FAQ eliminada')}>
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gap: '0.5rem' }}>
              <input
                style={inputStyle}
                placeholder="Nueva pregunta frecuente"
                value={newFaq.question}
                onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
              />
              <textarea
                rows={2}
                style={inputStyle}
                placeholder="Respuesta"
                value={newFaq.answer}
                onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
              />
              <div>
                <button
                  style={btnPrimary}
                  onClick={async () => {
                    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
                    const ok = await saveRecord(
                      'faqs',
                      { ...newFaq, display_order: faqs.length + 1 },
                      'FAQ agregada'
                    );
                    if (ok) setNewFaq({ question: '', answer: '', display_order: 0, is_active: true });
                  }}
                >
                  <Plus size={16} /> Agregar FAQ
                </button>
              </div>
            </div>
          </div>

          {/* Testimonials */}
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>Testimonios</h3>
            <div style={{ display: 'grid', gap: '0.8rem', marginBottom: '1.25rem' }}>
              {testimonials.map((t) => (
                <div key={t.id} style={{ padding: '0.85rem', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 150px', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input
                      style={inputStyle}
                      value={t.author_name}
                      onChange={(e) =>
                        setTestimonials(
                          testimonials.map((item) =>
                            item.id === t.id ? { ...item, author_name: e.target.value } : item
                          )
                        )
                      }
                    />
                    <input
                      type="number"
                      min={1}
                      max={5}
                      style={inputStyle}
                      value={t.rating}
                      onChange={(e) =>
                        setTestimonials(
                          testimonials.map((item) =>
                            item.id === t.id ? { ...item, rating: Number(e.target.value) } : item
                          )
                        )
                      }
                    />
                    <input
                      type="date"
                      style={inputStyle}
                      value={t.review_date || ''}
                      onChange={(e) =>
                        setTestimonials(
                          testimonials.map((item) =>
                            item.id === t.id ? { ...item, review_date: e.target.value } : item
                          )
                        )
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    style={inputStyle}
                    value={t.text}
                    onChange={(e) =>
                      setTestimonials(
                        testimonials.map((item) => (item.id === t.id ? { ...item, text: e.target.value } : item))
                      )
                    }
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', justifyContent: 'flex-end' }}>
                    <button
                      style={btnSecondary}
                      onClick={() => saveRecord('testimonials', t, 'Testimonio actualizado')}
                    >
                      <Save size={14} /> Guardar
                    </button>
                    <button
                      style={btnDanger}
                      onClick={() => deleteRecord('testimonials', t.id, 'Testimonio eliminado')}
                    >
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gap: '0.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 150px', gap: '0.5rem' }}>
                <input
                  style={inputStyle}
                  placeholder="Nombre del cliente"
                  value={newTestimonial.author_name}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, author_name: e.target.value })}
                />
                <input
                  type="number"
                  min={1}
                  max={5}
                  style={inputStyle}
                  value={newTestimonial.rating}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, rating: Number(e.target.value) })}
                />
                <input
                  type="date"
                  style={inputStyle}
                  value={newTestimonial.review_date}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, review_date: e.target.value })}
                />
              </div>
              <textarea
                rows={2}
                style={inputStyle}
                placeholder="Comentario del cliente"
                value={newTestimonial.text}
                onChange={(e) => setNewTestimonial({ ...newTestimonial, text: e.target.value })}
              />
              <div>
                <button
                  style={btnPrimary}
                  onClick={async () => {
                    if (!newTestimonial.author_name.trim() || !newTestimonial.text.trim()) return;
                    const ok = await saveRecord(
                      'testimonials',
                      { ...newTestimonial, display_order: testimonials.length + 1 },
                      'Testimonio agregado'
                    );
                    if (ok) {
                      setNewTestimonial({
                        author_name: '',
                        text: '',
                        rating: 5,
                        review_date: new Date().toISOString().split('T')[0],
                        display_order: 0,
                        is_active: true,
                      });
                    }
                  }}
                >
                  <Plus size={16} /> Agregar Testimonio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL EDITAR SERVICIO ==================== */}
      {editingService && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setEditingService(null)}
        >
          <form
            onSubmit={handleSaveService}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff',
              borderRadius: '18px',
              padding: '1.5rem',
              maxWidth: '640px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>{editingService.id ? 'Editar Servicio' : 'Nuevo Servicio'}</h3>
              <button type="button" style={btnSecondary} onClick={() => setEditingService(null)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              <div>
                <label style={labelStyle}>Nombre del Servicio *</label>
                <input
                  required
                  style={inputStyle}
                  value={editingService.name || ''}
                  onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Etiqueta (Tag)</label>
                <input
                  style={inputStyle}
                  value={editingService.tag || ''}
                  onChange={(e) => setEditingService({ ...editingService, tag: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Descripción</label>
                <textarea
                  rows={3}
                  style={inputStyle}
                  value={editingService.description || ''}
                  onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Precio por hora (€)</label>
                <input
                  type="number"
                  step="0.01"
                  style={inputStyle}
                  value={editingService.price_per_hour ?? ''}
                  onChange={(e) => setEditingService({ ...editingService, price_per_hour: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Precio base (€)</label>
                <input
                  type="number"
                  step="0.01"
                  style={inputStyle}
                  value={editingService.base_price ?? ''}
                  onChange={(e) => setEditingService({ ...editingService, base_price: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Unidad de precio</label>
                <input
                  style={inputStyle}
                  value={editingService.price_unit || ''}
                  onChange={(e) => setEditingService({ ...editingService, price_unit: e.target.value })}
                  placeholder="€/hora, €/servicio, A consultar"
                />
              </div>
              <div>
                <label style={labelStyle}>Nota de precio</label>
                <input
                  style={inputStyle}
                  value={editingService.price_note || ''}
                  onChange={(e) => setEditingService({ ...editingService, price_note: e.target.value })}
                />
              </div>
              <div>
                <label style={labelStyle}>Color principal</label>
                <input
                  type="color"
                  style={{ ...inputStyle, height: 42, padding: 4 }}
                  value={editingService.color || '#17689d'}
                  onChange={(e) => {
                    const c = e.target.value;
                    setEditingService({
                      ...editingService,
                      color: c,
                      gradient: `linear-gradient(135deg, ${c} 0%, ${darkenHex(c, 24)} 100%)`,
                    });
                  }}
                />
              </div>
              <div>
                <label style={labelStyle}>Orden en web</label>
                <input
                  type="number"
                  style={inputStyle}
                  value={editingService.display_order ?? 0}
                  onChange={(e) => setEditingService({ ...editingService, display_order: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={labelStyle}>Imagen del Servicio (URL o subir archivo)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    style={inputStyle}
                    value={editingService.image_url || ''}
                    onChange={(e) => setEditingService({ ...editingService, image_url: e.target.value })}
                    placeholder="https://..."
                  />
                  <label style={{ ...btnSecondary, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    <Upload size={15} /> Subir
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], 'services', (url) =>
                          setEditingService((prev) => ({ ...prev, image_url: url }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1.2rem', gridColumn: '1 / -1' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={editingService.is_active !== false}
                    onChange={(e) => setEditingService({ ...editingService, is_active: e.target.checked })}
                  />
                  Servicio activo
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={editingService.show_on_web !== false}
                    onChange={(e) => setEditingService({ ...editingService, show_on_web: e.target.checked })}
                  />
                  Mostrar en Landing Page
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '1.25rem' }}>
              <button type="button" style={btnSecondary} onClick={() => setEditingService(null)}>
                Cancelar
              </button>
              <button type="submit" style={btnPrimary} disabled={saving}>
                <Save size={16} /> {saving ? 'Guardando...' : 'Guardar Servicio'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL EDITAR SUBSERVICIO ==================== */}
      {editingSubservice && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          onClick={() => setEditingSubservice(null)}
        >
          <form
            onSubmit={handleSaveSubservice}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff',
              borderRadius: '18px',
              padding: '1.5rem',
              maxWidth: '580px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>
                {editingSubservice.data.id ? 'Editar Subservicio' : 'Nuevo Subservicio'}
              </h3>
              <button type="button" style={btnSecondary} onClick={() => setEditingSubservice(null)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: '0.85rem' }}>
              <div>
                <label style={labelStyle}>Título *</label>
                <input
                  required
                  style={inputStyle}
                  value={editingSubservice.data.title || ''}
                  onChange={(e) =>
                    setEditingSubservice({
                      ...editingSubservice,
                      data: { ...editingSubservice.data, title: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label style={labelStyle}>Descripción</label>
                <textarea
                  rows={3}
                  style={inputStyle}
                  value={editingSubservice.data.description || ''}
                  onChange={(e) =>
                    setEditingSubservice({
                      ...editingSubservice,
                      data: { ...editingSubservice.data, description: e.target.value },
                    })
                  }
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.6rem' }}>
                <div>
                  <label style={labelStyle}>Precio</label>
                  <input
                    type="number"
                    step="0.01"
                    style={inputStyle}
                    value={editingSubservice.data.price ?? ''}
                    onChange={(e) =>
                      setEditingSubservice({
                        ...editingSubservice,
                        data: { ...editingSubservice.data, price: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>Unidad</label>
                  <input
                    style={inputStyle}
                    value={editingSubservice.data.price_unit || ''}
                    onChange={(e) =>
                      setEditingSubservice({
                        ...editingSubservice,
                        data: { ...editingSubservice.data, price_unit: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label style={labelStyle}>Orden</label>
                  <input
                    type="number"
                    style={inputStyle}
                    value={editingSubservice.data.display_order ?? 0}
                    onChange={(e) =>
                      setEditingSubservice({
                        ...editingSubservice,
                        data: { ...editingSubservice.data, display_order: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Características (una por línea)</label>
                <textarea
                  rows={4}
                  style={inputStyle}
                  value={editingSubservice.data.featuresText || ''}
                  onChange={(e) =>
                    setEditingSubservice({
                      ...editingSubservice,
                      data: { ...editingSubservice.data, featuresText: e.target.value },
                    })
                  }
                  placeholder="Limpieza profunda de todas las habitaciones&#10;Desinfección de baños y cocina"
                />
              </div>
              <div>
                <label style={labelStyle}>Imagen (URL o subir)</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    style={inputStyle}
                    value={editingSubservice.data.image_url || ''}
                    onChange={(e) =>
                      setEditingSubservice({
                        ...editingSubservice,
                        data: { ...editingSubservice.data, image_url: e.target.value },
                      })
                    }
                  />
                  <label style={{ ...btnSecondary, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    <Upload size={15} /> Subir
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], 'subservices', (url) =>
                          setEditingSubservice((prev) => ({
                            ...prev,
                            data: { ...prev.data, image_url: url },
                          }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '1.25rem' }}>
              <button type="button" style={btnSecondary} onClick={() => setEditingSubservice(null)}>
                Cancelar
              </button>
              <button type="submit" style={btnPrimary} disabled={saving}>
                <Save size={16} /> Guardar Subservicio
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
