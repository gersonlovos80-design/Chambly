import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Camera, MapPin, Star, X, Edit2, Save, CreditCard, Banknote, Plus, Trash2, ImagePlus, Loader2, RefreshCw, ChevronLeft, ChevronRight, LogIn } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { RequestServiceModal, type ServiceRequestPayload } from './RequestServiceModal';
import { ScheduleModal, WorkSchedule } from './ScheduleModal';
import {
  obtenerPortafolio,
  crearTrabajoPortafolio,
  agregarFotosPortafolio,
  eliminarFotoPortafolio,
  actualizarTrabajoPortafolio,
  reemplazarFotoPortafolio,
  actualizarPerfilProfesional,
  obtenerDisponibilidadProfesional,
  guardarDisponibilidadProfesional,
  obtenerEstadoTalento,
  subirFotoPerfilProfesional
} from '../../services/api';

interface ProfessionalProfileProps {
  userData: any;
  onBack: () => void;
  isOwnProfile: boolean;
  isLoggedIn?: boolean;
  clientData?: any;
  selectedCategory?: string;
  onViewReviews?: () => void;
  sentRequests?: any[];
  onSendRequest?: (payload: ServiceRequestPayload) => Promise<void>;
  onRequireLogin?: () => void;
}

interface PortfolioPhoto {
  id: number | string;
  url: string;
  ruta_archivo?: string;
  mime_type?: string;
  descripcion?: string;
}

interface PortfolioWork {
  id: number | string;
  titulo: string;
  descripcion?: string;
  declaracion_trabajo_propio?: boolean;
  fotos: PortfolioPhoto[];
}

interface NewWorkPhoto {
  file: File;
  preview: string;
  descripcion: string;
}

interface WorkEditDraft {
  titulo: string;
  descripcion: string;
  declaraTrabajoPropio: boolean;
  fotoDescripciones: Record<string, string>;
}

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
  return colors[category] || 'bg-[#CCFFC4] text-[#1D1D1B]';
};

const allCategories = [
  'Limpieza', 'Construcción', 'Pintura', 'Plomería', 'Electricidad',
  'Jardinería', 'Mudanza', 'Ensamblaje de Muebles'
];

const departamentos = [
  'Ahuachapán', 'Santa Ana', 'Sonsonate', 'Chalatenango', 'La Libertad',
  'San Salvador', 'Cuscatlán', 'La Paz', 'Cabañas', 'San Vicente',
  'Usulután', 'San Miguel', 'Morazán', 'La Unión'
];

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png'];
const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png'];
const MIN_FOTOS_TRABAJO = 3;

function archivoImagenValido(file: File): boolean {
  const typeOk = ALLOWED_IMAGE_TYPES.includes(file.type);
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const extOk = ALLOWED_IMAGE_EXTENSIONS.includes(ext);
  return typeOk || extOk;
}

function obtenerIdProfesionalPortafolio(userData: any): string {
  const id = userData?.perfil_profesional_id
    ?? userData?.perfilProfesionalId
    ?? userData?.id
    ?? userData?.usuario_id
    ?? userData?.profesional_id
    ?? userData?.profiles?.professional?.id
    ?? userData?.accountId
    ?? '';
  return id === null || id === undefined ? '' : String(id);
}

