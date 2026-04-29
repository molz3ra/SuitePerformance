"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

export default function SimuladorPage() {
  const [orcamento, setOrcamento] = useState<number>(1000);
  const [cpc, setCpc] = useState<number>(1.50);
  const [taxaConversao, setTaxaConversao] = useState<number>(2.0);
  const [ticketMedio, setTicketMedio] = useState<number>(197.0);

  const cliques = orcamento / (cpc || 1);
  const vendas = cliques * ((taxaConversao || 0) / 100);
  const faturamento = vendas * (ticketMedio || 0);
  const lucro = faturamento - orcamento;
  const cpa = vendas > 0 ? orcamento / vendas : 0;
  const roi = orcamento > 0 ? (lucro / orcamento) * 100 : 0;

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  };

  // Extraímos a função do Tooltip para isolar a regra do TypeScript/ESLint
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const formatadorTooltip = (value: any) => formatarMoeda(Number(value));

  // Dados dinâmicos para alimentar o gráfico
  const dadosGrafico = [
    {
      name: "Projeção Financeira",
      Investimento: orcamento,
      Faturamento: Number(faturamento.toFixed(2)),
      Lucro: Number(lucro.toFixed(2)),
    }
  ];

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto mt-6">
        <h1 className="text-4xl font-bold tracking-tight mb-2 text-gray-900 dark:text-white">
          Simulador de ROI e Metas
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
          Projete os resultados financeiros das suas campanhas baseados nas métricas atuais da Landing Page.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Coluna da Esquerda: Inputs (Formulário) */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 lg:col-span-1 h-fit">
            <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-200">Parâmetros</h2>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Orçamento (R$)
                </label>
                <input
                  type="number"
                  value={orcamento}
                  onChange={(e) => setOrcamento(Number(e.target.value))}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Custo por Clique (CPC)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={cpc}
                  onChange={(e) => setCpc(Number(e.target.value))}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Conversão da Página (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={taxaConversao}
                  onChange={(e) => setTaxaConversao(Number(e.target.value))}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ticket Médio
                </label>
                <input
                  type="number"
                  value={ticketMedio}
                  onChange={(e) => setTicketMedio(Number(e.target.value))}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Coluna da Direita: Dashboard e Gráficos */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Cards Superiores */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800">
                <p className="text-sm font-semibold text-gray-500 uppercase">Visitas</p>
                <p className="text-3xl font-black text-gray-800 dark:text-white mt-2">{Math.floor(cliques)}</p>
              </div>

              <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800">
                <p className="text-sm font-semibold text-gray-500 uppercase">Vendas</p>
                <p className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-2">{Math.floor(vendas)}</p>
              </div>

              <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800">
                <p className="text-sm font-semibold text-gray-500 uppercase">CPA Atual</p>
                <p className={`text-3xl font-black mt-2 ${cpa > ticketMedio ? 'text-red-500' : 'text-green-500'}`}>
                  {formatarMoeda(cpa)}
                </p>
              </div>
            </div>

            {/* Card de Lucro Focado */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
              <div>
                <p className="text-sm font-semibold text-green-700 dark:text-green-400 uppercase tracking-wider">Lucro Líquido</p>
                <p className="text-4xl font-black text-green-600 dark:text-green-500 mt-2">{formatarMoeda(lucro)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-green-700 dark:text-green-400 uppercase tracking-wider">ROI</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-500 mt-2">{roi.toFixed(2)}%</p>
              </div>
            </div>

            {/* Gráfico Recharts */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 w-full h-[350px]">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-6">Comparativo Financeiro</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dadosGrafico} margin={{ top: 0, right: 0, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" opacity={0.2} />
                  <XAxis dataKey="name" stroke="#6B7280" />
                  <YAxis stroke="#6B7280" tickFormatter={(value) => `R$ ${value}`} />
                  <Tooltip 
                    formatter={formatadorTooltip}
                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#fff', borderRadius: '8px' }}
                    itemStyle={{ color: '#E5E7EB' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="Investimento" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Faturamento" fill="#10B981" radius={[4, 4, 0, 0]} />
                  {lucro > 0 && <Bar dataKey="Lucro" fill="#059669" radius={[4, 4, 0, 0]} />}
                </BarChart>
              </ResponsiveContainer>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}