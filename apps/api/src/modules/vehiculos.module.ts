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
  AccionLog,
  EstadoVehiculo,
  PaginationQuery,
  Rol,
} from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { CurrentUser, RequestUser, Roles } from '../common/decorators';

@Injectable()
export class VehiculosService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Vehiculo',
      searchFields: ['placa', 'propietarioNombre', 'color'],
      include: { parqueadero: true },
    });
  }
  protected get delegate() {
    return this.prisma.vehiculo as never;
  }

  async setEstado(user: RequestUser, id: string, estado: EstadoVehiculo) {
    const v = await this.update(user, id, { estado });
    await this.log(
      user,
      estado === EstadoVehiculo.APROBADO
        ? AccionLog.APROBO
        : AccionLog.BLOQUEO,
      id,
      (v as { conjuntoId: string }).conjuntoId,
    );
    return v;
  }

  asignarParqueadero(user: RequestUser, id: string, parqueaderoId: string | null) {
    return this.update(user, id, { parqueaderoId });
  }
}

@Controller('vehiculos')
class VehiculosController {
  constructor(private readonly service: VehiculosService) {}

  @Get()
  @Roles(Rol.ADMIN, Rol.SUPERADMIN, Rol.VIGILANTE)
  findAll(
    @CurrentUser() user: RequestUser,
    @Query() q: PaginationQuery & { estado?: EstadoVehiculo },
  ) {
    const extra: Record<string, unknown> = {};
    if (q.estado) extra.estado = q.estado;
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

  @Patch(':id/aprobar')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  aprobar(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.service.setEstado(user, id, EstadoVehiculo.APROBADO);
  }

  @Patch(':id/bloquear')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  bloquear(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.service.setEstado(user, id, EstadoVehiculo.BLOQUEADO);
  }

  @Patch(':id/parqueadero')
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  asignar(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body('parqueaderoId') parqueaderoId: string | null,
  ) {
    return this.service.asignarParqueadero(user, id, parqueaderoId ?? null);
  }
}

@Module({ providers: [VehiculosService], controllers: [VehiculosController] })
export class VehiculosModule {}
