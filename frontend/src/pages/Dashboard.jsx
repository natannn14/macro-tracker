import React, { useEffect, useState } from 'react';
import { getHunterStatus, registrarRefeicao, resetDiario } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [hunter, setHunter] = useState(null);
  const { logout } = useAuth();
  
  const [refNome, setRefNome] = useState('');
  const [refProt, setRefProt] = useState('');
  const [refCarbo, setRefCarbo] = useState('');
  const [refGord, setRefGord] = useState('');

  const carregarStatus = async () => {
    try {
      const { data } = await getHunterStatus();
      setHunter(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    // Tenta fazer o reset diário sempre que o dashboard abre
    resetDiario().then(() => carregarStatus());
  }, []);

  const handleAddRefeicao = async (e) => {
    e.preventDefault();
    try {
      await registrarRefeicao({
        nome: refNome,
        proteina: parseFloat(refProt) || 0,
        carboidrato: parseFloat(refCarbo) || 0,
        gordura: parseFloat(refGord) || 0
      });
      setRefNome(''); setRefProt(''); setRefCarbo(''); setRefGord('');
      carregarStatus();
    } catch (err) {
      alert('Erro ao registrar refeição');
    }
  };

  if (!hunter) return <div className="container">Carregando status do Caçador...</div>;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Sistema <span style={{ color: 'var(--primary)' }}>Macro Tracker</span></h1>
        <button onClick={logout} style={{ padding: '0.5rem 1rem', background: 'transparent', border: '1px solid var(--accent)', color: 'var(--accent)', borderRadius: '4px', cursor: 'pointer' }}>Sair</button>
      </div>

      <div className="glass-panel" style={{ marginTop: '2rem', display: 'flex', gap: '2rem' }}>
        <div style={{ flex: 1 }}>
          <h2>{hunter.nome}</h2>
          <p style={{ color: 'var(--text-muted)' }}>{hunter.titulo} | Nível {hunter.nivel}</p>
          <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(0,0,0,0.3)', borderRadius: '8px' }}>
            <p><strong>Rank:</strong> <span style={{ color: 'var(--accent)' }}>{hunter.rank}</span></p>
            <p><strong>Forma:</strong> {hunter.forma}</p>
            <p><strong>Streak:</strong> {hunter.streakAtual} dias</p>
            <p><strong>XP Total:</strong> {hunter.xpTotal}</p>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <h3>Progresso Diário</h3>
          <p>Proteína: {hunter.protConsumida.toFixed(1)} / {hunter.metaProteina.toFixed(1)} g</p>
          <p>Carboidrato: {hunter.carboConsumido.toFixed(1)} / {hunter.metaCarbo.toFixed(1)} g</p>
          <p>Gordura: {hunter.gorduraConsumida.toFixed(1)} / {hunter.metaGordura.toFixed(1)} g</p>
          <p>Calorias: {hunter.caloriasTotaisConsumidas.toFixed(0)} / {hunter.caloriasTotaisMeta.toFixed(0)} kcal</p>
        </div>
      </div>

      <div className="glass-panel" style={{ marginTop: '2rem' }}>
        <h3>Registrar Refeição</h3>
        <form onSubmit={handleAddRefeicao} style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <input placeholder="Nome (Ex: Almoço)" value={refNome} onChange={(e) => setRefNome(e.target.value)} required style={{ flex: 2, padding: '0.8rem' }} />
          <input type="number" step="0.1" placeholder="Prot (g)" value={refProt} onChange={(e) => setRefProt(e.target.value)} required style={{ flex: 1, padding: '0.8rem' }} />
          <input type="number" step="0.1" placeholder="Carbo (g)" value={refCarbo} onChange={(e) => setRefCarbo(e.target.value)} required style={{ flex: 1, padding: '0.8rem' }} />
          <input type="number" step="0.1" placeholder="Gord (g)" value={refGord} onChange={(e) => setRefGord(e.target.value)} required style={{ flex: 1, padding: '0.8rem' }} />
          <button type="submit" style={{ flex: 1, background: 'var(--primary)', border: 'none', color: '#000', fontWeight: 'bold', cursor: 'pointer', borderRadius: '4px' }}>Adicionar</button>
        </form>
      </div>
    </div>
  );
};

export default Dashboard;
