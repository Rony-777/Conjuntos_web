-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('SUPERADMIN', 'ADMIN', 'VIGILANTE');

-- CreateEnum
CREATE TYPE "EstadoUsuario" AS ENUM ('ACTIVO', 'BLOQUEADO');

-- CreateEnum
CREATE TYPE "TipoResidente" AS ENUM ('PROPIETARIO', 'INQUILINO');

-- CreateEnum
CREATE TYPE "EstadoVisita" AS ENUM ('ACTIVA', 'FINALIZADA');

-- CreateEnum
CREATE TYPE "EstadoVehiculo" AS ENUM ('PENDIENTE', 'APROBADO', 'BLOQUEADO');

-- CreateEnum
CREATE TYPE "TipoVehiculo" AS ENUM ('CARRO', 'MOTO', 'BICICLETA', 'OTRO');

-- CreateEnum
CREATE TYPE "TipoParqueadero" AS ENUM ('RESIDENTE', 'VISITANTE');

-- CreateEnum
CREATE TYPE "EstadoParqueadero" AS ENUM ('LIBRE', 'OCUPADO', 'RESERVADO');

-- CreateEnum
CREATE TYPE "TipoComunicado" AS ENUM ('INFORMATIVO', 'MANTENIMIENTO', 'EMERGENCIA');

-- CreateEnum
CREATE TYPE "Prioridad" AS ENUM ('BAJA', 'MEDIA', 'ALTA', 'URGENTE');

-- CreateEnum
CREATE TYPE "EstadoPQRS" AS ENUM ('ABIERTA', 'EN_PROCESO', 'RESUELTA', 'CERRADA');

-- CreateEnum
CREATE TYPE "TipoIncidente" AS ENUM ('RUIDO', 'PELEA', 'INTRUSION', 'DANOS', 'EMERGENCIA_MEDICA');

-- CreateEnum
CREATE TYPE "AccionLog" AS ENUM ('CREO', 'EDITO', 'ELIMINO', 'APROBO', 'BLOQUEO', 'SUSPENDIO', 'RESTAURO', 'LOGIN', 'LOGOUT');

-- CreateTable
CREATE TABLE "Conjunto" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "nit" TEXT,
    "direccion" TEXT,
    "ciudad" TEXT,
    "telefono" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Conjunto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "rol" "Rol" NOT NULL,
    "estado" "EstadoUsuario" NOT NULL DEFAULT 'ACTIVO',
    "conjuntoId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revoked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Torre" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Torre_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Apartamento" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "torreId" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "nombreTitular" TEXT,
    "telefono" TEXT,
    "cedula" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Apartamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Propietario" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT,
    "cedula" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Propietario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inquilino" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT,
    "cedula" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Inquilino_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApartamentoPropietario" (
    "apartamentoId" TEXT NOT NULL,
    "propietarioId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApartamentoPropietario_pkey" PRIMARY KEY ("apartamentoId","propietarioId")
);

-- CreateTable
CREATE TABLE "ApartamentoInquilino" (
    "apartamentoId" TEXT NOT NULL,
    "inquilinoId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApartamentoInquilino_pkey" PRIMARY KEY ("apartamentoId","inquilinoId")
);

