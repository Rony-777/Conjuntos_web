import { Injectable, Module } from '@nestjs/common';
import { Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { createCrudController } from '../common/crud.controller';

@Injectable()
export class InquilinosService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Inquilino',
      searchFields: ['nombre', 'cedula', 'telefono'],
      include: { apartamentos: { include: { apartamento: true } } },
    });
  }
  protected get delegate() {
    return this.prisma.inquilino as never;
  }
}

@Module({
  providers: [InquilinosService],
  controllers: [
    createCrudController('inquilinos', InquilinosService, {
      readRoles: [Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE],
    }) as never,
  ],
})
export class InquilinosModule {}
