import { useState, useMemo } from 'react';
import RiskForm from './components/RiskForm';
import type { RiskInputData } from './types/risk';
import { calculateRisk, TOLERABLE_RISK_R1, TOLERABLE_RISK_R2, TOLERABLE_RISK_R3, TOLERABLE_RISK_R4, formatNumber } from './lib/riskEngine';
import type { RiskResult } from './lib/riskEngine';
import { Zap, AlertTriangle, CheckCircle, Calculator, Activity, Layers, BarChart2, Lightbulb, Printer } from 'lucide-react';
import type { RiskComponents, FreqComponents } from './lib/riskEngine';
import PrintReport from './components/PrintReport';

type SimMeasureId = 'spda_iii' | 'spda_ii' | 'spda_i' | 'dps_i' | 'piso' | 'dps_interno' | 'blindagem_5m';

interface SimMeasureDef {
  id: SimMeasureId;
  label: string;
  desc: string;
  icon: string;
  apply: (data: RiskInputData) => RiskInputData;
}

const SIM_MEASURES: SimMeasureDef[] = [
  { id: 'spda_iii', label: 'SPDA NP III', desc: 'PB = 0,1', icon: '🛡️', apply: d => ({ ...d, zones: d.zones.map(z => ({ ...z, PB: 0.1 })) }) },
  { id: 'spda_ii', label: 'SPDA NP II', desc: 'PB = 0,05', icon: '🛡️', apply: d => ({ ...d, zones: d.zones.map(z => ({ ...z, PB: 0.05 })) }) },
  { id: 'spda_i', label: 'SPDA NP I', desc: 'PB = 0,02', icon: '🛡️', apply: d => ({ ...d, zones: d.zones.map(z => ({ ...z, PB: 0.02 })) }) },
  { id: 'piso', label: 'Piso Isolante', desc: 'rt = 10⁻⁴', icon: '🏗️', apply: d => ({ ...d, zones: d.zones.map(z => ({ ...z, rt: z.hasExplosionRisk ? z.rt : 0.0001 })) }) },
  { id: 'dps_i', label: 'DPS Classe I', desc: 'PEB = 0,05', icon: '⚡', apply: d => ({ ...d, lineP: { ...d.lineP, PEB: 0.05 }, lineT: { ...d.lineT, PEB: 0.05 } }) },
  { id: 'dps_interno', label: 'DPS Interno', desc: 'PSPD = 0,05', icon: '🔌', apply: d => ({ ...d, zones: d.zones.map(z => ({ ...z, PSPD: 0.05 })) }) },
  { id: 'blindagem_5m', label: 'Blindagem', desc: 'Malha 5m', icon: '🕸️', apply: d => ({ ...d, zones: d.zones.map(z => ({ ...z, KS1: 0.6, KS2: 0.6 })) }) },
];

