// Desenhos originais dos alimentos e das medidas. Só constantes: nenhum texto digitado entra aqui.
// O traço preto vem da classe .comida, no style.css.

const vermelho = '#B81D1D';
const amarelo = '#FFC400';
const laranja = '#E08A2E';
const marrom = '#7A4524';
const verde = '#6F8F3A';
const palha = '#CDB98F';
const claro = '#FFF9EA';
const preto = '#141414';

// ---------- Alimentos ----------

const ALIMENTOS = {
    abacate: `<path fill="${verde}" d="M24 4q8 3 10 14 8 8 5 17-4 9-15 9T9 35q-3-9 5-17Q16 7 24 4z"/><path fill="${amarelo}" stroke="none" d="M24 10q5 3 6 11 7 6 4 13-3 6-10 6t-10-6q-3-7 4-13 1-8 6-11z"/><circle fill="${marrom}" cx="24" cy="31" r="6"/>`,
    abacaxi: `<path fill="${amarelo}" d="M12 28q0-13 12-13t12 13-12 16-12-16z"/><path fill="none" d="M15 21l16 18M33 21L17 39"/><path fill="${verde}" d="M24 17L13 9l8 1-1-8 5 6 5-6-1 8 8-1z"/>`,
    abobora: `<ellipse fill="${laranja}" cx="12" cy="28" rx="8" ry="13"/><ellipse fill="${laranja}" cx="36" cy="28" rx="8" ry="13"/><ellipse fill="${laranja}" cx="24" cy="28" rx="9" ry="15"/><path fill="${verde}" d="M22 14q-1-7 5-10l4 3q-5 3-4 7z"/>`,
    acucar: `<path fill="${claro}" d="M5 24l12-6 12 6v13l-12 6-12-6z"/><path fill="none" d="M5 24l12 6 12-6M17 30v13"/><path fill="${claro}" d="M25 11l10-5 9 5v10l-9 5-10-5z"/><path fill="none" d="M25 11l10 5 9-5M35 16v10"/>`,
    arroz: `<path fill="${claro}" d="M8 24q2-14 16-14t16 14z"/><path fill="${vermelho}" d="M5 24h38q0 17-19 17T5 24z"/><circle fill="${palha}" stroke="none" cx="17" cy="18" r="1.8"/><circle fill="${palha}" stroke="none" cx="24" cy="15" r="1.8"/><circle fill="${palha}" stroke="none" cx="31" cy="18" r="1.8"/><circle fill="${palha}" stroke="none" cx="24" cy="21" r="1.8"/>`,
    banana: `<path fill="${amarelo}" d="M12 5l6 1q-1 20 22 27 2 5-3 7Q9 42 9 20q0-8 3-15z"/><path fill="none" d="M14 14q1 18 20 23"/>`,
    batata: `<ellipse fill="${palha}" cx="24" cy="25" rx="19" ry="13" transform="rotate(-20 24 25)"/><circle fill="${preto}" stroke="none" cx="16" cy="27" r="1.6"/><circle fill="${preto}" stroke="none" cx="24" cy="20" r="1.6"/><circle fill="${preto}" stroke="none" cx="30" cy="28" r="1.6"/><circle fill="${preto}" stroke="none" cx="34" cy="19" r="1.6"/>`,
    beterraba: `<path fill="${vermelho}" d="M24 18q17-2 15 10-3 11-13 11l-2 6-2-6Q12 39 9 28 7 16 24 18z"/><path fill="${verde}" d="M23 18Q12 12 15 3q8 3 9 11 3-9 10-10 1 10-9 14z"/>`,
    bife: `<path fill="${vermelho}" d="M8 26Q6 11 21 9t20 12q1 10-10 13T18 41Q9 40 8 26z"/><ellipse fill="${claro}" cx="28" cy="19" rx="4.5" ry="3.5"/><path fill="none" d="M15 25q4 6 11 4"/>`,
    biscoito: `<circle fill="${laranja}" cx="24" cy="24" r="18"/><circle fill="${preto}" stroke="none" cx="17" cy="17" r="2.4"/><circle fill="${preto}" stroke="none" cx="28" cy="15" r="2.4"/><circle fill="${preto}" stroke="none" cx="33" cy="25" r="2.4"/><circle fill="${preto}" stroke="none" cx="23" cy="26" r="2.4"/><circle fill="${preto}" stroke="none" cx="16" cy="31" r="2.4"/><circle fill="${preto}" stroke="none" cx="28" cy="34" r="2.4"/>`,
    bolinha: `<circle fill="${laranja}" cx="17" cy="29" r="12"/><circle fill="${amarelo}" cx="32" cy="24" r="12"/><path fill="none" d="M28 18q4-3 8 0"/>`,
    bolo: `<path fill="${laranja}" d="M5 25l25-15q12 4 13 15v15H5z"/><path fill="${claro}" d="M5 25l25-15q12 4 13 15z"/><path fill="none" d="M5 32h38"/><circle fill="${vermelho}" cx="28" cy="14" r="4"/>`,
    brocolis: `<path fill="${verde}" d="M20 27h9l2 15H18z"/><path fill="${verde}" d="M7 23q-2-8 6-10 2-8 11-8t11 8q8 2 6 10-3 7-10 5-7 4-14 0-7 2-10-5z"/><path fill="none" d="M17 15q3-3 6 0M27 19q3-3 6 0"/>`,
    cafe: `<path fill="none" d="M35 20q9-1 8 6t-10 6"/><path fill="${claro}" d="M7 16h29q0 24-14 24T7 16z"/><ellipse fill="${marrom}" cx="21.5" cy="17" rx="12" ry="3.5"/><path fill="none" d="M16 10q-3-3 0-6M25 10q-3-3 0-6"/>`,
    camarao: `<path fill="${laranja}" d="M36 10Q8 4 8 24q0 17 18 17l-1-8q-8 0-8-9 0-8 12-6 8 0 7-8z"/><path fill="none" d="M20 10l1 9M10 19l8 3M11 32l8-3M26 38l7 4M36 10l7-6"/><circle fill="${preto}" stroke="none" cx="31" cy="13" r="1.6"/>`,
    castanha: `<path fill="${marrom}" d="M9 14q8-9 14 1 3 8 12 7 8 2 5 11-5 11-19 8Q3 35 9 14z"/><path fill="none" d="M14 18q2 14 17 15"/>`,
    cebola: `<path fill="${palha}" d="M24 5q2 8 10 13 9 6 6 16-4 9-16 9T8 34q-3-10 6-16 8-5 10-13z"/><path fill="none" d="M24 12q-10 14 0 31M24 12q10 14 0 31"/>`,
    cenoura: `<path fill="${laranja}" d="M31 14q6 4 3 9L10 43q-4 1-3-3l16-24q4-5 8-2z"/><path fill="${verde}" d="M30 15q-3-9 3-12 2 6 1 9 6-5 11-2-2 7-12 8z"/><path fill="none" d="M20 22l5 5M15 30l4 4"/>`,
    cerveja: `<path fill="${claro}" d="M12 6h24l-4 37H16z"/><path fill="${amarelo}" stroke="none" d="M14.5 16h19l-3 25h-13z"/><path fill="none" d="M12 6h24l-4 37H16z"/>`,
    coxinha: `<path fill="${laranja}" d="M24 4q3 10 11 18 7 9 1 16-4 5-12 5t-12-5q-6-7 1-16 8-8 11-18z"/><circle fill="${preto}" stroke="none" cx="18" cy="30" r="1.6"/><circle fill="${preto}" stroke="none" cx="25" cy="24" r="1.6"/><circle fill="${preto}" stroke="none" cx="29" cy="34" r="1.6"/><circle fill="${preto}" stroke="none" cx="22" cy="37" r="1.6"/>`,
    doce: `<circle fill="${vermelho}" cx="24" cy="24" r="11"/><path fill="${amarelo}" d="M14 20L4 13v22l10-7zM34 20l10-7v22l-10-7z"/><path fill="none" d="M19 18q9 4 9 14"/>`,
    feijao: `<path fill="${marrom}" d="M8 24q2-9 16-9t16 9z"/><path fill="${vermelho}" d="M5 24h38q0 17-19 17T5 24z"/><circle fill="${claro}" stroke="none" cx="16" cy="20" r="2"/><circle fill="${claro}" stroke="none" cx="24" cy="18" r="2"/><circle fill="${claro}" stroke="none" cx="32" cy="20" r="2"/>`,
    folha: `<path fill="${verde}" d="M24 4q17 7 17 22 0 12-14 15v3h-6v-3Q7 38 7 26 7 11 24 4z"/><path fill="none" d="M24 12v28M24 24l-9-6M24 24l9-6M24 34l-8-5M24 34l8-5"/>`,
    forma: `<path fill="${laranja}" d="M8 12q0-6 8-6h16q8 0 8 6 0 5-3 6v24H11V18q-3-1-3-6z"/><path fill="${claro}" stroke="none" d="M15 17h18v20H15z"/>`,
    frango: `<path fill="${laranja}" d="M27 7q15 1 14 15-1 13-15 13-5 0-8 3l-4-4q3-3 3-8Q17 8 27 7z"/><path fill="${claro}" d="M16 33l5 5-6 5q-1 4-5 2-1-3-3-4-1-4 3-4z"/><path fill="none" d="M29 13q6 1 6 7"/>`,
    frios: `<circle fill="${vermelho}" cx="24" cy="24" r="18"/><circle fill="${claro}" cx="24" cy="24" r="13"/><circle fill="${vermelho}" stroke="none" cx="24" cy="24" r="10"/><circle fill="${claro}" stroke="none" cx="20" cy="21" r="1.6"/><circle fill="${claro}" stroke="none" cx="27" cy="20" r="1.6"/><circle fill="${claro}" stroke="none" cx="25" cy="28" r="1.6"/><circle fill="${claro}" stroke="none" cx="19" cy="27" r="1.6"/>`,
    fritas: `<path fill="${amarelo}" d="M12 8h5v18h-5zM19 4h5v22h-5zM26 7h5v19h-5zM32 11h5v15h-5z"/><path fill="${vermelho}" d="M8 22q16 7 32 0l-4 21H12z"/>`,
    fruta: `<circle fill="${vermelho}" cx="24" cy="28" r="15"/><path fill="none" d="M24 14q0-6 4-9"/><path fill="${verde}" d="M26 11q6-6 12-3-4 7-12 3z"/>`,
    frutaamarela: `<circle fill="${amarelo}" cx="24" cy="28" r="15"/><path fill="none" d="M24 14q0-6 4-9"/><path fill="${verde}" d="M26 11q6-6 12-3-4 7-12 3z"/>`,
    frutaverde: `<circle fill="${verde}" cx="24" cy="28" r="15"/><path fill="none" d="M24 14q0-6 4-9"/><path fill="${verde}" d="M26 11q6-6 12-3-4 7-12 3z"/>`,
    garrafa: `<path fill="${verde}" d="M20 3h8v11q7 4 7 12v18H13V26q0-8 7-12z"/><path fill="${amarelo}" d="M13 27h22v11H13z"/>`,
    grao: `<path fill="none" d="M24 44V16"/><ellipse fill="${amarelo}" cx="24" cy="9" rx="4" ry="7"/><ellipse fill="${amarelo}" cx="16" cy="18" rx="4" ry="7" transform="rotate(-35 16 18)"/><ellipse fill="${amarelo}" cx="32" cy="18" rx="4" ry="7" transform="rotate(35 32 18)"/><ellipse fill="${amarelo}" cx="16" cy="29" rx="4" ry="7" transform="rotate(-35 16 29)"/><ellipse fill="${amarelo}" cx="32" cy="29" rx="4" ry="7" transform="rotate(35 32 29)"/>`,
    hamburguer: `<path fill="${laranja}" d="M5 20Q7 6 24 6t19 14z"/><path fill="${verde}" d="M4 20h40l-4 6-6-3-6 4-6-4-7 3-6-3z"/><path fill="${marrom}" d="M5 27h38v6H5z"/><path fill="${laranja}" d="M6 34h36q0 8-7 8H13q-7 0-7-8z"/>`,
    laranja: `<circle fill="${laranja}" cx="24" cy="24" r="18"/><circle fill="${claro}" cx="24" cy="24" r="13"/><circle fill="${laranja}" stroke="none" cx="24" cy="24" r="10.5"/><path fill="none" d="M24 13v22M14.5 18.5l19 11M33.5 18.5l-19 11"/>`,
    lata: `<path fill="${vermelho}" d="M14 5h20l3 5v28l-3 5H14l-3-5V10z"/><path fill="${claro}" stroke="none" d="M12.5 20h23v9h-23z"/><path fill="none" d="M11 10h26M11 38h26"/>`,
    leite: `<path fill="${claro}" d="M12 6h24l-4 37H16z"/><path fill="${palha}" stroke="none" d="M13.600 14h20.800l-.6 6h-19.600z"/><path fill="none" d="M12 6h24l-4 37H16zM13 15h22"/>`,
    limao: `<circle fill="${verde}" cx="24" cy="24" r="18"/><circle fill="${claro}" cx="24" cy="24" r="13"/><circle fill="${verde}" stroke="none" cx="24" cy="24" r="10.5"/><path fill="none" d="M24 13v22M14.5 18.5l19 11M33.5 18.5l-19 11"/>`,
    linguica: `<path fill="${vermelho}" d="M8 9q7-3 9 4 4 14 18 15 8 1 6 8-2 6-9 5Q9 39 5 17q-1-6 3-8z"/><path fill="none" d="M7 8L4 4M40 38l4 4M13 24l6-3M22 34l4-6"/>`,
    maca: `<path fill="${vermelho}" d="M24 15q14-8 17 7 0 14-10 20-7-3-14 0Q7 36 7 22q3-15 17-7z"/><path fill="none" d="M24 15q0-6 3-10"/><path fill="${verde}" d="M27 9q6-6 11-2-4 6-11 2z"/>`,
    macarrao: `<path fill="${amarelo}" d="M7 24q3-13 17-13t17 13z"/><path fill="${vermelho}" d="M5 24h38q0 17-19 17T5 24z"/><path fill="none" d="M13 23q1-7 9-7M20 23q2-6 10-5M29 23q1-4 6-3"/>`,
    mamao: `<path fill="${laranja}" d="M12 7q14-3 24 12 9 16 0 22-14 4-24-12Q4 15 12 7z"/><path fill="${preto}" d="M19 17q9 1 13 14-10 2-13-14z"/><circle fill="${claro}" stroke="none" cx="23" cy="21" r="1.5"/><circle fill="${claro}" stroke="none" cx="27" cy="28" r="1.5"/>`,
    manteiga: `<path fill="${amarelo}" d="M6 22l10-8h26v14l-8 9H6z"/><path fill="none" d="M6 22h28v15M34 22l8-8"/>`,
    melancia: `<path fill="${verde}" d="M3 16h42q-2 25-21 25T3 16z"/><path fill="${vermelho}" d="M8 16h32q-2 19-16 19T8 16z"/><circle fill="${preto}" stroke="none" cx="18" cy="23" r="1.6"/><circle fill="${preto}" stroke="none" cx="25" cy="27" r="1.6"/><circle fill="${preto}" stroke="none" cx="31" cy="22" r="1.6"/>`,
    milho: `<path fill="${amarelo}" d="M24 4q10 10 8 26-2 9-8 12-6-3-8-12-2-16 8-26z"/><path fill="none" d="M17 18h14M16 26h16M24 6v34"/><path fill="${verde}" d="M8 18q10 6 13 25-14-3-13-25zM40 18Q30 24 27 43q14-3 13-25z"/>`,
    moida: `<path fill="${marrom}" d="M7 24q1-7 8-6 3-7 10-5 8-2 10 5 7 0 6 6z"/><path fill="${vermelho}" d="M5 24h38q0 17-19 17T5 24z"/><circle fill="${vermelho}" stroke="none" cx="16" cy="22" r="2"/><circle fill="${vermelho}" stroke="none" cx="24" cy="18" r="2"/><circle fill="${vermelho}" stroke="none" cx="32" cy="22" r="2"/>`,
    morango: `<path fill="${vermelho}" d="M24 14q17-5 15 8-3 14-15 21Q12 36 9 22q-2-13 15-8z"/><path fill="${verde}" d="M24 16l-10-4 8-2 2-6 3 6 8 2z"/><circle fill="${claro}" stroke="none" cx="18" cy="23" r="1.4"/><circle fill="${claro}" stroke="none" cx="27" cy="22" r="1.4"/><circle fill="${claro}" stroke="none" cx="32" cy="26" r="1.4"/><circle fill="${claro}" stroke="none" cx="23" cy="32" r="1.4"/>`,
    ovo: `<path fill="${claro}" d="M24 5C33 5 39 18 39 27A15 15 0 019 27C9 18 15 5 24 5z"/><path fill="none" d="M17 29q0 6 5 8"/>`,
    ovofrito: `<path fill="${claro}" d="M10 14q8-10 16-6 12-3 14 8 6 10-3 16-6 12-17 7-14 2-14-9-4-8 4-16z"/><circle fill="${amarelo}" cx="24" cy="24" r="8"/>`,
    pao: `<ellipse fill="${laranja}" cx="24" cy="25" rx="20" ry="12" transform="rotate(-18 24 25)"/><path fill="none" d="M14 24l5 7M22 20l5 8M30 17l5 7"/>`,
    pastel: `<path fill="${laranja}" d="M5 36Q5 10 24 10t19 26z"/><path fill="none" d="M9 36q0-3 3-3t3 3q0-3 3-3t3 3q0-3 3-3t3 3q0-3 3-3t3 3q0-3 3-3t3 3"/>`,
    peixe: `<path fill="${palha}" d="M4 25Q16 9 32 21l11-9q-4 12 0 24l-11-8Q16 41 4 25z"/><circle fill="${preto}" stroke="none" cx="12" cy="23" r="2"/><path fill="none" d="M19 17q4 8 0 15"/>`,
    pepino: `<ellipse fill="${verde}" cx="24" cy="24" rx="20" ry="10" transform="rotate(-35 24 24)"/><circle fill="${claro}" stroke="none" cx="15" cy="30" r="1.6"/><circle fill="${claro}" stroke="none" cx="23" cy="24" r="1.6"/><circle fill="${claro}" stroke="none" cx="31" cy="18" r="1.6"/><circle fill="${claro}" stroke="none" cx="25" cy="30" r="1.6"/>`,
    pimentao: `<path fill="${vermelho}" d="M24 13q18-6 16 9-2 14-8 20-4 1-8-2-4 3-8 2-6-6-8-20-2-15 16-9z"/><path fill="${verde}" d="M20 13q3-3 2-9l5-1q0 6 3 10-5 3-10 0z"/><path fill="none" d="M24 17v20"/>`,
    pipoca: `<path fill="${claro}" d="M9 20q-4-8 5-9 1-8 9-5 8-5 11 3 9 1 5 11z"/><path fill="${vermelho}" d="M9 19h30l-4 24H13z"/><path fill="${claro}" stroke="none" d="M19 20.500h4l.5 21h-3zM28 20.500h4l-3 21h-2z"/>`,
    pizza: `<path fill="${amarelo}" d="M5 13L43 13 24 45z"/><path fill="${laranja}" d="M4 13q0-7 6-7h28q6 0 6 7z"/><circle fill="${vermelho}" cx="18" cy="21" r="3.5"/><circle fill="${vermelho}" cx="30" cy="22" r="3.5"/><circle fill="${vermelho}" cx="24" cy="32" r="3"/>`,
    pote: `<path fill="${claro}" d="M10 15h28l-3 28H13z"/><path fill="${vermelho}" d="M8 8h32v7H8z"/><path fill="${amarelo}" stroke="none" d="M14 24h20l-1 10H15z"/>`,
    prato: `<ellipse fill="${claro}" cx="24" cy="27" rx="21" ry="14"/><ellipse fill="${palha}" cx="24" cy="25" rx="14" ry="8"/><ellipse fill="${vermelho}" cx="19" cy="24" rx="5" ry="3.5"/><ellipse fill="${verde}" cx="29" cy="25" rx="5" ry="3.5"/>`,
    queijo: `<path fill="${amarelo}" d="M4 27L34 9q9 4 10 18z"/><path fill="${amarelo}" d="M4 27h40v13H4z"/><circle fill="${claro}" stroke="none" cx="14" cy="34" r="3"/><circle fill="${claro}" stroke="none" cx="30" cy="33" r="3"/><circle fill="${claro}" stroke="none" cx="31" cy="20" r="3"/>`,
    raiz: `<path fill="${marrom}" d="M30 5q12 4 8 14L16 41q-6 4-10 1-2-5 2-10z"/><ellipse fill="${claro}" cx="35" cy="12" rx="5" ry="7" transform="rotate(-45 35 12)"/>`,
    saco: `<path fill="${palha}" d="M13 6h22l-3 7q9 8 8 22-1 8-8 8H16q-7 0-8-8-1-14 8-22z"/><path fill="none" d="M15 13h18"/><path fill="${claro}" d="M16 23h16v11H16z"/>`,
    sopa: `<path fill="${laranja}" d="M8 24q2-6 16-6t16 6z"/><path fill="${vermelho}" d="M5 24h38q0 17-19 17T5 24z"/><path fill="none" d="M18 13q-3-3 0-7M29 13q-3-3 0-7"/>`,
    sorvete: `<path fill="${laranja}" d="M13 24h22L24 45z"/><path fill="${claro}" d="M10 24q-1-19 14-19t14 19q-4 4-7 0-3 5-7 0-4 5-7 0-3 4-7 0z"/><path fill="none" d="M18 30l9 9M30 30l-9 9"/>`,
    suco: `<path fill="${claro}" d="M12 6h24l-4 37H16z"/><path fill="${laranja}" stroke="none" d="M14.5 16h19l-3 25h-13z"/><path fill="none" d="M12 6h24l-4 37H16z"/><path fill="none" d="M26 16l5-13"/>`,
    tapioca: `<path fill="${claro}" d="M5 32Q8 11 24 11t19 21z"/><path fill="${amarelo}" d="M5 32q19 8 38 0-2 7-19 7T5 32z"/>`,
    tomate: `<path fill="${vermelho}" d="M24 14q18-5 18 12T24 42 6 26t18-12z"/><path fill="${verde}" d="M24 15l-8-4 7-1 2-6 3 6 7 1-8 4z"/>`,
    uva: `<path fill="none" d="M24 12V4"/><circle fill="${vermelho}" cx="14" cy="17" r="5.5"/><circle fill="${vermelho}" cx="24" cy="16" r="5.5"/><circle fill="${vermelho}" cx="34" cy="17" r="5.5"/><circle fill="${vermelho}" cx="19" cy="26" r="5.5"/><circle fill="${vermelho}" cx="29" cy="26" r="5.5"/><circle fill="${vermelho}" cx="24" cy="35" r="5.5"/><path fill="${verde}" d="M25 9q6-7 13-3-4 7-13 3z"/>`,
};

