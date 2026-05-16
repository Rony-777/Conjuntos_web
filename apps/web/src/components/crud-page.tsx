import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiError } from '@/lib/api';
import {
  ListParams,
  useCreate,
  useList,
  useRemove,
  useUpdate,
} from '@/lib/resource';
import { exportToCsv } from '@/lib/utils';
import { Button } from './ui/button';
import {
  Input,
  Label,
  Select,
  Textarea,
} from './ui/primitives';
import { ConfirmDialog, Modal } from './ui/modal';
import { useToast } from './ui/toast';
import { Column, DataTable } from './data-table';
import { PageHeader } from './layout/page-header';

export interface Field {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'email' | 'password' | 'textarea' | 'select';
  options?: { value: string; label: string }[];
  required?: boolean;
  /** No mostrar este campo al editar (ej. password). */
  hideOnEdit?: boolean;
  placeholder?: string;
}

interface CrudPageProps<T> {
  title: string;
  subtitle?: string;
  resource: string;
  columns: Column<T>[];
  fields: Field[];
  /** Filtros adicionales (selects controlados). */
  filters?: { params: Record<string, unknown>; node: React.ReactNode };
  searchPlaceholder?: string;
  /** Oculta crear/editar/eliminar (modo solo lectura). */
  readOnly?: boolean;
  defaultParams?: Record<string, unknown>;
  /** Acciones extra por fila (ej. aprobar, suspender). */
  rowActions?: (row: T) => React.ReactNode;
  /** Mapear payload antes de enviar (ej. number()). */
  transform?: (values: Record<string, string>) => Record<string, unknown>;
}

export function CrudPage<T extends { id: string }>({
  title,
  subtitle,
  resource,
  columns,
  fields,
  filters,
  searchPlaceholder = 'Buscar…',
  readOnly,
  defaultParams,
  rowActions,
  transform,
}: CrudPageProps<T>) {
  const { notify } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<T | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toDelete, setToDelete] = useState<T | null>(null);

  const params: ListParams = useMemo(
    () => ({
      page,
      pageSize: 20,
      search: search || undefined,
      ...defaultParams,
      ...(filters?.params ?? {}),
    }),
    [page, search, defaultParams, filters?.params],
  );

  const { data, isLoading } = useList<T>(resource, params);
  const create = useCreate<T>(resource);
  const update = useUpdate<T>(resource);
  const remove = useRemove(resource);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (row: T) => {
    setEditing(row);
    setFormOpen(true);
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const values: Record<string, string> = {};
    fields.forEach((f) => {
      if (editing && f.hideOnEdit) return;
      values[f.name] = String(fd.get(f.name) ?? '');
    });
    const payload = (
      transform ? transform(values) : values
    ) as unknown as Partial<T>;
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, payload });
        notify('Registro actualizado');
      } else {
        await create.mutateAsync(payload);
        notify('Registro creado');
      }
      setFormOpen(false);
    } catch (err) {
      notify(apiError(err), 'error');
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    try {
      await remove.mutateAsync(toDelete.id);
      notify('Registro eliminado (soft-delete)');
    } catch (err) {
      notify(apiError(err), 'error');
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() =>
                exportToCsv(
                  resource,
                  (data?.data ?? []) as Record<string, unknown>[],
                )
              }
            >
              Exportar CSV
            </Button>
            {!readOnly && (
              <Button variant="brand" onClick={openCreate}>
                <Plus className="h-4 w-4" /> Nuevo
              </Button>
            )}
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
        {filters?.node}
      </div>

      <DataTable<T>
        columns={columns}
        rows={data?.data ?? []}
        total={data?.total ?? 0}
        page={page}
        pageSize={data?.pageSize ?? 20}
        loading={isLoading}
        onPage={setPage}
        actions={
          readOnly && !rowActions
            ? undefined
            : (row) => (
                <div className="flex justify-end gap-1">
                  {rowActions?.(row)}
                  {!readOnly && (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(row)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setToDelete(row)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </>
                  )}
                </div>
              )
        }
      />

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Editar ${title}` : `Nuevo ${title}`}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {fields
              .filter((f) => !(editing && f.hideOnEdit))
              .map((f) => {
                const def = editing
                  ? String(
                      (editing as Record<string, unknown>)[f.name] ?? '',
                    )
                  : '';
                return (
                  <div
                    key={f.name}
                    className={
                      f.type === 'textarea' ? 'sm:col-span-2' : undefined
                    }
                  >
                    <Label htmlFor={f.name}>{f.label}</Label>
                    {f.type === 'textarea' ? (
                      <Textarea
                        id={f.name}
                        name={f.name}
                        defaultValue={def}
                        required={f.required}
                      />
                    ) : f.type === 'select' ? (
                      <Select
                        id={f.name}
                        name={f.name}
                        defaultValue={def}
                        required={f.required}
                      >
                        <option value="">Seleccione…</option>
                        {f.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        id={f.name}
                        name={f.name}
                        type={f.type ?? 'text'}
                        defaultValue={def}
                        required={f.required}
                        placeholder={f.placeholder}
                      />
                    )}
                  </div>
                );
              })}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="brand"
              disabled={create.isPending || update.isPending}
            >
              {editing ? 'Guardar cambios' : 'Crear'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Confirmar eliminación"
        message="El registro no se borra físicamente: se marca como eliminado (soft-delete) y puede restaurarse."
        confirmLabel="Eliminar"
        destructive
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
