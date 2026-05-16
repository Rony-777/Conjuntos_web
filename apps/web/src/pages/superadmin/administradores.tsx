import {
  Conjunto,
  EstadoUsuario,
  Rol,
  Usuario,
} from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useAction, useList } from '@/lib/resource';
import { apiError } from '@/lib/api';

export function AdministradoresPage() {
  const { notify } = useToast();
  const conjuntos = useList<Conjunto>('conjuntos', { pageSize: 100 });
  const estado = useAction('usuarios');

  const conjuntoOptions =
    conjuntos.data?.data.map((c) => ({ value: c.id, label: c.nombre })) ?? [];

  async function toggleEstado(u: Usuario) {
    const next =
      u.estado === EstadoUsuario.BLOQUEADO
        ? EstadoUsuario.ACTIVO
        : EstadoUsuario.BLOQUEADO;
    try {
      await estado.mutateAsync({
        id: u.id,
        action: 'estado',
        payload: { estado: next },
      });
      notify(
        next === EstadoUsuario.BLOQUEADO
          ? 'Acceso suspendido'
          : 'Acceso reactivado',
      );
    } catch (e) {
      notify(apiError(e), 'error');
    }
  }

  return (
    <CrudPage<Usuario>
      title="Administrador"
      subtitle="Gestiona los administradores de cada conjunto"
      resource="usuarios"
      defaultParams={{ rol: Rol.ADMIN }}
      searchPlaceholder="Buscar por nombre o correo…"
      transform={(v) => ({ ...v, rol: Rol.ADMIN })}
      columns={[
        { key: 'nombre', header: 'Nombre' },
        { key: 'email', header: 'Correo' },
        {
          key: 'conjunto',
          header: 'Conjunto',
          render: (r) => r.conjunto?.nombre ?? '—',
        },
        {
          key: 'estado',
          header: 'Estado',
          render: (r) =>
            r.estado === EstadoUsuario.BLOQUEADO ? (
              <Badge tone="danger">Bloqueado</Badge>
            ) : (
              <Badge tone="success">Activo</Badge>
            ),
        },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'email', label: 'Correo', type: 'email', required: true },
        {
          name: 'password',
          label: 'Contraseña',
          type: 'password',
          required: true,
          hideOnEdit: true,
        },
        {
          name: 'conjuntoId',
          label: 'Conjunto',
          type: 'select',
          required: true,
          options: conjuntoOptions,
        },
      ]}
      rowActions={(u) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => toggleEstado(u)}
        >
          {u.estado === EstadoUsuario.BLOQUEADO ? 'Reactivar' : 'Suspender'}
        </Button>
      )}
    />
  );
}
