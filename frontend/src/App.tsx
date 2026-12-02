import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import ChatPage from "./pages/ChatPage";
import ConversasPage from "./pages/ConversasPage";
import LoginPage from "./pages/LoginPage";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                    <Route path="/conversas" element={<ConversasPage />} />
                    <Route path="/conversas/:id" element={<ChatPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/conversas" replace />} />
            </Routes>
        </BrowserRouter>
    );
}