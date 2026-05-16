import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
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
  EstadoUsuario,
  PaginationQuery,
  Rol,
} from '@conjuntos/shared';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { TenantCrudService } from '../common/crud.service';
import { CurrentUser, RequestUser, Roles } from '../common/decorators';

@Injectable()
export class UsuariosService extends TenantCrudService {
  constructor(prisma: PrismaService) {
    super(prisma, {
      entidad: 'Usuario',
      tenant: true, // admin solo ve usuarios de su conjunto; superadmin todos
      searchFields: ['nombre', 'email'],
      include: { conjunto: true },
    });
  }
  protected get delegate() {
    return this.prisma.usuario as never;
  }

  private sanitize<T extends { passwordHash?: string }>(u: T) {
    const { passwordHash, ...rest } = u;
    void passwordHash;
    return rest;
  }

  async list(
    actor: RequestUser,
    query: PaginationQuery & { rol?: Rol; estado?: EstadoUsuario },
  ) {
    const extra: Record<string, unknown> = {};
    if (query.rol) extra.rol = query.rol;
    if (query.estado) extra.estado = query.estado;
    // El superadmin gestiona ADMIN; el admin gestiona VIGILANTE de su conjunto.
    if (actor.rol === Rol.ADMIN) extra.rol = Rol.VIGILANTE;
    const res = await this.findAll<{ passwordHash?: string }>(
      actor,
      query,
      extra,
    );
    return { ...res, data: res.data.map((u) => this.sanitize(u)) };
  }

  async createUsuario(
    actor: RequestUser,
    body: {
      nombre: string;
      email: string;
      password: string;
      rol: Rol;
      conjuntoId?: string;
    },
  ) {
    if (!body.password || body.password.length < 6) {
      throw new BadRequestException('La contraseña debe tener al menos 6 caracteres');
    }
    // El admin solo puede crear vigilantes en su conjunto.
    if (actor.rol === Rol.ADMIN) {
      if (body.rol !== Rol.VIGILANTE) {
        throw new ForbiddenException('El administrador solo crea vigilantes');
      }
      body.conjuntoId = actor.conjuntoId ?? undefined;
    }
    if (body.rol !== Rol.SUPERADMIN && !body.conjuntoId) {
      throw new BadRequestException('conjuntoId es obligatorio para este rol');
    }

    const created = await this.prisma.usuario.create({
      data: {
        nombre: body.nombre,
        email: body.email.toLowerCase(),
        passwordHash: await bcrypt.hash(body.password, 10),
        rol: body.rol,
        conjuntoId: body.rol === Rol.SUPERADMIN ? null : body.conjuntoId,
      },
      include: { conjunto: true },
    });
    await this.log(actor, AccionLog.CREO, created.id, created.conjuntoId);
    return this.sanitize(created);
  }

  async updateUsuario(
    actor: RequestUser,
    id: string,
    body: Record<string, unknown>,
  ) {
    await this.findOne(actor, id);
    const data: Record<string, unknown> = {};
    if (body.nombre) data.nombre = body.nombre;
    if (body.email) data.email = String(body.email).toLowerCase();
    if (body.password) {
      data.passwordHash = await bcrypt.hash(String(body.password), 10);
    }
    const updated = await this.prisma.usuario.update({
      where: { id },
      data,
      include: { conjunto: true },
    });
    await this.log(actor, AccionLog.EDITO, id, updated.conjuntoId);
    // Si cambió la contraseña, invalida sesiones activas.
    if (data.passwordHash) {
      await this.prisma.refreshToken.updateMany({
        where: { usuarioId: id, revoked: false },
        data: { revoked: true },
      });
    }
    return this.sanitize(updated);
  }

  /** Suspende/reactiva acceso (bloqueo). Revoca sesiones al bloquear. */
  async setEstado(actor: RequestUser, id: string, estado: EstadoUsuario) {
    const target = (await this.findOne(actor, id)) as { conjuntoId: string };
    const updated = await this.prisma.usuario.update({
      where: { id },
      data: { estado },
      include: { conjunto: true },
    });
    if (estado === EstadoUsuario.BLOQUEADO) {
      await this.prisma.refreshToken.updateMany({
        where: { usuarioId: id, revoked: false },
        data: { revoked: true },
      });
    }
    await this.log(actor, AccionLog.SUSPENDIO, id, target.conjuntoId);
    return this.sanitize(updated);
  }
}

@Controller('usuarios')
class UsuariosController {
  constructor(private readonly service: UsuariosService) {}

  @Get()
  @Roles(Rol.SUPERADMIN, Rol.ADMIN)
  list(
    @CurrentUser() user: RequestUser,
    @Query() query: PaginationQuery & { rol?: Rol; estado?: EstadoUsuario },
  ) {
    return this.service.list(user, query);
  }

  @Get(':id')
  @Roles(Rol.SUPERADMIN, Rol.ADMIN)
  findOne(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.service.findOne(user, id);
  }

  @Post()
  @Roles(Rol.SUPERADMIN, Rol.ADMIN)
  create(@CurrentUser() user: RequestUser, @Body() body: any) {
    return this.service.createUsuario(user, body);
  }

  @Patch(':id')
  @Roles(Rol.SUPERADMIN, Rol.ADMIN)
  update(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.service.updateUsuario(user, id, body);
  }

  @Patch(':id/estado')
  @Roles(Rol.SUPERADMIN, Rol.ADMIN)
  setEstado(
    @CurrentUser() user: RequestUser,
    @Param('id') id: string,
    @Body('estado') estado: EstadoUsuario,
  ) {
    return this.service.setEstado(user, id, estado);
  }

  @Delete(':id')
  @Roles(Rol.SUPERADMIN, Rol.ADMIN)
  remove(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.service.remove(user, id);
  }

  @Patch(':id/restore')
  @Roles(Rol.SUPERADMIN)
  restore(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.service.restore(user, id);
  }
}

@Module({
  providers: [UsuariosService],
  controllers: [UsuariosController],
})
export class UsuariosModule {}
