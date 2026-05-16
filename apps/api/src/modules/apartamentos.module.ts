import { Injectable, Module } from '@nestjs/common';
import { Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { createCrudController } from '../common/crud.controller';

@Injectable()
export class ApartamentosService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Apartamento',
      searchFields: ['numero', 'nombreTitular', 'cedula', 'telefono'],
      include: { torre: true },
    });
  }
  protected get delegate() {
    return this.prisma.apartamento as never;
  }
}

@Module({
  providers: [ApartamentosService],
  controllers: [
    createCrudController('apartamentos', ApartamentosService, {
      readRoles: [Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE],
    }) as never,
  ],
})
export class ApartamentosModule {}
