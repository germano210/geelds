import { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import api from '../../services/api';
import '../../App.css';
import accountIcon from '../../assets/account.png'
import { Login } from '../login/Login';
import { Builds } from '../../components/builds/Builds';

export const Pokedex = () => {
    // --- CONTEXTO DE AUTENTICAÇÃO ---
    const { user } = useContext(AuthContext);

    // --- ESTADO DA ANIMAÇÃO ---
    const [isRightPanelExpanded, setIsRightPanelExpanded] = useState(false);
    // Hitbox da aba ativa cresce HITBOX px por cima da outra (histerese), evita o "pisca" na borda
    const rightPaneRef = useRef(null);
    const HITBOX = 80;
    const handlePaneMove = (e) => {
        const el = rightPaneRef.current;
        if (!el) return;
        const borda = el.getBoundingClientRect().left;
        if (!isRightPanelExpanded && e.clientX > borda + HITBOX) setIsRightPanelExpanded(true);
        else if (isRightPanelExpanded && e.clientX < borda - HITBOX) setIsRightPanelExpanded(false);
    };

    // --- ESTADOS E LÓGICA  ---
    const [pokemons, setPokemons] = useState([]);
    const [selectedPokemon, setSelectedPokemon] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDarkMode, setIsDarkMode] = useState(true);
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [showLoginMessage, setShowLoginMessage] = useState(false);
    const [activeTab, setActiveTab] = useState('stats');

    const formatId = (id) => {
        return id.toString().padStart(4, '0');
    };

    const filteredPokemons = pokemons.filter(p =>
        p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.numero.toString().includes(searchTerm)
    );

    const resolveDisplayImage = (pokemon) => {
        return listaShinyFixa.includes(pokemon.nome.toLowerCase())
            ? pokemon.imageShinyURL
            : pokemon.imageURL;
    };

    const handleSelectPokemon = (pokemon) => {
        const imageToUse = resolveDisplayImage(pokemon);
        setSelectedPokemon({ ...pokemon, displayImage: imageToUse });
    };

    // Lógica do botão de perfil
    const handleAccountClick = () => {
        if (user) {
            // Se já estiver logado, mostra o balão
            setShowLoginMessage(true);
            // Esconde o balão automaticamente após 3 segundos
            setTimeout(() => setShowLoginMessage(false), 3000);
        } else {
            // Se não estiver logado, abre o modal de login
            setIsLoginModalOpen(true);
        }
    };

    // --- LISTA DE SHINYES ---
    const listaShinyFixa = ['cloyster', 'golem'];

    const statConfig = [
        { key: 'hp',              label: 'HP' },
        { key: 'speed',           label: 'SPEED' },
        { key: 'attack',          label: 'ATACK' },
        { key: 'special-attack',  label: 'SP ATACK' },
        { key: 'defense',         label: 'DEF' },
        { key: 'special-defense', label: 'SP DEF' }
    ];

    useEffect(() => {
        if (isDarkMode) {
            document.body.classList.add('dark-theme');
            
        } else {
            document.body.classList.remove('dark-theme');

        }
    }, [isDarkMode])
    useEffect(() => {
        const fetchPokemons = async () => {
            try {
                const response = await api.get('/api/pokemons');
                setPokemons(response.data);

                if (response.data.length > 0) {
                    const firstPoke = response.data[0];
                    const initialImage = resolveDisplayImage(firstPoke);
                    setSelectedPokemon({ ...firstPoke, displayImage: initialImage });
                }
            } catch (error) {
                console.error("Falha ao buscar lista de pokémons:", error);
            }
        }
        fetchPokemons();
    }, []);


    // --- O VISUAL ---
    return (
        <div className="pokedex-frame">
            <div className="header-bar">
                <div style={{display: 'flex', gap: '10px', alignItems: 'center'}}>
                    <span>🌐 National</span>
                </div>
                <button
                    className="theme-toggle-btn"
                    onClick={() => setIsDarkMode(!isDarkMode)}
                >
                    {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>
                <div className="header-stats">
                    Caught: {pokemons.length}
                </div>
                <div
                    className="account-btn"
                    onClick={handleAccountClick}
                    style={{ cursor: 'pointer', position: 'relative' }}
                >
                    <img src={accountIcon} alt="Login" className="account-img" />
                    {/* BALÃO FLUTUANTE */}
                    {showLoginMessage && (
                        <div className="login-balloon">
                            Login já efetuado!
                        </div>
                    )}
                </div>
            </div>

            <div className="main-screen" onMouseMove={handlePaneMove} onMouseLeave={() => setIsRightPanelExpanded(false)}>

                {/* PAINEL ESQUERDO */}
                <div className={`left-pane ${isRightPanelExpanded ? 'shrunk' : ''}`}>
                    <div className="pokedex-grid">
                        {filteredPokemons.map((pokemon, index) => {
                            const isSelected = selectedPokemon && selectedPokemon.numero === pokemon.numero;
                            const gridImage = resolveDisplayImage(pokemon);

                            return (
                                <div
                                    key={index}
                                    className={`pokemon-slot ${isSelected ? 'selected' : ''}`}
                                    onClick={() => handleSelectPokemon(pokemon)}>
                                    <span className="slot-number">{formatId(pokemon.numero)}</span>
                                    <img
                                        src={gridImage}
                                        alt={pokemon.nome}
                                        className="slot-img"
                                    />
                                </div>
                            );
                        })}

                        {[...Array(0)].map((_, i) => (
                            <div key={`empty-${i}`} className="pokemon-slot" style={{opacity: 0.5}}>
                                <span className="slot-number">????</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* PAINEL DIREITO */}
                <div
                    className={`right-pane ${isRightPanelExpanded ? 'expanded' : ''}`}
                    ref={rightPaneRef}
                >
                    <div className="search-container">
                        <span style={{marginRight: '10px', color: '#666'}}>🔍</span>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="display-area">
                        <div className="display-platform"></div>
                        {selectedPokemon ? (
                            <img
                                src={selectedPokemon.displayImage}
                                alt={selectedPokemon.nome}
                                className="display-img"
                            />
                        ) : (
                            <div style={{fontSize: '5rem', opacity: 0.3}}>?</div>
                        )}
                    </div>

                    <div className="info-box">
                        {selectedPokemon && activeTab === 'builds' ? (
                            <Builds pokemon={selectedPokemon} />
                        ) : selectedPokemon ? (
                            <>
                                <h2 className="info-title">
                                    {formatId(selectedPokemon.numero)} {selectedPokemon.nome}
                                </h2>
                                <div style={{marginTop: '10px', marginBottom: '15px'}}>
                                    {selectedPokemon.tipos.map((tipo, i) => (
                                        <span key={i} className={`type-badge type-${tipo}`}>
                      {tipo}
                    </span>
                                    ))}
                                </div>

                                <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px'}}>
                                    {selectedPokemon.status ? (
                                        statConfig.map((stat) => {
                                            const value = selectedPokemon.status[stat.key] || 0;
                                            return (
                                                <div key={stat.key} style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px dashed #ccc'}}>
                                                    <span style={{fontWeight: 'bold', color: '#555'}}>{stat.label}</span>
                                                    <span>{value}</span>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p>Carregando status...</p>
                                    )}
                                </div>
                            </>
                        ) : (
                            <p>Select a Pokemon</p>
                        )}
                    </div>

                    <div className="footer-tabs">
                        <div className={`tab-icon tab-builds ${activeTab === 'builds' ? 'active' : ''}`} title="Builds"
                             onClick={() => setActiveTab(activeTab === 'builds' ? 'stats' : 'builds')}>Builds</div>
                        <div className="tab-icon" title="Stats"></div>
                        <div className="tab-icon" title="Moves"></div>
                        <div className="tab-icon" title="Bag"></div>
                    </div>

                </div>
            </div>
            {isLoginModalOpen && (
                <Login onClose={() => setIsLoginModalOpen(false)} />
            )}
        </div>
    );
};