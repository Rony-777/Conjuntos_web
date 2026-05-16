import { Injectable, Module } from '@nestjs/common';
import { Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { createCrudController } from '../common/crud.controller';
import { RequestUser } from '../common/decorators';

@Injectable()
export class ComunicadosService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Comunicado',
      searchFields: ['titulo', 'contenido'],
    });
  }
  protected get delegate() {
    return this.prisma.comunicado as never;
  }

  // Asocia el autor automáticamente.
  create<T>(user: RequestUser, data: Record<string, unknown>): Promise<T> {
    return super.create<T>(user, { ...data, creadoPorId: user.id });
  }
}

@Module({
  providers: [ComunicadosService],
  controllers: [
    createCrudController('comunicados', ComunicadosService, {
      readRoles: [Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE],
      writeRoles: [Rol.ADMIN, Rol.SUPERADMIN],
    }) as never,
  ],
})
export class ComunicadosModule {}
