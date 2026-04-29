"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";

interface AuditResult {
  url_analisada: string;
  score_final: number;
  metricas: {
    possui_h1: boolean;
    texto_h1: string | null;
    total_botoes: number;
    pixel_meta_ativo: boolean;
  };
  recomendacoes: string[];
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [error, setError] = useState("");
  
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Desabilitamos o alerta nesta linha pois essa renderização extra 
    // é tecnicamente obrigatória para o next-themes funcionar sem quebrar o layout
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao analisar o site.");
      }

      setResult(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Ocorreu um erro desconhecido.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8 flex flex-col items-center relative text-gray-900 dark:text-gray-100">
      
      {/* Botão de Toggle Dark Mode */}
      {mounted && (
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="absolute top-6 right-6 p-3 rounded-full bg-white dark:bg-gray-800 text-gray-800 dark:text-yellow-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition shadow-sm"
          title="Alternar Tema"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      )}

      {/* Cabeçalho */}
      <div className="max-w-3xl w-full text-center mt-12 mb-10">
        <h1 className="text-4xl font-bold tracking-tight mb-4 text-gray-900 dark:text-white">
          Auditor de Landing Pages
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Insira a URL da sua página e receba um diagnóstico técnico focado em conversão e tráfego pago.
        </p>
      </div>

      {/* Formulário */}
      <form onSubmit={handleAudit} className="max-w-2xl w-full flex gap-3 mb-12">
        <input
          type="url"
          placeholder="https://seusite.com.br"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 dark:bg-blue-500 text-white px-6 py-3 rounded-md font-medium hover:bg-blue-700 dark:hover:bg-blue-600 transition disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
        >
          {loading ? "Analisando..." : "Auditar Agora"}
        </button>
      </form>

      <div className="mb-12">
        <a href="/simulador" className="text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-2">
          📊 Acessar o Simulador de ROI e Campanhas &rarr;
        </a>
      </div>

      {/* Exibição de Erro */}
      {error && (
        <div className="max-w-2xl w-full bg-red-50 dark:bg-red-900/30 border-l-4 border-red-500 p-4 mb-8 rounded-md">
          <p className="text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Resultados da Auditoria */}
      {result && (
        <div className="max-w-2xl w-full bg-white dark:bg-gray-900 rounded-xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-800 transition-colors">
          <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">Nota de Conversão</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 truncate max-w-xs">{result.url_analisada}</p>
            </div>
            <div className={`text-4xl font-black ${result.score_final > 70 ? 'text-green-500 dark:text-green-400' : 'text-orange-500 dark:text-orange-400'}`}>
              {result.score_final}/100
            </div>
          </div>

          <div className="p-6">
            <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4 text-lg">Métricas Detectadas</h3>
            <ul className="space-y-3 mb-8">
              <li className="flex items-center gap-2">
                {result.metricas.possui_h1 ? "✅" : "❌"} 
                <span className="text-gray-700 dark:text-gray-300">Tag H1 (Título Principal): {result.metricas.possui_h1 ? "Encontrada" : "Ausente"}</span>
              </li>
              <li className="flex items-center gap-2">
                {result.metricas.total_botoes > 0 ? "✅" : "❌"} 
                <span className="text-gray-700 dark:text-gray-300">Call to Action (Botões): {result.metricas.total_botoes} encontrados</span>
              </li>
              <li className="flex items-center gap-2">
                {result.metricas.pixel_meta_ativo ? "✅" : "❌"} 
                <span className="text-gray-700 dark:text-gray-300">Pixel da Meta: {result.metricas.pixel_meta_ativo ? "Ativo" : "Não detectado"}</span>
              </li>
            </ul>

            {result.recomendacoes.length > 0 && (
              <>
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4 text-lg">Recomendações de Melhoria</h3>
                <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800/50 rounded-lg p-4">
                  <ul className="list-disc list-inside space-y-2 text-orange-800 dark:text-orange-300">
                    {result.recomendacoes.map((rec, index) => (
                      <li key={index} className="text-sm">{rec}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}