import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function Dashboard() {
  const [totalServicos, setTotalServicos] = useState(0);
  const [totalDespesas, setTotalDespesas] = useState(0);
  const [lucro, setLucro] = useState(0);

  useEffect(() => {
    const orcamentos = JSON.parse(localStorage.getItem('orcamentos')) || [];
    const despesas = JSON.parse(localStorage.getItem('despesas')) || [];

    const somaServicos = orcamentos.reduce(
      (s, o) => s + Number(o.valor || 0),
      0
    );

    const somaDespesas = despesas.reduce(
      (s, d) => s + Number(d || 0),
      0
    );

    setTotalServicos(somaServicos);
    setTotalDespesas(somaDespesas);
    setLucro(somaServicos - somaDespesas);
  }, []);

  const data = {
    labels: ['Financeiro Mensal'],
    datasets: [
      {
        label: 'Serviços (R$)',
        data: [totalServicos],
        backgroundColor: 'rgba(0, 200, 83, 0.7)',   // VERDE
        borderColor: 'rgb(0, 200, 83)',
        borderWidth: 2
      },
      {
        label: 'Despesas (R$)',
        data: [totalDespesas],
        backgroundColor: 'rgba(213, 0, 0, 0.7)',   // VERMELHO
        borderColor: 'rgb(213, 0, 0)',
        borderWidth: 2
      },
      {
        label: 'Lucro (R$)',
        data: [lucro],
        backgroundColor: 'rgba(41, 98, 255, 0.7)', // AZUL
        borderColor: 'rgb(41, 98, 255)',
        borderWidth: 2
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 14
          }
        }
      },
      title: {
        display: true,
        text: 'Dashboard Financeiro - VF Auto Customs',
        font: {
          size: 18
        }
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: R$ ${context.raw.toFixed(2)}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: value => `R$ ${value}`
        }
      }
    }
  };

  return (
    <div className="card">
      <h2>Dashboard Financeiro</h2>

      <p><strong>Total de Serviços:</strong> R$ {totalServicos.toFixed(2)}</p>
      <p><strong>Total de Despesas:</strong> R$ {totalDespesas.toFixed(2)}</p>
      <p><strong>Lucro Mensal:</strong> R$ {lucro.toFixed(2)}</p>

      <div style={{ marginTop: 30 }}>
        <Bar data={data} options={options} />
      </div>
    </div>
  );
}
