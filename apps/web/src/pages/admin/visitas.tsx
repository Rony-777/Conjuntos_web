import { useState } from 'react';
import { EstadoVisita, Visita } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge, Select } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { useAction } from '@/lib/resource';
import { formatDate } from '@/lib/utils';

export function VisitasPage() {
  const [filtro, setFiltro] = useState('');
  const action = useAction('visitas');

  const params: Record<string, unknown> = {};
  if (filtro === 'activas') params.estado = EstadoVisita.ACTIVA;
  if (filtro === 'frecuentes') params.frecuente = 'true';
  if (filtro === 'bloqueados') params.bloqueado = 'true';

  return (
    <CrudPage<Visita>
      title="Visita"
      subtitle="Historial, visitas activas, frecuentes y bloqueados"
      resource="visitas"
      searchPlaceholder="Buscar por visitante, cédula o placa…"
      defaultParams={params}
      filters={{
        params: {},
        node: (
          <Select
            className="max-w-[200px]"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          >
            <option value="">Todas</option>
            <option value="activas">Activas</option>
            <option value="frecuentes">Frecuentes</option>
            <option value="bloqueados">Bloqueados</option>
          </Select>
        ),
      }}
      columns={[
        { key: 'visitanteNombre', header: 'Visitante' },
        { key: 'cedula', header: 'Cédula' },
        { key: 'placa', header: 'Placa' },
        {
          key: 'estado',
          header: 'Estado',
          render: (r) =>
            r.estado === EstadoVisita.ACTIVA ? (
              <Badge tone="success">Activa</Badge>
            ) : (
              <Badge tone="neutral">Finalizada</Badge>
            ),
        },
        {
          key: 'fechaEntrada',
          header: 'Entrada',
          render: (r) => formatDate(r.fechaEntrada, true),
        },
      ]}
      fields={[
        { name: 'visitanteNombre', label: 'Nombre visitante', required: true },
        { name: 'cedula', label: 'Cédula' },
        { name: 'placa', label: 'Placa' },
      ]}
      rowActions={(v) => (
        <div className="flex gap-1">
          {v.estado === EstadoVisita.ACTIVA && (
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                action.mutate({ id: v.id, action: 'finalizar' })
              }
            >
              Finalizar
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              action.mutate({
                id: v.id,
                action: 'bloquear',
                payload: { valor: !v.bloqueado },
              })
            }
          >
            {v.bloqueado ? 'Desbloquear' : 'Bloquear'}
          </Button>
        </div>
      )}
    />
  );
}
