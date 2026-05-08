import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PrivateRoute } from './PrivateRoutes';
import { Pokedex } from '../pages/pokedex/Pokedex';
import { Login } from '../pages/login/Login';

const ImportBuild = () => <div>Modal de Importação Seguro!</div>;

export const AppRoutes = () => {
    return (
        <Router>
            <Routes>
                {/*ROTA PÚBLICA*/}
                <Route path="/" element={<Pokedex />} />
                <Route path="/login" element={<Login />} />
                {/*ROTA PRIVADA*/}
                <Route
                    path="/importar-build"
                    element={
                        <PrivateRoute>
                            <ImportBuild />
                        </PrivateRoute>
                    }
                />
                {/* ROTA DE REDIRECIONAMENTO: Se o usuário digitar algo errado na URL, mandamos para a main */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
};