function App() {
  const [result, setResult] = useState<RiskResult | null>(null);
  const [baseline, setBaseline] = useState<RiskResult | null>(null);
  const [lastInput, setLastInput] = useState<RiskInputData | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showBaseline, setShowBaseline] = useState(false);
  const [activeSims, setActiveSims] = useState<SimMeasureId[]>([]);

  // Cria cópia dos dados com todas as proteções removidas (P_X = 1)
  const createBaselineData = (data: RiskInputData): RiskInputData => ({
    ...data,
    zones: data.zones.map(z => ({
      ...z,
      PTA: 1, PB: 1, PSPD: 1,
      KS1: 1, KS2: 1, KS3: 1,
      UW_interna: 2.5,
      rp: 1,  // sem proteção contra incêndio
    })),
    lineP: { ...data.lineP, PTU: 1, PEB: 1, PSPD: 1, CLD: 1 },
    lineT: { ...data.lineT, PTU: 1, PEB: 1, PSPD: 1, CLD: 1 },
  });

  const handleCalculate = (data: RiskInputData) => {
    setLastInput(data);
    setResult(calculateRisk(data));
    setBaseline(calculateRisk(createBaselineData(data)));
    setShowBaseline(false);
    setActiveSims([]); // reseta simulação em novo cálculo
  };

  // Cálculo simulado em tempo real
  const simulatedInput = useMemo(() => {
    if (activeSims.length === 0 || !lastInput) return null;
    let currentData = { ...lastInput };
    activeSims.forEach(id => {
      const measure = SIM_MEASURES.find(m => m.id === id);
      if (measure) currentData = measure.apply(currentData);
    });
    return currentData;
  }, [activeSims, lastInput]);

  const simulatedResult = useMemo(() => {
    return simulatedInput ? calculateRisk(simulatedInput) : null;
  }, [simulatedInput]);

  // displayed = baseline OU (simulação OU resultado real)
  const displayed = showBaseline && baseline ? baseline : (simulatedResult || result);

  const appliedMeasuresData = useMemo(() => {
    return activeSims.map(id => {
      const m = SIM_MEASURES.find(x => x.id === id);
      return m ? { label: m.label, desc: m.desc } : { label: id, desc: '' };
    });
  }, [activeSims]);

  const getSuggestions = (disp: RiskResult) => {
    const s = new Set<SimMeasureId>();
    if (disp.components.RB > disp.R1 * 0.3) s.add('spda_iii');
    if (disp.freqComponents.FM > disp.F * 0.3 || disp.components.RM > disp.R1 * 0.3) {
      s.add('blindagem_5m'); s.add('dps_interno');
    }
    if (disp.components.RV > disp.R1 * 0.2 || disp.components.RU > disp.R1 * 0.2) s.add('dps_i');
    if (disp.components.RA > disp.R1 * 0.1) s.add('piso');
    return s;
  };
  const suggestions = displayed ? getSuggestions(displayed) : new Set<SimMeasureId>();

  // Gráfico de barras horizontais para componentes de risco
  const BarChart = ({ title, items, total, icon }: {
    title: string;
    icon: React.ReactNode;
    total: number;
    items: { key: string; value: number; label: string }[];
  }) => {
    const sorted = [...items].sort((a, b) => b.value - a.value).filter(i => i.value >= 0);
    const getColor = (pct: number) => {
      if (pct >= 40) return { bar: 'bg-red-500', text: 'text-red-300' };
      if (pct >= 15) return { bar: 'bg-amber-500', text: 'text-amber-300' };
      if (pct > 0)   return { bar: 'bg-indigo-500', text: 'text-indigo-300' };
      return { bar: 'bg-slate-700', text: 'text-slate-600' };
    };
    return (
      <div className="bg-slate-900/60 rounded-xl border border-slate-700/60 p-3">
        <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-3 flex items-center gap-1.5">
          {icon}{title}
        </h5>
        <div className="space-y-1.5">
          {sorted.map(item => {
            const pct = total > 0 ? (item.value / total) * 100 : 0;
            const { bar, text } = getColor(pct);
            return (
              <div key={item.key} className="grid grid-cols-[32px_1fr_44px] items-center gap-1.5">
                <span className={`text-[10px] font-bold font-mono ${text}`}>{item.key}</span>
                <div className="bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 ${bar}`}
                    style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
                <span className={`text-[10px] font-mono text-right ${pct === 0 ? 'text-slate-700' : 'text-slate-300'}`}>
                  {pct.toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
        {sorted[0] && sorted[0].value > 0 && (
          <p className="text-[9px] text-slate-500 mt-2 border-t border-slate-700/50 pt-2">
            ⚠️ Dominante: <span className="text-slate-300 font-bold">{sorted[0].label}</span> ({((sorted[0].value/total)*100).toFixed(0)}%)
          </p>
        )}
      </div>
    );
  };

  const buildR1Items = (c: RiskComponents) => [
    { key: 'RA', value: c.RA, label: 'Choque na estrutura (RA)' },
    { key: 'RB', value: c.RB, label: 'Incêndio por descarga direta (RB)' },
    { key: 'RC', value: c.RC, label: 'Explosão por descarga direta (RC)' },
    { key: 'RM', value: c.RM, label: 'Falha sist. por descarga próxima (RM)' },
    { key: 'RU', value: c.RU, label: 'Choque via linha (RU)' },
    { key: 'RV', value: c.RV, label: 'Incêndio via linha (RV)' },
    { key: 'RW', value: c.RW, label: 'Explosão via linha (RW)' },
    { key: 'RZ', value: c.RZ, label: 'Falha sist. via linha próxima (RZ)' },
  ];

  const buildFItems = (f: FreqComponents) => [
    { key: 'FB', value: f.FB, label: 'Direto na estrutura via SPDA (FB)' },
    { key: 'FC', value: f.FC, label: 'Sistemas internos via descida (FC)' },
    { key: 'FM', value: f.FM, label: 'Descargas próximas à estrutura (FM)' },
    { key: 'FV', value: f.FV, label: 'Descarga direta na linha (FV)' },
    { key: 'FW', value: f.FW, label: 'Explosão via linha (FW)' },
    { key: 'FZ', value: f.FZ, label: 'Falha via linha próxima (FZ)' },
  ];

  const StatusIcon = ({ ok }: { ok: boolean }) =>
    ok ? <CheckCircle className="text-emerald-500 w-6 h-6 shrink-0" />
       : <AlertTriangle className="text-red-500 w-6 h-6 shrink-0" />;

  const RiskRow = ({ label, value, rt, color = 'text-white' }: { label: string; value: number; rt: number; color?: string }) => (
    <div className="flex items-center gap-2 py-1.5 border-b border-slate-800">
      <StatusIcon ok={value <= rt} />
      <div className="flex-1">
        <span className={`font-bold text-sm ${color}`}>{label} = {formatNumber(value)}</span>
        <span className="text-[10px] text-slate-500 ml-2">RT = {formatNumber(rt)}</span>
      </div>
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${value <= rt ? 'bg-emerald-900/40 text-emerald-400' : 'bg-red-900/40 text-red-400'}`}>
        {value <= rt ? 'OK' : 'EXCEDIDO'}
      </span>
    </div>
  );

  const InfoRow = ({ label, value, rt, color = 'text-slate-400' }: { label: string; value: number; rt: number; color?: string }) => (
    <div className="flex items-center gap-2 py-1.5 border-b border-slate-800 opacity-75">
      <span className="text-slate-500 w-6 h-6 shrink-0 flex items-center justify-center text-xs">ℹ️</span>
      <div className="flex-1">
        <span className={`font-medium text-sm ${color}`}>{label} = {formatNumber(value)}</span>
        <span className="text-[10px] text-slate-600 ml-2">ref {formatNumber(rt)}</span>
      </div>
      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-700/60 text-slate-400">
        INFORMATIVO
      </span>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-white font-sans selection:bg-blue-500/30 overflow-hidden">

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md shrink-0">
        <div className="w-full px-4 md:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Zap className="text-slate-900 w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 leading-tight">
                PRO<span className="text-orange-400">SPDA</span>
              </h1>
              <p className="text-[10px] text-slate-500 font-medium leading-none">Análise de Risco — NBR 5419-2:2026</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-400">
            <Activity className="w-3 h-3 text-emerald-400" />
            Motor calibrado: todas as equações A.x · B.x · C.x
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 w-full p-3 flex gap-3 overflow-hidden">

        {/* Formulário */}
        <div className="flex-1 min-w-0 overflow-hidden">
          <RiskForm onCalculate={handleCalculate} activeSims={activeSims} />
        </div>

        {/* Painel de Resultados */}
        <div className="w-full max-w-[380px] lg:max-w-[480px] shrink-0 flex flex-col gap-3 overflow-y-auto custom-scrollbar min-h-0 h-full pb-10">

          {/* Info card */}
          <div className="bg-gradient-to-br from-indigo-900/40 to-slate-800 p-3 rounded-xl border border-indigo-500/20 shrink-0">
            <h3 className="text-xs font-bold text-indigo-400 mb-0.5">Motor NBR 5419-2:2026 ✓</h3>
            <p className="text-[10px] text-slate-400 leading-snug">
              Fórmulas corrigidas: AD com raio 3H · AM com 500m fixos · PA=PTA×PB · PU=PTU×PEB×PLD×CLD · Perdas com rt,rp,rf,hz,rs.
            </p>
          </div>

          {/* Resultados */}
          {!result ? (
            <div className="bg-slate-800 rounded-xl border border-slate-700 flex-1 flex flex-col items-center justify-center gap-3 text-center p-6">
              <div className="w-14 h-14 rounded-full bg-slate-700/50 flex items-center justify-center text-3xl">📊</div>
              <div>
                <h4 className="font-bold text-white">Resultados Pendentes</h4>
                <p className="text-xs text-slate-400 mt-1">Preencha o formulário e clique em Calcular.</p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shrink-0">
              {/* Cabeçalho do projeto */}
              {lastInput?.projectInfo.projectName && (
                <div className="px-3 py-2 bg-sky-950/40 border-b border-sky-900/30">
                  <p className="text-[11px] font-bold text-sky-300 truncate">{lastInput.projectInfo.projectName}</p>
                  {lastInput.projectInfo.responsibleTech && (
                    <p className="text-[9px] text-slate-400">RT: {lastInput.projectInfo.responsibleTech}{lastInput.projectInfo.artNumber ? ` · ART ${lastInput.projectInfo.artNumber}` : ''}</p>
                  )}
                  {lastInput.projectInfo.address && (
                    <p className="text-[9px] text-slate-500 truncate">{lastInput.projectInfo.address}</p>
                  )}
                </div>
              )}
              <div className="p-3 border-b border-slate-700">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    {displayed?.isTolerable
                      ? <CheckCircle className="w-7 h-7 text-emerald-400 shrink-0" />
                      : <AlertTriangle className="w-7 h-7 text-red-400 shrink-0" />}
                    <div>
                      <p className={`text-sm font-extrabold ${displayed?.isTolerable ? 'text-emerald-400' : 'text-red-400'}`}>
                        {displayed?.isTolerable ? '✅ PROTEÇÃO NÃO EXIGIDA' : '⚠️ SPDA REQUERIDO'}
                      </p>
                      <p className="text-[10px] text-slate-400">Análise conforme NBR 5419-2:2026{lastInput?.projectInfo.analysisDate ? ` · ${lastInput.projectInfo.analysisDate}` : ''}</p>
                    </div>
                  </div>
                  <button onClick={() => window.print()}
                    className="flex items-center gap-1.5 bg-slate-700 hover:bg-sky-600 text-white text-[10px] font-bold py-1.5 px-2.5 rounded transition-colors"
                    title="Exportar Relatório PDF">
                    <Printer className="w-3.5 h-3.5" /> PDF
                  </button>
                </div>

                {/* Toggle Baseline */}
                {baseline && (
                  <div className="px-3 pb-2 flex items-center gap-2">
                    <span className="text-[9px] text-slate-500 uppercase">Exibir:</span>
                    <div className="flex rounded-lg overflow-hidden border border-slate-600 text-[10px] font-bold">
                      <button type="button" onClick={() => setShowBaseline(false)}
                        className={`px-2.5 py-1 transition-colors ${!showBaseline ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>
                        {activeSims.length > 0 ? 'Simulado' : 'Atual'}
                      </button>
                      <button type="button" onClick={() => setShowBaseline(true)}
                        className={`px-2.5 py-1 transition-colors ${showBaseline ? 'bg-slate-600 text-slate-200' : 'text-slate-400 hover:bg-slate-700'}`}>
                        Sem Proteção
                      </button>
                    </div>
                    {!showBaseline && baseline.R1 > 0 && displayed && displayed.R1 < baseline.R1 && (
                      <span className="text-[9px] text-emerald-400 font-bold ml-1">
                        R1 ↓{((1 - displayed.R1 / baseline.R1) * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>
                )}

                {/* Riscos */}
                {(() => {
                  if (!displayed) return null;
                  return (
                    <div className="space-y-0 mt-2">
                      <RiskRow label="R1" value={displayed.R1} rt={TOLERABLE_RISK_R1} color="text-indigo-200" />
                      <div className="flex items-center gap-2 py-1.5 border-b border-slate-800">
                        <StatusIcon ok={displayed.isTolerableF} />
                        <div className="flex-1">
                          <span className="font-bold text-sm text-white">F = {formatNumber(displayed.F)} falhas/ano</span>
                          <span className="text-[10px] text-slate-500 ml-2">FT = {displayed.details.FT.toFixed(1)}</span>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${displayed.isTolerableF ? 'bg-emerald-900/40 text-emerald-400' : 'bg-red-900/40 text-red-400'}`}>
                          {displayed.isTolerableF ? 'OK' : 'EXCEDIDO'}
                        </span>
                      </div>
                      {displayed.R3 !== undefined && <RiskRow label="R3" value={displayed.R3} rt={TOLERABLE_RISK_R3} color="text-purple-200" />}
                      {displayed.R2 !== undefined && <InfoRow label="R2" value={displayed.R2} rt={TOLERABLE_RISK_R2} />}
                      {displayed.R4 !== undefined && <InfoRow label="R4" value={displayed.R4} rt={TOLERABLE_RISK_R4} color="text-amber-300/70" />}
                    </div>
                  );
                })()}
              </div>

              {/* Diagnóstico */}
              {displayed && (
                <div className="p-3 border-b border-slate-700">
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-2">Diagnóstico</h5>
                  <ul className="space-y-1">
                    {displayed.messages.map((msg, i) => (
                      <li key={i} className="text-[11px] text-slate-300 leading-snug flex gap-1.5 items-start">
                        <span className="shrink-0 mt-0.5">
                          {msg.startsWith('✅') ? '✅' : msg.startsWith('🔴') ? '🔴' : msg.startsWith('⚠️') ? '⚠️' : '💡'}
                        </span>
                        <span>{msg.replace(/^(✅|🔴|⚠️|💡)\s*/, '')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

                {/* Gráficos de componentes */}
                {(() => {
                  if (!displayed) return null;
                  return (
                    <div className="p-3 border-t border-slate-700 space-y-3">
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
                        <BarChart2 className="w-3 h-3 text-indigo-400" /> Impacto por Componente
                        {showBaseline && <span className="text-slate-600 font-normal">(sem proteção)</span>}
                        {!showBaseline && activeSims.length > 0 && <span className="text-emerald-400 font-normal">(simulado)</span>}
                      </h5>
                      <BarChart
                        title="Decomposição do R1 (Risco de Vida)"
                        icon={<AlertTriangle className="w-3 h-3 text-red-400" />}
                        total={displayed.R1}
                        items={buildR1Items(displayed.components)}
                      />
                      <BarChart
                        title="Decomposição do F (Freq. de Danos)"
                        icon={<Activity className="w-3 h-3 text-amber-400" />}
                        total={displayed.F}
                        items={buildFItems(displayed.freqComponents)}
                      />
                    </div>
                  );
                })()}

              {/* SIMULADOR DE PROTEÇÃO */}
              {lastInput && (
                <div className="p-3 border-t border-slate-700 bg-slate-900/80">
                  <h5 className="text-[10px] font-bold text-emerald-400 uppercase mb-3 flex items-center gap-1.5">
                    <Lightbulb className="w-3 h-3 text-amber-400" /> Simulador Inteligente
                  </h5>
                  
                  {/* Medidas Ativas */}
                  {activeSims.length > 0 && (
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {activeSims.map(id => {
                        const m = SIM_MEASURES.find(x => x.id === id);
                        return (
                          <span key={id} className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-900/30 text-emerald-300 text-[10px] border border-emerald-500/30">
                            {m?.icon} {m?.label}
                            <button type="button" onClick={() => setActiveSims(p => p.filter(x => x !== id))} className="ml-1 hover:text-white transition-colors">✕</button>
                          </span>
                        );
                      })}
                      <button type="button" onClick={() => setActiveSims([])} className="text-[9px] text-slate-500 hover:text-slate-300 ml-2 transition-colors">Limpar</button>
                    </div>
                  )}

                  {/* Sugestões e Botões */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {SIM_MEASURES.filter(m => !activeSims.includes(m.id)).map(m => {
                      const isSuggested = suggestions.has(m.id);
                      return (
                        <button key={m.id} type="button" onClick={() => {
                          let next = [...activeSims];
                          if (m.id.startsWith('spda_')) next = next.filter(x => !x.startsWith('spda_'));
                          setActiveSims([...next, m.id]);
                          setShowBaseline(false);
                        }} className={`flex flex-col text-left p-1.5 rounded border transition-all ${isSuggested ? 'bg-amber-950/20 border-amber-500/30 hover:bg-amber-900/30 hover:border-amber-400' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-sky-500/50'}`}>
                          <div className="flex justify-between items-start w-full">
                            <span className={`text-[10px] font-bold ${isSuggested ? 'text-amber-200' : 'text-slate-300'}`}>{m.icon} {m.label}</span>
                            {isSuggested && <span className="text-[8px] bg-amber-500/20 text-amber-400 px-1 rounded font-bold">SUGERIDO</span>}
                          </div>
                          <span className="text-[9px] text-slate-500">{m.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Cards por Zona */}
              {displayed && displayed.zoneResults.length > 1 && (
                <div className="p-3 border-b border-slate-700">
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-purple-400" /> Risco por Zona de Estudo
                  </h5>
                  <div className="space-y-1.5">
                    {displayed.zoneResults.map((zr) => {
                      const pct = displayed.R1 > 0 ? (zr.R1_zone / displayed.R1) * 100 : 0;
                      const ok = zr.R1_zone <= TOLERABLE_RISK_R1;
                      return (
                        <div key={zr.id} className="flex items-center gap-2 py-1 px-2 bg-slate-900/60 rounded">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${ok ? 'bg-emerald-400' : 'bg-red-400'}`} />
                          <span className="text-[10px] text-slate-300 flex-1 truncate">{zr.name}</span>
                          <span className="text-[10px] font-mono text-slate-400">{formatNumber(zr.R1_zone)}</span>
                          <span className="text-[9px] text-slate-600 w-10 text-right">{pct.toFixed(1)}%</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Memória de Cálculo */}
              {displayed && (
                <div className="p-3">
                  <button onClick={() => setShowDetails(!showDetails)}
                    className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-white transition-colors w-full mb-2">
                    <Calculator className="w-3 h-3 text-emerald-400" />
                    Memória de Cálculo {showDetails ? '▲' : '▼'}
                  </button>

                  {showDetails && (
                    <div className="space-y-3 text-[10px] font-mono bg-slate-950/60 p-3 rounded-lg border border-slate-800 break-all whitespace-normal">
                      
                      <div className="border-b border-slate-800 pb-2">
                        <p className="text-slate-500 mb-1 font-bold">① Áreas & Eventos Globais (Anexo A)</p>
                        <p>AD={formatNumber(displayed.details.AD)} | AM={formatNumber(displayed.details.AM)}</p>
                        <p>ND={formatNumber(displayed.details.ND)} | NM={formatNumber(displayed.details.NM)}</p>
                        {displayed.details.NL_P > 0 && <p>NL/P={formatNumber(displayed.details.NL_P)} | NI/P={formatNumber(displayed.details.NI_P)}</p>}
                        {displayed.details.NL_T > 0 && <p>NL/T={formatNumber(displayed.details.NL_T)} | NI/T={formatNumber(displayed.details.NI_T)}</p>}
                      </div>

                      <div className="border-b border-slate-800 pb-2">
                        <p className="text-slate-500 mb-1 font-bold">② Prob. Linhas (Globais)</p>
                        {displayed.details.PU_P > 0 && <p>PU/P={formatNumber(displayed.details.PU_P)} | PV/P={formatNumber(displayed.details.PV_P)}</p>}
                        {displayed.details.PW_P > 0 && <p>PW/P={formatNumber(displayed.details.PW_P)} | PZ/P={formatNumber(displayed.details.PZ_P)}</p>}
                        {displayed.details.PU_T > 0 && <p>PU/T={formatNumber(displayed.details.PU_T)} | PV/T={formatNumber(displayed.details.PV_T)}</p>}
                      </div>

                      {displayed.zoneResults.map((zr, i) => (
                        <div key={zr.id} className="border-b border-slate-800 pb-2">
                          <p className="text-slate-400 mb-1 font-bold">③ Zona {i + 1}: {zr.name}</p>
                          <p className="text-slate-500">Probabilidades:</p>
                          <p>PA={formatNumber(zr.probabilities.PA)} | PB={formatNumber(zr.probabilities.PB)} | PC={formatNumber(zr.probabilities.PC)} | PM={formatNumber(zr.probabilities.PM)}</p>
                          <p className="text-slate-500 mt-1">Perdas:</p>
                          <p>LA={formatNumber(zr.losses.LA)} | LB={formatNumber(zr.losses.LB)} | LC={formatNumber(zr.losses.LC)}</p>
                          <p className="text-slate-500 mt-1">Freq. Danos (F_zona = {formatNumber(zr.F_zone)}):</p>
                          <p>FB={formatNumber(zr.freqComponents.FB)} | FC={formatNumber(zr.freqComponents.FC)} | FM={formatNumber(zr.freqComponents.FM)}</p>
                          <p className="text-slate-500 mt-1">Riscos (R1_zona = {formatNumber(zr.R1_zone)}):</p>
                          <p>RA={formatNumber(zr.components.RA)} | RB={formatNumber(zr.components.RB)} | RC={formatNumber(zr.components.RC)} | RM={formatNumber(zr.components.RM)}</p>
                          <p>RU={formatNumber(zr.components.RU)} | RV={formatNumber(zr.components.RV)} | RW={formatNumber(zr.components.RW)} | RZ={formatNumber(zr.components.RZ)}</p>
                        </div>
                      ))}

                      <div className="pt-1">
                        <p className="text-slate-400 font-bold mb-1">④ Resultado Final</p>
                        <p>F_total = {formatNumber(displayed.F)} (Limite: {formatNumber(displayed.details.FT)})</p>
                        <p className="text-white">R1_total = {formatNumber(displayed.R1)} (Limite: {formatNumber(TOLERABLE_RISK_R1)})</p>
                      </div>

                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* COMPONENTE DE IMPRESSÃO (Oculto em tela, visível em media print) */}
      {lastInput && baseline && displayed && (
        <PrintReport
          inputData={lastInput}
          baseline={baseline}
          finalResult={displayed}
          appliedMeasures={appliedMeasuresData}
        />
      )}
    </div>
  );
}

export default App;
