import type { Propietario } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';

export function PropietariosPage() {
  return (
    <CrudPage<Propietario>
      title="Propietario"
      subtitle="Propietarios del conjunto (pueden tener varios apartamentos)"
      resource="propietarios"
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
