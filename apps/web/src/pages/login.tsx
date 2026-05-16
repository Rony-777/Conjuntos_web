import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { api, apiError } from '@/lib/api';
import { useAuth } from '@/auth/auth-context';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (forgot) {
        await api.post('/auth/forgot-password', { email });
        notify('Si el correo existe, recibirás instrucciones.');
        setForgot(false);
      } else {
        await login(email, password);
        navigate('/app');
      }
    } catch (err) {
      notify(apiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid h-full lg:grid-cols-2">
      {/* Panel marca */}
      <div className="relative hidden flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand">
            <Building2 className="h-6 w-6 text-brand-foreground" />
          </div>
          <span className="text-lg font-semibold">Conjuntos</span>
        </div>
        <div className="space-y-4">
          <h1 className="text-3xl font-semibold leading-tight">
            Gestión integral de conjuntos residenciales
          </h1>
          <p className="max-w-md text-primary-foreground/70">
            Administra torres, residentes, visitas, vehículos, PQRS y más,
            con seguridad multi-tenant y control total por conjunto.
          </p>
        </div>
        <p className="text-sm text-primary-foreground/50">
          © {new Date().getFullYear()} Conjuntos · Panel administrativo
        </p>
      </div>

      {/* Formulario */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold tracking-tight">
            {forgot ? 'Restablecer contraseña' : 'Iniciar sesión'}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {forgot
              ? 'Ingresa tu correo y te enviaremos instrucciones.'
              : 'Acceso para superadmin y administradores.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="email">Correo</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@conjuntos.local"
              />
            </div>
            {!forgot && (
              <div>
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
            )}
            <Button
              type="submit"
              variant="brand"
              className="w-full"
              disabled={loading}
            >
              {loading
                ? 'Procesando…'
                : forgot
                  ? 'Enviar instrucciones'
                  : 'Entrar'}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => setForgot((f) => !f)}
            className="mt-4 text-sm text-brand hover:underline"
          >
            {forgot ? '← Volver a iniciar sesión' : '¿Olvidaste tu contraseña?'}
          </button>
        </div>
      </div>
    </div>
  );
}