export function ProfessionalProfile({ userData, onBack, isOwnProfile, isLoggedIn = isOwnProfile, clientData, selectedCategory, onViewReviews, sentRequests = [], onSendRequest, onRequireLogin }: ProfessionalProfileProps) {
  const [profilePhoto, setProfilePhoto] = useState<string>(userData.photo || '');
  const [uploadingProfilePhoto, setUploadingProfilePhoto] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const profilePhotoInputRef = useRef<HTMLInputElement | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [openSchedule, setOpenSchedule] = useState(false);
  const [schedule, setSchedule] = useState<WorkSchedule>({ days: '', hours: '' });
  const [scheduleConfigured, setScheduleConfigured] = useState(false);
  const [scheduleError, setScheduleError] = useState('');
  const [talentStatus, setTalentStatus] = useState<any>(null);
  const [talentStatusError, setTalentStatusError] = useState('');

  const [editedData, setEditedData] = useState({
    name: userData.name || '',
    lastName: userData.lastName || '',
    phone: userData.phone || '',
    email: userData.email || '',
    address: userData.address || '',
    departamento: userData.departamento || '',
    municipio: userData.municipio || '',
    biografia: userData.biografia || '',
    yearsExperience: userData.yearsExperience || '',
    categories: userData.categories || [],
    preferredPaymentMethods: userData.preferredPaymentMethods || []
  });

  const portfolioOwnerId = useMemo(() => obtenerIdProfesionalPortafolio(userData), [userData]);
  const [portfolioWorks, setPortfolioWorks] = useState<PortfolioWork[]>([]);
  const [loadingPortfolio, setLoadingPortfolio] = useState(false);
  const [portfolioLoadError, setPortfolioLoadError] = useState('');
  const [portfolioMessage, setPortfolioMessage] = useState('');
  const [portfolioActionError, setPortfolioActionError] = useState('');
  const [savingNewWork, setSavingNewWork] = useState(false);
  const [addingPhotosWorkId, setAddingPhotosWorkId] = useState<string | number | null>(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | number | null>(null);
  const [replacingPhotoId, setReplacingPhotoId] = useState<string | number | null>(null);
  const [savingWorkId, setSavingWorkId] = useState<string | number | null>(null);
  const [showNewWorkForm, setShowNewWorkForm] = useState(false);
  const [newWorkTitle, setNewWorkTitle] = useState('');
  const [newWorkDescription, setNewWorkDescription] = useState('');
  const [newWorkDeclaration, setNewWorkDeclaration] = useState(false);
  const [newWorkPhotos, setNewWorkPhotos] = useState<NewWorkPhoto[]>([]);
  const [newWorkError, setNewWorkError] = useState('');
  const [editingWorkId, setEditingWorkId] = useState<string | number | null>(null);
  const [workEditDrafts, setWorkEditDrafts] = useState<Record<string, WorkEditDraft>>({});
  const [carousel, setCarousel] = useState<{ workTitle: string; photos: PortfolioPhoto[]; index: number } | null>(null);
  const carouselTouchStartX = useRef<number | null>(null);
  const newWorkInputRef = useRef<HTMLInputElement | null>(null);
  const addPhotosInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const replacePhotoInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    setEditedData({
      name: userData.name || '',
      lastName: userData.lastName || '',
      phone: userData.phone || '',
      email: userData.email || '',
      address: userData.address || '',
      departamento: userData.departamento || '',
      municipio: userData.municipio || '',
      biografia: userData.biografia || '',
      yearsExperience: userData.yearsExperience || '',
      categories: userData.categories || [],
      preferredPaymentMethods: userData.preferredPaymentMethods || []
    });
    setProfilePhoto(userData.photo || '');
  }, [userData]);

  const refreshTalentStatus = async () => {
    if (!isOwnProfile) return;
    try {
      const result = await obtenerEstadoTalento();
      setTalentStatus(result.talento);
      setTalentStatusError('');
    } catch (error) {
      console.error('No se pudo cargar el estado de Talento Nuevo:', error);
      setTalentStatusError(error instanceof Error ? error.message : 'No se pudo consultar la elegibilidad.');
    }
  };

  useEffect(() => {
    if (!isOwnProfile) return;
    let cancelled = false;
    obtenerDisponibilidadProfesional()
      .then((result) => {
        if (cancelled) return;
        const savedSchedule = result.disponibilidad;
        setSchedule(savedSchedule
          ? { days: savedSchedule.dias, hours: savedSchedule.horas }
          : { days: '', hours: '' });
        setScheduleConfigured(Boolean(savedSchedule));
      })
      .catch((error) => {
        if (!cancelled) {
          console.error('No se pudo cargar la disponibilidad:', error);
          setScheduleError(error instanceof Error ? error.message : 'No se pudo cargar el horario.');
        }
      });
    void refreshTalentStatus();
    return () => { cancelled = true; };
  }, [isOwnProfile, portfolioOwnerId]);

  useEffect(() => {
    return () => {
      newWorkPhotos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    };
  }, [newWorkPhotos]);

  useEffect(() => {
    if (!isLoggedIn) {
      setPortfolioWorks([]);
      setPortfolioLoadError('');
      setLoadingPortfolio(false);
      return;
    }
    if (!portfolioOwnerId) {
      setPortfolioWorks([]);
      setPortfolioLoadError('');
      return;
    }
    let cancelled = false;
    setLoadingPortfolio(true);
    setPortfolioLoadError('');
    obtenerPortafolio(portfolioOwnerId)
      .then((result) => {
        if (cancelled) return;
        setPortfolioWorks(Array.isArray(result.trabajos) ? result.trabajos : []);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error('No se pudo cargar el portafolio:', error);
        setPortfolioWorks([]);
        setPortfolioLoadError(error instanceof Error ? error.message : 'No se pudo cargar el portafolio.');
      })
      .finally(() => {
        if (!cancelled) setLoadingPortfolio(false);
      });
    return () => { cancelled = true; };
  }, [portfolioOwnerId, isLoggedIn]);

  const applyPortfolioResult = (result: any) => {
    if (Array.isArray(result?.trabajos)) {
      setPortfolioWorks(result.trabajos);
    }
  };

  const openCarousel = (work: PortfolioWork, photoIndex: number) => {
    const photos = work.fotos || [];
    if (photos.length === 0) return;
    setCarousel({
      workTitle: work.titulo || 'Trabajo',
      photos,
      index: Math.max(0, Math.min(photoIndex, photos.length - 1))
    });
  };

  const closeCarousel = () => setCarousel(null);

  const showPrevCarouselPhoto = () => {
    setCarousel((prev) => {
      if (!prev || prev.photos.length === 0) return prev;
      return { ...prev, index: (prev.index - 1 + prev.photos.length) % prev.photos.length };
    });
  };

  const showNextCarouselPhoto = () => {
    setCarousel((prev) => {
      if (!prev || prev.photos.length === 0) return prev;
      return { ...prev, index: (prev.index + 1) % prev.photos.length };
    });
  };

  useEffect(() => {
    if (!carousel) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeCarousel();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showPrevCarouselPhoto();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showNextCarouselPhoto();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [carousel]);

  const handlePhotoUpload = () => {
    profilePhotoInputRef.current?.click();
  };

  const handleProfilePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!archivoImagenValido(file)) {
      setProfileError('Solo se permiten imágenes JPG o PNG.');
      return;
    }

    setUploadingProfilePhoto(true);
    setProfileError('');
    try {
      const result = await subirFotoPerfilProfesional(file);
      setProfilePhoto(result.foto);
      userData.photo = result.foto;
      if (userData.profiles?.professional) {
        userData.profiles.professional.photo = result.foto;
      }
      await refreshTalentStatus();
    } catch (error) {
      console.error('No se pudo actualizar la foto de perfil:', error);
      setProfileError(error instanceof Error ? error.message : 'No se pudo actualizar la foto de perfil.');
    } finally {
      setUploadingProfilePhoto(false);
    }
  };

  const handleCategoryToggle = (category: string) => {
    setEditedData(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c: string) => c !== category)
        : [...prev.categories, category]
    }));
  };

  const handlePaymentMethodToggle = (method: string) => {
    setEditedData(prev => ({
      ...prev,
      preferredPaymentMethods: prev.preferredPaymentMethods.includes(method)
        ? prev.preferredPaymentMethods.filter((m: string) => m !== method)
        : [...prev.preferredPaymentMethods, method]
    }));
  };

  const handleSaveProfile = async () => {
    if (!editedData.name || !editedData.lastName) {
      alert('Por favor completa el nombre y apellido');
      return;
    }
    if (editedData.categories.length === 0) {
      alert('Debes seleccionar al menos una categoría');
      return;
    }
    if (editedData.preferredPaymentMethods.length === 0) {
      alert('Debes seleccionar al menos un método de pago');
      return;
    }
    setSavingProfile(true);
    setProfileError('');
    try {
      const result = await actualizarPerfilProfesional(editedData);
      Object.assign(userData, editedData);
      if (userData.profiles?.professional) {
        Object.assign(userData.profiles.professional, editedData);
      }
      setIsEditing(false);
      await refreshTalentStatus();
      alert(result.mensaje || 'Perfil profesional actualizado.');
    } catch (error) {
      console.error('No se pudo guardar el perfil profesional:', error);
      setProfileError(error instanceof Error ? error.message : 'No se pudo guardar el perfil profesional.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedData({
      name: userData.name || '',
      lastName: userData.lastName || '',
      phone: userData.phone || '',
      email: userData.email || '',
      address: userData.address || '',
      departamento: userData.departamento || '',
      municipio: userData.municipio || '',
      biografia: userData.biografia || '',
      yearsExperience: userData.yearsExperience || '',
      categories: userData.categories || [],
      preferredPaymentMethods: userData.preferredPaymentMethods || []
    });
    setIsEditing(false);
  };

  const resetNewWorkForm = () => {
    newWorkPhotos.forEach((photo) => URL.revokeObjectURL(photo.preview));
    setNewWorkTitle('');
    setNewWorkDescription('');
    setNewWorkDeclaration(false);
    setNewWorkPhotos([]);
    setNewWorkError('');
    setShowNewWorkForm(false);
    if (newWorkInputRef.current) newWorkInputRef.current.value = '';
  };

  const handleSelectNewWorkFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    const invalid = files.filter((file) => !archivoImagenValido(file));
    const valid = files.filter((file) => archivoImagenValido(file));
    if (invalid.length > 0) {
      setNewWorkError('Solo se permiten imágenes en formato JPG o PNG.');
    } else {
      setNewWorkError('');
    }
    if (valid.length > 0) {
      const nuevas = valid.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        descripcion: ''
      }));
      setNewWorkPhotos((prev) => [...prev, ...nuevas]);
    }
    event.target.value = '';
  };

  const handleRemoveNewWorkFile = (index: number) => {
    setNewWorkPhotos((prev) => {
      const photo = prev[index];
      if (photo) URL.revokeObjectURL(photo.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleNewWorkPhotoDescription = (index: number, descripcion: string) => {
    setNewWorkPhotos((prev) => prev.map((photo, i) => i === index ? { ...photo, descripcion } : photo));
  };

  const handleCreateWork = async () => {
    setPortfolioActionError('');
    setPortfolioMessage('');
    const titulo = newWorkTitle.trim();
    if (!titulo) {
      setNewWorkError('El título del trabajo es obligatorio.');
      return;
    }
    if (!newWorkDeclaration) {
      setNewWorkError('Confirma que las fotos muestran trabajos realizados por ti.');
      return;
    }
    if (newWorkPhotos.length < MIN_FOTOS_TRABAJO) {
      setNewWorkError('Debes agregar al menos 3 fotos para guardar este trabajo.');
      return;
    }
    if (newWorkPhotos.some((photo) => !archivoImagenValido(photo.file))) {
      setNewWorkError('Solo se permiten imágenes en formato JPG o PNG.');
      return;
    }

    setSavingNewWork(true);
    try {
      const result = await crearTrabajoPortafolio({
        titulo,
        descripcion: newWorkDescription,
        declaracionTrabajoPropio: newWorkDeclaration,
        fotos: newWorkPhotos.map((photo) => photo.file),
        descripciones: newWorkPhotos.map((photo) => photo.descripcion || '')
      });
      applyPortfolioResult(result);
      if (!Array.isArray(result?.trabajos) && portfolioOwnerId) {
        const refreshed = await obtenerPortafolio(portfolioOwnerId);
        applyPortfolioResult(refreshed);
      }
      setPortfolioMessage(result.mensaje || 'Trabajo guardado en tu portafolio.');
      await refreshTalentStatus();
      resetNewWorkForm();
    } catch (error) {
      setNewWorkError(error instanceof Error ? error.message : 'No se pudo guardar el trabajo.');
    } finally {
      setSavingNewWork(false);
    }
  };

  const openWorkEditor = (work: PortfolioWork) => {
    const fotoDescripciones: Record<string, string> = {};
    (work.fotos || []).forEach((foto) => {
      fotoDescripciones[String(foto.id)] = foto.descripcion || '';
    });
    setWorkEditDrafts((prev) => ({
      ...prev,
      [String(work.id)]: {
        titulo: work.titulo || '',
        descripcion: work.descripcion || '',
        declaraTrabajoPropio: Boolean(work.declaracion_trabajo_propio),
        fotoDescripciones
      }
    }));
    setEditingWorkId(work.id);
    setPortfolioActionError('');
    setPortfolioMessage('');
  };

  const closeWorkEditor = (workId: string | number) => {
    setEditingWorkId((current) => (String(current) === String(workId) ? null : current));
    setWorkEditDrafts((prev) => {
      const copy = { ...prev };
      delete copy[String(workId)];
      return copy;
    });
  };

  const updateWorkDraftTitle = (workId: string | number, titulo: string) => {
    const key = String(workId);
    setWorkEditDrafts((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || { titulo: '', descripcion: '', declaraTrabajoPropio: false, fotoDescripciones: {} }), titulo }
    }));
  };

  const updateWorkDraftDescription = (workId: string | number, descripcion: string) => {
    const key = String(workId);
    setWorkEditDrafts((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || { titulo: '', descripcion: '', declaraTrabajoPropio: false, fotoDescripciones: {} }), descripcion }
    }));
  };

  const updateWorkDraftDeclaration = (workId: string | number, declaraTrabajoPropio: boolean) => {
    const key = String(workId);
    setWorkEditDrafts((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || { titulo: '', descripcion: '', declaraTrabajoPropio: false, fotoDescripciones: {} }), declaraTrabajoPropio }
    }));
  };

  const updateWorkDraftPhotoDescription = (workId: string | number, fotoId: string | number, descripcion: string) => {
    const key = String(workId);
    setWorkEditDrafts((prev) => {
      const draft = prev[key] || { titulo: '', descripcion: '', declaraTrabajoPropio: false, fotoDescripciones: {} };
      return {
        ...prev,
        [key]: {
          ...draft,
          fotoDescripciones: { ...draft.fotoDescripciones, [String(fotoId)]: descripcion }
        }
      };
    });
  };

  const handleSaveWork = async (work: PortfolioWork) => {
    const draft = workEditDrafts[String(work.id)];
    if (!draft) return;
    const titulo = draft.titulo.trim();
    if (!titulo) {
      setPortfolioActionError('El título del trabajo es obligatorio.');
      return;
    }
    setPortfolioMessage('');
    setPortfolioActionError('');
    setSavingWorkId(work.id);
    try {
      const result = await actualizarTrabajoPortafolio(work.id, {
        titulo,
        descripcion: draft.descripcion,
        declaracionTrabajoPropio: draft.declaraTrabajoPropio,
        fotos: (work.fotos || []).map((foto) => ({
          id: foto.id,
          descripcion: draft.fotoDescripciones[String(foto.id)] ?? foto.descripcion ?? ''
        }))
      });
      applyPortfolioResult(result);
      setPortfolioMessage(result.mensaje || 'Trabajo actualizado.');
      closeWorkEditor(work.id);
      await refreshTalentStatus();
    } catch (error) {
      setPortfolioActionError(error instanceof Error ? error.message : 'No se pudo actualizar el trabajo.');
    } finally {
      setSavingWorkId(null);
    }
  };

  const handleAddPhotosToWork = async (workId: string | number, event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;
    const invalid = files.filter((file) => !archivoImagenValido(file));
    const valid = files.filter((file) => archivoImagenValido(file));
    setPortfolioMessage('');
    if (invalid.length > 0) {
      setPortfolioActionError('Solo se permiten imágenes en formato JPG o PNG.');
      if (valid.length === 0) return;
    } else {
      setPortfolioActionError('');
    }
    if (valid.length === 0) return;

    setAddingPhotosWorkId(workId);
    try {
      const result = await agregarFotosPortafolio(workId, valid);
      applyPortfolioResult(result);
      const draft = workEditDrafts[String(workId)];
      if (draft && Array.isArray(result?.trabajos)) {
        const updated = (result.trabajos as PortfolioWork[]).find((w) => String(w.id) === String(workId));
        if (updated) {
          const fotoDescripciones = { ...draft.fotoDescripciones };
          (updated.fotos || []).forEach((foto) => {
            if (fotoDescripciones[String(foto.id)] === undefined) {
              fotoDescripciones[String(foto.id)] = foto.descripcion || '';
            }
          });
          setWorkEditDrafts((prev) => ({ ...prev, [String(workId)]: { ...draft, fotoDescripciones } }));
        }
      }
      setPortfolioMessage(result.mensaje || 'Fotos agregadas al trabajo.');
      await refreshTalentStatus();
    } catch (error) {
      setPortfolioActionError(error instanceof Error ? error.message : 'No se pudieron agregar las fotos.');
    } finally {
      setAddingPhotosWorkId(null);
    }
  };

  const handleReplacePhoto = async (workId: string | number, foto: PortfolioPhoto, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPortfolioMessage('');
    if (!archivoImagenValido(file)) {
      setPortfolioActionError('Solo se permiten imágenes en formato JPG o PNG.');
      return;
    }
    setPortfolioActionError('');
    setReplacingPhotoId(foto.id);
    try {
      const draft = workEditDrafts[String(workId)];
      const descripcion = draft?.fotoDescripciones[String(foto.id)] ?? foto.descripcion ?? '';
      const result = await reemplazarFotoPortafolio(foto.id, file, descripcion);
      applyPortfolioResult(result);
      setPortfolioMessage(result.mensaje || 'Foto reemplazada correctamente.');
      await refreshTalentStatus();
    } catch (error) {
      setPortfolioActionError(error instanceof Error ? error.message : 'No se pudo reemplazar la foto.');
    } finally {
      setReplacingPhotoId(null);
    }
  };

  const handleDeletePhoto = async (work: PortfolioWork, photoId: string | number) => {
    setPortfolioMessage('');
    setPortfolioActionError('');
    const fotoCount = (work.fotos || []).length;
    if (fotoCount <= MIN_FOTOS_TRABAJO) {
      setPortfolioActionError('Debes tener más de 3 fotos si quieres eliminar esta foto. Sube otra foto o reemplázala.');
      return;
    }
    setDeletingPhotoId(photoId);
    try {
      const result = await eliminarFotoPortafolio(photoId);
      applyPortfolioResult(result);
      setPortfolioMessage(result.mensaje || 'Foto eliminada.');
      await refreshTalentStatus();
    } catch (error) {
      setPortfolioActionError(error instanceof Error ? error.message : 'No se pudo eliminar la foto.');
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const professionalId = String(userData.id || userData.email || '');
  const hasRequestSent = sentRequests.some(req => String(req.professionalId) === professionalId);
  const rating = Number(userData.rating) || 0;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <header className="bg-[#685AA1] shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-white hover:text-white/80 transition-colors"
            >
              <ArrowLeft size={20} />
              <span>Volver</span>
            </button>

            {isOwnProfile && !isEditing && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-[#FFC900] text-[#1D1D1B] font-medium rounded-lg hover:bg-[#e6b500]"
                >
                  <Edit2 size={18} />
                  Editar perfil
                </button>
                <button
                  type="button"
                  onClick={() => setOpenSchedule(true)}
                  className="rounded-lg border border-amber-500 px-3 py-1.5 text-xs font-medium text-amber-700 bg-white hover:bg-amber-50"
                >
                  {scheduleConfigured ? 'ver/editar horario' : 'configurar horario'}
                </button>
              </div>
            )}

            {isOwnProfile && isEditing && (
              <div className="flex gap-2">
                <button
                  onClick={handleCancelEdit}
                  disabled={savingProfile}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
                >
                  <X size={18} />
                  Cancelar
                </button>
                <button
                  onClick={() => void handleSaveProfile()}
                  disabled={savingProfile}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
                >
                  {savingProfile ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  {savingProfile ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="bg-white rounded-xl shadow-sm p-8 mb-6">
          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              {isOwnProfile && (
                <input
                  ref={profilePhotoInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={handleProfilePhotoChange}
                  className="hidden"
                />
              )}
              {profilePhoto ? (
                <ImageWithFallback
                  src={profilePhoto}
                  alt={`${userData.name} ${userData.lastName}`}
                  className="w-32 h-32 rounded-full object-cover"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-[#D3CFED] flex items-center justify-center">
                  <span className="text-4xl text-[#685AA1]">
                    {userData.name?.[0]}{userData.lastName?.[0]}
                  </span>
                </div>
              )}
              {isOwnProfile && (
                <button
                  onClick={handlePhotoUpload}
                  disabled={uploadingProfilePhoto}
                  className="absolute bottom-0 right-0 p-2 bg-[#FFC900] text-[#1D1D1B] rounded-full hover:bg-[#e6b500] transition-colors disabled:opacity-60"
                  aria-label={uploadingProfilePhoto ? 'Subiendo foto' : 'Cambiar foto de perfil'}
                >
                  {uploadingProfilePhoto ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
                </button>
              )}
            </div>

            <h1 className="text-3xl mb-2">{userData.name}{userData.lastName ? ' ' + userData.lastName : ''}</h1>
            <div className="flex items-center gap-2 text-gray-600 mb-3">
              <MapPin size={18} />
              <span>{userData.departamento}</span>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={20}
                    className={i < Math.floor(rating) ? 'fill-[#FFC900] text-[#FFC900]' : 'text-gray-300'}
                  />
                ))}
              </div>
              <span className="text-lg font-medium">{rating}</span>
              <span className="text-gray-600">({Number(userData.reviewCount) || 0} reseñas)</span>
            </div>
            {onViewReviews && (
              <button
                onClick={onViewReviews}
                className="text-[#685AA1] hover:underline text-sm font-medium mb-4"
              >
                Ver todas las reseñas
              </button>
            )}
          </div>
        </div>

        {isOwnProfile && (
          <div className="mb-6 rounded-xl border border-[#D3CFED] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-medium text-[#1D1D1B]">Talento Nuevo</h2>
                <p className="mt-1 text-sm text-gray-600">
                  El Boost se activa por 14 días al cumplir todos los requisitos y no tener solicitudes aceptadas ni trabajos completados.
                </p>
              </div>
              {talentStatus && (
                <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                  talentStatus.estado === 'activo'
                    ? 'bg-green-100 text-green-800'
                    : talentStatus.estado === 'pausado'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-gray-100 text-gray-700'
                }`}>
                  {talentStatus.estado === 'activo' ? 'Boost activo' : talentStatus.estado === 'pausado' ? 'Boost pausado' : talentStatus.estado === 'vencido' ? 'Boost vencido' : 'Aún no activado'}
                </span>
              )}
            </div>
            {talentStatusError && <p role="alert" className="mt-3 text-sm text-red-700">{talentStatusError}</p>}
            {scheduleError && <p role="alert" className="mt-3 text-sm text-red-700">{scheduleError}</p>}
            {talentStatus?.vence_en && (
              <p className="mt-3 text-sm text-gray-600">
                Vence: {new Date(`${String(talentStatus.vence_en).replace(' ', 'T')}Z`).toLocaleString('es-SV')}
              </p>
            )}
            {talentStatus?.requisitos && (
              <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                {[
                  ['perfil', 'Perfil completo (foto, bio, oficio, ubicación y teléfono)'],
                  ['portafolio', 'Portafolio con trabajos y mínimo 3 fotos por trabajo'],
                  ['descripcion_trabajos', 'Descripción de al menos 20 caracteres por trabajo'],
                  ['verificado', 'Cuenta aprobada por administración'],
                  ['horario', 'Horario válido guardado'],
                  ['sin_contactos', 'Sin solicitudes aceptadas ni trabajos completados']
                ].map(([key, label]) => {
                  const completed = Boolean(talentStatus.requisitos[key]);
                  return (
                    <li key={key} className={completed ? 'text-green-700' : 'text-gray-600'}>
                      {completed ? '✓' : '○'} {label}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-8 mb-6">
          <h2 className="text-2xl mb-6">Información profesional</h2>
          {profileError && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{profileError}</p>}
          <div className="space-y-6">
            {isEditing && isOwnProfile && (
              <div className="space-y-4 p-4 bg-[#FAF8F5] rounded-lg mb-6">
                <h3 className="font-medium text-[#1D1D1B] mb-3">Datos personales</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Nombre</label>
                    <input type="text" value={editedData.name} onChange={(e) => setEditedData(prev => ({ ...prev, name: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Apellido</label>
                    <input type="text" value={editedData.lastName} onChange={(e) => setEditedData(prev => ({ ...prev, lastName: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Teléfono</label>
                  <input type="text" value={editedData.phone} onChange={(e) => setEditedData(prev => ({ ...prev, phone: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Correo electrónico</label>
                  <input type="email" value={editedData.email} onChange={(e) => setEditedData(prev => ({ ...prev, email: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Dirección</label>
                  <input type="text" value={editedData.address} onChange={(e) => setEditedData(prev => ({ ...prev, address: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Departamento</label>
                  <select value={editedData.departamento} onChange={(e) => setEditedData(prev => ({ ...prev, departamento: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1] bg-white">
                    <option value="">Selecciona departamento</option>
                    {departamentos.map(dept => (<option key={dept} value={dept}>{dept}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Municipio</label>
                  <input type="text" maxLength={80} value={editedData.municipio} onChange={(e) => setEditedData(prev => ({ ...prev, municipio: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Biografía (mínimo 20 caracteres para Talento Nuevo)</label>
                  <textarea rows={4} maxLength={1000} value={editedData.biografia} onChange={(e) => setEditedData(prev => ({ ...prev, biografia: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]" />
                  <p className="mt-1 text-xs text-gray-500">{editedData.biografia.trim().length}/1000 caracteres</p>
                </div>
              </div>
            )}

            <div>
              <h3 className="font-medium text-[#1D1D1B] mb-2">Años de experiencia</h3>
              {isEditing && isOwnProfile ? (
                <input type="number" value={editedData.yearsExperience} onChange={(e) => setEditedData(prev => ({ ...prev, yearsExperience: e.target.value }))} min="0" className="w-full max-w-xs px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]" />
              ) : (
                <p className="text-lg">{userData.yearsExperience || 0} años</p>
              )}
            </div>

            <div>
              <h3 className="font-medium text-[#1D1D1B] mb-2">Educación</h3>
              {userData.educationType === 'titulo' ? (
                <p className="text-lg">Estudios formales</p>
              ) : (
                <p className="text-lg">Empírico</p>
              )}
            </div>

            <div>
              <h3 className="font-medium text-[#1D1D1B] mb-3">Categorías de trabajo</h3>
              {isEditing && isOwnProfile ? (
                <div className="grid grid-cols-2 gap-3">
                  {allCategories.map((category) => (
                    <label key={category} className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${editedData.categories.includes(category) ? 'bg-[#D3CFED] border-[#685AA1]' : 'border-gray-300 hover:bg-gray-50'}`}>
                      <input type="checkbox" checked={editedData.categories.includes(category)} onChange={() => handleCategoryToggle(category)} className="rounded text-[#685AA1] focus:ring-[#685AA1]" />
                      <span className="text-sm">{category}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(userData.categories || []).map((category: string) => (
                    <span key={category} className={`px-4 py-2 ${getCategoryColor(category)} font-medium rounded-full`}>{category}</span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-medium text-[#1D1D1B] mb-3">Métodos de pago preferidos</h3>
              {isEditing && isOwnProfile ? (
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${editedData.preferredPaymentMethods.includes('efectivo') ? 'bg-[#D3CFED] border-[#685AA1]' : 'border-gray-300 hover:bg-gray-50'}`}>
                    <input type="checkbox" checked={editedData.preferredPaymentMethods.includes('efectivo')} onChange={() => handlePaymentMethodToggle('efectivo')} className="rounded text-[#685AA1] focus:ring-[#685AA1]" />
                    <Banknote size={20} className="text-gray-600" />
                    <span className="text-sm">Efectivo</span>
                  </label>
                  <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${editedData.preferredPaymentMethods.includes('tarjeta') ? 'bg-[#D3CFED] border-[#685AA1]' : 'border-gray-300 hover:bg-gray-50'}`}>
                    <input type="checkbox" checked={editedData.preferredPaymentMethods.includes('tarjeta')} onChange={() => handlePaymentMethodToggle('tarjeta')} className="rounded text-[#685AA1] focus:ring-[#685AA1]" />
                    <CreditCard size={20} className="text-gray-600" />
                    <span className="text-sm">Tarjeta</span>
                  </label>
                </div>
              ) : (
                <div className="flex gap-3 flex-wrap">
                  {(userData.preferredPaymentMethods || []).includes('efectivo') && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
                      <Banknote size={20} className="text-green-600" />
                      <span className="text-sm text-green-700 font-medium">Efectivo</span>
                    </div>
                  )}
                  {(userData.preferredPaymentMethods || []).includes('tarjeta') && (
                    <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                      <CreditCard size={20} className="text-blue-600" />
                      <span className="text-sm text-blue-700 font-medium">Tarjeta</span>
                    </div>
                  )}
                  {(!userData.preferredPaymentMethods || userData.preferredPaymentMethods.length === 0) && (
                    <p className="text-gray-500 text-sm">No especificado</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-8 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl">Portafolio de trabajos</h2>
              <p className="text-sm text-gray-600 mt-1">
                Cada trabajo debe tener un título y al menos 3 fotos (JPG o PNG). No hay límite máximo de fotos. Cada foto puede tener una descripción corta opcional.
              </p>
            </div>
            {isOwnProfile && (
              <button
                onClick={() => { setShowNewWorkForm((v) => !v); setNewWorkError(''); setPortfolioActionError(''); setPortfolioMessage(''); }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#FFC900] text-[#1D1D1B] font-medium rounded-lg hover:bg-[#e6b500] transition-colors"
              >
                <Plus size={18} />
                {showNewWorkForm ? 'Cerrar formulario' : 'Agregar trabajo'}
              </button>
            )}
          </div>

          {portfolioMessage && (
            <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">{portfolioMessage}</div>
          )}
          {portfolioActionError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{portfolioActionError}</div>
          )}
          {portfolioLoadError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{portfolioLoadError}</div>
          )}

          {isOwnProfile && showNewWorkForm && (
            <div className="mb-8 p-5 border border-[#D3CFED] rounded-xl bg-[#FAF8F5]">
              <h3 className="text-lg font-medium text-[#1D1D1B] mb-4">Nuevo trabajo</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Título del trabajo</label>
                  <input
                    type="text"
                    value={newWorkTitle}
                    onChange={(e) => setNewWorkTitle(e.target.value)}
                    placeholder="Ej: Remodelación de cocina"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1] bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Descripción del trabajo (20 caracteres para Talento Nuevo)</label>
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={newWorkDescription}
                    onChange={(e) => setNewWorkDescription(e.target.value)}
                    placeholder="Explica qué trabajo realizaste y qué hiciste."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1] bg-white"
                  />
                  <p className="mt-1 text-xs text-gray-500">{newWorkDescription.trim().length}/2000 caracteres; mínimo 20 para el Boost.</p>
                </div>
                <label className="flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={newWorkDeclaration}
                    onChange={(event) => setNewWorkDeclaration(event.target.checked)}
                    className="mt-0.5 accent-[#685AA1]"
                  />
                  <span>Declaro que las fotos muestran trabajos realizados por mí.</span>
                </label>
                <div>
                  <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Fotos del trabajo (JPG o PNG, mínimo 3)</label>
                  <input
                    ref={newWorkInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    multiple
                    onChange={handleSelectNewWorkFiles}
                    className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#685AA1] file:text-white hover:file:bg-[#584a89]"
                  />
                  <p className="text-xs text-gray-500 mt-1">Puedes seleccionar varias fotos a la vez. No hay límite máximo. Formatos permitidos: JPG y PNG. Cada foto puede tener una descripción opcional.</p>
                </div>

                {newWorkPhotos.length > 0 && (
                  <div>
                    <p className="text-sm text-[#1D1D1B] mb-2">Fotos seleccionadas: {newWorkPhotos.length} {newWorkPhotos.length < MIN_FOTOS_TRABAJO ? `(mínimo ${MIN_FOTOS_TRABAJO} para guardar)` : ''}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {newWorkPhotos.map((photo, index) => (
                        <div key={`${photo.preview}-${index}`} className="border border-gray-200 rounded-lg p-3 bg-white">
                          <div className="relative mb-2">
                            <img src={photo.preview} alt={`Nueva foto ${index + 1}`} className="w-full h-36 object-cover rounded-lg" />
                            <button
                              type="button"
                              onClick={() => handleRemoveNewWorkFile(index)}
                              className="absolute top-1 right-1 p-1.5 bg-red-600 text-white rounded-full hover:bg-red-700"
                              title="Quitar foto"
                            >
                              <X size={14} />
                            </button>
                          </div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">Descripción (opcional)</label>
                          <input
                            type="text"
                            value={photo.descripcion}
                            onChange={(e) => handleNewWorkPhotoDescription(index, e.target.value)}
                            placeholder="Ej: Antes de la remodelación"
                            maxLength={255}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#685AA1]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {newWorkError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{newWorkError}</div>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCreateWork}
                    disabled={savingNewWork}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#685AA1] text-white font-medium rounded-lg hover:bg-[#584a89] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {savingNewWork ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    {savingNewWork ? 'Guardando...' : 'Guardar trabajo'}
                  </button>
                  <button
                    type="button"
                    onClick={resetNewWorkForm}
                    disabled={savingNewWork}
                    className="px-5 py-2.5 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 disabled:opacity-60"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {!isLoggedIn ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#F3F1FA] text-[#685AA1] mb-4">
                <LogIn size={28} />
              </div>
              <p className="text-[#1D1D1B] font-medium mb-2">Inicia sesi?n para ver la galer?a</p>
              <p className="text-sm text-gray-500 mb-5">Debes iniciar sesi?n para ver los trabajos publicados por este profesional.</p>
              {onRequireLogin && (
                <button
                  type="button"
                  onClick={onRequireLogin}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#685AA1] text-white font-medium rounded-lg hover:bg-[#584a89] transition-colors"
                >
                  <LogIn size={18} />
                  Iniciar sesi?n
                </button>
              )}
            </div>
          ) : loadingPortfolio ? (
            <div className="flex items-center justify-center gap-2 py-10 text-gray-600">
              <Loader2 size={20} className="animate-spin" />
              <span>Cargando portafolio...</span>
            </div>
          ) : !portfolioOwnerId ? (
            <div className="text-center py-12 text-gray-500">
              <p>No se pudo identificar el perfil profesional para cargar el portafolio.</p>
            </div>
          ) : portfolioWorks.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>A?n no tiene trabajos publicados</p>
              {isOwnProfile && (
                <p className="text-sm mt-2">Agrega un trabajo con su t?tulo y al menos 3 fotos para que los clientes puedan verlo.</p>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {portfolioWorks.map((work) => {
                const workKey = String(work.id);
                const isEditingWork = isOwnProfile && String(editingWorkId) === workKey;
                const draft = workEditDrafts[workKey];
                const fotoCount = (work.fotos || []).length;

                return (
                  <div key={workKey} className="border border-gray-200 rounded-xl p-5">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-4">
                      <div className="flex-1">
                        {isEditingWork && draft ? (
                          <div>
                            <label className="block text-sm font-medium text-[#1D1D1B] mb-2">Título del trabajo</label>
                            <input
                              type="text"
                              value={draft.titulo}
                              onChange={(e) => updateWorkDraftTitle(work.id, e.target.value)}
                              className="w-full max-w-xl px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]"
                            />
                            <label className="mt-3 block text-sm font-medium text-[#1D1D1B] mb-2">Descripción del trabajo (mínimo 20 caracteres para Talento Nuevo)</label>
                            <textarea
                              rows={3}
                              maxLength={2000}
                              value={draft.descripcion}
                              onChange={(e) => updateWorkDraftDescription(work.id, e.target.value)}
                              placeholder="Explica qué trabajo realizaste y qué hiciste."
                              className="w-full max-w-xl px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#685AA1]"
                            />
                            <p className="mt-1 text-xs text-gray-500">{draft.descripcion.trim().length}/2000 caracteres; mínimo 20 para el Boost.</p>
                            <label className="mt-3 flex items-start gap-3 rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-700">
                              <input
                                type="checkbox"
                                checked={draft.declaraTrabajoPropio}
                                onChange={(event) => updateWorkDraftDeclaration(work.id, event.target.checked)}
                                className="mt-0.5 accent-[#685AA1]"
                              />
                              <span>Declaro que las fotos muestran trabajos realizados por mí.</span>
                            </label>
                          </div>
                        ) : (
                          <>
                            <h3 className="text-xl font-medium text-[#1D1D1B]">{work.titulo}</h3>
                            {work.descripcion && <p className="mt-2 text-sm text-gray-700">{work.descripcion}</p>}
                          </>
                        )}
                        <p className="text-sm text-gray-500 mt-1">{fotoCount} foto(s)</p>
                      </div>

                      {isOwnProfile && (
                        <div className="flex flex-wrap items-center gap-2">
                          {isEditingWork ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveWork(work)}
                                disabled={savingWorkId === work.id}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-60"
                              >
                                {savingWorkId === work.id ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                Guardar cambios
                              </button>
                              <button
                                type="button"
                                onClick={() => closeWorkEditor(work.id)}
                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openWorkEditor(work)}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-[#685AA1] text-white rounded-lg hover:bg-[#584a89]"
                            >
                              <Edit2 size={16} />
                              Editar trabajo
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {isOwnProfile && isEditingWork && (
                      <div className="mb-4 p-3 rounded-lg bg-[#F8F6FF] border border-[#D3CFED] text-sm text-[#1D1D1B]">
                        Aquí puedes editar todo el trabajo: título y la descripción de cada foto. Guarda los cambios del texto con “Guardar cambios”. Puedes reemplazar fotos, agregar más o eliminar fotos solo si el trabajo quedará con más de 3. Si tiene exactamente 3 fotos y quieres cambiar una, usa “Reemplazar foto”.
                      </div>
                    )}

                    {fotoCount === 0 ? (
                      <p className="text-gray-500 text-sm">Este trabajo no tiene fotos.</p>
                    ) : (
                      <div className={`grid gap-4 ${isEditingWork ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'}`}>
                        {(work.fotos || []).map((foto, fotoIndex) => {
                          const fotoKey = String(foto.id);
                          const canDelete = fotoCount > MIN_FOTOS_TRABAJO;
                          const deleteMessage = 'Debes tener m?s de 3 fotos si quieres eliminar esta foto. Sube otra foto o reempl?zala.';
                          return (
                            <div key={fotoKey} className="border border-gray-200 rounded-lg p-3 bg-white">
                              <button
                                type="button"
                                onClick={() => openCarousel(work, fotoIndex)}
                                className="relative group w-full cursor-pointer"
                                title="Ver foto en carrusel"
                              >
                                <ImageWithFallback
                                  src={foto.url}
                                  alt={work.titulo}
                                  className={`w-full object-cover rounded-lg border border-gray-100 transition-opacity group-hover:opacity-90 ${isEditingWork ? 'h-44' : 'h-36'}`}
                                />
                                <div className="absolute inset-0 rounded-lg bg-black/0 group-hover:bg-black/10 transition-colors" />
                              </button>

                              {isEditingWork && draft ? (
                                <div className="mt-3 space-y-3">
                                  <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Descripción de la foto (opcional)</label>
                                    <input
                                      type="text"
                                      value={draft.fotoDescripciones[fotoKey] ?? foto.descripcion ?? ''}
                                      onChange={(e) => updateWorkDraftPhotoDescription(work.id, foto.id, e.target.value)}
                                      placeholder="Describe brevemente esta foto"
                                      maxLength={255}
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#685AA1]"
                                    />
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    <input
                                      ref={(el) => { replacePhotoInputRefs.current[fotoKey] = el; }}
                                      type="file"
                                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                      onChange={(e) => handleReplacePhoto(work.id, foto, e)}
                                      className="hidden"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => replacePhotoInputRefs.current[fotoKey]?.click()}
                                      disabled={replacingPhotoId === foto.id}
                                      className="inline-flex items-center gap-2 px-3 py-2 border border-[#685AA1] text-[#685AA1] rounded-lg hover:bg-[#F3F1FA] disabled:opacity-60 text-sm"
                                    >
                                      {replacingPhotoId === foto.id ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                                      {replacingPhotoId === foto.id ? 'Reemplazando...' : 'Reemplazar foto'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeletePhoto(work, foto.id)}
                                      disabled={deletingPhotoId === foto.id || !canDelete}
                                      title={canDelete ? 'Eliminar foto' : deleteMessage}
                                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${canDelete ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-gray-200 text-gray-500 cursor-not-allowed'} disabled:opacity-60`}
                                    >
                                      {deletingPhotoId === foto.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                                      Eliminar
                                    </button>
                                  </div>
                                  {!canDelete && (
                                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">{deleteMessage}</p>
                                  )}
                                </div>
                              ) : (
                                foto.descripcion ? (
                                  <p className="mt-2 text-sm text-gray-700">{foto.descripcion}</p>
                                ) : null
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {isOwnProfile && isEditingWork && (
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <input
                          ref={(el) => { addPhotosInputRefs.current[workKey] = el; }}
                          type="file"
                          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                          multiple
                          onChange={(e) => handleAddPhotosToWork(work.id, e)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => addPhotosInputRefs.current[workKey]?.click()}
                          disabled={addingPhotosWorkId === work.id}
                          className="inline-flex items-center gap-2 px-4 py-2 border border-[#685AA1] text-[#685AA1] rounded-lg hover:bg-[#F3F1FA] disabled:opacity-60"
                        >
                          {addingPhotosWorkId === work.id ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
                          {addingPhotosWorkId === work.id ? 'Agregando...' : 'Agregar fotos'}
                        </button>
                        <span className="text-sm text-gray-600">Puedes agregar más fotos (sin límite). Si agregas nuevas, edita su descripción y pulsa “Guardar cambios”.</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {!isOwnProfile && clientData && (
          <div className="bg-white rounded-xl shadow-sm p-8 mt-6">
            <h2 className="text-2xl mb-4">¿Interesado en este profesional?</h2>
            <p className="text-gray-600 mb-6">
              {hasRequestSent
                ? 'Ya has enviado una solicitud a este profesional. Recibirás una notificación cuando responda.'
                : 'Envía una solicitud con los detalles de tu proyecto y espera la respuesta del profesional.'}
            </p>
            <button
              onClick={() => !hasRequestSent && setShowRequestModal(true)}
              disabled={hasRequestSent}
              className={`w-full px-6 py-3 font-medium rounded-lg transition-colors ${
                hasRequestSent
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-[#FFC900] text-[#1D1D1B] hover:bg-[#e6b500]'
              }`}
            >
              {hasRequestSent ? 'Solicitud enviada' : 'Enviar solicitud'}
            </button>
          </div>
        )}
      </div>

      {clientData && (
        <RequestServiceModal
          isOpen={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          clientData={clientData}
          professionalName={`${userData.name}${userData.lastName ? ' ' + userData.lastName : ''}`}
          professionalId={professionalId}
          category={selectedCategory || userData.categories?.[0] || 'Servicio General'}
          onSendRequest={onSendRequest || (async () => { throw new Error('No se pudo conectar con el envío de solicitudes.'); })}
        />
      )}

      {carousel && carousel.photos.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={closeCarousel}
          role="dialog"
          aria-modal="true"
          aria-label="Carrusel de fotos del trabajo"
        >
          <div
            className="relative w-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => { carouselTouchStartX.current = e.touches[0]?.clientX ?? null; }}
            onTouchEnd={(e) => {
              const startX = carouselTouchStartX.current;
              const endX = e.changedTouches[0]?.clientX;
              carouselTouchStartX.current = null;
              if (startX == null || endX == null) return;
              const delta = endX - startX;
              if (Math.abs(delta) < 40) return;
              if (delta > 0) showPrevCarouselPhoto();
              else showNextCarouselPhoto();
            }}
          >
            <button
              type="button"
              onClick={closeCarousel}
              className="absolute -top-12 right-0 p-2 text-white hover:text-gray-200"
              aria-label="Cerrar carrusel"
              title="Cerrar"
            >
              <X size={28} />
            </button>

            <div className="bg-black rounded-xl overflow-hidden">
              <div className="relative flex items-center justify-center min-h-[280px] max-h-[70vh]">
                <ImageWithFallback
                  src={carousel.photos[carousel.index]?.url}
                  alt={`${carousel.workTitle} - foto ${carousel.index + 1}`}
                  className="max-h-[70vh] w-full object-contain"
                />

                {carousel.photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrevCarouselPhoto}
                      className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                      aria-label="Foto anterior"
                      title="Foto anterior"
                    >
                      <ChevronLeft size={28} />
                    </button>
                    <button
                      type="button"
                      onClick={showNextCarouselPhoto}
                      className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                      aria-label="Foto siguiente"
                      title="Foto siguiente"
                    >
                      <ChevronRight size={28} />
                    </button>
                  </>
                )}
              </div>

              <div className="px-4 py-3 bg-[#1D1D1B] text-white">
                <p className="font-medium">{carousel.workTitle}</p>
                <div className="flex items-center justify-between gap-3 mt-1 text-sm text-gray-300">
                  <p className="truncate">{carousel.photos[carousel.index]?.descripcion || 'Sin descripción'}</p>
                  <span className="shrink-0">{carousel.index + 1} / {carousel.photos.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ScheduleModal
        isOpen={openSchedule}
        onClose={() => setOpenSchedule(false)}
        professionalName={userData?.name || userData?.nombre || 'yo tu'}
        schedule={schedule}
        canEdit={true}
        onSave={async (newSchedule) => {
          setScheduleError('');
          try {
            const result = await guardarDisponibilidadProfesional({
              days: newSchedule.days,
              hours: newSchedule.hours,
            });

            setSchedule(newSchedule);
            setScheduleConfigured(Boolean(result.disponibilidad));
            await refreshTalentStatus();
          } catch (error) {
            setScheduleError(error instanceof Error ? error.message : 'No se pudo guardar el horario.');
            throw error;
          }
        }}
      />
    </div>
  );
}
