import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  const handleStart = (e) => {
    e.preventDefault();
    // Passa o email digitado via state pro form de registro para diminuir fricção
    navigate('/register', { state: { prefillEmail: email } });
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      textAlign: 'center',
      padding: '2rem'
    }}>
      
      <div style={{ maxWidth: '800px', width: '100%' }}>
        <h1 style={{ 
          fontSize: '4rem', 
          lineHeight: '1.1', 
          marginBottom: '1.5rem',
          textShadow: '0 0 40px rgba(0, 210, 255, 0.4)'
        }}>
          Transforme Sua Disciplina em <span style={{ color: 'var(--accent)' }}>Poder Absoluto</span>.
        </h1>
        
        <p style={{ 
          fontSize: '1.25rem', 
          color: 'var(--text-muted)', 
          marginBottom: '3rem',
          maxWidth: '600px',
          margin: '0 auto 3rem'
        }}>
          A consistência é o maior desafio. O Macro Tracker gamifica sua rotina e te transforma na elite. Desperte como um Caçador hoje.
        </p>

        <form 
          onSubmit={handleStart} 
          className="glass-panel" 
          style={{ 
            display: 'flex', 
            gap: '0.5rem', 
            padding: '0.5rem',
            maxWidth: '500px',
            margin: '0 auto',
            borderRadius: '50px'
          }}
        >
          <input 
            type="email" 
            placeholder="Seu melhor e-mail..." 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ 
              flex: 1, 
              padding: '1rem 1.5rem', 
              border: 'none', 
              background: 'transparent',
              color: 'var(--text-main)',
              fontSize: '1.1rem',
              outline: 'none'
            }} 
          />
          <button 
            type="submit" 
            style={{ 
              padding: '1rem 2rem', 
              background: 'var(--primary)', 
              border: 'none', 
              borderRadius: '40px', 
              color: '#000', 
              fontWeight: '800', 
              fontSize: '1.1rem',
              cursor: 'pointer',
              textTransform: 'uppercase',
              boxShadow: '0 0 20px rgba(0, 210, 255, 0.4)'
            }}
          >
            Começar
          </button>
        </form>

        <div style={{ marginTop: '4rem', display: 'flex', justifyContent: 'center', gap: '3rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          <div>
            <strong style={{ color: 'var(--text-main)', fontSize: '1.2rem', display: 'block' }}>+10.000</strong>
            Caçadores Ativos
          </div>
          <div>
            <strong style={{ color: 'var(--text-main)', fontSize: '1.2rem', display: 'block' }}>100%</strong>
            Foco em Resultados
          </div>
          <div>
            <strong style={{ color: 'var(--text-main)', fontSize: '1.2rem', display: 'block' }}>Zero</strong>
            Desculpas
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