// ---------- Medidas ----------

const colher = (largura, altura) => {
    const meio = 8 + altura;
    return { caixa: '0 0 60 110', svg: `<path fill="${claro}" d="M27 ${meio + altura}h6l2 ${96 - altura * 2}q-5 5-10 0z"/><ellipse fill="${claro}" cx="30" cy="${meio}" rx="${largura}" ry="${altura}"/><ellipse fill="${vermelho}" cx="30" cy="${meio}" rx="${largura * 0.66}" ry="${altura * 0.66}"/>` };
};
const copo = (largura, altura) => ({
    caixa: '0 0 80 110',
    svg: `<path fill="${claro}" d="M${40 - largura} ${104 - altura}h${largura * 2}l-6 ${altura}h-${largura * 2 - 12}z"/><path fill="${vermelho}" stroke="none" d="M${43 - largura} ${120 - altura}h${largura * 2 - 6}l-4 ${altura - 19}h-${largura * 2 - 14}z"/>`,
});
const prato = { caixa: '0 0 130 110', svg: `<ellipse fill="${claro}" cx="65" cy="62" rx="60" ry="38"/><ellipse fill="${vermelho}" cx="65" cy="58" rx="38" ry="22"/>` };
const xicara = (escala) => ({
    caixa: '0 0 110 110',
    svg: `<g transform="translate(${55 - 55 * escala} ${100 - 100 * escala}) scale(${escala})"><path fill="none" stroke-width="7" d="M80 44q24 0 20 20t-26 16"/><path fill="${claro}" d="M12 36h70q0 60-35 60T12 36z"/><ellipse fill="${vermelho}" cx="47" cy="38" rx="33" ry="8"/></g>`,
});