-- CreateTable
CREATE TABLE "Visita" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "visitanteNombre" TEXT NOT NULL,
    "cedula" TEXT,
    "placa" TEXT,
    "torreId" TEXT,
    "apartamentoId" TEXT,
    "fechaEntrada" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaSalida" TIMESTAMP(3),
    "estado" "EstadoVisita" NOT NULL DEFAULT 'ACTIVA',
    "frecuente" BOOLEAN NOT NULL DEFAULT false,
    "bloqueado" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Visita_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehiculo" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "placa" TEXT NOT NULL,
    "propietarioNombre" TEXT,
    "tipo" "TipoVehiculo" NOT NULL DEFAULT 'CARRO',
    "color" TEXT,
    "estado" "EstadoVehiculo" NOT NULL DEFAULT 'PENDIENTE',
    "parqueaderoId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Vehiculo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Parqueadero" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "tipo" "TipoParqueadero" NOT NULL DEFAULT 'RESIDENTE',
    "estado" "EstadoParqueadero" NOT NULL DEFAULT 'LIBRE',
    "asignadoA" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Parqueadero_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comunicado" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "tipo" "TipoComunicado" NOT NULL DEFAULT 'INFORMATIVO',
    "prioridad" "Prioridad" NOT NULL DEFAULT 'MEDIA',
    "pdfUrl" TEXT,
    "programadoPara" TIMESTAMP(3),
    "creadoPorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Comunicado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PQRS" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "asunto" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "estado" "EstadoPQRS" NOT NULL DEFAULT 'ABIERTA',
    "prioridad" "Prioridad" NOT NULL DEFAULT 'MEDIA',
    "respuesta" TEXT,
    "evidencias" TEXT[],
    "creadoPor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "PQRS_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Paquete" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "torreId" TEXT,
    "apartamentoId" TEXT,
    "descripcion" TEXT NOT NULL,
    "fechaRecibido" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "entregado" BOOLEAN NOT NULL DEFAULT false,
    "fechaEntregado" TIMESTAMP(3),
    "recibidoPor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Paquete_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Incidente" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "tipo" "TipoIncidente" NOT NULL,
    "descripcion" TEXT NOT NULL,
    "fotos" TEXT[],
    "responsable" TEXT,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reportadoPorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Incidente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActionLog" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT,
    "usuarioId" TEXT NOT NULL,
    "usuarioNombre" TEXT NOT NULL,
    "accion" "AccionLog" NOT NULL,
    "entidad" TEXT NOT NULL,
    "entidadId" TEXT,
    "detalle" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ActionLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Conjunto_deletedAt_idx" ON "Conjunto"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE INDEX "Usuario_conjuntoId_idx" ON "Usuario"("conjuntoId");

-- CreateIndex
CREATE INDEX "Usuario_deletedAt_idx" ON "Usuario"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

-- CreateIndex
CREATE INDEX "RefreshToken_usuarioId_idx" ON "RefreshToken"("usuarioId");

-- CreateIndex
CREATE INDEX "Torre_conjuntoId_idx" ON "Torre"("conjuntoId");

-- CreateIndex
CREATE INDEX "Torre_deletedAt_idx" ON "Torre"("deletedAt");

-- CreateIndex
CREATE INDEX "Apartamento_conjuntoId_idx" ON "Apartamento"("conjuntoId");

-- CreateIndex
CREATE INDEX "Apartamento_torreId_idx" ON "Apartamento"("torreId");

-- CreateIndex
CREATE INDEX "Apartamento_deletedAt_idx" ON "Apartamento"("deletedAt");

-- CreateIndex
CREATE INDEX "Propietario_conjuntoId_idx" ON "Propietario"("conjuntoId");

-- CreateIndex
CREATE INDEX "Propietario_deletedAt_idx" ON "Propietario"("deletedAt");

-- CreateIndex
CREATE INDEX "Inquilino_conjuntoId_idx" ON "Inquilino"("conjuntoId");

-- CreateIndex
CREATE INDEX "Inquilino_deletedAt_idx" ON "Inquilino"("deletedAt");

-- CreateIndex
CREATE INDEX "Visita_conjuntoId_idx" ON "Visita"("conjuntoId");

-- CreateIndex
CREATE INDEX "Visita_estado_idx" ON "Visita"("estado");

-- CreateIndex
CREATE INDEX "Visita_deletedAt_idx" ON "Visita"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Vehiculo_parqueaderoId_key" ON "Vehiculo"("parqueaderoId");

-- CreateIndex
CREATE INDEX "Vehiculo_conjuntoId_idx" ON "Vehiculo"("conjuntoId");

-- CreateIndex
CREATE INDEX "Vehiculo_placa_idx" ON "Vehiculo"("placa");

-- CreateIndex
CREATE INDEX "Vehiculo_deletedAt_idx" ON "Vehiculo"("deletedAt");

-- CreateIndex
CREATE INDEX "Parqueadero_conjuntoId_idx" ON "Parqueadero"("conjuntoId");

-- CreateIndex
CREATE INDEX "Parqueadero_deletedAt_idx" ON "Parqueadero"("deletedAt");

