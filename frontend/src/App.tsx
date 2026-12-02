import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import { logout } from "./services/authService";
import { getNome } from "./services/sessao";

function ConversasProvisoria() {
  const navigate = useNavigate();

  function sair() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
      <main style={{ maxWidth: 480, margin: "40px auto", padding: 16 }}>
        <p>Olá, {getNome()}. As conversas entram na parte 2.</p>
        <button onClick={sair}>Sair</button>
      </main>
  );
}

export default function App() {
  return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/conversas" element={<ConversasProvisoria />} />
          </Route>
          <Route path="*" element={<Navigate to="/conversas" replace />} />
        </Routes>
      </BrowserRouter>
  );
}