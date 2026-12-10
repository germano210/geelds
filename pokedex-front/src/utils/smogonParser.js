// Port do PasteService.parseSmogonText (pokedex-api) para o front.
// Mesmas regras do backend + linhas extras do formato Showdown que o backend ainda ignora:
// apelido "Nick (Espécie)", gênero (M)/(F), Level, Shiny, Happiness, Tera Type.
const STATS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const novaBuildVazia = () => ({
    buildName: '', item: '', ability: '', nature: '', level: 100, teraType: '',
    gender: '', happiness: 255, shiny: false,
    evHp: 0, evAtk: 0, evDef: 0, evSpa: 0, evSpd: 0, evSpe: 0,
    ivHp: 31, ivAtk: 31, ivDef: 31, ivSpa: 31, ivSpd: 31, ivSpe: 31,
    moves: ['', '', '', ''], guideText: '',
});

const parseStats = (statLine, build, isEv) => {
    statLine.split('/').forEach((part) => {
        const [val, stat] = part.trim().split(/\s+/);
        const s = (stat || '').toLowerCase();
        if (!STATS.includes(s) || isNaN(parseInt(val))) return;
        build[(isEv ? 'ev' : 'iv') + cap(s)] = parseInt(val);
    });
};

export const parseSmogonText = (text) => {
    const build = novaBuildVazia();
    const moves = [];
    let pokemonName = '';
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    lines.forEach((line, i) => {
        if (i === 0) {
            let [head, item] = line.split('@');
            if (item) build.item = item.trim();
            head = head.trim();
            const g = head.match(/\((M|F)\)\s*$/);
            if (g) { build.gender = g[1]; head = head.replace(/\((M|F)\)\s*$/, '').trim(); }
            const nick = head.match(/^(.*)\(([^)]+)\)$/);
            pokemonName = nick ? nick[2].trim() : head;
        }
        else if (line.startsWith('Ability:')) build.ability = line.replace('Ability:', '').trim();
        else if (line.startsWith('EVs:')) parseStats(line.replace('EVs:', ''), build, true);
        else if (line.startsWith('IVs:')) parseStats(line.replace('IVs:', ''), build, false);
        else if (line.endsWith('Nature')) build.nature = line.replace(/\s*Nature$/, '').trim();
        else if (line.startsWith('Level:')) build.level = parseInt(line.replace('Level:', '')) || 100;
        else if (line.startsWith('Tera Type:')) build.teraType = line.replace('Tera Type:', '').trim();
        else if (line.startsWith('Happiness:')) build.happiness = parseInt(line.replace('Happiness:', '')) || 255;
        else if (/^Shiny:\s*Yes/i.test(line)) build.shiny = true;
        else if (line.startsWith('- ')) moves.push(line.substring(2).trim());
    });
    build.moves = [...moves.slice(0, 4), '', '', '', ''].slice(0, 4); // backend salva até 4
    return { pokemonName, build };
};
