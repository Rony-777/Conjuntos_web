import { Injectable, Module } from '@nestjs/common';
import { Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { createCrudController } from '../common/crud.controller';

@Injectable()
export class ConjuntosService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Conjunto',
      tenant: false, // entidad raíz, no se filtra por conjuntoId
      searchFields: ['nombre', 'nit', 'ciudad', 'direccion'],
    });
  }
  protected get delegate() {
    return this.prisma.conjunto as never;
  }
}

@Module({
  providers: [ConjuntosService],
  controllers: [
    createCrudController('conjuntos', ConjuntosService, {
      // Solo el superadmin administra conjuntos.
      readRoles: [Rol.SUPERADMIN],
      writeRoles: [Rol.SUPERADMIN],
    }) as never,
  ],
})
export class ConjuntosModule {}
