import { useState } from 'react';
import { EstadoPQRS, PQRS, Prioridad } from '@conjuntos/shared';
import { CrudPage } from '@/components/crud-page';
import { Badge, Textarea } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useAction } from '@/lib/resource';
import { useToast } from '@/components/ui/toast';
import { apiError } from '@/lib/api';

const TONE: Record<EstadoPQRS, 'warning' | 'info' | 'success' | 'neutral'> = {
  ABIERTA: 'warning',
  EN_PROCESO: 'info',
  RESUELTA: 'success',
  CERRADA: 'neutral',
};

export function PqrsPage() {
  const { notify } = useToast();
  const action = useAction('pqrs');
  const [responder, setResponder] = useState<PQRS | null>(null);
  const [texto, setTexto] = useState('');

  async function enviarRespuesta() {
    if (!responder) return;
    try {
      await action.mutateAsync({
        id: responder.id,
        action: 'responder',
        payload: { respuesta: texto },
      });
      notify('Respuesta enviada');
      setResponder(null);
      setTexto('');
    } catch (e) {
      notify(apiError(e), 'error');
    }
  }

  return (
    <>
      <CrudPage<PQRS>
        title="PQRS"
        subtitle="Peticiones, quejas, reclamos y sugerencias"
        resource="pqrs"
        searchPlaceholder="Buscar por asunto…"
        columns={[
          { key: 'asunto', header: 'Asunto' },
          {
            key: 'estado',
            header: 'Estado',
            render: (r) => <Badge tone={TONE[r.estado]}>{r.estado}</Badge>,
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
          { key: 'creadoPor', header: 'Creado por' },
        ]}
        fields={[
          { name: 'asunto', label: 'Asunto', required: true },
          {
            name: 'descripcion',
            label: 'Descripción',
            type: 'textarea',
            required: true,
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
          { name: 'creadoPor', label: 'Creado por (residente)' },
        ]}
        rowActions={(p) => (
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setResponder(p);
                setTexto(p.respuesta ?? '');
              }}
            >
              Responder
            </Button>
            {p.estado !== EstadoPQRS.CERRADA && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  action.mutate({
                    id: p.id,
                    action: 'estado',
                    payload: { estado: EstadoPQRS.CERRADA },
                  })
                }
              >
                Cerrar
              </Button>
            )}
          </div>
        )}
      />

      <Modal
        open={!!responder}
        onClose={() => setResponder(null)}
        title="Responder PQRS"
      >
        <p className="mb-2 text-sm font-medium">{responder?.asunto}</p>
        <p className="mb-4 text-sm text-muted-foreground">
          {responder?.descripcion}
        </p>
        <Textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe la respuesta…"
        />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setResponder(null)}>
            Cancelar
          </Button>
          <Button variant="brand" onClick={enviarRespuesta}>
            Enviar respuesta
          </Button>
        </div>
      </Modal>
    </>
  );
}
