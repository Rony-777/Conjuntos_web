import type { Inquilino } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';

export function InquilinosPage() {
  return (
    <CrudPage<Inquilino>
      title="Inquilino"
      subtitle="Inquilinos / arrendatarios del conjunto"
      resource="inquilinos"
      searchPlaceholder="Buscar por nombre o cédula…"
      columns={[
        { key: 'nombre', header: 'Nombre' },
        { key: 'cedula', header: 'Cédula' },
        { key: 'telefono', header: 'Teléfono' },
      ]}
      fields={[
        { name: 'nombre', label: 'Nombre', required: true },
        { name: 'cedula', label: 'Cédula', required: true },
        { name: 'telefono', label: 'Teléfono' },
      ]}
    />
  );
}
