import type { Conjunto } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge } from '@/components/ui/primitives';
import { formatDate } from '@/lib/utils';

export function ConjuntosPage() {
  return (
    <CrudPage<Conjunto>
      title="Conjunto"
      subtitle="Administra los conjuntos residenciales del sistema"
      resource="conjuntos"
      searchPlaceholder="Buscar por nombre, NIT o ciudad…"
      columns={[
        { key: 'nombre', header: 'Nombre' },
        { key: 'nit', header: 'NIT' },
        { key: 'ciudad', header: 'Ciudad' },
        { key: 'telefono', header: 'Teléfono' },
        {
          key: 'estado',
          header: 'Estado',
          render: (r) =>
            r.deletedAt ? (
              <Badge tone="danger">Eliminado</Badge>
            ) : (
              <Badge tone="success">Activo</Badge>
            ),
        },
        {
          key: 'createdAt',
          header: 'Creado',
          render: (r) => formatDate(r.createdAt),
        },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'nit', label: 'NIT' },
        { name: 'direccion', label: 'Dirección' },
        { name: 'ciudad', label: 'Ciudad' },
        { name: 'telefono', label: 'Teléfono' },
      ]}
    />
  );
}
