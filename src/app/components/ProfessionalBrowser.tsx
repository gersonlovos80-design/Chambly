import { useEffect, useState } from 'react';
import { ArrowLeft, Star, MapPin, Filter, CreditCard, Banknote } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { obtenerProfesionales, obtenerHorario } from '../../services/api';
import { ScheduleModal, WorkSchedule } from './ScheduleModal';


interface ProfessionalBrowserProps {
  category: string;
  onBack: () => void;
  onViewProfile: (professional: any) => void;
}

const departamentos = [
  'Ahuachapán', 'Santa Ana', 'Sonsonate', 'Chalatenango', 'La Libertad',
  'San Salvador', 'Cuscatlán', 'La Paz', 'Cabañas', 'San Vicente',
  'Usulután', 'San Miguel', 'Morazán', 'La Unión'
];

const getCategoryColor = (category: string): string => {
  const colors: { [key: string]: string } = {
    'Limpieza': 'bg-[#E8F0FE] text-[#1D1D1B]',
    'Construcción': 'bg-[#FFEFE2] text-[#1D1D1B]',
    'Pintura': 'bg-[#F3E8FF] text-[#1D1D1B]',
    'Plomería': 'bg-[#D7F9FF] text-[#1D1D1B]',
    'Electricidad': 'bg-[#FFF9C4] text-[#1D1D1B]',
    'Jardinería': 'bg-[#E2FBE5] text-[#1D1D1B]',
    'Mudanza': 'bg-[#FFEBEE] text-[#1D1D1B]',
    'Ensamblaje de Muebles': 'bg-[#E8EAF6] text-[#1D1D1B]'
  };
  return colors[category] || 'bg-[#D3CFED] text-[#685AA1]';
};
const estaFueraDeLinea = (diasTexto?: string, horaInicio?: string, horaFin?: string): boolean => {
  if (!diasTexto || !horaInicio || !horaFin) return false;

  const ahora = new Date();
  const diaActual = ahora.getDay(); // 0 = Dom, 1 = Lun ... 6 = Sab
  const mapaDias: Record<string, number> = {
    domingo: 0, dom: 0,
    lunes: 1, lun: 1,
    martes: 2, mar: 2,
    miercoles: 3, miércoles: 3, mie: 3, mié: 3,
    jueves: 4, jue: 4,
    viernes: 5, vie: 5,
    sabado: 6, sábado: 6, sab: 6, sáb: 6,
  };

  const normalizar = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();

  const limpio = normalizar(diasTexto);
  const diasSeleccionados = new Set<number>();

  limpio.split(",").forEach((parte) => {
    const tokens = parte.trim().split(/\s+a\s+|\s*-\s*/);
    if (tokens.length === 2 && mapaDias[tokens[0]] !== undefined && mapaDias[tokens[1]] !== undefined) {
      let inicio = mapaDias[tokens[0]];
      const fin = mapaDias[tokens[1]];
      while (true) {
        diasSeleccionados.add(inicio);
        if (inicio === fin) break;
        inicio = (inicio + 1) % 7;
      }
    } else {
      Object.entries(mapaDias).forEach(([clave, num]) => {
        if (parte.includes(clave)) diasSeleccionados.add(num);
      });
    }
  });

  if (diasSeleccionados.size > 0 && !diasSeleccionados.has(diaActual)) {
    return true;
  }

  const aMinutos = (horaStr: string): number | null => {
    const match12 = horaStr.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
    if (match12) {
      let h = parseInt(match12[1], 10);
      const m = parseInt(match12[2], 10);
      const periodo = match12[3].toLowerCase();
      if (periodo === "pm" && h < 12) h += 12;
      if (periodo === "am" && h === 12) h = 0;
      return h * 60 + m;
    }
    const match24 = horaStr.trim().match(/^(\d{1,2}):(\d{2})/);
    if (match24) {
      return parseInt(match24[1], 10) * 60 + parseInt(match24[2], 10);
    }
    return null;
  };

  const minInicio = aMinutos(horaInicio);
  const minFin = aMinutos(horaFin);
  if (minInicio === null || minFin === null) return false;

  const minActual = ahora.getHours() * 60 + ahora.getMinutes();

  if (minInicio <= minFin) {
    return minActual < minInicio || minActual > minFin;
  }
  // Rango que cruza medianoche (ej. 20:00 a 04:00)
  return minActual < minInicio && minActual > minFin;
};

