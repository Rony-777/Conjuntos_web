/**
 * Interfaces de entidades del dominio (lo que la API devuelve al frontend).
 * Todas las entidades multi-tenant llevan `conjuntoId`. El soft-delete se expone
 * mediante `deletedAt` (null = activo).
 */
import type {
  AccionLog,
  EstadoPQRS,
  EstadoParqueadero,
  EstadoUsuario,
  EstadoVehiculo,
  EstadoVisita,
  Prioridad,
  Rol,
  TipoComunicado,
  TipoIncidente,
  TipoParqueadero,
  TipoResidente,
  TipoVehiculo,
} from './enums.js';

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface Conjunto extends BaseEntity {
  nombre: string;
  nit: string | null;
  direccion: string | null;
  ciudad: string | null;
  telefono: string | null;
}

export interface Usuario extends BaseEntity {
  nombre: string;
  email: string;
  rol: Rol;
  estado: EstadoUsuario;
  /** null para SUPERADMIN; obligatorio para ADMIN / VIGILANTE. */
  conjuntoId: string | null;
  conjunto?: Conjunto | null;
}

export interface Torre extends BaseEntity {
  conjuntoId: string;
  nombre: string;
  descripcion: string | null;
}

export interface Apartamento extends BaseEntity {
  conjuntoId: string;
  torreId: string;
  torre?: Torre;
  numero: string;
  nombreTitular: string | null;
  telefono: string | null;
  cedula: string | null;
}

export interface Propietario extends BaseEntity {
  conjuntoId: string;
  nombre: string;
  telefono: string | null;
  cedula: string;
  apartamentos?: Apartamento[];
}

export interface Inquilino extends BaseEntity {
  conjuntoId: string;
  nombre: string;
  telefono: string | null;
  cedula: string;
  apartamentos?: Apartamento[];
}

export interface Visita extends BaseEntity {
  conjuntoId: string;
  visitanteNombre: string;
  cedula: string | null;
  placa: string | null;
  torreId: string | null;
  apartamentoId: string | null;
  fechaEntrada: string;
  fechaSalida: string | null;
  estado: EstadoVisita;
  frecuente: boolean;
  bloqueado: boolean;
}

export interface Vehiculo extends BaseEntity {
  conjuntoId: string;
  placa: string;
  propietarioNombre: string | null;
  tipo: TipoVehiculo;
  color: string | null;
  estado: EstadoVehiculo;
  parqueaderoId: string | null;
}

export interface Parqueadero extends BaseEntity {
  conjuntoId: string;
  codigo: string;
  tipo: TipoParqueadero;
  estado: EstadoParqueadero;
  asignadoA: string | null;
}

export interface Comunicado extends BaseEntity {
  conjuntoId: string;
  titulo: string;
  contenido: string;
  tipo: TipoComunicado;
  prioridad: Prioridad;
  pdfUrl: string | null;
  programadoPara: string | null;
  creadoPorId: string;
}

export interface PQRS extends BaseEntity {
  conjuntoId: string;
  asunto: string;
  descripcion: string;
  estado: EstadoPQRS;
  prioridad: Prioridad;
  respuesta: string | null;
  evidencias: string[];
  creadoPor: string | null;
}

export interface Paquete extends BaseEntity {
  conjuntoId: string;
  torreId: string | null;
  apartamentoId: string | null;
  descripcion: string;
  fechaRecibido: string;
  entregado: boolean;
  fechaEntregado: string | null;
  recibidoPor: string | null;
}

export interface Incidente extends BaseEntity {
  conjuntoId: string;
  tipo: TipoIncidente;
  descripcion: string;
  fotos: string[];
  responsable: string | null;
  fecha: string;
  reportadoPorId: string | null;
}

export interface ActionLog {
  id: string;
  conjuntoId: string | null;
  usuarioId: string;
  usuarioNombre: string;
  accion: AccionLog;
  entidad: string;
  entidadId: string | null;
  detalle: string | null;
  createdAt: string;
}
