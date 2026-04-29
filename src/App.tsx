import { useState } from 'react';
import RiskForm from './components/RiskForm';
import type { RiskInputData } from './types/risk';
import { calculateRisk, TOLERABLE_RISK_R1, TOLERABLE_RISK_R2, TOLERABLE_RISK_R3, TOLERABLE_RISK_R4, formatNumber } from './lib/riskEngine';
import type { RiskResult } from './lib/riskEngine';
import { Zap, AlertTriangle, CheckCircle, Calculator, Activity, Layers } from 'lucide-react';

function App() {
  const [result, setResult] = useState<RiskResult | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const handleCalculate = (data: RiskInputData) => {
    const calcResult = calculateRisk(data);
    setResult(calcResult);
  };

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

  // R2 e R4 são informativos — badge neutro sem status normativo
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
          <RiskForm onCalculate={handleCalculate} />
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
              <div className="p-3 border-b border-slate-700">
                <div className="flex items-center gap-2 mb-2">
                  {result.isTolerable
                    ? <CheckCircle className="w-7 h-7 text-emerald-400 shrink-0" />
                    : <AlertTriangle className="w-7 h-7 text-red-400 shrink-0" />}
                  <div>
                    <p className={`text-sm font-extrabold ${result.isTolerable ? 'text-emerald-400' : 'text-red-400'}`}>
                      {result.isTolerable ? '✅ PROTEÇÃO NÃO EXIGIDA' : '⚠️ SPDA REQUERIDO'}
                    </p>
                    <p className="text-[10px] text-slate-400">Análise conforme NBR 5419-2:2026</p>
                  </div>
                </div>

                {/* Riscos */}
                <div className="space-y-0 mt-2">
                  <RiskRow label="R1" value={result.R1} rt={TOLERABLE_RISK_R1} color="text-indigo-200" />
                  <div className="flex items-center gap-2 py-1.5 border-b border-slate-800">
                    <StatusIcon ok={result.isTolerableF} />
                    <div className="flex-1">
                      <span className="font-bold text-sm text-white">F = {formatNumber(result.F)} falhas/ano</span>
                      <span className="text-[10px] text-slate-500 ml-2">FT = {result.details.FT.toFixed(1)}</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${result.isTolerableF ? 'bg-emerald-900/40 text-emerald-400' : 'bg-red-900/40 text-red-400'}`}>
                      {result.isTolerableF ? 'OK' : 'EXCEDIDO'}
                    </span>
                  </div>
                  {result.R3 !== undefined && <RiskRow label="R3" value={result.R3} rt={TOLERABLE_RISK_R3} color="text-purple-200" />}
                  {result.R2 !== undefined && <InfoRow label="R2" value={result.R2} rt={TOLERABLE_RISK_R2} />}
                  {result.R4 !== undefined && <InfoRow label="R4" value={result.R4} rt={TOLERABLE_RISK_R4} color="text-amber-300/70" />}
                </div>
              </div>

              {/* Diagnóstico */}
              <div className="p-3 border-b border-slate-700">
                <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-2">Diagnóstico</h5>
                <ul className="space-y-1">
                  {result.messages.map((msg, i) => (
                    <li key={i} className="text-[11px] text-slate-300 leading-snug flex gap-1.5 items-start">
                      <span className="shrink-0 mt-0.5">
                        {msg.startsWith('✅') ? '✅' : msg.startsWith('🔴') ? '🔴' : msg.startsWith('⚠️') ? '⚠️' : '💡'}
                      </span>
                      <span>{msg.replace(/^(✅|🔴|⚠️|💡)\s*/, '')}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Cards por Zona */}
              {result.zoneResults.length > 1 && (
                <div className="p-3 border-b border-slate-700">
                  <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-purple-400" /> Risco por Zona de Estudo
                  </h5>
                  <div className="space-y-1.5">
                    {result.zoneResults.map((zr) => {
                      const pct = result.R1 > 0 ? (zr.R1_zone / result.R1) * 100 : 0;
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
              <div className="p-3">
                <button onClick={() => setShowDetails(!showDetails)}
                  className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-white transition-colors w-full mb-2">
                  <Calculator className="w-3 h-3 text-emerald-400" />
                  Memória de Cálculo {showDetails ? '▲' : '▼'}
                </button>

                {showDetails && (
                  <div className="space-y-3 text-[10px] font-mono bg-slate-950/60 p-3 rounded-lg border border-slate-800 break-all whitespace-normal">

                    <div className="border-b border-slate-800 pb-2">
                      <p className="text-slate-500 mb-1 font-bold">① Áreas (Eq. A.1 / A.6)</p>
                      <p>AD = {formatNumber(result.details.AD)} m²  <span className="text-slate-600">(raio 3H)</span></p>
                      <p>AM = {formatNumber(result.details.AM)} m²  <span className="text-slate-600">(raio 500m)</span></p>
                      {result.details.AL_P > 0 && <p>AL/P = {formatNumber(result.details.AL_P)} m²  |  AI/P = {formatNumber(result.details.AI_P)} m²</p>}
                      {result.details.AL_T > 0 && <p>AL/T = {formatNumber(result.details.AL_T)} m²  |  AI/T = {formatNumber(result.details.AI_T)} m²</p>}
                    </div>

                    <div className="border-b border-slate-800 pb-2">
                      <p className="text-slate-500 mb-1 font-bold">② Eventos (Eq. A.3/A.5/A.7/A.9)</p>
                      <p>ND = {formatNumber(result.details.ND)}</p>
                      <p>NM = {formatNumber(result.details.NM)}  <span className="text-slate-600">(sem CD)</span></p>
                      {result.details.NL_P > 0 && <p>NL/P = {formatNumber(result.details.NL_P)}  NI/P = {formatNumber(result.details.NI_P)}</p>}
                      {result.details.NL_T > 0 && <p>NL/T = {formatNumber(result.details.NL_T)}  NI/T = {formatNumber(result.details.NI_T)}</p>}
                    </div>

                    <div className="border-b border-slate-800 pb-2">
                      <p className="text-slate-500 mb-1 font-bold">③ Probabilidades Compostas (Eq. B.1–B.11)</p>
                      <p>PA = PTA × PB = {formatNumber(result.details.PA)}</p>
                      <p>PC = PSPD × CLD = {formatNumber(result.details.PC)}</p>
                      <p>PM = PSPD × PMS = {formatNumber(result.details.PM)}</p>
                      {result.details.PU_P > 0 && <p>PU/P = PTU×PEB×PLD×CLD = {formatNumber(result.details.PU_P)}</p>}
                      {result.details.PV_P > 0 && <p>PV/P = PEB×PLD×CLD = {formatNumber(result.details.PV_P)}</p>}
                      {result.details.PW_P > 0 && <p>PW/P = PSPD×PLD×CLD = {formatNumber(result.details.PW_P)}</p>}
                      {result.details.PZ_P > 0 && <p>PZ/P = PSPD×PLI×CLI = {formatNumber(result.details.PZ_P)}</p>}
                      {result.details.PU_T > 0 && <p>PU/T = {formatNumber(result.details.PU_T)}</p>}
                      {result.details.PV_T > 0 && <p>PV/T = {formatNumber(result.details.PV_T)}</p>}
                    </div>

                    <div className="border-b border-slate-800 pb-2">
                      <p className="text-slate-500 mb-1 font-bold">④ Perdas (Eq. C.1–C.4)</p>
                      <p>LA = rt×LT×fração×rs = {formatNumber(result.details.LA)}</p>
                      <p>LB = rp×rf×hz×LF×fração×rs = {formatNumber(result.details.LB)}</p>
                      <p>LC/M/W/Z = LO×fração×rs = {formatNumber(result.details.LC)}</p>
                    </div>

                    <div className="border-b border-slate-800 pb-2">
                      <p className="text-slate-500 mb-1 font-bold">⑤ Freq. Parciais (F = Σ Fx)</p>
                      <p>FB={formatNumber(result.freqComponents.FB)} FC={formatNumber(result.freqComponents.FC)}</p>
                      <p>FM={formatNumber(result.freqComponents.FM)} FV={formatNumber(result.freqComponents.FV)}</p>
                      <p>FW={formatNumber(result.freqComponents.FW)} FZ={formatNumber(result.freqComponents.FZ)}</p>
                      <p className="text-white font-bold mt-1">F = {formatNumber(result.F)}</p>
                    </div>

                    <div>
                      <p className="text-slate-500 mb-1 font-bold">⑥ Compon. Risco (R1 = Σ Rx)</p>
                      <p>RA={formatNumber(result.components.RA)} RB={formatNumber(result.components.RB)}</p>
                      <p>RC={formatNumber(result.components.RC)} RM={formatNumber(result.components.RM)}</p>
                      <p>RU={formatNumber(result.components.RU)} RV={formatNumber(result.components.RV)}</p>
                      <p>RW={formatNumber(result.components.RW)} RZ={formatNumber(result.components.RZ)}</p>
                      <p className="text-indigo-300 font-bold mt-1">R1 = {formatNumber(result.R1)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
