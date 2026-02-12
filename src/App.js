import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Orcamentos from './pages/Orcamentos';
import Dashboard from './pages/Dashboard';

function App() {
  const [logado, setLogado] = useState(false);
  const [pagina, setPagina] = useState('orcamentos');

  // 🔐 VERIFICA LOGIN
  useEffect(() => {
    const status = localStorage.getItem('logado');
    if (status === 'true') {
      setLogado(true);
    }
  }, []);

  // 🚪 LOGOUT
  function sair() {
    if (!window.confirm('Deseja sair do sistema?')) return;
    localStorage.removeItem('logado');
    setLogado(false);
  }

  // 🔑 SE NÃO ESTIVER LOGADO → LOGIN
  if (!logado) {
    return <Login onLogin={() => setLogado(true)} />;
  }

  // 🧾 SISTEMA PRINCIPAL
  return (
    <div className="background">
      <div className="overlay">
        <div className="container">

          {/* MENU SUPERIOR */}
          <div style={{ marginBottom: 20, textAlign: 'center' }}>
            <button
              className="btn-primary"
              onClick={() => setPagina('orcamentos')}
              style={{ marginRight: 10 }}
            >
              Orçamentos
            </button>

            <button
              className="btn-success"
              onClick={() => setPagina('dashboard')}
              style={{ marginRight: 10 }}
            >
              Dashboard
            </button>

            <button
              className="btn-danger"
              onClick={sair}
            >
              Sair
            </button>
          </div>

          {/* PÁGINAS */}
          {pagina === 'orcamentos' && <Orcamentos />}
          {pagina === 'dashboard' && <Dashboard />}

        </div>
      </div>
    </div>
  );
}

export default App;
