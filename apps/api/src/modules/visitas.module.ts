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
import { EstadoVisita, PaginationQuery, Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { CurrentUser, RequestUser, Roles } from '../common/decorators';

@Injectable()
export class VisitasService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Visita',
      searchFields: ['visitanteNombre', 'cedula', 'placa'],
      include: { torre: true, apartamento: true },
    });
  }
  protected get delegate() {
    return this.prisma.visita as never;
  }

  finalizar(user: RequestUser, id: string) {
    return this.update(user, id, {
      estado: EstadoVisita.FINALIZADA,
      fechaSalida: new Date(),
    });
  }

  toggle(user: RequestUser, id: string, campo: 'bloqueado' | 'frecuente', valor: boolean) {
    return this.update(user, id, { [campo]: valor });
  }
}

@Controller('visitas')
class VisitasController {
  constructor(private readonly service: VisitasService) {}

  @Get()
  @Roles(Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE)
  findAll(
    @CurrentUser() user: RequestUser,
    @Query() q: PaginationQuery & { estado?: EstadoVisita; bloqueado?: string; frecuente?: string },
  ) {
    const extra: Record<string, unknown> = {};
    if (q.estado) extra.estado = q.estado;
    if (q.bloqueado === 'true') extra.bloqueado = true;
    if (q.frecuente === 'true') extra.frecuente = true;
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

  @Patch(':id/finalizar')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE)
  finalizar(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.service.finalizar(user, id);
  }

  @Patch(':id/bloquear')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  bloquear(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body('valor') valor: boolean,
  ) {
    return this.service.toggle(user, id, 'bloqueado', valor ?? true);
  }

  @Patch(':id/frecuente')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  frecuente(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body('valor') valor: boolean,
  ) {
    return this.service.toggle(user, id, 'frecuente', valor ?? true);
  }
}

@Module({ providers: [VisitasService], controllers: [VisitasController] })
export class VisitasModule {}
