import { useState, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import api from '../../services/api';
import './Login.css';

export const Login = ({ onClose }) => {
    const { signIn } = useContext(AuthContext);

    const [isRegistering, setIsRegistering] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // --- VALIDAÇÕES DE FRONT-END FORTES ---
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return setError('Por favor, insira um e-mail válido (ex: ash@kanto.com).');
        }
        if (password.length < 6) {
            return setError('A senha de treinador deve ter no mínimo 6 dígitos.');
        }

        try {
            if (isRegistering) {
                await api.post('/api/auth/register', { username, email, password });
            } else {
                await signIn(email, password);
            }
            onClose();

        } catch (err) {
            // --- TRATAMENTO DE ERRO ---
            const serverData = err.response?.data;

            // Se o Java mandar uma string pura
            if (typeof serverData === 'string') {
                setError(serverData);
            }
            // Se for erro de credencial, o Java manda um Objeto JSON
            else if (err.response?.status === 401 || err.response?.status === 403) {
                setError('Credenciais inválidas. Verifique seu e-mail e senha.');
            }
            // Se cair a internet ou o servidor morrer
            else {
                setError('Erro na comunicação com a central Pokémon.');
            }
        }
    };

    return (
        // O fundo escuro transparente que cobre a tela toda
        <div className="login-modal-overlay" onClick={onClose}>
            <div className="login-box" onClick={(e) => e.stopPropagation()}>
                <button className="close-modal-btn" onClick={onClose}>X</button>
                <h2 className="login-title">
                    {isRegistering ? 'NOVO TREINADOR' : 'ACESSO AO SISTEMA'}
                </h2>
                {error && <div className="login-error">{error}</div>}
                <form onSubmit={handleSubmit} className="login-form">
                    {isRegistering && (
                        <div className="input-group">
                            <label>Username:</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                    )}

                    <div className="input-group">
                        <label>E-mail:</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>Password:</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="login-submit-btn">
                        {isRegistering ? 'CRIAR REGISTRO' : 'INICIAR SESSÃO'}
                    </button>
                </form>

                <button
                    type="button"
                    className="toggle-mode-btn"
                    onClick={() => setIsRegistering(!isRegistering)}
                >
                    {isRegistering
                        ? 'Já tem um ID de treinador? Acesse aqui.'
                        : 'Sem ID de treinador? Registre-se.'}
                </button>
            </div>
        </div>
    );
};