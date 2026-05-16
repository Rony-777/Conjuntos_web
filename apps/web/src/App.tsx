import { Navigate, Route, Routes } from 'react-router-dom';
import { Rol } from '@conjuntos/shared';
import { ProtectedRoute } from '@/auth/protected-route';
import { AppLayout } from '@/components/layout/app-layout';
import { LoginPage } from '@/pages/login';
import { DashboardPage } from '@/pages/dashboard';
import { LogsPage } from '@/pages/logs';
import { ConjuntosPage } from '@/pages/superadmin/conjuntos';
import { AdministradoresPage } from '@/pages/superadmin/administradores';
import { TorresPage } from '@/pages/admin/torres';
import { ApartamentosPage } from '@/pages/admin/apartamentos';
import { PropietariosPage } from '@/pages/admin/propietarios';
import { InquilinosPage } from '@/pages/admin/inquilinos';
import { VisitasPage } from '@/pages/admin/visitas';
import { VehiculosPage } from '@/pages/admin/vehiculos';
import { ParqueaderosPage } from '@/pages/admin/parqueaderos';
import { PaqueteriaPage } from '@/pages/admin/paqueteria';
import { VigilantesPage } from '@/pages/admin/vigilantes';
import { ComunicadosPage } from '@/pages/admin/comunicados';
import { PqrsPage } from '@/pages/admin/pqrs';
import { IncidentesPage } from '@/pages/admin/incidentes';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="logs" element={<LogsPage />} />

          {/* Superadmin */}
          <Route element={<ProtectedRoute roles={[Rol.SUPERADMIN]} />}>
            <Route path="conjuntos" element={<ConjuntosPage />} />
            <Route path="administradores" element={<AdministradoresPage />} />
          </Route>

          {/* Administrador de conjunto */}
          <Route element={<ProtectedRoute roles={[Rol.ADMIN]} />}>
            <Route path="torres" element={<TorresPage />} />
            <Route path="apartamentos" element={<ApartamentosPage />} />
            <Route path="propietarios" element={<PropietariosPage />} />
            <Route path="inquilinos" element={<InquilinosPage />} />
            <Route path="visitas" element={<VisitasPage />} />
            <Route path="vehiculos" element={<VehiculosPage />} />
            <Route path="parqueaderos" element={<ParqueaderosPage />} />
            <Route path="paqueteria" element={<PaqueteriaPage />} />
            <Route path="vigilantes" element={<VigilantesPage />} />
            <Route path="comunicados" element={<ComunicadosPage />} />
            <Route path="pqrs" element={<PqrsPage />} />
            <Route path="incidentes" element={<IncidentesPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  );
}
