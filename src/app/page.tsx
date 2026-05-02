"use client";

import { useState, useEffect } from "react";
import { Shield, Play, RotateCcw, Bug, FileCode, Lock, BarChart as BarChartIcon, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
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

export default function Home() {
  const [activeTab, setActiveTab] = useState("Scanner");

  const [url, setUrl] = useState("http://127.0.0.1:8081");
  const [modules, setModules] = useState<Record<string, boolean>>({
    "XSS": true,
    "SQL Injection": true,
    "Headers": true,
    "CSRF": true,
    "Open Redirect": true,
    "Info Disclosure": true,
  });
  const [depth, setDepth] = useState(2);
  const [timeout, setTimeoutVal] = useState(10);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<any>(null);

  const [history, setHistory] = useState<any[]>([]);

  const toggleModule = (mod: string) => {
    setModules(prev => ({ ...prev, [mod]: !prev[mod] }));
  };

  const handleScan = async () => {
    if (!url) return;
    setScanning(true);
    setResults(null);
    try {
      const activeModules = Object.entries(modules)
        .filter(([_, isActive]) => isActive)
        .map(([name]) => name);

      const res = await fetch("http://127.0.0.1:8000/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          modules: activeModules,
          depth,
          timeout,
        }),
      });
      const data = await res.json();
      setResults(data);
      setActiveTab("Resultados");
      fetchHistory(); // Update history in background
    } catch (err) {
      console.error(err);
      alert("Error conectando con el backend");
    } finally {
      setScanning(false);
    }
  };

  const handleReset = () => {
    setUrl("");
    setResults(null);
    setScanning(false);
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/scans");
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error("Error fetching history", err);
    }
  };

  useEffect(() => {
    if (activeTab === "Historial" || activeTab === "Reporte") {
      fetchHistory();
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-[#0f1115] text-gray-300 font-sans">
      {/* Navbar */}
      <nav className="border-b border-gray-800 bg-[#161920] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-white font-semibold">
            <Shield className="w-5 h-5 text-gray-400" />
            <span>VulnScan <span className="text-xs text-gray-500 font-normal">v1.0.0</span></span>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium">
            {["Scanner", "Resultados", "Historial", "Reporte"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded transition-colors ${
                  activeTab === tab
                    ? "bg-gray-800 text-white"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
        <div className="text-xs text-gray-500 border border-gray-700 px-2 py-1 rounded">
          OWASP Top 10 - 2021
        </div>
      </nav>

      <main className="max-w-6xl mx-auto py-10 px-6">
        
        {/* TAB: SCANNER */}
        {activeTab === "Scanner" && (
          <div className="animate-in fade-in duration-300">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white mb-2">Escáner de Vulnerabilidades Web</h1>
              <p className="text-gray-400 text-sm">Análisis automatizado basado en OWASP Top 10:2021</p>
            </div>

            <div className="mb-6">
              <h2 className="text-lg font-semibold text-white mb-3">Configuración del Objetivo</h2>
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-red-500" />
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full bg-[#161920] border border-gray-700 rounded-md py-2 pl-8 pr-4 text-white focus:outline-none focus:border-blue-500"
                    placeholder="http://example.com"
                  />
                </div>
                <button
                  onClick={handleScan}
                  disabled={scanning}
                  className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-md font-medium hover:bg-gray-200 disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {scanning ? "Escaneando..." : "Iniciar Escaneo"}
                </button>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 bg-[#161920] text-white border border-gray-700 px-4 py-2 rounded-md font-medium hover:bg-gray-800"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reiniciar
                </button>
              </div>
            </div>

            {/* Configurations */}
            <div className="flex items-center gap-8 mb-10 text-sm">
              <div className="flex items-center gap-4">
                <span className="text-gray-400">Módulos:</span>
                {Object.keys(modules).map((mod) => (
                  <label key={mod} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={modules[mod]}
                      onChange={() => toggleModule(mod)}
                      className="rounded border-gray-600 bg-gray-800 text-blue-500 focus:ring-0"
                    />
                    <span>{mod}</span>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">Profundidad:</span>
                  <select
                    value={depth}
                    onChange={(e) => setDepth(Number(e.target.value))}
                    className="bg-[#161920] border border-gray-700 rounded px-2 py-1 focus:outline-none"
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">Timeout:</span>
                  <select
                    value={timeout}
                    onChange={(e) => setTimeoutVal(Number(e.target.value))}
                    className="bg-[#161920] border border-gray-700 rounded px-2 py-1 focus:outline-none"
                  >
                    <option value={5}>5s</option>
                    <option value={10}>10s</option>
                    <option value={30}>30s</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
              <FeatureCard
                icon={<Bug className="w-6 h-6 text-gray-400" />}
                title="Crawler Web"
                desc="Descubre automáticamente endpoints, rutas y formularios en la aplicación objetivo."
              />
              <FeatureCard
                icon={<FileCode className="w-6 h-6 text-gray-400" />}
                title="XSS & SQLi"
                desc="Prueba parámetros y formularios con payloads de XSS y SQL Injection especializados."
              />
              <FeatureCard
                icon={<Lock className="w-6 h-6 text-yellow-500" />}
                title="Headers & CSRF"
                desc="Verifica cabeceras de seguridad HTTP y ausencia de tokens CSRF en formularios POST."
              />
              <FeatureCard
                icon={<BarChartIcon className="w-6 h-6 text-green-500" />}
                title="Reporte OWASP"
                desc="Clasifica hallazgos según OWASP Top 10, CWE y CVSS con recomendaciones de remediación."
              />
            </div>
          </div>
        )}

        {/* TAB: RESULTADOS */}
        {activeTab === "Resultados" && (
          <div className="animate-in fade-in duration-300">
            <h1 className="text-2xl font-bold text-white mb-6">Resultados del Último Escaneo</h1>
            {results ? (
              <div className="bg-[#161920] border border-gray-800 rounded-md p-6">
                <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
                  <div>
                    <p className="text-sm text-gray-500">Objetivo</p>
                    <p className="text-lg text-white font-medium">{results.target_url}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Estado</p>
                    <span className="inline-flex items-center gap-1 text-green-400 bg-green-400/10 px-2 py-1 rounded text-xs font-medium uppercase">
                      <CheckCircle className="w-3 h-3" />
                      {results.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {Object.entries(results.result_summary).map(([module, res]: [string, any]) => {
                    const hasFindings = res.findings && res.findings.length > 0;
                    return (
                      <div key={module} className="bg-[#0f1115] p-5 rounded-lg border border-gray-800">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-lg text-white flex items-center gap-2">
                            {hasFindings ? <AlertTriangle className="w-5 h-5 text-yellow-500" /> : <Shield className="w-5 h-5 text-green-500" />}
                            {module}
                          </h4>
                          {hasFindings ? (
                            <span className="text-xs bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded">{res.findings.length} Hallazgo(s)</span>
                          ) : (
                            <span className="text-xs bg-green-500/10 text-green-500 px-2 py-1 rounded">Seguro</span>
                          )}
                        </div>
                        
                        {res.status === "error" ? (
                          <p className="text-red-400 text-sm bg-red-400/10 p-3 rounded">Error al escanear: {res.error}</p>
                        ) : (
                          <div className="pl-7">
                            {hasFindings ? (
                              <ul className="list-disc space-y-2">
                                {res.findings.map((finding: string, i: number) => (
                                  <li key={i} className="text-gray-300 text-sm leading-relaxed">{finding}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-gray-500 text-sm">No se encontraron vulnerabilidades evidentes en este módulo durante la prueba básica.</p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-[#161920] border border-gray-800 rounded-md p-10 text-center flex flex-col items-center justify-center">
                <Shield className="w-16 h-16 text-gray-700 mb-4" />
                <h3 className="text-xl text-white font-medium mb-2">No hay resultados activos</h3>
                <p className="text-gray-500 max-w-md">Ejecuta un escaneo desde la pestaña "Scanner" para ver los resultados aquí detallados.</p>
                <button 
                  onClick={() => setActiveTab("Scanner")}
                  className="mt-6 bg-white text-black px-4 py-2 rounded-md font-medium hover:bg-gray-200"
                >
                  Ir al Scanner
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB: HISTORIAL */}
        {activeTab === "Historial" && (
          <div className="animate-in fade-in duration-300">
            <h1 className="text-2xl font-bold text-white mb-6">Historial de Escaneos</h1>
            
            <div className="bg-[#161920] border border-gray-800 rounded-md overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0f1115] border-b border-gray-800 text-gray-400">
                  <tr>
                    <th className="px-6 py-4 font-medium">ID</th>
                    <th className="px-6 py-4 font-medium">Objetivo</th>
                    <th className="px-6 py-4 font-medium">Fecha</th>
                    <th className="px-6 py-4 font-medium">Estado</th>
                    <th className="px-6 py-4 font-medium text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {history.length > 0 ? history.map((scan) => (
                    <tr key={scan.id} className="hover:bg-[#1a1d24] transition-colors">
                      <td className="px-6 py-4">#{scan.id}</td>
                      <td className="px-6 py-4 text-white font-medium">{scan.target_url}</td>
                      <td className="px-6 py-4 text-gray-400">
                        {new Date(scan.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
                          scan.status === "completed" ? "bg-green-400/10 text-green-400" : "bg-yellow-400/10 text-yellow-400"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${scan.status === "completed" ? "bg-green-400" : "bg-yellow-400"}`}></span>
                          {scan.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => {
                            setResults(scan);
                            setActiveTab("Resultados");
                          }}
                          className="text-blue-400 hover:text-blue-300 font-medium"
                        >
                          Ver Detalles
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-gray-500">
                        No hay escaneos registrados en la base de datos.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: REPORTE */}
        {activeTab === "Reporte" && (() => {
          // Calcular frecuencias de vulnerabilidades desde el historial
          const vulnerabilityCounts: Record<string, number> = {
            "Headers": 0,
            "XSS": 0,
            "SQL Injection": 0,
            "CSRF": 0,
            "Open Redirect": 0,
            "Info Disclosure": 0,
          };

          history.forEach(scan => {
            if (scan.result_summary) {
              Object.entries(scan.result_summary).forEach(([mod, res]: [string, any]) => {
                if (res.findings && res.findings.length > 0) {
                  vulnerabilityCounts[mod] = (vulnerabilityCounts[mod] || 0) + res.findings.length;
                }
              });
            }
          });

          const data = {
            labels: Object.keys(vulnerabilityCounts),
            datasets: [
              {
                label: 'Hallazgos Detectados',
                data: Object.values(vulnerabilityCounts),
                backgroundColor: 'rgba(234, 179, 8, 0.7)', // text-yellow-500
                borderColor: 'rgba(234, 179, 8, 1)',
                borderWidth: 1,
                borderRadius: 4,
              },
            ],
          };

          const options = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'top' as const,
                labels: { color: '#9ca3af' }
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: { color: '#9ca3af', stepSize: 1 },
                grid: { color: 'rgba(75, 85, 99, 0.2)' }
              },
              x: {
                ticks: { color: '#9ca3af' },
                grid: { color: 'rgba(75, 85, 99, 0.2)' }
              }
            }
          };

          return (
            <div className="animate-in fade-in duration-300">
              <h1 className="text-2xl font-bold text-white mb-6">Reporte General de Vulnerabilidades</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-[#161920] border border-gray-800 rounded-lg p-6">
                  <p className="text-sm text-gray-500 mb-1">Total de Escaneos</p>
                  <p className="text-4xl font-bold text-white">{history.length}</p>
                </div>
                <div className="bg-[#161920] border border-gray-800 rounded-lg p-6">
                  <p className="text-sm text-gray-500 mb-1">Último Análisis</p>
                  <p className="text-xl font-medium text-white truncate">
                    {history.length > 0 ? history[0].target_url : "Ninguno"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {history.length > 0 ? new Date(history[0].created_at).toLocaleDateString() : ""}
                  </p>
                </div>
                <div className="bg-[#161920] border border-gray-800 rounded-lg p-6">
                  <p className="text-sm text-gray-500 mb-1">Estado del Sistema</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="w-3 h-3 rounded-full bg-green-500"></span>
                    <p className="text-white font-medium">Base de datos conectada</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#161920] border border-gray-800 rounded-lg p-8">
                <h3 className="text-xl text-white font-medium mb-6">Frecuencia de Vulnerabilidades</h3>
                <div className="h-[300px]">
                  <Bar options={options} data={data} />
                </div>
              </div>
            </div>
          );
        })()}
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="bg-[#161920] border border-gray-800 rounded-lg p-5 flex flex-col gap-3">
      <div>{icon}</div>
      <h3 className="text-white font-semibold">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
    </div>
  );
}
