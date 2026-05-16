import { EstadoVehiculo, TipoVehiculo, Vehiculo } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { useAction } from '@/lib/resource';

const TONE: Record<EstadoVehiculo, 'success' | 'warning' | 'danger'> = {
  APROBADO: 'success',
  PENDIENTE: 'warning',
  BLOQUEADO: 'danger',
};

export function VehiculosPage() {
  const action = useAction('vehiculos');

  return (
    <CrudPage<Vehiculo>
      title="Vehículo"
      subtitle="Aprobar, bloquear y asignar parqueadero"
      resource="vehiculos"
      searchPlaceholder="Buscar por placa o propietario…"
      transform={(v) => ({ ...v })}
      columns={[
        { key: 'placa', header: 'Placa' },
        { key: 'propietarioNombre', header: 'Propietario' },
        { key: 'tipo', header: 'Tipo' },
        { key: 'color', header: 'Color' },
        {
          key: 'estado',
          header: 'Estado',
          render: (r) => (
            <Badge tone={TONE[r.estado]}>{r.estado}</Badge>
          ),
        },
      ]}
      fields={[
        { name: 'placa', label: 'Placa', required: true },
        { name: 'propietarioNombre', label: 'Propietario' },
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          options: Object.values(TipoVehiculo).map((t) => ({
            value: t,
            label: t,
          })),
        },
        { name: 'color', label: 'Color' },
      ]}
      rowActions={(v) => (
        <div className="flex gap-1">
          {v.estado !== EstadoVehiculo.APROBADO && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => action.mutate({ id: v.id, action: 'aprobar' })}
            >
              Aprobar
            </Button>
          )}
          {v.estado !== EstadoVehiculo.BLOQUEADO && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => action.mutate({ id: v.id, action: 'bloquear' })}
            >
              Bloquear
            </Button>
          )}
        </div>
      )}
    />
  );
}
