// O herói: arte original, desenhada para este app. Cada músculo é uma forma própria, para receber cor.
// Aqui só há desenho: a cor vem de evolucao.js, e o tamanho de cada músculo, de porte.js.

// [músculo, contorno]. Só a metade direita, com o centro em x = 150: a esquerda é o espelho.
const FRENTE = [
    ['trapézio', 'M157 90L166 86C173 96 186 101 201 105C188 110 171 109 157 103Z'],
    ['costas', 'M206 143C209 160 205 178 195 197C193 186 193 175 191 166C199 160 204 153 206 143Z'],
    ['peito', 'M152 111C167 105 190 106 203 116C208 133 204 151 190 161C176 168 161 166 152 159Z'],
    ['ombros', 'M201 104C218 100 232 113 233 133C233 147 229 156 225 163C218 152 210 143 205 134C207 123 205 112 201 104Z'],
    ['tríceps', 'M234 150C242 163 247 181 246 202L241 207C242 191 239 174 230 162Z'],
    ['bíceps', 'M207 141C217 149 227 161 234 174C239 187 241 199 239 209C231 212 222 208 218 199C210 182 205 162 207 141Z'],
    ['antebraço', 'M219 204C227 214 237 214 245 206C255 222 261 247 262 270L249 275C240 257 224 232 219 204Z'],
    ['abdômen', 'M152 169C160 171 168 171 173 169L172 187L152 188Z'],
    ['abdômen', 'M152 192L172 191L172 209L152 210Z'],
    ['abdômen', 'M152 214L172 213L171 232L152 233Z'],
    ['abdômen', 'M152 237L171 236C170 247 166 256 161 262L152 262Z'],
    ['abdômen', 'M191 169C195 188 191 211 185 229C187 241 189 250 190 260C183 259 177 253 175 246L176 178C182 175 187 173 191 169Z'],
    ['quadríceps', 'M192 274C205 297 209 334 203 365C200 379 194 389 188 393C187 371 183 334 178 306C184 296 189 285 192 274Z'],
    ['quadríceps', 'M175 308C182 336 186 364 185 391C180 396 173 394 171 387C165 358 165 331 169 309Z'],
    ['quadríceps', 'M165 324C165 352 167 373 169 389C161 393 156 385 156 373C155 354 159 338 165 324Z'],
    ['adutores', 'M153 306L166 309C162 325 158 341 154 356C152 339 151 322 153 306Z'],
    ['panturrilha', 'M188 408C199 423 201 449 193 473C189 488 185 498 182 505L177 505C181 472 183 439 181 411Z'],
    ['panturrilha', 'M160 411C153 430 155 454 163 476C166 489 168 498 168 505L173 505C176 472 176 440 173 412Z'],
];

const COSTAS = [
    ['trapézio', 'M152 86L163 85C169 97 185 102 201 105C186 117 174 139 166 165L152 199Z'],
    ['ombros', 'M201 104C218 100 232 113 233 133C233 147 229 156 225 163C218 152 211 143 205 135C207 123 205 112 201 104Z'],
    ['costas', 'M185 119C192 113 198 111 202 113C204 121 204 128 202 134C195 133 188 137 180 144C178 135 180 126 185 119Z'],
    ['costas', 'M205 140C208 161 202 189 188 216C178 224 165 228 154 226L153 204C162 187 172 167 180 150C189 142 197 138 205 140Z'],
    ['tríceps', 'M208 143C219 150 231 163 239 178C246 191 247 201 242 210C233 211 224 206 219 198C211 182 206 162 208 143Z'],
    ['antebraço', 'M220 204C228 214 238 215 246 207C256 223 261 247 262 270L249 275C240 257 225 232 220 204Z'],
    ['costas', 'M153 231C164 232 176 229 186 222C186 238 188 248 190 258L153 262Z'],
    ['glúteos', 'M152 270C166 262 185 262 192 271C202 289 202 307 192 316C178 323 161 321 152 312Z'],
    ['posterior', 'M190 321C201 339 201 371 190 398L180 400C182 372 180 346 176 324Z'],
    ['posterior', 'M173 325C178 348 180 374 177 400C167 398 161 386 159 370C154 348 154 333 156 319Z'],
    ['panturrilha', 'M179 406C193 406 201 422 199 442C196 458 189 466 182 468C179 448 178 426 179 406Z'],
    ['panturrilha', 'M175 406C164 406 157 420 159 440C162 456 169 464 178 466C176 448 175 426 175 406Z'],
];

