import type { Torre } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { formatDate } from '@/lib/utils';

export function TorresPage() {
  return (
    <CrudPage<Torre>
      title="Torre"
      subtitle="Torres de tu conjunto"
      resource="torres"
      searchPlaceholder="Buscar torre…"
      columns={[
        { key: 'nombre', header: 'Nombre' },
        { key: 'descripcion', header: 'Descripción' },
        {
          key: 'createdAt',
          header: 'Creada',
          render: (r) => formatDate(r.createdAt),
        },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'descripcion', label: 'Descripción' },
      ]}
    />
  );
}
