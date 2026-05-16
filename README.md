# Conjuntos · Sistema de gestión de conjuntos residenciales

Monorepo multi-tenant. Esta primera entrega cubre la **plataforma web**
(Superadmin + Administrador) y la **API**. La app móvil de vigilantes y las
APIs separadas para mobile se construirán sobre esta misma base.

## Estructura

```
apps/
  api/      NestJS + Prisma + PostgreSQL (JWT, refresh, RBAC, soft-delete, multi-tenant)
  web/      React + Vite + TypeScript + Tailwind + UI estilo shadcn
packages/
  shared/   Tipos, enums y contratos de API compartidos (única fuente de verdad)
```

## Requisitos

- Node 20+ (probado con Node 24)
- Docker (para PostgreSQL) — o un PostgreSQL accesible vía `DATABASE_URL`

## Puesta en marcha

```bash
# 1. Dependencias (npm workspaces)
npm install

# 2. Base de datos
cp apps/api/.env.example apps/api/.env
npm run db:up                 # levanta PostgreSQL con docker-compose
npm run db:migrate            # crea el esquema
npm run db:seed               # superadmin + datos demo

# 3. Desarrollo (en dos terminales)
npm run dev:api               # http://localhost:3000/api
npm run dev:web               # http://localhost:5173
```

### Credenciales del seed

| Rol        | Correo                       | Contraseña     |
|------------|------------------------------|----------------|
| Superadmin | superadmin@conjuntos.local   | Superadmin123* |
| Admin      | admin@laspalmas.local        | Admin123*      |

## Seguridad y arquitectura

- **JWT corto** (20 min) + **refresh token** opaco con **rotación** y revocación
  (logout forzado, bloqueo de usuario invalidan sesiones).
- **bcrypt** para contraseñas.
- **RBAC** vía guards globales (`SUPERADMIN`, `ADMIN`, `VIGILANTE`).
- **Multi-tenant**: `TenantCrudService` fuerza el filtro por `conjuntoId`
  en el backend para ADMIN/VIGILANTE — aunque el frontend oculte cosas.
- **Soft-delete** global (`deletedAt`); nada se borra físicamente; el
  superadmin puede restaurar.
- **Bitácora** (`ActionLog`): quién creó, aprobó, eliminó, suspendió.
- **Reutilización**: el paquete `shared` y los factories CRUD genéricos
  (backend y frontend) permiten escalar a nuevos módulos con poco código.

## Notas

- Si no tienes Docker, apunta `DATABASE_URL` a cualquier PostgreSQL y corre
  `npm run db:migrate && npm run db:seed`.
- El frontend hace proxy de `/api` al backend (ver `apps/web/vite.config.ts`).
