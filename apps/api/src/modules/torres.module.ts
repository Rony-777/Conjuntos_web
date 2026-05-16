import { Injectable, Module } from '@nestjs/common';
import { Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { createCrudController } from '../common/crud.controller';

@Injectable()
export class TorresService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Torre',
      searchFields: ['nombre', 'descripcion'],
    });
  }
  protected get delegate() {
    return this.prisma.torre as never;
  }
}

@Module({
  providers: [TorresService],
  controllers: [
    createCrudController('torres', TorresService, {
      // Vigilante puede consultar (futuro app móvil); no escribir.
      readRoles: [Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE],
    }) as never,
  ],
})
export class TorresModule {}
