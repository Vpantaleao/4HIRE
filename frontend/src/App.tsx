import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/AdminLayout";
import AppLayout from "./components/AppLayout";
import PrestadorLayout from "./components/PrestadorLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import RotaPerfil, { SomenteNaoAdmin } from "./components/RotaPerfil";
import AvaliarPage from "./pages/AvaliarPage";
import CategoriaPage from "./pages/CategoriaPage";
import ConversasPage from "./pages/ConversasPage";
import InicioPage from "./pages/InicioPage";
import LoginPage from "./pages/LoginPage";
import MeusPedidosPage from "./pages/MeusPedidosPage";
import MinhaContaPage from "./pages/MinhaContaPage";
import PagamentoPage from "./pages/PagamentoPage";
import PedidoAgendamentoPage from "./pages/PedidoAgendamentoPage";
import PedidoDetalhePage from "./pages/PedidoDetalhePage";
import PerfilPrestadorPage from "./pages/PerfilPrestadorPage";
import SejaPrestadorPage from "./pages/SejaPrestadorPage";
import CategoriasPage from "./pages/admin/CategoriasPage";
import PagamentosPage from "./pages/admin/PagamentosPage";
import UsuariosPage from "./pages/admin/UsuariosPage";
import VerificarPrestadoresPage from "./pages/admin/VerificarPrestadoresPage";
import VisaoGeralPage from "./pages/admin/VisaoGeralPage";
import AvaliacoesPage from "./pages/prestador/AvaliacoesPage";
import EnviarOrcamentoPage from "./pages/prestador/EnviarOrcamentoPage";
import PainelPage from "./pages/prestador/PainelPage";
import PedidosRecebidosPage from "./pages/prestador/PedidosRecebidosPage";
import PerfilProfissionalPage from "./pages/prestador/PerfilProfissionalPage";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                    <Route element={<RotaPerfil perfil="ADMINISTRADOR" para="/" />}>
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<VisaoGeralPage />} />
                            <Route path="prestadores" element={<VerificarPrestadoresPage />} />
                            <Route path="categorias" element={<CategoriasPage />} />
                            <Route path="usuarios" element={<UsuariosPage />} />
                            <Route path="pagamentos" element={<PagamentosPage />} />
                        </Route>
                    </Route>

                    <Route element={<SomenteNaoAdmin />}>
                        <Route element={<AppLayout />}>
                            <Route path="/" element={<InicioPage />} />
                            <Route path="/categorias/:id" element={<CategoriaPage />} />
                            <Route path="/prestadores/:id" element={<PerfilPrestadorPage />} />
                            <Route path="/prestadores/:id/pedido" element={<PedidoAgendamentoPage />} />
                            <Route path="/pedidos" element={<MeusPedidosPage />} />
                            <Route path="/pedidos/:id" element={<PedidoDetalhePage />} />
                            <Route path="/pedidos/:id/pagamento" element={<PagamentoPage />} />
                            <Route path="/pedidos/:id/avaliar" element={<AvaliarPage />} />
                            <Route path="/conversas" element={<ConversasPage />} />
                            <Route path="/conversas/:id" element={<ConversasPage />} />
                            <Route path="/conta" element={<MinhaContaPage />} />
                            <Route path="/seja-prestador" element={<SejaPrestadorPage />} />
                            <Route path="/prestador" element={<PrestadorLayout />}>
                                <Route index element={<PainelPage />} />
                                <Route path="pedidos" element={<PedidosRecebidosPage />} />
                                <Route path="pedidos/:id" element={<EnviarOrcamentoPage />} />
                                <Route path="perfil" element={<PerfilProfissionalPage />} />
                                <Route path="avaliacoes" element={<AvaliacoesPage />} />
                            </Route>
                        </Route>
                    </Route>
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
