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
import {
  EstadoPQRS,
  PaginationQuery,
  Prioridad,
  Rol,
} from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { CurrentUser, RequestUser, Roles } from '../common/decorators';

@Injectable()
export class PqrsService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'PQRS',
      searchFields: ['asunto', 'descripcion', 'creadoPor'],
    });
  }
  protected get delegate() {
    return this.prisma.pQRS as never;
  }

  responder(user: RequestUser, id: string, respuesta: string) {
    return this.update(user, id, {
      respuesta,
      estado: EstadoPQRS.EN_PROCESO,
    });
  }

  cambiarEstado(user: RequestUser, id: string, estado: EstadoPQRS) {
    return this.update(user, id, { estado });
  }

  cambiarPrioridad(user: RequestUser, id: string, prioridad: Prioridad) {
    return this.update(user, id, { prioridad });
  }
}

@Controller('pqrs')
class PqrsController {
  constructor(private readonly service: PqrsService) {}

  @Get()
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  findAll(
    @CurrentUser() user: RequestUser,
    @Query() q: PaginationQuery & { estado?: EstadoPQRS; prioridad?: Prioridad },
  ) {
    const extra: Record<string, unknown> = {};
    if (q.estado) extra.estado = q.estado;
    if (q.prioridad) extra.prioridad = q.prioridad;
    return this.service.findAll(user, q, extra);
  }

  @Post()
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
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

  @Patch(':id/responder')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  responder(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body('respuesta') respuesta: string,
  ) {
    return this.service.responder(user, id, respuesta);
  }

  @Patch(':id/estado')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  estado(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body('estado') estado: EstadoPQRS,
  ) {
    return this.service.cambiarEstado(user, id, estado);
  }

  @Patch(':id/prioridad')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  prioridad(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body('prioridad') prioridad: Prioridad,
  ) {
    return this.service.cambiarPrioridad(user, id, prioridad);
  }
}

@Module({ providers: [PqrsService], controllers: [PqrsController] })
export class PqrsModule {}
