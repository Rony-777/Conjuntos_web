import { Injectable, Module } from '@nestjs/common';
import { Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { createCrudController } from '../common/crud.controller';

@Injectable()
export class ParqueaderosService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Parqueadero',
      searchFields: ['codigo', 'asignadoA'],
      include: { vehiculo: true },
    });
  }
  protected get delegate() {
    return this.prisma.parqueadero as never;
  }
}

@Module({
  providers: [ParqueaderosService],
  controllers: [
    createCrudController('parqueaderos', ParqueaderosService, {
      readRoles: [Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE],
    }) as never,
  ],
})
export class ParqueaderosModule {}
