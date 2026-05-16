import { Incidente, TipoIncidente } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge } from '@/components/ui/primitives';
import { formatDate } from '@/lib/utils';

export function IncidentesPage() {
  return (
    <CrudPage<Incidente>
      title="Incidente"
      subtitle="Bitácora de incidentes (relevante legalmente)"
      resource="incidentes"
      searchPlaceholder="Buscar por descripción…"
      columns={[
        {
          key: 'tipo',
          header: 'Tipo',
          render: (r) => <Badge tone="danger">{r.tipo}</Badge>,
        },
        { key: 'descripcion', header: 'Descripción' },
        { key: 'responsable', header: 'Responsable' },
        {
          key: 'fecha',
          header: 'Fecha',
          render: (r) => formatDate(r.fecha, true),
        },
      ]}
      fields={[
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          required: true,
          options: Object.values(TipoIncidente).map((t) => ({
            value: t,
            label: t.replace('_', ' '),
          })),
        },
        {
          name: 'descripcion',
          label: 'Descripción',
          type: 'textarea',
          required: true,
        },
        { name: 'responsable', label: 'Responsable' },
      ]}
    />
  );
}
