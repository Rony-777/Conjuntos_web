import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Type,
} from '@nestjs/common';
import { PaginationQuery, Rol } from '@conjuntos/shared';
import { CurrentUser, RequestUser, Roles } from './decorators';
import { TenantCrudService } from './crud.service';

export interface CrudControllerOptions {
  /** Roles que pueden leer (GET). Default: ADMIN, SUPERADMIN. */
  readRoles?: Rol[];
  /** Roles que pueden escribir (POST/PATCH/DELETE). Default: ADMIN, SUPERADMIN. */
  writeRoles?: Rol[];
}

/**
 * Genera un controlador REST estándar para un servicio CRUD.
 * Centraliza la convención de rutas y el control de acceso por rol.
 */
export function createCrudController(
  path: string,
  serviceToken: Type<TenantCrudService>,
  opts: CrudControllerOptions = {},
): Type<unknown> {
  const readRoles = opts.readRoles ?? [Rol.ADMIN, Rol.SUPERADMIN];
  const writeRoles = opts.writeRoles ?? [Rol.ADMIN, Rol.SUPERADMIN];

  class CrudController {
    constructor(public readonly service: TenantCrudService) {}

    @Get()
    @Roles(...readRoles)
    findAll(@CurrentUser() user: RequestUser, @Query() query: PaginationQuery) {
      return this.service.findAll(user, query);
    }

    @Get(':id')
    @Roles(...readRoles)
    findOne(@CurrentUser() user: RequestUser, @Param('id') id: string) {
      return this.service.findOne(user, id);
    }

    @Post()
    @Roles(...writeRoles)
    create(
      @CurrentUser() user: RequestUser,
      @Body() body: Record<string, unknown>,
    ) {
      return this.service.create(user, body);
    }

    @Patch(':id')
    @Roles(...writeRoles)
    update(
      @CurrentUser() user: RequestUser,
      @Param('id') id: string,
      @Body() body: Record<string, unknown>,
    ) {
      return this.service.update(user, id, body);
    }

    @Delete(':id')
    @Roles(...writeRoles)
    remove(@CurrentUser() user: RequestUser, @Param('id') id: string) {
      return this.service.remove(user, id);
    }

    @Patch(':id/restore')
    @Roles(Rol.SUPERADMIN)
    restore(@CurrentUser() user: RequestUser, @Param('id') id: string) {
      return this.service.restore(user, id);
    }
  }

  Object.defineProperty(CrudController, 'name', {
    value: `${serviceToken.name}Controller`,
  });
  // Inyecta el servicio concreto y aplica @Controller(path).
  Reflect.defineMetadata('design:paramtypes', [serviceToken], CrudController);
  Controller(path)(CrudController);

  return CrudController;
}