// Partes que não são músculo de treino: mãos, joelhos, canela, pés.
const BASE_F = ['M249 277L263 272C271 281 272 296 266 304C257 311 249 306 247 297Z','M172 395C178 399 184 398 188 396L186 409L173 410Z','M175 414L179 413C181 445 179 478 176 505L174 505C178 470 178 440 175 414Z','M151 84L163 82L165 90L156 104L151 106Z'];
const BASE_C = ['M249 277L263 272C271 281 272 296 266 304C257 311 249 306 247 297Z','M170 470L189 470C186 486 183 497 181 506L171 506Z','M172 401L190 401L190 404L174 405Z'];
const MAO = 'M247 266L263 263L264 273L249 278Z';
const BOTA = 'M165 502L185 502C187 514 194 524 201 531C203 538 199 541 193 541L165 541Z';
const SUNGA = 'M150 262L191 261C194 273 197 286 198 298C188 306 176 309 166 306L150 303Z';
const FIOS_F = 'M165 122C176 120 188 122 197 127M163 133C176 131 188 133 199 137M212 113C217 123 220 136 220 148M197 178L190 184M197 188L190 194M196 198L189 204M253 288H268M252 295H267';
const FIOS_C = 'M212 113C217 123 220 136 220 148M176 178C184 172 192 166 200 158M172 196C182 190 192 182 200 172M253 288H268M252 295H267';

const CABELO = '<path d="M124 50L112 44 122 38 108 26 125 26 118 8 136 18 142 -2 154 14 168 0 170 18 188 10 180 27 194 28 180 39 188 46 175 50C172 44 128 44 124 50Z" fill="#141414" stroke="#F2EAD8" stroke-width="2.5" stroke-linejoin="round"/><path d="M125 39C140 45 160 45 175 39L174 49C160 54 140 54 126 49Z" fill="#B81D1D" stroke="#141414" stroke-width="2"/>';
const FITA = '<path d="M172 44L206 34 200 45 224 50 198 58 174 50Z" fill="#B81D1D" stroke="#F2EAD8" stroke-width="2.5" stroke-linejoin="round"/>';
const ROSTO = '<path d="M128 44C127 64 134 78 150 85C166 78 173 64 172 44Z" fill="#E4DAC2"/><path d="M150 60V85C166 78 173 64 172 48Z" fill="#141414" opacity=".2"/><path d="M128 42H172C173 52 171 60 168 65L156 61 150 67 144 61 132 65C129 60 127 52 128 42Z" fill="#141414"/><path d="M133 54L147 59 144 63 136 61ZM167 54L153 59 156 63 164 61Z" fill="#F2EAD8"/><path d="M143 75L150 73 157 75" fill="none" stroke="#141414" stroke-width="2.5"/>';
const NUCA = '<path d="M127 44C126 66 134 84 150 86C166 84 174 66 173 44Z" fill="#E4DAC2"/><path d="M126 46H174C174 62 170 72 166 76L160 68 155 78 150 69 145 78 140 68 134 76C130 72 126 62 126 46Z" fill="#141414"/>';

// Do sem treino ao muito treinado. A legenda da tela usa as mesmas cores.
export const CORES = ['#E4DAC2', '#EDB79C', '#E07F69', '#CD443A', '#B81D1D'];

const espelhar = (forma) => `<g>${forma}</g><g transform="matrix(-1 0 0 1 300 0)">${forma}</g>`;
const caminho = (d) => `<path d="${d}"/>`;
let recortes = 0; // cada recorte precisa de um id único na página

// ---------- Porte ----------
// Cada ponto do traçado se afasta do eixo da sua parte conforme o tamanho do músculo: 0 é o desenho original.

const BRACO = ['ombros', 'bíceps', 'tríceps', 'antebraço', 'mão'];
const TRONCO = ['trapézio', 'costas', 'peito', 'abdômen'];

/** 1 na altura `centro`, caindo suave para longe dela. */
const perto = (y, centro, alcance) => Math.exp(-(((y - centro) / alcance) ** 2));

/** Devolve a função que move um ponto (x, y) da parte do corpo. O corpo é espelhado em x = 150. */
function molde(parte, tamanho) {
    const t = (musculo) => tamanho[musculo] ?? 0;
    const bracos = (t('bíceps') + t('tríceps')) / 2;
    const largura = (y) => 1 + (0.022 * t('costas') + 0.016 * t('peito') + 0.012 * t('ombros')) * perto(y, 138, 46);

    if (BRACO.includes(parte)) {
        const afastar = 56 * (largura(138) - 1) + 1.2 * t('ombros'); // o tronco empurra o braço para fora
        const grosso = { ombros: 0.055 * t('ombros'), antebraço: 0.03 * bracos, mão: 0 }[parte] ?? 0.075 * bracos;
        return (x, y) => {
            const eixo = 218 + Math.max(0, y - 132) * 0.25;
            const subir = parte === 'ombros' ? (1 - (y - 100) / 63) * 1.1 * t('ombros') : 0;
            return [eixo + (x - eixo) * (1 + grosso) + afastar, y - subir];
        };
    }
    if (TRONCO.includes(parte)) {
        return (x, y) => [150 + (x - 150) * largura(y), y - (parte === 'trapézio' && x > 158 ? 1.3 * t('costas') * perto(y, 92, 12) : 0)];
    }
    if (parte === 'sunga') return (x, y) => [150 + (x - 150) * (1 + 0.014 * t('quadríceps') + 0.016 * t('glúteos')), y];
    if (parte === 'glúteos') return (x, y) => [150 + (x - 150) * (1 + 0.035 * t('glúteos')), y + (y > 290 ? 1.2 * t('glúteos') : 0)];
    return (x, y) => {
        const coxa = (0.03 * t('quadríceps') + 0.02 * t('posterior')) * perto(y, 335, 62) + 0.03 * t('glúteos') * perto(y, 292, 30);
        const eixo = y > 395 ? 181 : 166;
        return [eixo + (x - eixo) * (1 + coxa + 0.045 * t('panturrilha') * perto(y, 440, 34)), y];
    };
}