const mockProfessionals = [
  {
    id: 1,
    name: 'María',
    lastName: 'Rodríguez',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    departamento: 'San Salvador',
    rating: 4.8,
    reviewCount: 32,
    yearsExperience: 5,
    educationType: 'empirico',
    categories: ['Limpieza', 'Jardinería'],
    price: '$15-20/hora',
    preferredPaymentMethods: ['efectivo', 'tarjeta']
  },
  {
    id: 2,
    name: 'Carlos',
    lastName: 'Méndez',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    departamento: 'La Libertad',
    rating: 4.5,
    reviewCount: 18,
    yearsExperience: 8,
    educationType: 'titulo',
    categories: ['Construcción', 'Pintura'],
    price: '$25-30/hora',
    preferredPaymentMethods: ['tarjeta']
  },
  {
    id: 3,
    name: 'Ana',
    lastName: 'López',
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
    departamento: 'San Salvador',
    rating: 4.9,
    reviewCount: 45,
    yearsExperience: 3,
    educationType: 'empirico',
    categories: ['Limpieza'],
    price: '$12-18/hora',
    preferredPaymentMethods: ['efectivo']
  },
  {
    id: 4,
    name: 'Roberto',
    lastName: 'Silva',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    departamento: 'Santa Ana',
    rating: 4.7,
    reviewCount: 28,
    yearsExperience: 10,
    educationType: 'titulo',
    categories: ['Electricidad', 'Plomería'],
    price: '$30-35/hora',
    preferredPaymentMethods: ['tarjeta', 'efectivo']
  },
  {
    id: 5,
    name: 'Patricia',
    lastName: 'Flores',
    photo: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=200&fit=crop',
    departamento: 'San Salvador',
    rating: 4.6,
    reviewCount: 21,
    yearsExperience: 4,
    educationType: 'empirico',
    categories: ['Limpieza', 'Ensamblaje de Muebles'],
    price: '$14-19/hora',
    preferredPaymentMethods: ['efectivo', 'tarjeta']
  },
  {
    id: 6,
    name: 'José',
    lastName: 'Ramírez',
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop',
    departamento: 'San Miguel',
    rating: 4.9,
    reviewCount: 52,
    yearsExperience: 12,
    educationType: 'titulo',
    categories: ['Plomería', 'Electricidad', 'Construcción'],
    price: '$35-40/hora',
    preferredPaymentMethods: ['tarjeta']
  },
  {
    id: 7,
    name: 'Sofía',
    lastName: 'Hernández',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop',
    departamento: 'La Libertad',
    rating: 4.8,
    reviewCount: 38,
    yearsExperience: 6,
    educationType: 'empirico',
    categories: ['Pintura', 'Limpieza'],
    price: '$18-22/hora',
    preferredPaymentMethods: ['efectivo', 'tarjeta']
  }
];