-- CreateIndex
CREATE INDEX "Comunicado_conjuntoId_idx" ON "Comunicado"("conjuntoId");

-- CreateIndex
CREATE INDEX "Comunicado_deletedAt_idx" ON "Comunicado"("deletedAt");

-- CreateIndex
CREATE INDEX "PQRS_conjuntoId_idx" ON "PQRS"("conjuntoId");

-- CreateIndex
CREATE INDEX "PQRS_estado_idx" ON "PQRS"("estado");

-- CreateIndex
CREATE INDEX "PQRS_deletedAt_idx" ON "PQRS"("deletedAt");

-- CreateIndex
CREATE INDEX "Paquete_conjuntoId_idx" ON "Paquete"("conjuntoId");

-- CreateIndex
CREATE INDEX "Paquete_deletedAt_idx" ON "Paquete"("deletedAt");

-- CreateIndex
CREATE INDEX "Incidente_conjuntoId_idx" ON "Incidente"("conjuntoId");

-- CreateIndex
CREATE INDEX "Incidente_deletedAt_idx" ON "Incidente"("deletedAt");

-- CreateIndex
CREATE INDEX "ActionLog_conjuntoId_idx" ON "ActionLog"("conjuntoId");

-- CreateIndex
CREATE INDEX "ActionLog_usuarioId_idx" ON "ActionLog"("usuarioId");

-- CreateIndex
CREATE INDEX "ActionLog_createdAt_idx" ON "ActionLog"("createdAt");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Torre" ADD CONSTRAINT "Torre_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Apartamento" ADD CONSTRAINT "Apartamento_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Apartamento" ADD CONSTRAINT "Apartamento_torreId_fkey" FOREIGN KEY ("torreId") REFERENCES "Torre"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Propietario" ADD CONSTRAINT "Propietario_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inquilino" ADD CONSTRAINT "Inquilino_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApartamentoPropietario" ADD CONSTRAINT "ApartamentoPropietario_apartamentoId_fkey" FOREIGN KEY ("apartamentoId") REFERENCES "Apartamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApartamentoPropietario" ADD CONSTRAINT "ApartamentoPropietario_propietarioId_fkey" FOREIGN KEY ("propietarioId") REFERENCES "Propietario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApartamentoInquilino" ADD CONSTRAINT "ApartamentoInquilino_apartamentoId_fkey" FOREIGN KEY ("apartamentoId") REFERENCES "Apartamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApartamentoInquilino" ADD CONSTRAINT "ApartamentoInquilino_inquilinoId_fkey" FOREIGN KEY ("inquilinoId") REFERENCES "Inquilino"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visita" ADD CONSTRAINT "Visita_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visita" ADD CONSTRAINT "Visita_torreId_fkey" FOREIGN KEY ("torreId") REFERENCES "Torre"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Visita" ADD CONSTRAINT "Visita_apartamentoId_fkey" FOREIGN KEY ("apartamentoId") REFERENCES "Apartamento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehiculo" ADD CONSTRAINT "Vehiculo_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vehiculo" ADD CONSTRAINT "Vehiculo_parqueaderoId_fkey" FOREIGN KEY ("parqueaderoId") REFERENCES "Parqueadero"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Parqueadero" ADD CONSTRAINT "Parqueadero_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comunicado" ADD CONSTRAINT "Comunicado_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comunicado" ADD CONSTRAINT "Comunicado_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PQRS" ADD CONSTRAINT "PQRS_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paquete" ADD CONSTRAINT "Paquete_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paquete" ADD CONSTRAINT "Paquete_torreId_fkey" FOREIGN KEY ("torreId") REFERENCES "Torre"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paquete" ADD CONSTRAINT "Paquete_apartamentoId_fkey" FOREIGN KEY ("apartamentoId") REFERENCES "Apartamento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incidente" ADD CONSTRAINT "Incidente_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incidente" ADD CONSTRAINT "Incidente_reportadoPorId_fkey" FOREIGN KEY ("reportadoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActionLog" ADD CONSTRAINT "ActionLog_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActionLog" ADD CONSTRAINT "ActionLog_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
