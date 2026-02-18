// ...existing code...
import React, { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import logo from '../assets/logo.jpg';

export default function Orcamentos() {

  const [cliente, setCliente] = useState('');
  const [valorServico, setValorServico] = useState('');
  const [descricaoServico, setDescricaoServico] = useState('');

  const [descricaoDespesa, setDescricaoDespesa] = useState('');
  const [valorDespesa, setValorDespesa] = useState('');

  const [orcamentos, setOrcamentos] = useState([]);
  const [despesas, setDespesas] = useState([]);

  const [lucro, setLucro] = useState(null);
  const [historico, setHistorico] = useState([]);

  function toNumber(valor) {
    if (valor === null || valor === undefined || String(valor).trim() === '') return 0;
    return parseFloat(String(valor).replace(",", ".")) || 0;
  }

  useEffect(() => {
    // carregar orçamentos e despesas com tratamento de JSON inválido
    try {
      const savedOrc = localStorage.getItem('orcamentos');
      const savedDesp = localStorage.getItem('despesas');

      setOrcamentos(savedOrc ? JSON.parse(savedOrc) : []);
      setDespesas(savedDesp ? JSON.parse(savedDesp) : []);
    } catch (e) {
      console.error('Erro ao ler localStorage:', e);
      setOrcamentos([]);
      setDespesas([]);
    }
  }, []);

  // ================================
  // SALVAR ORÇAMENTO
  // ================================
  function salvarOrcamento() {
    if (!cliente || String(cliente).trim() === '' || !descricaoServico || String(descricaoServico).trim() === '' || String(valorServico).trim() === '') {
      alert('Preencha todos os campos');
      return;
    }

    const novo = {
      cliente: String(cliente).trim(),
      descricao: String(descricaoServico).trim(),
      valor: toNumber(valorServico),
      data: new Date().toISOString()
    };

    // usar atualização funcional para evitar problemas de estado obsoleto
    setOrcamentos(prev => {
      const lista = [...prev, novo];
      try {
        localStorage.setItem('orcamentos', JSON.stringify(lista));
      } catch (e) {
        console.error('Erro salvando orçamentos:', e);
      }
      return lista;
    });

    setCliente('');
    setDescricaoServico('');
    setValorServico('');
  }

  function excluirOrcamento(index) {
    if (!window.confirm('Deseja excluir este orçamento?')) return;

    setOrcamentos(prev => {
      const lista = prev.filter((_, i) => i !== index);
      try {
        localStorage.setItem('orcamentos', JSON.stringify(lista));
      } catch (e) {
        console.error('Erro atualizando orçamentos:', e);
      }
      return lista;
    });
  }

  // ================================
  // ADICIONAR DESPESA COM DESCRIÇÃO
  // ================================
  function adicionarDespesa() {
    if (!descricaoDespesa || String(descricaoDespesa).trim() === '' || String(valorDespesa).trim() === '') {
      alert('Preencha descrição e valor da despesa');
      return;
    }

    const novaDespesa = {
      descricao: String(descricaoDespesa).trim(),
      valor: toNumber(valorDespesa),
      data: new Date().toISOString()
    };

    setDespesas(prev => {
      const lista = [...prev, novaDespesa];
      try {
        localStorage.setItem('despesas', JSON.stringify(lista));
      } catch (e) {
        console.error('Erro salvando despesas:', e);
      }
      return lista;
    });

    setDescricaoDespesa('');
    setValorDespesa('');
  }

  function excluirDespesa(index) {
    if (!window.confirm('Deseja excluir esta despesa?')) return;

    setDespesas(prev => {
      const lista = prev.filter((_, i) => i !== index);
      try {
        localStorage.setItem('despesas', JSON.stringify(lista));
      } catch (e) {
        console.error('Erro atualizando despesas:', e);
      }
      return lista;
    });
  }

  // ================================
  // CALCULAR LUCRO MENSAL
  // ================================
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

  // ================================
  // HISTÓRICO COMPLETO
  // ================================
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

    const resultado = Object.keys(mapa).map(chave => {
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

  // ================================
  // PDF PROFISSIONAL
  // ================================
  function gerarRecibo(o) {
    const pdf = new jsPDF();

    pdf.addImage(logo, 'JPEG', 15, 10, 40, 30);

    pdf.setFontSize(18);
    pdf.text('ORDEM DE SERVIÇO', 105, 25, { align: 'center' });

    pdf.line(15, 45, 195, 45);

    pdf.setFontSize(12);
    pdf.text(`Empresa: VF Auto Customs`, 20, 60);
    pdf.text(`Cliente: ${o.cliente}`, 20, 70);
    pdf.text(`Data: ${new Date(o.data).toLocaleDateString()}`, 20, 80);
    pdf.text(`Valor: R$ ${toNumber(o.valor).toFixed(2)}`, 20, 90);

    pdf.text('Descrição do Serviço:', 20, 105);
    pdf.text(o.descricao, 20, 115, { maxWidth: 170 });

    pdf.line(20, 170, 90, 170);
    pdf.text('Assinatura Cliente', 20, 175);

    pdf.line(120, 170, 190, 170);
    pdf.text('Assinatura Responsável', 120, 175);

    // nome de arquivo seguro
    const nomeClienteSeguro = String(o.cliente).replace(/[^a-z0-9_\-]/gi, '_').toLowerCase();
    pdf.save(`ordem_${nomeClienteSeguro}.pdf`);
  }

  // ================================
  // SAIR
  // ================================
  function sair() {
    if (!window.confirm('Deseja sair?')) return;
    localStorage.removeItem('logado');
    window.location.reload();
  }

  return (
    <div className="container">

      <div style={{ textAlign: 'right' }}>
        <button className="btn-danger" onClick={sair}>Sair</button>
      </div>

      {/* NOVO ORÇAMENTO */}
      <div className="card">
        <h2>Novo Orçamento</h2>

        <input placeholder="Cliente"
          value={cliente}
          onChange={e => setCliente(e.target.value)} />

        <textarea placeholder="Descrição do serviço"
          value={descricaoServico}
          onChange={e => setDescricaoServico(e.target.value)} />

        <input type="number" step="0.01"
          placeholder="Valor do serviço"
          value={valorServico}
          onChange={e => setValorServico(e.target.value)} />

        <button className="btn-primary" onClick={salvarOrcamento}>
          Salvar Orçamento
        </button>
      </div>

      {/* LISTA DE ORÇAMENTOS */}
      <div className="card">
        <h2>Orçamentos</h2>
        {orcamentos.length === 0 && <div>Nenhum orçamento salvo.</div>}
        {orcamentos.map((o, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <strong>{o.cliente}</strong> — R$ {toNumber(o.valor).toFixed(2)}
            <div>{o.descricao}</div>
            <div style={{ marginTop: 6 }}>
              <button className="btn-primary" onClick={() => gerarRecibo(o)}>Gerar Recibo</button>
              <button className="btn-danger" onClick={() => excluirOrcamento(i)} style={{ marginLeft: 8 }}>Excluir</button>
            </div>
          </div>
        ))}
      </div>

      {/* DESPESAS COM DESCRIÇÃO */}
      <div className="card">
        <h2>Adicionar Despesa</h2>

        <input placeholder="Descrição da despesa"
          value={descricaoDespesa}
          onChange={e => setDescricaoDespesa(e.target.value)} />

        <input type="number" step="0.01"
          placeholder="Valor"
          value={valorDespesa}
          onChange={e => setValorDespesa(e.target.value)} />

        <button className="btn-warning" onClick={adicionarDespesa}>
          Adicionar Despesa
        </button>

        <hr />

        {despesas.map((d, i) => (
          <div key={i}>
            {d.descricao} — R$ {toNumber(d.valor).toFixed(2)}
            <button className="btn-danger" onClick={() => excluirDespesa(i)}>
              Excluir
            </button>
          </div>
        ))}
      </div>

      {/* FINANCEIRO */}
      <div className="card">
        <h2>Financeiro</h2>

        <button className="btn-success" onClick={calcularLucroMensal}>
          Calcular Lucro do Mês
        </button>

        {lucro !== null && (
          <h3>Lucro Atual: R$ {lucro.toFixed(2)}</h3>
        )}

        <button className="btn-primary" onClick={calcularHistorico}>
          Gerar Histórico
        </button>

        {historico.map((h, i) => (
          <div key={i}>
            {h.mes} — R$ {h.lucro.toFixed(2)}
          </div>
        ))}
      </div>

    </div>
  );
}