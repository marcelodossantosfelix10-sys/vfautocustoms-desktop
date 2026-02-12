import React, { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import logo from '../assets/logo.jpg';

export default function Orcamentos() {
  const [cliente, setCliente] = useState('');
  const [valorServico, setValorServico] = useState('');
  const [descricaoServico, setDescricaoServico] = useState('');
  const [despesa, setDespesa] = useState('');

  const [orcamentos, setOrcamentos] = useState([]);
  const [despesas, setDespesas] = useState([]);
  const [lucro, setLucro] = useState(null);

  // 🔄 CARREGAR DADOS
  useEffect(() => {
    setOrcamentos(JSON.parse(localStorage.getItem('orcamentos')) || []);
    setDespesas(JSON.parse(localStorage.getItem('despesas')) || []);
  }, []);

  // 💾 SALVAR ORÇAMENTO
  function salvarOrcamento() {
    if (!cliente || !valorServico || !descricaoServico) {
      alert('Preencha todos os campos');
      return;
    }

    const novo = {
      cliente,
      descricao: descricaoServico,
      valor: Number(valorServico),
      data: new Date().toISOString()
    };

    const lista = [...orcamentos, novo];
    setOrcamentos(lista);
    localStorage.setItem('orcamentos', JSON.stringify(lista));

    setCliente('');
    setDescricaoServico('');
    setValorServico('');
  }

  // ❌ EXCLUIR
  function excluirOrcamento(index) {
    if (!window.confirm('Deseja excluir este orçamento?')) return;

    const lista = orcamentos.filter((_, i) => i !== index);
    setOrcamentos(lista);
    localStorage.setItem('orcamentos', JSON.stringify(lista));
  }

  // ➕ DESPESA
  function adicionarDespesa() {
    if (!despesa) {
      alert('Informe a despesa');
      return;
    }

    const lista = [...despesas, Number(despesa)];
    setDespesas(lista);
    localStorage.setItem('despesas', JSON.stringify(lista));
    setDespesa('');
  }

  // 📊 LUCRO MENSAL (CORRETO)
  function calcularLucroMensal() {
    const agora = new Date();
    const mesAtual = agora.getMonth();
    const anoAtual = agora.getFullYear();

    const orcamentosDoMes = orcamentos.filter(o => {
      const data = new Date(o.data);
      return (
        data.getMonth() === mesAtual &&
        data.getFullYear() === anoAtual
      );
    });

    const totalServicos = orcamentosDoMes.reduce(
      (soma, o) => soma + o.valor,
      0
    );

    const totalDespesas = despesas.reduce(
      (soma, d) => soma + d,
      0
    );

    setLucro(totalServicos - totalDespesas);
  }

  // 🧾 PDF PROFISSIONAL
  function gerarRecibo(o) {
    const pdf = new jsPDF();

    pdf.addImage(logo, 'JPEG', 15, 10, 40, 30);

    pdf.setFontSize(18);
    pdf.text('RECIBO DE SERVIÇO', 105, 25, { align: 'center' });

    pdf.line(15, 45, 195, 45);

    pdf.setFontSize(12);
    pdf.text(`Empresa: VF Auto Customs`, 20, 60);
    pdf.text(`Cliente: ${o.cliente}`, 20, 70);
    pdf.text(`Data: ${new Date(o.data).toLocaleDateString()}`, 20, 80);
    pdf.text(`Valor: R$ ${o.valor.toFixed(2)}`, 20, 90);

    pdf.setFontSize(11);
    pdf.text('Descrição do serviço:', 20, 105);
    pdf.text(o.descricao, 20, 115, { maxWidth: 170 });

    pdf.line(20, 160, 90, 160);
    pdf.text('Assinatura Responsável', 20, 165);

    pdf.line(120, 160, 190, 160);
    pdf.text('Assinatura Cliente', 120, 165);

    pdf.setFontSize(10);
    pdf.text(
      'VF Auto Customs - Qualidade e Excelência',
      105,
      285,
      { align: 'center' }
    );

    pdf.save(`recibo_${o.cliente}.pdf`);
  }

  // 🚪 SAIR
  function sair() {
    if (!window.confirm('Deseja sair do sistema?')) return;
    localStorage.removeItem('logado');
    window.location.reload();
  }

  return (
    <div className="background">
      <div className="overlay">
        <div className="container">

          <div style={{ textAlign: 'right' }}>
            <button className="btn-danger" onClick={sair}>Sair</button>
          </div>

          {/* NOVO ORÇAMENTO */}
          <div className="card">
            <h2>Novo Orçamento</h2>

            <input
              placeholder="Cliente"
              value={cliente}
              onChange={e => setCliente(e.target.value)}
            />

            <textarea
              placeholder="Descrição do serviço"
              value={descricaoServico}
              onChange={e => setDescricaoServico(e.target.value)}
              rows="4"
            />

            <input
              placeholder="Valor do Serviço"
              type="number"
              value={valorServico}
              onChange={e => setValorServico(e.target.value)}
            />

            <button className="btn-primary" onClick={salvarOrcamento}>
              Salvar Orçamento
            </button>
          </div>

          {/* LISTA */}
          <div className="card">
            <h2>Orçamentos</h2>

            {orcamentos.map((o, i) => (
              <div key={i} className="orcamento-item">
                <strong>{o.cliente}</strong> — R$ {o.valor.toFixed(2)}
                <br />
                <small>{o.descricao}</small>
                <br />
                <button className="btn-success" onClick={() => gerarRecibo(o)}>
                  Recibo PDF
                </button>
                <button className="btn-danger" onClick={() => excluirOrcamento(i)}>
                  Excluir
                </button>
              </div>
            ))}
          </div>

          {/* DESPESAS */}
          <div className="card">
            <h2>Financeiro</h2>

            <input
              placeholder="Despesa"
              type="number"
              value={despesa}
              onChange={e => setDespesa(e.target.value)}
            />

            <button className="btn-warning" onClick={adicionarDespesa}>
              Adicionar Despesa
            </button>

            <hr />

            <button className="btn-success" onClick={calcularLucroMensal}>
              Calcular Lucro Mensal
            </button>

            {lucro !== null && (
              <h3>
                Lucro de {new Date().toLocaleString('pt-BR', { month: 'long' })}:  
                <br />
                R$ {lucro.toFixed(2)}
              </h3>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