/** Aplica o molde aos pontos de um caminho SVG. Os caminhos deste arquivo só usam M, L, H, C e Z, absolutos. */
function moldar(caminhoSvg, mover) {
    let y = 0;
    const ponto = (x, novoY) => {
        y = novoY;
        return mover(x, y).map((v) => Math.round(v * 10) / 10).join(' ');
    };
    return caminhoSvg.replace(/([MLHC])([^MLHCZ]*)/g, (_, comando, argumentos) => {
        const n = argumentos.match(/-?\d*\.?\d+/g).map(Number);
        if (comando === 'H') return `L${ponto(n[0], y)}`;
        return comando + Array.from({ length: n.length / 2 }, (__, i) => ponto(n[2 * i], n[2 * i + 1])).join(' ');
    });
}

/** Os riscos de sombra acompanham o músculo onde estão. */
function moldarRiscos(riscos, tamanho) {
    return riscos.replace(/M[^M]+/g, (risco) => {
        const [x, y] = risco.match(/-?\d*\.?\d+/g).map(Number);
        const parte = y > 270 ? 'mão' : y < 150 && x > 205 ? 'ombros' : 'peito';
        return moldar(risco, molde(parte, tamanho));
    });
}

/** Volume em tinta chapada, sem degradê: a forma inteira em sombra e, por cima, ela mesma um pouco deslocada em luz. */
function pintar(d, cor, recorte, classe = '') {
    return `<g class="${classe}"><path d="${d}" fill="${cor}"/><g clip-path="url(#${recorte})"><path d="${d}" fill="#141414" opacity=".26"/><path d="${d}" fill="${cor}" transform="translate(-3 -6)"/></g></g>`;
}

function musculo([nome, d], intensidades) {
    const recorte = `musculo-${recortes++}`;
    const nivel = intensidades[nome] ?? 0;
    return `<g class="musculo" data-musculo="${nome}"><clipPath id="${recorte}"><path d="${d}"/></clipPath>${pintar(d, CORES[0], recorte)}${nivel ? pintar(d, CORES[nivel], recorte, 'calor') : ''}</g>`;
}

/** SVG do herói. `intensidades`: { peito: 0 a 4 }; `porte`: { peito: -3 a 4 }. O texto é montado só com constantes e números deste arquivo. */
export function desenharHeroi({ costas = false, intensidades = {}, porte = {} } = {}) {
    const musculos = (costas ? COSTAS : FRENTE).map(([nome, d]) => [nome, moldar(d, molde(nome, porte))]);
    const [mao, ...outras] = costas ? BASE_C : BASE_F;
    const base = [moldar(mao, molde('mão', porte)), ...outras.map((d) => moldar(d, molde('perna', porte)))];
    const sunga = moldar(SUNGA, molde('sunga', porte));
    const silhueta = `${espelhar([...musculos.map(([, d]) => d), ...base, BOTA, sunga].map(caminho).join(''))}<path d="M128 40V70L150 86 172 70V40Z"/>`;
    const metade = `${base.map((d) => `<path d="${d}" fill="${CORES[0]}"/>`).join('')}<path d="${moldar(MAO, molde('mão', porte))}" fill="#141414"/>${musculos.map((m) => musculo(m, intensidades)).join('')}<path d="${moldarRiscos(costas ? FIOS_C : FIOS_F, porte)}" fill="none" stroke="#141414" stroke-width="2" stroke-linecap="round" pointer-events="none"/>`;

    return `<svg viewBox="26 -12 248 562" overflow="visible" role="img" aria-label="Herói de ${costas ? 'costas' : 'frente'}">
<ellipse cx="150" cy="540" rx="104" ry="11" fill="#141414"/>${FITA}
<g stroke-linejoin="round"><g fill="#141414" stroke="#F2EAD8" stroke-width="12">${silhueta}</g><g fill="#141414" stroke="#141414" stroke-width="7">${silhueta}</g></g>
${espelhar(metade)}${costas ? '' : espelhar(`<path d="${sunga}" fill="#141414"/>`)}
<path d="M108 259H192V269H108Z" fill="#141414" stroke="#F2EAD8" stroke-width="2"/><path d="M141 257H159V271H141Z" fill="#FFC400" stroke="#141414" stroke-width="2"/>
${espelhar(`<path d="${BOTA}" fill="#242320"/><path d="M165 504H185V511H165Z" fill="#F2EAD8"/><path d="M165 535H202" stroke="#F2EAD8" stroke-width="3"/>`)}
${costas ? NUCA : ROSTO}${CABELO}
</svg>`;
}
