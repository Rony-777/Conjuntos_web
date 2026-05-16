import { Comunicado, Prioridad, TipoComunicado } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge } from '@/components/ui/primitives';
import { formatDate } from '@/lib/utils';

export function ComunicadosPage() {
  return (
    <CrudPage<Comunicado>
      title="Comunicado"
      subtitle="Informativos, mantenimiento y emergencias"
      resource="comunicados"
      searchPlaceholder="Buscar por título…"
      columns={[
        { key: 'titulo', header: 'Título' },
        {
          key: 'tipo',
          header: 'Tipo',
          render: (r) => <Badge tone="info">{r.tipo}</Badge>,
        },
        {
          key: 'prioridad',
          header: 'Prioridad',
          render: (r) => (
            <Badge
              tone={
                r.prioridad === Prioridad.URGENTE ? 'danger' : 'neutral'
              }
            >
              {r.prioridad}
            </Badge>
          ),
        },
        {
          key: 'programadoPara',
          header: 'Programado',
          render: (r) => formatDate(r.programadoPara, true),
        },
      ]}
      fields={[
        { name: 'titulo', label: 'Título', required: true },
        { name: 'contenido', label: 'Contenido', type: 'textarea', required: true },
        {
          name: 'tipo',
          label: 'Tipo',
          type: 'select',
          required: true,
          options: Object.values(TipoComunicado).map((t) => ({
            value: t,
            label: t,
          })),
        },
        {
          name: 'prioridad',
          label: 'Prioridad',
          type: 'select',
          options: Object.values(Prioridad).map((p) => ({
            value: p,
            label: p,
          })),
        },
        { name: 'pdfUrl', label: 'URL del PDF adjunto' },
        { name: 'programadoPara', label: 'Programar envío (fecha)', type: 'text', placeholder: 'YYYY-MM-DD' },
      ]}
    />
  );
}
