import { Injectable, Module } from '@nestjs/common';
import { Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { createCrudController } from '../common/crud.controller';
import { RequestUser } from '../common/decorators';

@Injectable()
export class IncidentesService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Incidente',
      searchFields: ['descripcion', 'responsable'],
      include: { reportadoPor: { select: { id: true, nombre: true } } },
    });
  }
  protected get delegate() {
    return this.prisma.incidente as never;
  }

  create<T>(user: RequestUser, data: Record<string, unknown>): Promise<T> {
    return super.create<T>(user, { ...data, reportadoPorId: user.id });
  }
}

@Module({
  providers: [IncidentesService],
  controllers: [
    createCrudController('incidentes', IncidentesService, {
      // El vigilante reporta incidentes (futuro móvil); el admin los gestiona.
      readRoles: [Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE],
      writeRoles: [Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE],
    }) as never,
  ],
})
export class IncidentesModule {}
