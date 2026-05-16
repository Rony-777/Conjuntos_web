import {
  Controller,
  Get,
  Injectable,
  Module,
  Query,
} from '@nestjs/common';
import { PaginationQuery, Rol } from '@conjuntos/shared';
import { PrismaService } from '../prisma/prisma.service';
import { CurrentUser, RequestUser, Roles } from '../common/decorators';

/** Bitácora de acciones (quién aprobó / eliminó / suspendió). Solo lectura. */
@Injectable()
export class LogsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(user: RequestUser, query: PaginationQuery & { accion?: string }) {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
    const where: Record<string, unknown> = {};
    if (user.rol !== Rol.SUPERADMIN) where.conjuntoId = user.conjuntoId;
    if (query.accion) where.accion = query.accion;
    if (query.search) {
      where.OR = [
        { usuarioNombre: { contains: query.search, mode: 'insensitive' } },
        { entidad: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.actionLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.actionLog.count({ where }),
    ]);
    return { data, total, page, pageSize };
  }
}

@Controller('logs')
class LogsController {
  constructor(private readonly service: LogsService) {}

  @Get()
  @Roles(Rol.ADMIN, Rol.SUPERADMIN)
  list(
    @CurrentUser() user: RequestUser,
    @Query() query: PaginationQuery & { accion?: string },
  ) {
    return this.service.list(user, query);
  }
}

@Module({ providers: [LogsService], controllers: [LogsController] })
export class LogsModule {}
