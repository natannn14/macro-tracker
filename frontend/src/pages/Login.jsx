import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, senha);
      navigate('/dashboard');
    } catch (err) {
      alert('Falha no login');
    }
  };

  return (
    <div className="container">
      <div className="glass-panel" style={{ maxWidth: '400px', margin: '0 auto', marginTop: '10vh' }}>
        <h2>Login</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          <input 
            type="email" 
            placeholder="Email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: '0.8rem', borderRadius: '4px', border: 'none' }}
          />
          <input 
            type="password" 
            placeholder="Senha" 
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            style={{ padding: '0.8rem', borderRadius: '4px', border: 'none' }}
          />
          <button type="submit" style={{ padding: '1rem', background: 'var(--primary)', border: 'none', borderRadius: '4px', color: '#000', fontWeight: 'bold', cursor: 'pointer' }}>
            ENTRAR
          </button>
        </form>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          Não tem conta? <Link to="/register" style={{ color: 'var(--primary)' }}>Registre-se</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
