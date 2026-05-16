import { EstadoUsuario, Rol, Usuario } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { useAction } from '@/lib/resource';
import { useToast } from '@/components/ui/toast';
import { apiError } from '@/lib/api';

export function VigilantesPage() {
  const { notify } = useToast();
  const estado = useAction('usuarios');

  async function toggle(u: Usuario) {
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
      notify(next === EstadoUsuario.BLOQUEADO ? 'Suspendido' : 'Reactivado');
    } catch (e) {
      notify(apiError(e), 'error');
    }
  }

  return (
    <CrudPage<Usuario>
      title="Vigilante"
      subtitle="Crea vigilantes de tu conjunto (app móvil futura)"
      resource="usuarios"
      defaultParams={{ rol: Rol.VIGILANTE }}
      transform={(v) => ({ ...v, rol: Rol.VIGILANTE })}
      searchPlaceholder="Buscar vigilante…"
      columns={[
        { key: 'nombre', header: 'Nombre' },
        { key: 'email', header: 'Correo' },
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
      ]}
      rowActions={(u) => (
        <Button variant="outline" size="sm" onClick={() => toggle(u)}>
          {u.estado === EstadoUsuario.BLOQUEADO ? 'Reactivar' : 'Suspender'}
        </Button>
      )}
    />
  );
}