const MEDIDAS = {
    colher_de_servir: colher(25, 30),
    colher_de_sopa: colher(18, 24),
    colher_de_sobremesa: colher(14, 18),
    colher_de_cha: colher(10, 13),
    concha: { caixa: '0 0 90 110', svg: `<path fill="${claro}" d="M66 6q12-2 12 8v52h-8V18z"/><path fill="${claro}" d="M8 58h70q0 42-35 42T8 58z"/><path fill="${vermelho}" d="M16 60h54q-2 12-27 12T16 60z"/>` },
    escumadeira: { caixa: '0 0 70 110', svg: `<path fill="${claro}" d="M31 58h8l2 46q-6 5-12 0z"/><circle fill="${claro}" cx="35" cy="32" r="27"/><circle fill="${vermelho}" cx="35" cy="32" r="17"/>` },
    copo_americano: copo(26, 72),
    copo_de_requeijao: copo(28, 86),
    copo_grande: copo(32, 98),
    xicara_de_cha: xicara(1),
    xicara_de_cafe: xicara(0.7),
    prato_raso: prato,
    prato_fundo: prato,
    prato_de_sobremesa: prato,
};

const svg = (conteudo, caixa, classe) => `<svg class="comida ${classe}" viewBox="${caixa}" aria-hidden="true">${conteudo}</svg>`;

/** Desenho do alimento. Nome desconhecido vira um prato. */
export const desenhoDoAlimento = (nome, classe = '') => svg(Object.hasOwn(ALIMENTOS, nome) ? ALIMENTOS[nome] : ALIMENTOS.prato, '0 0 48 48', classe);

/** Colher, concha e copo mostram o tamanho; nas outras medidas (unidade, fatia, filé), aparece o próprio alimento. */
export function desenhoDaMedida(medida, icone) {
    if (Object.hasOwn(MEDIDAS, medida)) return svg(MEDIDAS[medida].svg, MEDIDAS[medida].caixa, 'medida');
    return desenhoDoAlimento(icone, { metade: 'metade', unidade_pequena: 'pequena' }[medida] ?? '');
}
