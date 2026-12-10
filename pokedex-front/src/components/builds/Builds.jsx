import { useState, useEffect } from 'react';
import { novaBuildVazia, parseSmogonText } from '../../utils/smogonParser';
import './Builds.css';

const KEY = 'geelds_builds';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const save = (b) => { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {} };
const STATS = [['Hp', 'HP'], ['Atk', 'Atk'], ['Def', 'Def'], ['Spa', 'SpA'], ['Spd', 'SpD'], ['Spe', 'Spe']];

export const Builds = ({ pokemon }) => {
    const [builds, setBuilds] = useState(load);
    const [editId, setEditId] = useState(null);
    const [creating, setCreating] = useState(false);
    const [nome, setNome] = useState('');
    const [form, setForm] = useState(null);
    const [paste, setPaste] = useState('');
    const [aviso, setAviso] = useState('');

    useEffect(() => { setEditId(null); setCreating(false); setNome(''); setForm(null); }, [pokemon?.numero]);

    const persist = (lista) => { setBuilds(lista); save(lista); };
    const doPokemon = builds.filter(b => b.pokemon === pokemon.numero);
    const mostrarNome = !form && (creating || doPokemon.length === 0);

    // 1) cria com o nome (pode ser vazio) e já abre o formulário completo
    const criar = (e) => {
        e.preventDefault();
        const nova = { ...novaBuildVazia(), id: Date.now(), pokemon: pokemon.numero, buildName: nome.trim() };
        persist([...builds, nova]);
        abrir(nova); setCreating(false); setNome('');
    };
    const abrir = (b) => { setEditId(b.id); setForm({ ...b, moves: [...b.moves] }); setPaste(''); setAviso(''); };
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const setMove = (i, v) => setForm(f => { const m = [...f.moves]; m[i] = v; return { ...f, moves: m }; });

    // 2) colar o texto do Smogon/Showdown preenche os campos (mesma regra do PasteService)
    const converter = () => {
        if (!paste.trim()) return;
        const { pokemonName, build } = parseSmogonText(paste);
        const outro = pokemonName && pokemonName.toLowerCase() !== pokemon.nome.toLowerCase();
        setForm(f => ({ ...f, ...build, buildName: f.buildName, guideText: f.guideText }));
        setAviso(outro ? `Atenção: o texto é de "${pokemonName}", não de ${pokemon.nome}.` : 'Campos preenchidos a partir do texto.');
    };

    const salvar = (e) => {
        e.preventDefault();
        persist(builds.map(b => b.id === editId ? { ...form } : b));
        setForm(null); setEditId(null);
    };
    const remover = (id) => { persist(builds.filter(b => b.id !== id)); if (editId === id) { setForm(null); setEditId(null); } };
    const num = (k, max) => (e) => set(k, Math.max(0, Math.min(max, parseInt(e.target.value) || 0)));
    const evTotal = form ? STATS.reduce((s, [k]) => s + (form['ev' + k] || 0), 0) : 0;

    if (form) return (
        <form className="builds-panel build-editor" onSubmit={salvar}>
            <div className="be-head">
                <input className="be-input be-title" placeholder="Nome da build (opcional)" value={form.buildName} onChange={e => set('buildName', e.target.value)} />
                <button type="submit" className="build-btn">Salvar</button>
                <button type="button" className="build-btn ghost" onClick={() => setForm(null)}>Voltar</button>
            </div>

            <div className="be-paste">
                <textarea className="be-input" rows={4} placeholder={'Cole aqui o texto do Smogon/Showdown, ex.:\nSalamence @ Heavy-Duty Boots\nAbility: Intimidate\nEVs: 252 SpA / 4 SpD / 252 Spe\nTimid Nature\n- Draco Meteor'}
                          value={paste} onChange={e => setPaste(e.target.value)} />
                <button type="button" className="build-btn" onClick={converter}>Converter</button>
            </div>
            {aviso && <div className="be-aviso">{aviso}</div>}

            <div className="be-grid">
                <label>Item<input className="be-input" value={form.item} onChange={e => set('item', e.target.value)} /></label>
                <label>Ability<input className="be-input" value={form.ability} onChange={e => set('ability', e.target.value)} /></label>
                <label>Nature<input className="be-input" value={form.nature} onChange={e => set('nature', e.target.value)} /></label>
                <label>Tera Type<input className="be-input" value={form.teraType} onChange={e => set('teraType', e.target.value)} /></label>
                <label>Level<input className="be-input" type="number" value={form.level} onChange={num('level', 100)} /></label>
                <label>Happiness<input className="be-input" type="number" value={form.happiness} onChange={num('happiness', 255)} /></label>
                <label>Gênero
                    <select className="be-input" value={form.gender} onChange={e => set('gender', e.target.value)}>
                        <option value="">—</option><option value="M">M</option><option value="F">F</option>
                    </select>
                </label>
                <label className="be-check"><input type="checkbox" checked={form.shiny} onChange={e => set('shiny', e.target.checked)} /> Shiny</label>
            </div>

            <div className="be-stats">
                <span></span>{STATS.map(([, l]) => <span key={l}>{l}</span>)}
                <span className={evTotal > 510 ? 'be-erro' : ''}>EVs {evTotal}/510</span>
                {STATS.map(([k]) => <input key={k} className="be-input" type="number" value={form['ev' + k]} onChange={num('ev' + k, 252)} />)}
                <span>IVs</span>
                {STATS.map(([k]) => <input key={k} className="be-input" type="number" value={form['iv' + k]} onChange={num('iv' + k, 31)} />)}
            </div>

            <div className="be-moves">
                {form.moves.map((m, i) => <input key={i} className="be-input" placeholder={`Golpe ${i + 1}`} value={m} onChange={e => setMove(i, e.target.value)} />)}
            </div>

            <textarea className="be-input" rows={2} placeholder="Guia / observações" value={form.guideText} onChange={e => set('guideText', e.target.value)} />
        </form>
    );

    return (
        <div className="builds-panel">
            <h2 className="info-title">Builds · {pokemon.nome}</h2>
            {doPokemon.length > 0 && (
                <ul className="builds-list">
                    {doPokemon.map((b, i) => (
                        <li key={b.id} className="build-item" onClick={() => abrir(b)}>
                            <span>{b.buildName || `Build ${i + 1} (sem nome)`}{b.item ? ` @ ${b.item}` : ''}</span>
                            <button className="build-del" title="Excluir" onClick={(e) => { e.stopPropagation(); remover(b.id); }}>×</button>
                        </li>
                    ))}
                </ul>
            )}
            {mostrarNome ? (
                <form className="build-form" onSubmit={criar}>
                    <input className="search-input build-input" autoFocus placeholder="Nome da build (opcional)" value={nome} onChange={(e) => setNome(e.target.value)} />
                    <button type="submit" className="build-btn">Criar</button>
                    {doPokemon.length > 0 && <button type="button" className="build-btn ghost" onClick={() => setCreating(false)}>Cancelar</button>}
                </form>
            ) : (
                <button className="build-btn" onClick={() => setCreating(true)}>+ Nova build</button>
            )}
        </div>
    );
};
