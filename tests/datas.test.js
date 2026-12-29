import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { diaDaSemana, diaLocal, diasEntre, somarDias } from '../frontend/regras/datas.js';

// O bug das 21h só aparece no fuso do Brasil, então os testes rodam nele em qualquer computador.
process.env.TZ = 'America/Sao_Paulo';

describe('datas', () => {
    test('o dia vira à meia-noite do Brasil, não às 21h', () => {
        assert.equal(diaLocal(new Date('2026-12-10T20:59:00-03:00')), '2026-12-10');
        assert.equal(diaLocal(new Date('2026-12-10T21:01:00-03:00')), '2026-12-10');
        assert.equal(diaLocal(new Date('2026-12-10T23:59:59-03:00')), '2026-12-10');
        assert.equal(diaLocal(new Date('2026-12-11T00:00:00-03:00')), '2026-12-11');
    });

    test('contas atravessam mês, ano e ano bissexto', () => {
        assert.equal(somarDias('2026-12-10', -1), '2026-12-09');
        assert.equal(somarDias('2027-01-01', -1), '2026-12-31');
        assert.equal(somarDias('2028-02-28', 1), '2028-02-29');
        assert.equal(diasEntre('2026-12-31', '2027-01-01'), 1);
        assert.equal(diasEntre('2026-12-13', '2026-12-10'), -3);
    });

    test('semana começa na segunda', () => {
        assert.equal(diaDaSemana('2026-12-07'), 0);
        assert.equal(diaDaSemana('2026-12-13'), 6);
    });
});
