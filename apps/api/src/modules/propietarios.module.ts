import { Injectable, Module } from '@nestjs/common';
import { Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { createCrudController } from '../common/crud.controller';

@Injectable()
export class PropietariosService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Propietario',
      searchFields: ['nombre', 'cedula', 'telefono'],
      include: { apartamentos: { include: { apartamento: true } } },
    });
  }
  protected get delegate() {
    return this.prisma.propietario as never;
  }
}

@Module({
  providers: [PropietariosService],
  controllers: [
    createCrudController('propietarios', PropietariosService, {
      readRoles: [Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE],
    }) as never,
  ],
})
export class PropietariosModule {}
