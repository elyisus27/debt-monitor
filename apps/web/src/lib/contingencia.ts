// Cliente de la bitácora de contingencia (apps/api /api/contingencia). Sin login:
// solo se alcanza por la LAN de caseta.

export const VISIT_TYPE_LABELS: Record<string, string> = {
  VISIT: 'Visita',
  PROVIDER: 'Proveedor',
  PACKAGE: 'Paquetería',
  MOVING: 'Mudanza',
  FOOD: 'Comida',
  BASIC_SERVICES: 'Servicios básicos',
  HOME_WORKER: 'Trabajador del hogar',
  REPAIR: 'Reparación',
  TRANSPORT: 'Transporte',
  RESIDENT: 'Residente',
  OTHER: 'Otro',
  EMERGENCY: 'Emergencia',
};
// Orden del selector (EMERGENCY no: solo la crea "Apertura emergencia").
export const VISIT_TYPES_FORM = [
  'VISIT', 'RESIDENT', 'PACKAGE', 'FOOD', 'PROVIDER', 'BASIC_SERVICES',
  'HOME_WORKER', 'REPAIR', 'TRANSPORT', 'MOVING', 'OTHER',
];
export const STOP_COUNT_TYPES = new Set(['PACKAGE', 'FOOD', 'TRANSPORT', 'BASIC_SERVICES', 'PROVIDER']);

export const ROLE_LABELS: Record<string, string> = {
  OWNER: 'Propietario',
  OWNER_ADMIN: 'Propietario',
  TENANT: 'Inquilino',
  RESIDENT: 'Residente',
};

export interface Residente {
  id: string;
  name: string;
  role: string;
  phone: string | null;
  phoneHome: string | null;
  phoneSecondary: string | null;
}

export interface Domicilio {
  id: string;
  label: string;
  isDelinquent: boolean;
  residents: Residente[];
}

export interface Estado {
  serverTime: string;
  totemConfigured: boolean;
  directory: {
    units: number;
    syncedAt: string | null;
    generatedAt: string | null;
    lastAttemptAt: string | null;
    lastError: string | null;
  };
  pendientesDeSincronizar: number;
}

export interface VisitaContingencia {
  id: number;
  domicileCode: string;
  unitId: string | null;
  visitorName: string;
  visitType: string;
  accessType: 'VEHICLE' | 'PEDESTRIAN';
  plate: string | null;
  residentId: string | null;
  residentName: string | null;
  notes: string | null;
  stopCount: number | null;
  status: 'ACTIVE' | 'EXITED';
  enteredAt: string;
  exitedAt: string | null;
  durationMinutes: number | null;
  registeredBy: string;
  authorizationMethod: string;
  barrierTriggeredAt: string | null;
  vistaraStatus: string;
  _count?: { barrierOpens: number };
}

export interface NuevaVisita {
  unitId?: string;
  domicileCode?: string;
  visitorName: string;
  visitType: string;
  accessType: 'VEHICLE' | 'PEDESTRIAN';
  plate?: string;
  residentId?: string;
  notes?: string;
  stopCount?: string;
}

export interface ResultadoPluma {
  opened: boolean;
  error?: string;
}

export class ErrorApi extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function llamar<T>(ruta: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  let res: Response;
  try {
    res = await fetch(`/api/contingencia${ruta}`, { ...init, headers, cache: 'no-store' });
  } catch {
    throw new ErrorApi('No hay conexión con el servidor de caseta', 0);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string | string[] } | null;
    const msg = Array.isArray(body?.message) ? body.message.join(', ') : body?.message;
    throw new ErrorApi(msg ?? `HTTP ${res.status}`, res.status);
  }
  return res.json() as Promise<T>;
}

export function obtenerEstado() {
  return llamar<Estado>('/estado');
}

export function obtenerDirectorio() {
  return llamar<Domicilio[]>('/directorio');
}

export function actualizarDirectorio() {
  return llamar<{ ok: boolean; units?: number; error?: string }>('/directorio/actualizar', { method: 'POST' });
}

export function listarVisitas(params: { status?: string; q?: string; fecha?: string; page?: number }) {
  const qs = new URLSearchParams();
  if (params.status) qs.set('status', params.status);
  if (params.q) qs.set('q', params.q);
  if (params.fecha) qs.set('fecha', params.fecha);
  if (params.page) qs.set('page', String(params.page));
  return llamar<{ visitas: VisitaContingencia[]; total: number; page: number; totalPages: number }>(
    `/visitas?${qs}`,
  );
}

export function registrarVisita(v: NuevaVisita) {
  return llamar<VisitaContingencia>('/visitas', { method: 'POST', body: JSON.stringify(v) });
}

export function registrarSalida(id: number) {
  return llamar<VisitaContingencia>(`/visitas/${id}/salida`, { method: 'POST' });
}

export function abrirPluma(id: number) {
  return llamar<ResultadoPluma>(`/visitas/${id}/pluma`, { method: 'POST' });
}

export function aperturaEmergencia(notes?: string) {
  return llamar<ResultadoPluma & { visit: VisitaContingencia | null }>('/emergencia', {
    method: 'POST',
    body: JSON.stringify({ notes }),
  });
}
