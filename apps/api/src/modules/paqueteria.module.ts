import {
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { PaginationQuery, Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { CurrentUser, RequestUser, Roles } from '../common/decorators';

@Injectable()
export class PaqueteriaService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Paquete',
      searchFields: ['descripcion', 'recibidoPor'],
      include: { torre: true, apartamento: true },
    });
  }
  protected get delegate() {
    return this.prisma.paquete as never;
  }

  marcarEntregado(user: RequestUser, id: string, recibidoPor?: string) {
    return this.update(user, id, {
      entregado: true,
      fechaEntregado: new Date(),
      ...(recibidoPor ? { recibidoPor } : {}),
    });
  }
}

@Controller('paqueteria')
class PaqueteriaController {
  constructor(private readonly service: PaqueteriaService) {}

  @Get()
  @Roles(Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE)
  findAll(
    @CurrentUser() user: RequestUser,
    @Query() q: PaginationQuery & { entregado?: string; torreId?: string; apartamentoId?: string },
  ) {
    const extra: Record<string, unknown> = {};
    if (q.entregado === 'true') extra.entregado = true;
    if (q.entregado === 'false') extra.entregado = false;
    if (q.torreId) extra.torreId = q.torreId;
    if (q.apartamentoId) extra.apartamentoId = q.apartamentoId;
    return this.service.findAll(user, q, extra);
  }

  @Post()
  @Roles(Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE)
  create(@CurrentUser() user: RequestUser, @Body() body: Record<string, unknown>) {
    return this.service.create(user, body);
  }

  @Patch(':id')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  update(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.service.update(user, id, body);
  }

  @Delete(':id')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  remove(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.service.remove(user, id);
  }

  @Patch(':id/entregar')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE)
  entregar(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body('recibidoPor') recibidoPor?: string,
  ) {
    return this.service.marcarEntregado(user, id, recibidoPor);
  }
}

@Module({ providers: [PaqueteriaService], controllers: [PaqueteriaController] })
export class PaqueteriaModule {}
