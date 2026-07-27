import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const Register = () => {
  const location = useLocation();
  const prefillEmail = location.state?.prefillEmail || '';

  const [formData, setFormData] = useState({
    nome: '', email: prefillEmail, senha: '', peso: '', altura: '', objetivo: 4
  });
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register({
        ...formData,
        peso: parseFloat(formData.peso),
        altura: parseFloat(formData.altura),
        objetivo: parseInt(formData.objetivo, 10)
      });
      navigate('/dashboard');
    } catch (err) {
      alert('Falha no registro');
    }
  };

  return (
    <div className="container">
      <div className="glass-panel" style={{ maxWidth: '400px', margin: '0 auto', marginTop: '5vh' }}>
        <h2>Cadastro de Caçador</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <input name="nome" placeholder="Nome" onChange={handleChange} required style={{ padding: '0.8rem' }} />
          <input name="email" type="email" placeholder="Email" value={formData.email} onChange={handleChange} required style={{ padding: '0.8rem' }} />
          <input name="senha" type="password" placeholder="Senha" onChange={handleChange} required style={{ padding: '0.8rem' }} />
          <input name="peso" type="number" step="0.1" placeholder="Peso (kg)" onChange={handleChange} required style={{ padding: '0.8rem' }} />
          <input name="altura" type="number" step="0.01" placeholder="Altura (m)" onChange={handleChange} required style={{ padding: '0.8rem' }} />
          
          <select name="objetivo" onChange={handleChange} style={{ padding: '0.8rem' }}>
            <option value="4">Manutenção (4)</option>
            <option value="1">Cutting Agressivo (1)</option>
            <option value="7">Bulking Agressivo (7)</option>
          </select>

          <button type="submit" style={{ padding: '1rem', background: 'var(--accent)', border: 'none', borderRadius: '4px', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>
            DESPERTAR
          </button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          Já tem conta? <Link to="/login" style={{ color: 'var(--primary)' }}>Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
