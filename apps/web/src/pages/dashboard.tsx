import {
  Building2,
  Car,
  MessageSquareWarning,
  Package,
  Users,
} from 'lucide-react';
import { Rol } from '@conjuntos/shared';
import { useAuth } from '@/auth/auth-context';
import { useList } from '@/lib/resource';
import { formatDate } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/primitives';
import { PageHeader } from '@/components/layout/page-header';

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: number | string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand/15 text-brand">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const isSuper = user?.rol === Rol.SUPERADMIN;

  const a = useList<unknown>(isSuper ? 'conjuntos' : 'apartamentos', {
    pageSize: 1,
  });
  const b = useList<unknown>(isSuper ? 'usuarios' : 'propietarios', {
    pageSize: 1,
  });
  const c = useList<unknown>(isSuper ? 'logs' : 'visitas', { pageSize: 1 });
  const d = useList<unknown>(isSuper ? 'logs' : 'pqrs', { pageSize: 1 });
  const logs = useList<{
    id: string;
    usuarioNombre: string;
    accion: string;
    entidad: string;
    createdAt: string;
  }>('logs', { pageSize: 6 });

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Hola, ${user?.nombre?.split(' ')[0] ?? ''}`}
        subtitle={
          isSuper
            ? 'Vista global del sistema'
            : 'Resumen de tu conjunto'
        }
      />

      {/* Hero estilo style-example */}
      <Card className="overflow-hidden bg-primary text-primary-foreground">
        <CardContent className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-sm text-primary-foreground/60">
              {isSuper ? 'Conjuntos activos' : 'Conjunto'}
            </p>
            <p className="mt-1 text-3xl font-semibold">
              {isSuper
                ? (a.data?.total ?? '—')
                : 'Mi conjunto'}
            </p>
          </div>
          <div className="rounded-lg bg-white/10 px-5 py-3 text-sm">
            {isSuper
              ? 'Gestiona conjuntos y administradores desde el menú lateral.'
              : 'Gestiona residentes, visitas y comunicación de tu conjunto.'}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={isSuper ? Building2 : Users}
          label={isSuper ? 'Conjuntos' : 'Apartamentos'}
          value={a.data?.total ?? 0}
        />
        <StatCard
          icon={Users}
          label={isSuper ? 'Usuarios' : 'Propietarios'}
          value={b.data?.total ?? 0}
        />
        <StatCard
          icon={isSuper ? Car : Car}
          label={isSuper ? 'Eventos' : 'Visitas'}
          value={c.data?.total ?? 0}
        />
        <StatCard
          icon={isSuper ? Package : MessageSquareWarning}
          label={isSuper ? 'Acciones' : 'PQRS'}
          value={d.data?.total ?? 0}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Actividad reciente</CardTitle>
        </CardHeader>
        <CardContent className="pt-3">
          {logs.data?.data.length ? (
            <ul className="divide-y divide-border">
              {logs.data.data.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span>
                    <span className="font-medium">{l.usuarioNombre}</span>{' '}
                    <span className="text-muted-foreground">
                      {l.accion} · {l.entidad}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(l.createdAt, true)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Sin actividad registrada
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
