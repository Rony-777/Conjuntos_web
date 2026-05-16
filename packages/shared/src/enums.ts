/**
 * Enumeraciones del dominio. Compartidas entre API (NestJS) y Web (React).
 * Mantener sincronizadas con el schema de Prisma.
 */

export enum Rol {
  SUPERADMIN = 'SUPERADMIN',
  ADMIN = 'ADMIN',
  VIGILANTE = 'VIGILANTE',
}

export enum EstadoUsuario {
  ACTIVO = 'ACTIVO',
  BLOQUEADO = 'BLOQUEADO',
}

/** Propietario o inquilino dentro de un apartamento. */
export enum TipoResidente {
  PROPIETARIO = 'PROPIETARIO',
  INQUILINO = 'INQUILINO',
}

export enum EstadoVisita {
  ACTIVA = 'ACTIVA',
  FINALIZADA = 'FINALIZADA',
}

export enum EstadoVehiculo {
  PENDIENTE = 'PENDIENTE',
  APROBADO = 'APROBADO',
  BLOQUEADO = 'BLOQUEADO',
}

export enum TipoVehiculo {
  CARRO = 'CARRO',
  MOTO = 'MOTO',
  BICICLETA = 'BICICLETA',
  OTRO = 'OTRO',
}

export enum TipoParqueadero {
  RESIDENTE = 'RESIDENTE',
  VISITANTE = 'VISITANTE',
}

export enum EstadoParqueadero {
  LIBRE = 'LIBRE',
  OCUPADO = 'OCUPADO',
  RESERVADO = 'RESERVADO',
}

export enum TipoComunicado {
  INFORMATIVO = 'INFORMATIVO',
  MANTENIMIENTO = 'MANTENIMIENTO',
  EMERGENCIA = 'EMERGENCIA',
}

export enum Prioridad {
  BAJA = 'BAJA',
  MEDIA = 'MEDIA',
  ALTA = 'ALTA',
  URGENTE = 'URGENTE',
}

export enum EstadoPQRS {
  ABIERTA = 'ABIERTA',
  EN_PROCESO = 'EN_PROCESO',
  RESUELTA = 'RESUELTA',
  CERRADA = 'CERRADA',
}

export enum TipoIncidente {
  RUIDO = 'RUIDO',
  PELEA = 'PELEA',
  INTRUSION = 'INTRUSION',
  DANOS = 'DANOS',
  EMERGENCIA_MEDICA = 'EMERGENCIA_MEDICA',
}

export enum AccionLog {
  CREO = 'CREO',
  EDITO = 'EDITO',
  ELIMINO = 'ELIMINO',
  APROBO = 'APROBO',
  BLOQUEO = 'BLOQUEO',
  SUSPENDIO = 'SUSPENDIO',
  RESTAURO = 'RESTAURO',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
}
