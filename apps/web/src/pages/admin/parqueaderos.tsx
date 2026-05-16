import {
  EstadoParqueadero,
  Parqueadero,
  TipoParqueadero,
} from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge } from '@/components/ui/primitives';

const TONE: Record<EstadoParqueadero, 'success' | 'warning' | 'info'> = {
  LIBRE: 'success',
  OCUPADO: 'warning',
  RESERVADO: 'info',
};

export function ParqueaderosPage() {
  return (
    <CrudPage<Parqueadero>
      title="Parqueadero"
      subtitle="Cupos, disponibilidad, visitantes y reservas"
      resource="parqueaderos"
      searchPlaceholder="Buscar por código…"
      columns={[
        { key: 'codigo', header: 'Código' },
        { key: 'tipo', header: 'Tipo' },
        {
          key: 'estado',
          header: 'Estado',
          render: (r) => <Badge tone={TONE[r.estado]}>{r.estado}</Badge>,
        },
        { key: 'asignadoA', header: 'Asignado a' },
      ]}
      fields={[
        { name: 'codigo', label: 'Código', required: true },
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          options: Object.values(TipoParqueadero).map((t) => ({
            value: t,
            label: t,
          })),
        },
        {
          name: 'estado',
          label: 'Estado',
          type: 'select',
          options: Object.values(EstadoParqueadero).map((e) => ({
            value: e,
            label: e,
          })),
        },
        { name: 'asignadoA', label: 'Asignado a' },
      ]}
    />
  );
}
