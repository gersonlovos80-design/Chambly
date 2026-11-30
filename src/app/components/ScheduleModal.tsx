import { useEffect, useState } from "react";

export interface WorkSchedule {
  days: string;
  hours: string;
  isOffline?: boolean;
  statusText?: string;
}

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  professionalName?: string;
  schedule?: WorkSchedule;
  canEdit?: boolean;
  onSave?: (newSchedule: WorkSchedule) => void | Promise<void>;
}

const DEFAULT_SCHEDULE: WorkSchedule = {
  days: "Lunes a Sábado",
  hours: "08:00 AM - 05:00 PM",
};

export function ScheduleModal({
  isOpen,
  onClose,
  professionalName = "Profesional",
  schedule = DEFAULT_SCHEDULE,
  canEdit = false,
  onSave,
}: ScheduleModalProps) {
  const [days, setDays] = useState(schedule.days);
  const [hours, setHours] = useState(schedule.hours);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDays(schedule?.days ?? DEFAULT_SCHEDULE.days);
    setHours(schedule?.hours ?? DEFAULT_SCHEDULE.hours);
    setError("");
    setEditing(false);
  }, [schedule, isOpen]);

  if (!isOpen) return null;

  const estadoTexto =
    schedule.statusText ??
    (schedule.isOffline ? "Está fuera de línea" : "Disponible");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!days.trim() || !hours.trim()) {
      setError("Completa los días y el horario antes de guardar.");
      return;
    }
    try {
      await onSave?.({ days: days.trim(), hours: hours.trim() });
      setEditing(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo guardar el horario."
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-xl bg-white p-5 shadow-lg space-y-4 text-gray-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b pb-2">
          <h3 className="font-semibold text-base">
            Horario de {professionalName}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-gray-500 hover:text-gray-800"
          >
            ✕
          </button>
        </div>

        {!editing ? (
          <div className="space-y-3 text-sm">
            {!canEdit && (
              <div
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  schedule.isOffline
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {estadoTexto}
              </div>
            )}

            <div className="rounded-lg bg-amber-50 p-3 space-y-1">
              <p className="text-xs font-medium text-amber-800">
                Días de trabajo
              </p>
              <p className="font-medium text-gray-900">
                {schedule.days || "No configurado"}
              </p>
            </div>

            <div className="rounded-lg bg-amber-50 p-3 space-y-1">
              <p className="text-xs font-medium text-amber-800">
                Horas de atención
              </p>
              <p className="font-medium text-gray-900">
                {schedule.hours || "No configurado"}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {canEdit && (
                <button
                  type="button"
                  onClick={() => {
                    setDays(schedule.days);
                    setHours(schedule.hours);
                    setError("");
                    setEditing(true);
                  }}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium hover:bg-gray-50"
                >
                  Llenar / Editar horario
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-medium text-white hover:bg-amber-600"
              >
                Cerrar
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Días que trabaja
              </label>
              <input
                type="text"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                placeholder="Ej. Lunes a Viernes"
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Horas que trabaja
              </label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="Ej. 08:00 AM - 04:00 PM"
                className="w-full rounded-lg border px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border px-3 py-1.5 text-xs"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-medium text-white"
              >
                Guardar horario
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}