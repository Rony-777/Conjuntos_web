import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard, RolesGuard } from './common/guards';
import { ConjuntosModule } from './modules/conjuntos.module';
import { UsuariosModule } from './modules/usuarios.module';
import { TorresModule } from './modules/torres.module';
import { ApartamentosModule } from './modules/apartamentos.module';
import { PropietariosModule } from './modules/propietarios.module';
import { InquilinosModule } from './modules/inquilinos.module';
import { VisitasModule } from './modules/visitas.module';
import { VehiculosModule } from './modules/vehiculos.module';
import { ParqueaderosModule } from './modules/parqueaderos.module';
import { ComunicadosModule } from './modules/comunicados.module';
import { PqrsModule } from './modules/pqrs.module';
import { PaqueteriaModule } from './modules/paqueteria.module';
import { IncidentesModule } from './modules/incidentes.module';
import { LogsModule } from './modules/logs.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    ConjuntosModule,
    UsuariosModule,
    TorresModule,
    ApartamentosModule,
    PropietariosModule,
    InquilinosModule,
    VisitasModule,
    VehiculosModule,
    ParqueaderosModule,
    ComunicadosModule,
    PqrsModule,
    PaqueteriaModule,
    IncidentesModule,
    LogsModule,
  ],
  providers: [
    // Orden importa: primero autentica (JWT), luego verifica rol.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
