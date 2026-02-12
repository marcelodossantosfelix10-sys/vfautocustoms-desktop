import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [usuario, setUsuario] = useState('');
  const [senha, setSenha] = useState('');

  function entrar() {
    if (usuario === 'admin' && senha === '1234') {
      localStorage.setItem('logado', 'true');
      onLogin();
    } else {
      alert('Usuário ou senha inválidos');
    }
  }

  return (
    <div style={styles.container}>
      {/* FUNDO COM LOGO OPACA */}
      <div style={styles.background}></div>

      {/* CARD LOGIN */}
      <div style={styles.card}>
        <img src="/logo.jpg" alt="VF Auto Customs" style={styles.logo} />

        <h2 style={{ color: '#fff', marginBottom: 20 }}>
          Acesso ao Sistema
        </h2>

        <input
          style={styles.input}
          placeholder="Usuário"
          value={usuario}
          onChange={e => setUsuario(e.target.value)}
        />

        <input
          style={styles.input}
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={e => setSenha(e.target.value)}
        />

        <button style={styles.button} onClick={entrar}>
          Entrar
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: '100vh',
    width: '100vw',
    position: 'relative',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  background: {
    position: 'absolute',
    inset: 0,
    backgroundImage: 'url("/logo.jpg")',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    backgroundSize: 'contain',
    opacity: 0.1
  },
  card: {
    zIndex: 2,
    background: '#111',
    padding: 40,
    borderRadius: 12,
    width: 360,
    textAlign: 'center',
    boxShadow: '0 0 25px rgba(255,0,0,0.4)'
  },
  logo: {
    width: 140,
    marginBottom: 20
  },
  input: {
    width: '100%',
    padding: 12,
    marginBottom: 12,
    borderRadius: 6,
    border: 'none',
    outline: 'none'
  },
  button: {
    width: '100%',
    padding: 14,
    background: '#d10000',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: 16
  }
};
