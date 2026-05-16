import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { AccionLog, Paginated, PaginationQuery, Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { RequestUser } from './decorators';

/**
 * Delegado mínimo de Prisma que cualquier modelo expone. Evita acoplar el
 * servicio genérico a un modelo concreto.
 */
interface PrismaDelegate {
  findMany(args: unknown): Promise<unknown[]>;
  findFirst(args: unknown): Promise<unknown>;
  count(args: unknown): Promise<number>;
  create(args: unknown): Promise<unknown>;
  update(args: unknown): Promise<unknown>;
}

export interface CrudOptions {
  /** Nombre lógico de la entidad (para logs y mensajes). */
  entidad: string;
  /** Si la entidad es multi-tenant (lleva conjuntoId). Default: true. */
  tenant?: boolean;
  /** Campos sobre los que aplica el `search` textual. */
  searchFields?: string[];
  /** include de Prisma por defecto. */
  include?: Record<string, unknown>;
}

/**
 * CRUD base con:
 *  - Soft-delete (nunca borra; marca `deletedAt`).
 *  - Aislamiento multi-tenant: ADMIN/VIGILANTE solo ven su `conjuntoId`.
 *  - Registro de acciones en ActionLog.
 */
export abstract class TenantCrudService {
  protected abstract get delegate(): PrismaDelegate;

  constructor(
    protected readonly prisma: PrismaService,
    protected readonly options: CrudOptions,
  ) {}

  private get isTenant(): boolean {
    return this.options.tenant !== false;
  }

  /** WHERE base: excluye soft-deleted y restringe por conjunto. */
  protected scope(
    user: RequestUser,
    extra: Record<string, unknown> = {},
    includeDeleted = false,
  ): Record<string, unknown> {
    const where: Record<string, unknown> = { ...extra };

    if (!includeDeleted || user.rol !== Rol.SUPERADMIN) {
      where.deletedAt = null;
    }
    if (this.isTenant && user.rol !== Rol.SUPERADMIN) {
      if (!user.conjuntoId) {
        throw new ForbiddenException('Usuario sin conjunto asignado');
      }
      where.conjuntoId = user.conjuntoId;
    }
    return where;
  }

  protected searchWhere(search?: string): Record<string, unknown> {
    if (!search || !this.options.searchFields?.length) return {};
    return {
      OR: this.options.searchFields.map((field) => ({
        [field]: { contains: search, mode: 'insensitive' },
      })),
    };
  }

  async findAll<T>(
    user: RequestUser,
    query: PaginationQuery = {},
    extraWhere: Record<string, unknown> = {},
  ): Promise<Paginated<T>> {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
    const where = {
      ...this.scope(user, extraWhere, query.includeDeleted),
      ...this.searchWhere(query.search),
    };

    const [data, total] = await Promise.all([
      this.delegate.findMany({
        where,
        include: this.options.include,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.delegate.count({ where }),
    ]);

    return { data: data as T[], total, page, pageSize };
  }

  async findOne<T>(user: RequestUser, id: string): Promise<T> {
    const entity = await this.delegate.findFirst({
      where: this.scope(user, { id }, true),
      include: this.options.include,
    });
    if (!entity) {
      throw new NotFoundException(`${this.options.entidad} no encontrado`);
    }
    return entity as T;
  }

  async create<T>(
    user: RequestUser,
    data: Record<string, unknown>,
  ): Promise<T> {
    const payload = { ...data };
    if (this.isTenant && user.rol !== Rol.SUPERADMIN) {
      if (!user.conjuntoId) {
        throw new ForbiddenException('Usuario sin conjunto asignado');
      }
      payload.conjuntoId = user.conjuntoId;
    }
    const created = (await this.delegate.create({
      data: payload,
      include: this.options.include,
    })) as T & { id: string; conjuntoId?: string };

    await this.log(user, AccionLog.CREO, created.id, created.conjuntoId ?? null);
    return created;
  }

  async update<T>(
    user: RequestUser,
    id: string,
    data: Record<string, unknown>,
  ): Promise<T> {
    await this.findOne(user, id); // valida tenant + existencia
    const updated = (await this.delegate.update({
      where: { id },
      data,
      include: this.options.include,
    })) as T & { conjuntoId?: string };

    await this.log(user, AccionLog.EDITO, id, (updated as any).conjuntoId ?? null);
    return updated;
  }

  /** Soft-delete: marca deletedAt, nunca borra físicamente. */
  async remove(user: RequestUser, id: string): Promise<{ id: string }> {
    const current = (await this.findOne(user, id)) as { conjuntoId?: string };
    await this.delegate.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    await this.log(user, AccionLog.ELIMINO, id, current.conjuntoId ?? null);
    return { id };
  }

  /** Revierte un soft-delete (solo superadmin). */
  async restore(user: RequestUser, id: string): Promise<{ id: string }> {
    if (user.rol !== Rol.SUPERADMIN) {
      throw new ForbiddenException('Solo el superadmin puede restaurar');
    }
    await this.delegate.update({
      where: { id },
      data: { deletedAt: null },
    });
    await this.log(user, AccionLog.RESTAURO, id, null);
    return { id };
  }

  protected async log(
    user: RequestUser,
    accion: AccionLog,
    entidadId: string,
    conjuntoId: string | null,
  ): Promise<void> {
    await this.prisma.actionLog.create({
      data: {
        conjuntoId: conjuntoId ?? user.conjuntoId,
        usuarioId: user.id,
        usuarioNombre: user.nombre,
        accion,
        entidad: this.options.entidad,
        entidadId,
      },
    });
  }
}
