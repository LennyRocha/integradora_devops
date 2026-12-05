import {
  BrowserRouter,
  Route,
  Routes,
} from "react-router-dom";
import Login from "../pages/Login";
import Perfil from "../pages/Perfil";
import ProtectedRoute from "./ProtectedRoute";
import AdminLayout from "../layout/AdminLayout";
import MecanicoLayout from "../layout/MecanicoLayout";
import RecepcionistaLayout from "../layout/RecepcionistaLayout";
import UsuariosPage from "../pages/UsuariosPage";
import ServiciosPage from "../pages/ServiciosPage";
import VehiculosPage from "../pages/VehiculosPage";
import OrdenesPage from "../pages/OrdenesPage";
import BitacoraPage from "../pages/BitacoraPage";
import ClientesPage from "../pages/ClientesPage";
import DashboardPage from "../pages/DashboardPage";
import { roleBread } from "../utils/roleBread";
import OrdenDetailsPage from "../pages/OrdenDetailsPage";
import OrdenNewPage from "../pages/OrdenNewPage";
import MecanicoDashboard from "../pages/MecanicoDashboard";
import {
  ForbiddenPage,
  NotFoundPage,
  ServerErrorPage,
} from "../pages/ErrorPages";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route
          path="/admin"
          caseSensitive
          element={<AdminLayout />}
        >
          <Route
            index
            element={
              <ProtectedRoute
                title="Inicio"
                rol="administrador"
                component={<DashboardPage />}
              />
            }
          />
          <Route
            path="usuarios"
            caseSensitive
            element={
              <ProtectedRoute
                title="Gestión de personal"
                rol="administrador"
                component={<UsuariosPage />}
              />
            }
          />
          <Route
            path="servicios"
            caseSensitive
            element={
              <ProtectedRoute
                title="Gestión de Servicios"
                rol="administrador"
                component={<ServiciosPage />}
              />
            }
          />
          <Route
            path="vehiculos"
            caseSensitive
            element={
              <ProtectedRoute
                title="Catálogo de vehículos"
                rol="administrador"
                component={
                  <VehiculosPage
                    bread={roleBread.administrador}
                  />
                }
              />
            }
          />
          <Route
            path="ordenes"
            caseSensitive
            element={
              <ProtectedRoute
                title="Órdenes de servicio"
                rol="administrador"
                component={
                  <OrdenesPage
                    bread={roleBread.administrador}
                  />
                }
              />
            }
          />
          <Route
            path="bitacora"
            caseSensitive
            element={
              <ProtectedRoute
                title="Bitácora de actividades"
                rol="administrador"
                component={<BitacoraPage />}
              />
            }
          />
          <Route
            path="clientes"
            caseSensitive
            element={
              <ProtectedRoute
                title="Gestión de clientes"
                rol="administrador"
                component={
                  <ClientesPage
                    bread={roleBread.administrador}
                  />
                }
              />
            }
          />
          <Route
            path="ordenes/:id"
            caseSensitive
            element={
              <ProtectedRoute
                title="Detallles de órden"
                rol="administrador"
                component={
                  <OrdenDetailsPage
                    bread={roleBread.administrador}
                  />
                }
              />
            }
          />
          <Route
            path="ordenes/nueva"
            caseSensitive
            element={
              <ProtectedRoute
                title="Nueva órden de servicio"
                rol="administrador"
                component={
                  <OrdenNewPage
                    bread={roleBread.administrador}
                  />
                }
              />
            }
          />
        </Route>
        <Route
          path="/recepcion"
          caseSensitive
          element={<RecepcionistaLayout />}
        >
          <Route
            index
            element={
              <ProtectedRoute
                title="Inicio"
                rol="recepcionista"
                component={
                  <OrdenesPage
                    bread={roleBread.recepcionista}
                  />
                }
              />
            }
          />
          <Route
            path="vehiculos"
            caseSensitive
            element={
              <ProtectedRoute
                title="Catálogo de vehículos"
                rol="recepcionista"
                component={
                  <VehiculosPage
                    bread={roleBread.recepcionista}
                  />
                }
              />
            }
          />
          <Route
            path="clientes"
            caseSensitive
            element={
              <ProtectedRoute
                title="Gestión de clientes"
                rol="recepcionista"
                component={
                  <ClientesPage
                    bread={roleBread.recepcionista}
                  />
                }
              />
            }
          />
          <Route
            path="ordenes/:id"
            caseSensitive
            element={
              <ProtectedRoute
                title="Detallles de órden"
                rol="recepcionista"
                component={
                  <OrdenDetailsPage
                    bread={roleBread.recepcionista}
                  />
                }
              />
            }
          />
          <Route
            path="ordenes/nueva"
            caseSensitive
            element={
              <ProtectedRoute
                title="Nueva órden de servicio"
                rol="recepcionista"
                component={
                  <OrdenNewPage
                    bread={roleBread.recepcionista}
                  />
                }
              />
            }
          />
        </Route>
        <Route
          path="/mecanico"
          caseSensitive
          element={<MecanicoLayout />}
        >
          <Route
            index
            element={
              <ProtectedRoute
                title="Inicio"
                rol="mecanico"
                component={<MecanicoDashboard />}
              />
            }
          />
          <Route
            path="ordenes/:id"
            caseSensitive
            element={
              <ProtectedRoute
                title="Detallles de órden"
                rol="mecanico"
                component={
                  <OrdenDetailsPage
                    bread={roleBread.mecanico}
                  />
                }
              />
            }
          />
        </Route>
        {/* Internal server error */}
        <Route
          path="/500"
          element={<div>Internal Server Error</div>}
        />
        <Route
          path="/403"
          element={<div>Acceso denegado</div>}
        />
        {/* Not found */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