export function ProfessionalBrowser({ category, onBack, onViewProfile }: ProfessionalBrowserProps) {
  const [selectedDepartamento, setSelectedDepartamento] = useState<string>('');
  const [selectedMunicipio, setSelectedMunicipio] = useState<string>('');
  const [minRating, setMinRating] = useState<number>(0);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openSchedule, setOpenSchedule] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<WorkSchedule>({
    days: "Lunes a Sábado",
    hours: "08:00 AM - 05:00 PM",
  });
  const [selectedProName, setSelectedProName] = useState("Profesional");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    obtenerProfesionales(category)
      .then(result => {
        if (!cancelled) setProfessionals(result.profesionales);
      })
      .catch(loadError => {
        console.error('No se pudieron cargar los profesionales:', loadError);
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los profesionales.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [category]);

  // Apply departamento and rating filters
  const filteredProfessionals = professionals.filter(prof => {
    const matchesDepartamento = selectedDepartamento ? prof.departamento === selectedDepartamento : true;
    const matchesMunicipio = selectedMunicipio ? prof.municipio === selectedMunicipio : true;
    const matchesRating = minRating > 0 ? prof.rating >= minRating : true;
    return matchesDepartamento && matchesMunicipio && matchesRating;
  });
  const municipalities = [...new Set(professionals
    .filter(prof => !selectedDepartamento || prof.departamento === selectedDepartamento)
    .map(prof => prof.municipio)
    .filter(Boolean))].sort();

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      {/* Header */}
      <header className="bg-[#685AA1] shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:text-white/80 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Volver</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* Title */}
        <div className="mb-6">
          <h1 className="text-3xl mb-2">Profesionales de {category}</h1>
          <p className="text-gray-600">{loading ? 'Cargando profesionales...' : `${filteredProfessionals.length} profesionales encontrados`}</p>
        </div>

        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Filter size={20} className="text-gray-600" />
            <span className="font-medium text-[#1D1D1B]">Filtros</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Departamento Filter */}
            <div>
              <label className="block text-sm mb-2 text-[#1D1D1B]">Departamento</label>
              <select
                value={selectedDepartamento}
                onChange={(e) => setSelectedDepartamento(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1] bg-white"
              >
                <option value="">Todos los Departamentos</option>
                {departamentos.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2 text-[#1D1D1B]">Municipio o zona amplia</label>
              <select
                value={selectedMunicipio}
                onChange={(e) => setSelectedMunicipio(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1] bg-white"
              >
                <option value="">Todos los municipios</option>
                {municipalities.map(item => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block text-sm mb-2 text-[#1D1D1B]">Calificación Mínima</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1] bg-white"
              >
                <option value="0">Todas las Calificaciones</option>
                <option value="4.5">⭐ 4.5 o más</option>
                <option value="4.0">⭐ 4.0 o más</option>
                <option value="3.5">⭐ 3.5 o más</option>
                <option value="3.0">⭐ 3.0 o más</option>
              </select>
            </div>
          </div>

          {(selectedDepartamento || selectedMunicipio || minRating > 0) && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setSelectedDepartamento('');
                  setSelectedMunicipio('');
                  setMinRating(0);
                }}
                className="px-4 py-2 text-sm text-[#685AA1] hover:text-[#685AA1]/80 underline"
              >
                Limpiar Todos los Filtros
              </button>
            </div>
          )}
        </div>

        {/* Professionals List */}
        {error ? (
          <div role="alert" className="bg-red-50 rounded-xl p-6 text-red-700">{error}</div>
        ) : loading ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-600">Cargando profesionales verificados...</div>
        ) : filteredProfessionals.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <p className="text-gray-600 text-lg mb-2">No hay profesionales disponibles</p>
            <p className="text-gray-500 text-sm">
              {selectedDepartamento || selectedMunicipio || minRating > 0
                ? 'Intenta ajustar los filtros para ver más resultados'
                : `No hay profesionales de ${category} disponibles en este momento`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProfessionals.map((professional) => (
              <div
                key={professional.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-6"
              >
                <div className="flex gap-6">
                  {/* Profile Photo - Small Circle */}
                  <div className="flex-shrink-0">
                    <ImageWithFallback
                      src={professional.photo}
                      alt={`${professional.name} ${professional.lastName}`}
                      className="w-24 h-24 rounded-full object-cover"
                    />
                  </div>

                  {/* Professional Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-2xl font-medium text-[#1D1D1B]">
                          {professional.name} {professional.lastName}
                        </h3>
                        {professional.talentoNuevo && (
                          <span className="mt-1 inline-flex rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-800">
                            Talento Nuevo
                          </span>
                        )}
                        <div className="flex items-center gap-2 text-gray-600 mt-1">
                          <MapPin size={16} />
                          <span className="text-sm">{[professional.municipio, professional.departamento].filter(Boolean).join(', ')}</span>
                        </div>
                      </div>

                      {/* Rating Badge */}
                      <div className="flex items-center gap-1 px-3 py-1 bg-[#FFF9C4] rounded-full">
                        <Star size={18} className="fill-[#FFC900] text-[#FFC900]" />
                        <span className="font-medium text-[#1D1D1B]">{professional.rating}</span>
                      </div>
                    </div>

                    {/* Experience and Reviews */}
                    <div className="flex items-center gap-3 text-gray-600 mb-3">
                      <span className="text-sm">{professional.reviewCount} reseñas</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-sm">{professional.yearsExperience} años de experiencia</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-sm capitalize">{professional.educationType === 'titulo' ? 'Titulado' : 'Empírico'}</span>
                    </div>

                    {/* Categories */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {professional.categories.map(cat => (
                        <span
                          key={cat}
                          className={`px-3 py-1 ${getCategoryColor(cat)} font-medium rounded-full text-sm`}
                        >
                          {cat}
                        </span>
                      ))}
                    </div>

                    {/* Preferred Payment Methods */}
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-xs text-gray-600">Métodos de pago:</span>
                      <div className="flex gap-2">
                        {professional.preferredPaymentMethods?.includes('efectivo') && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-green-50 border border-green-200 rounded-md">
                            <Banknote size={14} className="text-green-600" />
                            <span className="text-xs text-green-700 font-medium">Efectivo</span>
                          </div>
                        )}
                        {professional.preferredPaymentMethods?.includes('tarjeta') && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 border border-blue-200 rounded-md">
                            <CreditCard size={14} className="text-blue-600" />
                            <span className="text-xs text-blue-700 font-medium">Tarjeta</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price and Action */}
                    <div className="flex flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const proName = professional.name || professional.nombre || "Profesional";
                          const usuarioId = professional.id ?? professional.usuario_id;

                          setSelectedProName(proName);

                          let dias = professional.schedule?.days || "Lunes a Sábado";
                          let horaInicio = "08:00";
                          let horaFin = "17:00";

                          if (usuarioId) {
                            try {
                              const data = await obtenerHorario(usuarioId);
                              if (data?.schedule) {
                                dias = data.schedule.dias || dias;
                                horaInicio = data.schedule.hora_inicio || horaInicio;
                                horaFin = data.schedule.hora_fin || horaFin;
                             }
                           } catch (err) {
                             console.error("Error al obtener horario:", err);
                           }
                         }
                         const fueraDeLinea = estaFueraDeLinea(dias, horaInicio, horaFin);

                         setSelectedSchedule({
                           days: dias,
                           hours: `${horaInicio} - ${horaFin}`,
                           isOffline: fueraDeLinea,
                           statusText: fueraDeLinea ? "Está fuera de línea" : "Disponible",
                         } as any);

                         setOpenSchedule(true);

                       }}
                        className="rounded-lg border border-amber-500 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50"
                      >
                        Ver horario de atención
                      </button>
                      <button
                        onClick={() => onViewProfile(professional)}
                        className="px-6 py-2 bg-[#FFC900] text-[#1D1D1B] font-medium rounded-lg hover:bg-[#e6b500]"
                      >
                        Ver perfil completo
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <ScheduleModal
        isOpen={openSchedule}
        onClose={() => setOpenSchedule(false)}
        schedule={selectedSchedule}
        professionalName={selectedProName}
        canEdit={false}
        onSave={(newSchedule) => {
          setSelectedSchedule(newSchedule);
          setProfessionals((prev) => {
            const updated = prev.map((prof) => 
              (prof.name || prof.nombre ) === selectedProName 
                ? { ...prof, schedule: newSchedule }
                : prof
          );
            localStorage.setItem('chambly_schedules', JSON.stringify(updated));
            return updated;
          });
        }}
      />
    </div>
  );
}
