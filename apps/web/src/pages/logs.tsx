import { useState } from 'react';
import { ActionLog } from '@conjuntos/shared';
import { useList } from '@/lib/resource';
import { formatDate } from '@/lib/utils';
import { DataTable } from '@/components/data-table';
import { PageHeader } from '@/components/layout/page-header';
import { Badge, Input, Select } from '@/components/ui/primitives';

const ACCIONES = [
  'CREO',
  'EDITO',
  'ELIMINO',
  'APROBO',
  'BLOQUEO',
  'SUSPENDIO',
  'RESTAURO',
  'LOGIN',
  'LOGOUT',
];

export function LogsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [accion, setAccion] = useState('');
  const { data, isLoading } = useList<ActionLog>('logs', {
    page,
    pageSize: 20,
    search: search || undefined,
    accion: accion || undefined,
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Logs de acciones"
        subtitle="Quién creó, aprobó, eliminó o suspendió — bitácora de auditoría"
      />
      <div className="flex flex-wrap gap-3">
        <Input
          className="max-w-xs"
          placeholder="Buscar por usuario o entidad…"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
        <Select
          className="max-w-[200px]"
          value={accion}
          onChange={(e) => {
            setPage(1);
            setAccion(e.target.value);
          }}
        >
          <option value="">Todas las acciones</option>
          {ACCIONES.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Select>
      </div>
      <DataTable<ActionLog>
        columns={[
          { key: 'usuarioNombre', header: 'Usuario' },
          {
            key: 'accion',
            header: 'Acción',
            render: (r) => <Badge tone="info">{r.accion}</Badge>,
          },
          { key: 'entidad', header: 'Entidad' },
          {
            key: 'createdAt',
            header: 'Fecha',
            render: (r) => formatDate(r.createdAt, true),
          },
        ]}
        rows={data?.data ?? []}
        total={data?.total ?? 0}
        page={page}
        pageSize={data?.pageSize ?? 20}
        loading={isLoading}
        onPage={setPage}
      />
    </div>
  );
}
