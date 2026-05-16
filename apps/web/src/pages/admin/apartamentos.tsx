import type { Apartamento, Torre } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { useList } from '@/lib/resource';

export function ApartamentosPage() {
  const torres = useList<Torre>('torres', { pageSize: 100 });
  const torreOptions =
    torres.data?.data.map((t) => ({ value: t.id, label: t.nombre })) ?? [];

  return (
    <CrudPage<Apartamento>
      title="Apartamento"
      subtitle="Apartamentos por torre, con titular y contacto"
      resource="apartamentos"
      searchPlaceholder="Buscar por número, titular o cédula…"
      columns={[
        { key: 'numero', header: 'Número' },
        {
          key: 'torre',
          header: 'Torre',
          render: (r) => r.torre?.nombre ?? '—',
        },
        { key: 'nombreTitular', header: 'Titular' },
        { key: 'telefono', header: 'Teléfono' },
        { key: 'cedula', header: 'Cédula' },
      ]}
      fields={[
        {
          name: 'torreId',
          label: 'Torre',
          type: 'select',
          required: true,
          options: torreOptions,
        },
        { name: 'numero', label: 'Número', required: true },
        { name: 'nombreTitular', label: 'Nombre del titular' },
        { name: 'telefono', label: 'Teléfono' },
        { name: 'cedula', label: 'Cédula' },
      ]}
    />
  );
}
