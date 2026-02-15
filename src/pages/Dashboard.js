import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function Dashboard() {

  const [dados, setDados] = useState(null);

  function toNumber(valor) {
    if (!valor) return 0;
    return parseFloat(String(valor).replace(",", ".")) || 0;
  }

  useEffect(() => {

    const orcamentos = JSON.parse(localStorage.getItem('orcamentos')) || [];
    const despesas = JSON.parse(localStorage.getItem('despesas')) || [];

    const mapa = {};

    orcamentos.forEach(o => {
      const data = new Date(o.data);
      const chave = `${data.getFullYear()}-${data.getMonth()}`;
      if (!mapa[chave]) mapa[chave] = { servicos: 0, despesas: 0 };
      mapa[chave].servicos += toNumber(o.valor);
    });

    despesas.forEach(d => {
      const data = new Date(d.data);
      const chave = `${data.getFullYear()}-${data.getMonth()}`;
      if (!mapa[chave]) mapa[chave] = { servicos: 0, despesas: 0 };
      mapa[chave].despesas += toNumber(d.valor);
    });

    const labels = [];
    const servicosData = [];
    const despesasData = [];
    const lucroData = [];

    Object.keys(mapa).sort().forEach(chave => {
      const [ano, mes] = chave.split('-');

      labels.push(new Date(ano, mes).toLocaleString('pt-BR', {
        month: 'short',
        year: 'numeric'
      }));

      const serv = mapa[chave].servicos;
      const desp = mapa[chave].despesas;

      servicosData.push(serv);
      despesasData.push(desp);
      lucroData.push(serv - desp);
    });

    setDados({
      labels,
      datasets: [
        {
          label: 'Serviços',
          data: servicosData,
          backgroundColor: 'blue'
        },
        {
          label: 'Despesas',
          data: despesasData,
          backgroundColor: 'red'
        },
        {
          label: 'Lucro',
          data: lucroData,
          backgroundColor: 'green'
        }
      ]
    });

  }, []);

  if (!dados) return <div>Carregando...</div>;

  return (
    <div className="container">
      <h2>Dashboard Financeiro</h2>
      <Bar data={dados} />
    </div>
  );
}
