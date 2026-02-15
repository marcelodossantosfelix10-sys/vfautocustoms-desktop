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
  const [historico, setHistorico] = useState([]);

  function toNumber(valor) {
    if (!valor) return 0;
    return parseFloat(String(valor).replace(",", ".")) || 0;
  }

  useEffect(() => {
    setOrcamentos(JSON.parse(localStorage.getItem('orcamentos')) || []);
    setDespesas(JSON.parse(localStorage.getItem('despesas')) || []);
  }, []);

  function salvarOrcamento() {
    if (!cliente || !valorServico || !descricaoServico) {
      alert('Preencha todos os campos');
      return;
    }

    const novo = {
      cliente,
      descricao: descricaoServico,
      valor: toNumber(valorServico),
      data: new Date().toISOString()
    };

    const lista = [...orcamentos, novo];
    setOrcamentos(lista);
    localStorage.setItem('orcamentos', JSON.stringify(lista));

    setCliente('');
    setDescricaoServico('');
    setValorServico('');
  }

  function excluirOrcamento(index) {
    if (!window.confirm('Deseja excluir este orçamento?')) return;

    const lista = orcamentos.filter((_, i) => i !== index);
    setOrcamentos(lista);
    localStorage.setItem('orcamentos', JSON.stringify(lista));
  }

  function adicionarDespesa() {
    if (!despesa) {
      alert('Informe a despesa');
      return;
    }

    const novaDespesa = {
      valor: toNumber(despesa),
      data: new Date().toISOString()
    };

    const lista = [...despesas, novaDespesa];
    setDespesas(lista);
    localStorage.setItem('despesas', JSON.stringify(lista));
    setDespesa('');
  }

  function calcularLucroMensal() {
    const agora = new Date();
    const mesAtual = agora.getMonth();
    const anoAtual = agora.getFullYear();

    const totalServicos = orcamentos
      .filter(o => {
        const data = new Date(o.data);
        return data.getMonth() === mesAtual && data.getFullYear() === anoAtual;
      })
      .reduce((soma, o) => soma + toNumber(o.valor), 0);

    const totalDespesas = despesas
      .filter(d => {
        const data = new Date(d.data);
        return data.getMonth() === mesAtual && data.getFullYear() === anoAtual;
      })
      .reduce((soma, d) => soma + toNumber(d.valor), 0);

    setLucro(totalServicos - totalDespesas);
  }

  function calcularHistorico() {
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

    const resultado = Object.keys(mapa)
      .sort()
      .map(chave => {
        const [ano, mes] = chave.split('-');
        return {
          mes: new Date(ano, mes).toLocaleString('pt-BR', {
            month: 'long',
            year: 'numeric'
          }),
          lucro: mapa[chave].servicos - mapa[chave].despesas
        };
      });

    setHistorico(resultado.reverse());
  }

  function gerarRecibo(o) {
    const pdf = new jsPDF();

    pdf.addImage(logo, 'JPEG', 15, 10, 40, 30);
    pdf.setFontSize(18);
    pdf.text('ORDEM DE SERVIÇO', 105, 25, { align: 'center' });

    pdf.line(15, 45, 195, 45);

    pdf.text(`Cliente: ${o.cliente}`, 20, 60);
    pdf.text(`Data: ${new Date(o.data).toLocaleDateString()}`, 20, 70);
    pdf.text(`Valor: R$ ${toNumber(o.valor).toFixed(2)}`, 20, 80);

    pdf.text('Descrição:', 20, 95);
    pdf.text(o.descricao, 20, 105, { maxWidth: 170 });

    pdf.line(20, 170, 90, 170);
    pdf.text('Assinatura Prestador', 20, 178);

    pdf.line(120, 170, 190, 170);
    pdf.text('Assinatura Cliente', 120, 178);

    pdf.save(`ordem_servico_${o.cliente}.pdf`);
  }

  function sair() {
    if (!window.confirm('Deseja sair do sistema?')) return;
    localStorage.removeItem('logado');
    window.location.reload();
  }

  return (
    <div className="container">

      <div style={{ textAlign: 'right' }}>
        <button className="btn-danger" onClick={sair}>Sair</button>
      </div>

      <div className="card">
        <h2>Novo Orçamento</h2>

        <input placeholder="Cliente" value={cliente} onChange={e => setCliente(e.target.value)} />
        <textarea placeholder="Descrição" value={descricaoServico} onChange={e => setDescricaoServico(e.target.value)} />
        <input type="number" placeholder="Valor" value={valorServico} onChange={e => setValorServico(e.target.value)} />

        <button className="btn-primary" onClick={salvarOrcamento}>Salvar</button>
      </div>

      <div className="card">
        <h2>Orçamentos</h2>

        {orcamentos.map((o, i) => (
          <div key={i}>
            <strong>{o.cliente}</strong> — R$ {toNumber(o.valor).toFixed(2)}
            <br />
            <button className="btn-success" onClick={() => gerarRecibo(o)}>Ordem PDF</button>
            <button className="btn-danger" onClick={() => excluirOrcamento(i)}>Excluir</button>
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Financeiro</h2>

        <input type="number" placeholder="Despesa" value={despesa} onChange={e => setDespesa(e.target.value)} />
        <button className="btn-warning" onClick={adicionarDespesa}>Adicionar</button>

        <hr />

        <button className="btn-success" onClick={calcularLucroMensal}>Lucro do Mês</button>

        {lucro !== null && (
          <h3>Lucro Atual: R$ {lucro.toFixed(2)}</h3>
        )}

        <hr />

        <button className="btn-primary" onClick={calcularHistorico}>Histórico</button>

        {historico.map((h, i) => (
          <div key={i}>
            <strong>{h.mes}</strong> — R$ {h.lucro.toFixed(2)}
          </div>
        ))}
      </div>

    </div>
  );
}
