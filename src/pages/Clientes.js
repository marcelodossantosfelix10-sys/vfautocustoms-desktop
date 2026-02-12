import React, { useEffect, useState } from 'react';

export default function Clientes() {
  const [clientes, setClientes] = useState([]);

  useEffect(() => {
    const dados = localStorage.getItem('orcamentos');
    if (dados) {
      const orcamentos = JSON.parse(dados);

      const listaClientes = [
        ...new Set(orcamentos.map(o => o.cliente))
      ];

      setClientes(listaClientes);
    }
  }, []);

  return (
    <div>
      <h2>Clientes Ativos</h2>

      {clientes.length === 0 && <p>Nenhum cliente cadastrado</p>}

      <ul>
        {clientes.map((cliente, index) => (
          <li key={index}>{cliente}</li>
        ))}
      </ul>
    </div>
  );
}
