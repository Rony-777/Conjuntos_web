import { Paquete } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { useAction } from '@/lib/resource';
import { formatDate } from '@/lib/utils';

export function PaqueteriaPage() {
  const action = useAction('paqueteria');

  return (
    <CrudPage<Paquete>
      title="Paquete"
      subtitle="Historial de paquetería y entregas"
      resource="paqueteria"
      searchPlaceholder="Buscar por descripción…"
      columns={[
        { key: 'descripcion', header: 'Descripción' },
        {
          key: 'fechaRecibido',
          header: 'Recibido',
          render: (r) => formatDate(r.fechaRecibido, true),
        },
        {
          key: 'entregado',
          header: 'Estado',
          render: (r) =>
            r.entregado ? (
              <Badge tone="success">Entregado</Badge>
            ) : (
              <Badge tone="warning">Pendiente</Badge>
            ),
        },
        { key: 'recibidoPor', header: 'Recibido por' },
      ]}
      fields={[
        { name: 'descripcion', label: 'Descripción', required: true },
        { name: 'recibidoPor', label: 'Recibido por' },
      ]}
      rowActions={(p) =>
        !p.entregado ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => action.mutate({ id: p.id, action: 'entregar' })}
          >
            Marcar entregado
          </Button>
        ) : null
      }
    />
  );
}
