import { useState } from 'react';
import NgSelector from './NgSelector';
import type { RiskInputData, StudyZone } from '../types/risk';
import { ClipboardList } from 'lucide-react';
import {
  CD_OPTIONS, CI_OPTIONS, CT_OPTIONS, CE_OPTIONS,
  PTA_OPTIONS, PB_OPTIONS, PSPD_OPTIONS,
  CLD_CLI_OPTIONS,
  KS3_OPTIONS, PTU_OPTIONS, PEB_OPTIONS,
  UW_OPTIONS, RS_OPTIONS,
  LT_OPTIONS, LF_OPTIONS, LO_OPTIONS,
  RT_OPTIONS, RP_OPTIONS, RF_OPTIONS, HZ_OPTIONS, RS_STRUCT_OPTIONS,
  LINE_TYPE_OPTIONS,
} from '../lib/constants';
import type { RS_Band, LineType } from '../lib/constants';
import { ShieldAlert, Zap, Building2, MapPin, Cable, Cpu, AlertTriangle } from 'lucide-react';

// ---------------------
// Estado inicial
// ---------------------
function makeDefaultLine(lineType: LineType): RiskInputData['lineP'] {
  return {
    lineType,
    length: 1000,
    Ci: -1,
    Ce: -1,
    Ct: -1,
    hasLine: lineType === 'energia',
    PTU: 1,
    PEB: 1,
    RS: 'nao_blindada' as RS_Band,
    UW: 2.5,
    PSPD: 1,
    CLD: 1,
    CLI: 1,
  };
}

function makeDefaultZone(id: string, name: string): StudyZone {
  return {
    id, name,
    nz: 10, tz: 8760,
    LT: 0.01, LF: -1, LO: 0.001,
    rt: -1, rp: 1, rf: -1, hz: 1,
    PTA: -1, PB: -1, hasExplosionRisk: false,
    PSPD: 1, CLD: 1, KS1: 1, KS2: 1, KS3: 1, UW_interna: 2.5,
  };
}

const DEFAULT_DATA: RiskInputData = {
  projectInfo: {
    projectName: '',
    address: '',
    responsibleTech: '',
    artNumber: '',
    analysisDate: new Date().toISOString().split('T')[0],
    notes: '',
  },
  structure: { length: 0, width: 0, height: 0, Cd: -1, rs: 1 },
  lineP: makeDefaultLine('energia'),
  lineT: makeDefaultLine('sinal'),
  zones: [makeDefaultZone('z1', 'Zona 1')],
  nt: 10,
  isCriticalSystem: false,
  density: { ng: -1 },
  lossFactors: {
    calculateR2: false, Lo: -1,
    calculateR3: false, cZ: 0, cT_R3: 0,
    calculateR4: false, cA: 0, cB: 0, cC: 0, cS: 0,
  },
};

// ---------------------
// Helpers de UI
// ---------------------
const Label = ({ children }: { children: React.ReactNode }) => (
  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide block mb-1">{children}</label>
);

const Sel = ({ name, value, onChange, options, hasError, isSimulated }: {
  name: string; value: number | string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { label: string; value: number | string }[];
  hasError?: boolean; isSimulated?: boolean;
}) => {
  let base = "w-full border rounded-md px-2.5 py-1.5 text-xs outline-none transition-colors ";
  if (hasError) base += "bg-red-950/40 border-red-500 text-red-100 ring-1 ring-red-500 ";
  else if (isSimulated) base += "bg-emerald-950/40 border-emerald-500 text-emerald-100 ring-1 ring-emerald-500 ";
  else base += "bg-slate-900 border-slate-600 text-white focus:ring-1 focus:ring-blue-500 ";
  return (
    <select name={name} value={value} onChange={onChange} className={base}>
      {options.map((o, i) => <option key={i} value={o.value}>{o.label}</option>)}
    </select>
  );
};

const Num = ({ value, onChange, placeholder = '0', min = 0, max, step = 'any', hasError }: {
  value: number | string; onChange: (v: number) => void;
  placeholder?: string; min?: number; max?: number; step?: string;
  hasError?: boolean;
}) => {
  let base = "w-full border rounded-md px-2.5 py-1.5 text-xs outline-none transition-colors ";
  if (hasError) base += "bg-red-950/40 border-red-500 text-red-100 ring-1 ring-red-500 placeholder-red-400/50 ";
  else base += "bg-slate-900 border-slate-600 text-white focus:ring-1 focus:ring-blue-500 placeholder-slate-600 ";
  return (
    <input type="number" min={min} max={max} step={step}
      value={value || ''} placeholder={placeholder}
      onChange={e => onChange(parseFloat(e.target.value) || 0)}
      className={base} />
  );
};

const SectionTitle = ({ icon: Icon, color, children }: { icon: React.ElementType; color: string; children: React.ReactNode }) => (
  <div className={`flex items-center gap-2 mb-2 pb-1 border-b border-slate-700/60`}>
    <Icon className={`w-3.5 h-3.5 ${color}`} />
    <span className={`text-xs font-bold ${color}`}>{children}</span>
  </div>
);

// ---------------------
// Componente principal
// ---------------------
export default function RiskForm({ onCalculate, activeSims = [] }: { onCalculate: (data: RiskInputData) => void, activeSims?: string[] }) {
  const [data, setData] = useState<RiskInputData>(DEFAULT_DATA);
  const [activeTab, setActiveTab] = useState<'estrutura' | 'linhaP' | 'linhaT' | 'zonas' | 'riscos'>('estrutura');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const setStruct = (k: string, v: number | boolean) =>
    setData(p => ({ ...p, structure: { ...p.structure, [k]: v } }));
  const setLineP = (k: string, v: number | string | boolean) =>
    setData(p => ({ ...p, lineP: { ...p.lineP, [k]: v } }));
  const setLineT = (k: string, v: number | string | boolean) =>
    setData(p => ({ ...p, lineT: { ...p.lineT, [k]: v } }));
  const setDens = (k: string, v: number) =>
    setData(p => ({ ...p, density: { ...p.density, [k]: v } }));
  const setLoss = (k: string, v: number | boolean) =>
    setData(p => ({ ...p, lossFactors: { ...p.lossFactors, [k]: v } }));

  // Handlers de zona
  const updateZone = (zi: number, k: keyof StudyZone, v: StudyZone[keyof StudyZone]) =>
    setData(p => { const z = [...p.zones]; z[zi] = { ...z[zi], [k]: v }; return { ...p, zones: z }; });
  const addZone = () =>
    setData(p => ({ ...p, zones: [...p.zones, makeDefaultZone(`z${Date.now()}`, `Zona ${p.zones.length + 1}`)] }));
  const removeZone = (zi: number) =>
    setData(p => ({ ...p, zones: p.zones.filter((_, i) => i !== zi) }));

  const handleCLDChoice = (line: 'P' | 'T', val: string) => {
    const opt = CLD_CLI_OPTIONS.find(o => o.key === val);
    if (!opt) return;
    if (line === 'P') setData(p => ({ ...p, lineP: { ...p.lineP, CLD: opt.cld, CLI: opt.cli } }));
    else setData(p => ({ ...p, lineT: { ...p.lineT, CLD: opt.cld, CLI: opt.cli } }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setShowErrors(true);
    setShowErrors(true);
    setShowErrors(true);
    if (data.structure.length <= 0) return setErrorMsg('Preencha o comprimento (L) > 0.');
    if (data.structure.width <= 0) return setErrorMsg('Preencha a largura (W) > 0.');
    if (data.structure.height <= 0) return setErrorMsg('Preencha a altura (H) > 0.');
    if (data.structure.Cd < 0) return setErrorMsg('Selecione a Localização (CD).');
    if (data.structure.rs < 0) return setErrorMsg('Selecione o Tipo de Construção (rs).');
    if (data.density.ng < 0) return setErrorMsg('Selecione um Município (NG).');
    if (data.nt <= 0) return setErrorMsg('Total de Pessoas (nt) deve ser > 0.');
    for (let i = 0; i < data.zones.length; i++) {
      const z = data.zones[i];
      const n = i + 1;
      if (z.nz <= 0) return setErrorMsg(`Zona ${n}: Pessoas nz deve ser > 0.`);
      if (z.tz <= 0) return setErrorMsg(`Zona ${n}: Horas/ano tz deve ser > 0.`);
      if (z.LF < 0) return setErrorMsg(`Zona ${n}: selecione LF (Perda por Incêndio).`);
      if (z.LO < 0) return setErrorMsg(`Zona ${n}: selecione LO (Perda por Falha de Sistemas).`);
      if (z.rt < 0) return setErrorMsg(`Zona ${n}: selecione o Tipo de Piso (rt).`);
      if (z.rp < 0) return setErrorMsg(`Zona ${n}: selecione a Proteção contra Incêndio (rp).`);
      if (z.rf < 0) return setErrorMsg(`Zona ${n}: selecione o Risco de Incêndio/Explosão (rf).`);
      if (z.hz < 0) return setErrorMsg(`Zona ${n}: selecione o Perigo Especial (hz).`);
      if (z.PTA < 0) return setErrorMsg(`Zona ${n}: selecione a Proteção contra Choque (PTA).`);
      if (z.PB < 0) return setErrorMsg(`Zona ${n}: selecione o Nível SPDA (PB).`);
      if (z.PSPD < 0) return setErrorMsg(`Zona ${n}: selecione o DPS Coordenado (PSPD).`);
      if (z.KS3 < 0) return setErrorMsg(`Zona ${n}: selecione a Fiação Interna (KS3).`);
      if (z.UW_interna < 0) return setErrorMsg(`Zona ${n}: selecione a Tensão Suportável Interna (Uw).`);
    }
    if (data.lineP.hasLine) {
      if (data.lineP.length <= 0 || data.lineP.Ci < 0 || data.lineP.Ce < 0 || data.lineP.Ct < 0)
        return setErrorMsg('Preencha os parâmetros básicos (L, CI, CE, CT) da Linha de Energia.');
      if (data.lineP.PTU < 0) return setErrorMsg('Selecione PTU da Linha de Energia.');
      if (data.lineP.PEB < 0) return setErrorMsg('Selecione PEB da Linha de Energia.');
      if (data.lineP.UW < 0) return setErrorMsg('Selecione UW da Linha de Energia.');
      if (data.lineP.PSPD < 0) return setErrorMsg('Selecione PSPD da Linha de Energia.');
      if (data.lineP.CLD < 0) return setErrorMsg('Selecione a Blindagem Condutores (CLD) da Linha de Energia.');
    }
    if (data.lineT.hasLine) {
      if (data.lineT.length <= 0 || data.lineT.Ci < 0 || data.lineT.Ce < 0 || data.lineT.Ct < 0)
        return setErrorMsg('Preencha os parâmetros básicos (L, CI, CE, CT) da Linha de Sinal.');
      if (data.lineT.PTU < 0) return setErrorMsg('Selecione PTU da Linha de Sinal.');
      if (data.lineT.PEB < 0) return setErrorMsg('Selecione PEB da Linha de Sinal.');
      if (data.lineT.UW < 0) return setErrorMsg('Selecione UW da Linha de Sinal.');
      if (data.lineT.PSPD < 0) return setErrorMsg('Selecione PSPD da Linha de Sinal.');
      if (data.lineT.CLD < 0) return setErrorMsg('Selecione a Blindagem Condutores (CLD) da Linha de Sinal.');
    }
    setShowErrors(false);
    setShowErrors(false);
    onCalculate(data);
  };

  const tabCls = (t: string) =>
    `px-3 py-2 text-[11px] font-bold whitespace-nowrap transition-all border-b-2 ${activeTab === t
      ? 'border-blue-500 text-blue-400 bg-blue-500/5'
      : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-700/30'}`;

  // Formulário de linha elétrica (reutilizável)
  const renderLineForm = (
    lineData: RiskInputData['lineP'],
    setLine: (k: string, v: number | string | boolean) => void,
    lineName: 'P' | 'T'
  ) => (
    <div className="space-y-4">
      {/* Ativa/desativa linha */}
      <div className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-lg border border-slate-700">
        <label className="flex items-center gap-2.5 cursor-pointer flex-1">
          <div className="relative">
            <input type="checkbox" checked={lineData.hasLine}
              onChange={e => setLine('hasLine', e.target.checked)} className="sr-only peer" />
            <div className="w-9 h-5 bg-slate-700 rounded-full peer-checked:bg-blue-600 transition-colors" />
            <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
          </div>
          <span className="text-sm font-medium text-slate-200">
            {lineData.hasLine ? 'Linha incluída na análise' : 'Linha não existe / ignorada'}
          </span>
        </label>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${lineData.hasLine ? 'bg-blue-900/40 text-blue-400' : 'bg-slate-700 text-slate-500'}`}>
          {lineData.hasLine ? 'ATIVA' : 'INATIVA'}
        </span>
      </div>

      {lineData.hasLine && (
        <>
          {/* Parâmetros físicos da linha */}
          <div>
            <SectionTitle icon={Cable} color="text-slate-400">Parâmetros Físicos da Linha</SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tipo da Linha</Label>
                <Sel name="lineType" value={lineData.lineType}
                  onChange={e => setLine('lineType', e.target.value as LineType)}
                  options={LINE_TYPE_OPTIONS.filter(o => o.value !== ('' as LineType))} />
              </div>
              <div>
                <Label>Comprimento do Trecho (m)</Label>
                <Num hasError={showErrors && lineData.length <= 0} value={lineData.length} onChange={v => setLine('length', v)} min={1} step="1" placeholder="1000" />
              </div>
              <div>
                <Label>Instalação CI — Tab A.2</Label>
                <Sel hasError={showErrors && lineData.Ci < 0} name="Ci" value={lineData.Ci} onChange={e => setLine('Ci', parseFloat(e.target.value))} options={CI_OPTIONS} />
              </div>
              <div>
                <Label>Ambiente CE — Tab A.4</Label>
                <Sel hasError={showErrors && lineData.Ce < 0} name="Ce" value={lineData.Ce} onChange={e => setLine('Ce', parseFloat(e.target.value))} options={CE_OPTIONS} />
              </div>
              <div className="col-span-2">
                <Label>Tipo de Linha CT — Tab A.3</Label>
                <Sel hasError={showErrors && lineData.Ct < 0} name="Ct" value={lineData.Ct} onChange={e => setLine('Ct', parseFloat(e.target.value))} options={CT_OPTIONS} />
              </div>
            </div>
          </div>

          {/* Probabilidades da linha */}
          <div>
            <SectionTitle icon={ShieldAlert} color="text-amber-400">Probabilidades da Linha (Tab B.6–B.11)</SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Proteção Choque PTU — Tab B.6</Label>
                <Sel hasError={showErrors && lineData.PTU < 0} name="PTU" value={lineData.PTU} onChange={e => setLine('PTU', parseFloat(e.target.value))} options={PTU_OPTIONS} />
              </div>
              <div>
                <Label>DPS Cl. I Entrada PEB — Tab B.7</Label>
                <Sel hasError={showErrors && lineData.PEB < 0} isSimulated={activeSims.includes("dps_i")} name="PEB" value={lineData.PEB} onChange={e => setLine('PEB', parseFloat(e.target.value))} options={PEB_OPTIONS} />
              </div>
              <div>
                <Label>Tensão Suportável UW (kV)</Label>
                <Sel hasError={showErrors && lineData.UW < 0} name="UW" value={lineData.UW}
                  onChange={e => setLine('UW', parseFloat(e.target.value))}
                  options={UW_OPTIONS.filter(o => typeof o.value === 'number' && o.value > 0)} />
              </div>
              <div>
                <Label>Blindagem RS — Tab B.8</Label>
                <Sel name="RS" value={lineData.RS}
                  onChange={e => setLine('RS', e.target.value as RS_Band)}
                  options={RS_OPTIONS} />
              </div>
              <div>
                <Label>DPS Coordenado PSPD — Tab B.3</Label>
                <Sel name="PSPD" value={lineData.PSPD} onChange={e => setLine('PSPD', parseFloat(e.target.value))} options={PSPD_OPTIONS} />
              </div>
              <div>
                <Label>Blindagem Cond. CLD/CLI — Tab B.4</Label>
                <select
                  onChange={e => handleCLDChoice(lineName, e.target.value)}
                  className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-blue-500">
                  {CLD_CLI_OPTIONS.map((o, i) => (
                    <option key={i} value={o.key}>{o.label}</option>
                  ))}
                </select>
                <p className="text-[9px] text-slate-500 mt-0.5">CLD = {lineData.CLD} · CLI = {lineData.CLI}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="bg-slate-800/60 rounded-xl border border-slate-700 flex flex-col h-full overflow-hidden">

      {/* Tabs de navegação */}
      <div className="flex overflow-x-auto border-b border-slate-700 shrink-0 bg-slate-800/80">
        {[
          { key: 'estrutura', label: '① Estrutura' },
          { key: 'linhaP',   label: '② Linha Energia' },
          { key: 'linhaT',   label: '③ Linha Sinal' },
          { key: 'zonas',    label: `④ Zonas (${data.zones.length})` },
          { key: 'riscos',   label: '⑤ R2 R3 R4' },
        ].map(tab => (
          <button key={tab.key} type="button"
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={tabCls(tab.key)}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Conteúdo das abas */}
      <div className="flex-1 overflow-y-auto p-4">

        {/* ═══════════════════════════════════════
            ABA 1 — ESTRUTURA
        ═══════════════════════════════════════ */}
        {activeTab === 'estrutura' && (
          <div className="space-y-5">

            {/* Identificação do Projeto */}
            <div>
              <SectionTitle icon={ClipboardList} color="text-sky-400">Identificação do Projeto</SectionTitle>
              <div className="grid grid-cols-2 gap-2">
                <div className="col-span-2">
                  <Label>Nome da Estrutura / Projeto</Label>
                  <input value={data.projectInfo.projectName}
                    onChange={e => setData(p => ({ ...p, projectInfo: { ...p.projectInfo, projectName: e.target.value } }))}
                    placeholder="Ex: Hospital Municipal de São Paulo — Bloco B"
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-sky-500 placeholder-slate-600" />
                </div>
                <div className="col-span-2">
                  <Label>Endereço Completo</Label>
                  <input value={data.projectInfo.address}
                    onChange={e => setData(p => ({ ...p, projectInfo: { ...p.projectInfo, address: e.target.value } }))}
                    placeholder="Rua, nº, Bairro, Cidade — UF, CEP"
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-sky-500 placeholder-slate-600" />
                </div>
                <div>
                  <Label>Responsável Técnico</Label>
                  <input value={data.projectInfo.responsibleTech}
                    onChange={e => setData(p => ({ ...p, projectInfo: { ...p.projectInfo, responsibleTech: e.target.value } }))}
                    placeholder="Nome completo + CREA/CAU"
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-sky-500 placeholder-slate-600" />
                </div>
                <div>
                  <Label>ART / RRT</Label>
                  <input value={data.projectInfo.artNumber}
                    onChange={e => setData(p => ({ ...p, projectInfo: { ...p.projectInfo, artNumber: e.target.value } }))}
                    placeholder="Número da ART ou RRT"
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-sky-500 placeholder-slate-600" />
                </div>
                <div>
                  <Label>Data da Análise</Label>
                  <input type="date" value={data.projectInfo.analysisDate}
                    onChange={e => setData(p => ({ ...p, projectInfo: { ...p.projectInfo, analysisDate: e.target.value } }))}
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-sky-500" />
                </div>
                <div>
                  <Label>Observações</Label>
                  <input value={data.projectInfo.notes}
                    onChange={e => setData(p => ({ ...p, projectInfo: { ...p.projectInfo, notes: e.target.value } }))}
                    placeholder="Opcional"
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-sky-500 placeholder-slate-600" />
                </div>
              </div>
            </div>

            {/* Geometria */}
            <div>
              <SectionTitle icon={Building2} color="text-blue-400">Geometria da Estrutura</SectionTitle>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>Comprimento L (m)</Label>
                  <Num hasError={showErrors && data.structure.length <= 0} value={data.structure.length} onChange={v => setStruct('length', v)} placeholder="20" />
                </div>
                <div>
                  <Label>Largura W (m)</Label>
                  <Num hasError={showErrors && data.structure.width <= 0} value={data.structure.width} onChange={v => setStruct('width', v)} placeholder="15" />
                </div>
                <div>
                  <Label>Altura H (m)</Label>
                  <Num hasError={showErrors && data.structure.height <= 0} value={data.structure.height} onChange={v => setStruct('height', v)} placeholder="10" />
                </div>
              </div>
              <div className="mt-3">
                <Label>Tipo de Construção rs — Tab C.7</Label>
                <Sel hasError={showErrors && data.structure.rs < 0} name="rs" value={data.structure.rs}
                  onChange={e => setStruct('rs', parseFloat(e.target.value))}
                  options={RS_STRUCT_OPTIONS} />
              </div>
            </div>

            {/* Localização */}
            <div>
              <SectionTitle icon={MapPin} color="text-emerald-400">Localização e Densidade de Raios</SectionTitle>
              <div className="space-y-3">
                <div>
                  <Label>Localização Relativa CD — Tab A.1</Label>
                  <Sel hasError={showErrors && data.structure.Cd < 0} name="Cd" value={data.structure.Cd}
                    onChange={e => setStruct('Cd', parseFloat(e.target.value))}
                    options={CD_OPTIONS} />
                </div>
                <div>
                  <Label>Município — NG (Tabela F.1 — 5.565 municípios)</Label>
                  <NgSelector hasError={showErrors && data.density.ng < 0} value={data.density.ng} onChange={(ng) => setDens('ng', ng)} />
                </div>
              </div>
            </div>

            {/* Global */}
            <div>
              <SectionTitle icon={Building2} color="text-slate-400">Ocupação e Classificação Global</SectionTitle>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Total de Pessoas na Estrutura (nt)</Label>
                  <Num hasError={showErrors && data.nt <= 0} value={data.nt} onChange={v => setData(p => ({ ...p, nt: v }))} min={1} step="1" placeholder="10" />
                  <p className="text-[9px] text-slate-500 mt-0.5">Compartilhado entre todas as zonas</p>
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 cursor-pointer p-2 bg-amber-950/20 rounded-lg border border-amber-900/30">
                    <div className="relative shrink-0">
                      <input type="checkbox" checked={data.isCriticalSystem}
                        onChange={e => setData(p => ({ ...p, isCriticalSystem: e.target.checked }))} className="sr-only peer" />
                      <div className="w-9 h-5 bg-slate-700 rounded-full peer-checked:bg-amber-600 transition-colors" />
                      <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-amber-400 block">Sistema Crítico</span>
                      <span className="text-[9px] text-slate-500">FT = 0,1 (UTI, subestação…)</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════
            ABA 2 — LINHA DE ENERGIA
        ═══════════════════════════════════════ */}
        {activeTab === 'linhaP' && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Cable className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-bold text-amber-400">Linha de Energia Elétrica (/P)</span>
              <span className="text-[10px] text-slate-500 ml-1">responsável por NL/P e NI/P</span>
            </div>
            {renderLineForm(data.lineP, setLineP, 'P')}
          </div>
        )}

        {/* ═══════════════════════════════════════
            ABA 3 — LINHA DE SINAL
        ═══════════════════════════════════════ */}
        {activeTab === 'linhaT' && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Cable className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-bold text-cyan-400">Linha de Sinal / Telecom (/T)</span>
              <span className="text-[10px] text-slate-500 ml-1">responsável por NL/T e NI/T</span>
            </div>
            {renderLineForm(data.lineT, setLineT, 'T')}
          </div>
        )}

        {/* ═══════════════════════════════════════
            ABA 4 — ZONAS DE ESTUDO
        ═══════════════════════════════════════ */}
        {activeTab === 'zonas' && (
          <div className="space-y-3">
            <p className="text-[10px] text-slate-400">Cada zona possui seus próprios fatores de perda e proteção. N_D, N_M, N_L são globais (compartilhados).</p>
            {data.zones.map((zone, zi) => (
              <div key={zone.id} className="border border-slate-700 rounded-lg overflow-hidden">
                {/* Header do card */}
                <div className="flex items-center gap-2 p-2.5 bg-slate-800/80">
                  <span className="text-[10px] font-bold text-purple-400 shrink-0">Z{zi + 1}</span>
                  <input value={zone.name}
                    onChange={e => updateZone(zi, 'name', e.target.value)}
                    className="flex-1 bg-transparent text-xs text-white outline-none border-b border-slate-600 focus:border-purple-400 pb-0.5" />
                  {data.zones.length > 1 && (
                    <button type="button" onClick={() => removeZone(zi)}
                      className="text-red-400 hover:text-red-300 text-xs px-1">✕</button>
                  )}
                </div>
                <div className="p-3 space-y-3">
                  {/* Ocupação */}
                  <div className="grid grid-cols-2 gap-2">
                    <div><Label>Pessoas nz</Label><Num value={zone.nz} onChange={v => updateZone(zi,'nz',v)} min={1} step="1" /></div>
                    <div><Label>Horas/ano tz</Label><Num value={zone.tz} onChange={v => updateZone(zi,'tz',v)} min={1} max={8760} step="1" /></div>
                  </div>
                  {/* Perdas */}
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">Perdas — Tab C.2</p>
                    <div className="grid grid-cols-1 gap-2">
                      <div>
                        <Label>LT — Choque Tab C.2</Label>
                        <div className="w-full bg-slate-900/50 border border-slate-700/50 text-slate-500 rounded-md px-2.5 py-1.5 text-xs select-none cursor-not-allowed">
                          0.01 — Fixo para todas estruturas
                        </div>
                      </div>
                      <div><Label>LF — Incêndio</Label><Sel name={`LF${zi}`} value={zone.LF} onChange={e => updateZone(zi,'LF',parseFloat(e.target.value))} options={LF_OPTIONS} /></div>
                      <div><Label>LO — Falha Sistemas</Label><Sel name={`LO${zi}`} value={zone.LO} onChange={e => updateZone(zi,'LO',parseFloat(e.target.value))} options={LO_OPTIONS} /></div>
                    </div>
                  </div>
                  {/* Fatores */}
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">Fatores de Redução — Tab C.3–C.6</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div><Label>Piso rt</Label><Sel name={`rt${zi}`} value={zone.rt} onChange={e => updateZone(zi,'rt',parseFloat(e.target.value))} options={RT_OPTIONS} /></div>
                      <div><Label>Incêndio rp</Label><Sel name={`rp${zi}`} value={zone.rp} onChange={e => updateZone(zi,'rp',parseFloat(e.target.value))} options={RP_OPTIONS} /></div>
                      <div><Label>Risco rf</Label><Sel name={`rf${zi}`} value={zone.rf} onChange={e => updateZone(zi,'rf',parseFloat(e.target.value))} options={RF_OPTIONS} /></div>
                      <div><Label>Pânico hz</Label><Sel name={`hz${zi}`} value={zone.hz} onChange={e => updateZone(zi,'hz',parseFloat(e.target.value))} options={HZ_OPTIONS} /></div>
                    </div>
                  </div>
                  {/* Proteção */}
                  <div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">Proteção — Tab B.1–B.5</p>
                    <div className="grid grid-cols-1 gap-2">
                      <div><Label>PTA — Choque Tab B.1</Label><Sel name={`PTA${zi}`} value={zone.PTA} onChange={e => updateZone(zi,'PTA',parseFloat(e.target.value))} options={PTA_OPTIONS} /></div>
                      <div><Label>PB — SPDA Tab B.2</Label><Sel name={`PB${zi}`} value={zone.PB} onChange={e => updateZone(zi,'PB',parseFloat(e.target.value))} options={PB_OPTIONS} /></div>
                      <div><Label>PSPD — DPS Coordenado Tab B.3</Label><Sel name={`PSPD${zi}`} value={zone.PSPD} onChange={e => updateZone(zi,'PSPD',parseFloat(e.target.value))} options={PSPD_OPTIONS} /></div>
                      <div><Label>KS3 — Fiação Interna Tab B.5</Label><Sel name={`KS3${zi}`} value={zone.KS3} onChange={e => updateZone(zi,'KS3',parseFloat(e.target.value))} options={KS3_OPTIONS} /></div>
                      <div><Label>UW Interna (kV) — KS4 = 1/UW</Label><Sel name={`UW${zi}`} value={zone.UW_interna} onChange={e => updateZone(zi,'UW_interna',parseFloat(e.target.value))} options={UW_OPTIONS.filter(o => typeof o.value === 'number' && o.value > 0)} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div>
                        <Label>KS1 — Descidas SPDA (wm1 m)</Label>
                        <input type="number" min={0} step="1" placeholder="ex: 5"
                          onChange={e => updateZone(zi,'KS1',Math.min(1, 0.12 * (parseFloat(e.target.value)||0)))}
                          className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-blue-500" />
                        <p className="text-[9px] text-slate-500 mt-0.5">KS1 = {zone.KS1.toFixed(3)}</p>
                      </div>
                      <div>
                        <Label>KS2 — Blindagem Interna (wm2 m)</Label>
                        <input type="number" min={0} step="1" placeholder="ex: 10"
                          onChange={e => updateZone(zi,'KS2',Math.min(1, 0.12 * (parseFloat(e.target.value)||0)))}
                          className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-blue-500" />
                        <p className="text-[9px] text-slate-500 mt-0.5">KS2 = {zone.KS2.toFixed(3)}</p>
                      </div>
                    </div>
                  </div>
                  {/* Explosão */}
                  <label className="flex items-center gap-2.5 cursor-pointer p-2 bg-red-950/20 rounded-lg border border-red-900/30">
                    <div className="relative">
                      <input type="checkbox" checked={zone.hasExplosionRisk}
                        onChange={e => updateZone(zi,'hasExplosionRisk',e.target.checked)} className="sr-only peer" />
                      <div className="w-9 h-5 bg-slate-700 rounded-full peer-checked:bg-red-600 transition-colors" />
                      <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-red-400">Risco de Explosão nesta zona</span>
                      <p className="text-[9px] text-slate-400">Ativa RC, RW, RZ, FW, FZ · FT = 0,1</p>
                    </div>
                  </label>
                </div>
              </div>
            ))}
            <button type="button" onClick={addZone}
              className="w-full py-2.5 border border-dashed border-slate-600 text-slate-400 text-xs rounded-lg hover:border-purple-500 hover:text-purple-400 transition-colors flex items-center justify-center gap-1.5">
              + Nova Zona de Estudo
            </button>
          </div>
        )}

        {/* BLOCO REMOVIDO: proteção e perdas foram integrados às zonas acima */}
        {false && (
          <div className="space-y-5">

            {/* Choque e SPDA */}
            <div>
              <SectionTitle icon={ShieldAlert} color="text-red-400">SPDA e Choque na Estrutura</SectionTitle>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label>Proteção Choque Estrutura PTA — Tab B.1</Label>
                  <Sel name="PTA" value={data.protection.PTA}
                    onChange={e => setProt('PTA', parseFloat(e.target.value))}
                    options={PTA_OPTIONS} />
                  <p className="text-[9px] text-slate-500 mt-0.5">PA = PTA × PB  (Equação B.1)</p>
                </div>
                <div className="col-span-2">
                  <Label>Nível SPDA PB — Tab B.2</Label>
                  <Sel name="PB" value={data.protection.PB}
                    onChange={e => setProt('PB', parseFloat(e.target.value))}
                    options={PB_OPTIONS} />
                </div>
              </div>
            </div>

            {/* Sistemas Internos */}
            <div>
              <SectionTitle icon={ShieldAlert} color="text-purple-400">Sistemas Internos — PC e PM</SectionTitle>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <Label>DPS Coordenado PSPD — Tab B.3</Label>
                  <Sel name="PSPD_struct" value={data.protection.PSPD}
                    onChange={e => setProt('PSPD', parseFloat(e.target.value))}
                    options={PSPD_OPTIONS} />
                  <p className="text-[9px] text-slate-500 mt-0.5">PC = PSPD × CLD · PM = PSPD × (KS1×KS2×KS3×KS4)²</p>
                </div>
                <div className="col-span-2">
                  <Label>Tensão Suportável Sistemas Internos UW (kV) — KS4 = 1/UW</Label>
                  <Sel name="UW_interna" value={data.protection.UW_interna}
                    onChange={e => setProt('UW_interna', parseFloat(e.target.value))}
                    options={UW_OPTIONS.filter(o => typeof o.value === 'number' && o.value > 0)} />
                </div>
                <div className="col-span-2">
                  <Label>Fiação Interna KS3 — Tab B.5</Label>
                  <Sel name="KS3" value={data.protection.KS3}
                    onChange={e => setProt('KS3', parseFloat(e.target.value))}
                    options={KS3_OPTIONS} />
                </div>
                <div>
                  <Label>Espaç. Descidas SPDA wm1 (m) → KS1</Label>
                  <input type="number" min={0} step="1" placeholder="ex: 5"
                    onChange={e => {
                      const wm = parseFloat(e.target.value) || 0;
                      setProt('KS1', Math.min(1, 0.12 * wm));
                    }}
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-blue-500 placeholder-slate-600" />
                  <p className="text-[9px] text-slate-500 mt-0.5">KS1 = 0,12 × wm1 = {data.protection.KS1.toFixed(3)}</p>
                </div>
                <div>
                  <Label>Espaç. Blindagem Interna wm2 (m) → KS2</Label>
                  <input type="number" min={0} step="1" placeholder="ex: 10"
                    onChange={e => {
                      const wm = parseFloat(e.target.value) || 0;
                      setProt('KS2', Math.min(1, 0.12 * wm));
                    }}
                    className="w-full bg-slate-900 border border-slate-600 rounded-md px-2.5 py-1.5 text-xs text-white outline-none focus:ring-1 focus:ring-blue-500 placeholder-slate-600" />
                  <p className="text-[9px] text-slate-500 mt-0.5">KS2 = 0,12 × wm2 = {data.protection.KS2.toFixed(3)}</p>
                </div>
              </div>
            </div>

            {/* Risco Explosão */}
            <div className="flex items-center gap-3 p-3 bg-red-950/20 rounded-lg border border-red-900/30">
              <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                <div className="relative">
                  <input type="checkbox" checked={data.protection.hasExplosionRisk}
                    onChange={e => setProt('hasExplosionRisk', e.target.checked)} className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-700 rounded-full peer-checked:bg-red-600 transition-colors" />
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                </div>
                <span className="text-xs font-semibold text-red-400">Risco de Explosão</span>
              </label>
              <p className="text-[9px] text-slate-400">Ativa RC, RW, RZ, FW e FZ · FT = 0,1</p>
            </div>

            {/* Sistema Crítico */}
            <div className="flex items-center gap-3 p-3 bg-amber-950/20 rounded-lg border border-amber-900/30">
              <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                <div className="relative">
                  <input type="checkbox" checked={data.protection.isCriticalSystem}
                    onChange={e => setProt('isCriticalSystem', e.target.checked)} className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-700 rounded-full peer-checked:bg-amber-600 transition-colors" />
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-amber-400">Sistema Crítico</span>
                  <p className="text-[9px] text-slate-400 mt-0.5">Falha afeta comunidade ou ameaça vidas indiretamente</p>
                  <p className="text-[9px] text-slate-500">Ex: UTI, centro de controle, subestação, tráfego aéreo</p>
                </div>
              </label>
              <p className="text-[9px] text-amber-500 font-bold">FT = 0,1</p>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════
            ABA 5 — PERDAS / ZONA DE ESTUDO
        ═══════════════════════════════════════ */}
        {activeTab === 'perdas' && (
          <div className="space-y-5">

            {/* Ocupação */}
            <div>
              <SectionTitle icon={Cpu} color="text-purple-400">Ocupação da Zona de Estudo</SectionTitle>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>Pessoas na Zona nz</Label>
                  <Num value={data.zone.nz} onChange={v => setZone('nz', v)} min={1} step="1" placeholder="10" />
                </div>
                <div>
                  <Label>Pessoas Total nt</Label>
                  <Num value={data.zone.nt} onChange={v => setZone('nt', v)} min={1} step="1" placeholder="10" />
                </div>
                <div>
                  <Label>Horas/Ano na Zona tz</Label>
                  <Num value={data.zone.tz} onChange={v => setZone('tz', v)} min={1} max={8760} step="1" placeholder="8760" />
                </div>
              </div>
              <div className="mt-2 text-[10px] text-slate-500 bg-slate-900/40 rounded p-2 font-mono border border-slate-700/50">
                Fração = (nz/nt) × (tz/8760) ={' '}
                <strong className="text-slate-300">
                  {((data.zone.nz / Math.max(data.zone.nt, 1)) * (data.zone.tz / 8760)).toFixed(4)}
                </strong>
              </div>
            </div>

            {/* Valores típicos de perda */}
            <div>
              <SectionTitle icon={Cpu} color="text-purple-400">Valores Típicos de Perda — Tab C.2</SectionTitle>
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <Label>Perda por Choque D1 — LT</Label>
                  <Sel name="LT" value={data.zone.LT} onChange={e => setZone('LT', parseFloat(e.target.value))} options={LT_OPTIONS} />
                </div>
                <div>
                  <Label>Perda por Incêndio D2 — LF</Label>
                  <Sel name="LF" value={data.zone.LF} onChange={e => setZone('LF', parseFloat(e.target.value))} options={LF_OPTIONS} />
                </div>
                <div>
                  <Label>Perda por Falha Sistemas D3 — LO</Label>
                  <Sel name="LO" value={data.zone.LO} onChange={e => setZone('LO', parseFloat(e.target.value))} options={LO_OPTIONS} />
                </div>
              </div>
            </div>

            {/* Fatores de redução */}
            <div>
              <SectionTitle icon={Cpu} color="text-purple-400">Fatores de Redução / Aumento</SectionTitle>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Tipo de Piso rt — Tab C.3</Label>
                  <Sel name="rt" value={data.zone.rt} onChange={e => setZone('rt', parseFloat(e.target.value))} options={RT_OPTIONS} />
                </div>
                <div>
                  <Label>Proteção contra Incêndio rp — Tab C.4</Label>
                  <Sel name="rp" value={data.zone.rp} onChange={e => setZone('rp', parseFloat(e.target.value))} options={RP_OPTIONS} />
                </div>
                <div>
                  <Label>Risco de Incêndio rf — Tab C.5</Label>
                  <Sel name="rf" value={data.zone.rf} onChange={e => setZone('rf', parseFloat(e.target.value))} options={RF_OPTIONS} />
                </div>
                <div>
                  <Label>Perigo Especial hz — Tab C.6</Label>
                  <Sel name="hz" value={data.zone.hz} onChange={e => setZone('hz', parseFloat(e.target.value))} options={HZ_OPTIONS} />
                </div>
              </div>
            </div>

            {/* Preview perdas */}
            <div className="bg-slate-900/60 rounded-lg border border-slate-700/50 p-3 font-mono text-[10px] space-y-0.5">
              <p className="text-slate-500 font-bold mb-1">Preview das Perdas Calculadas:</p>
              <p className="text-slate-300">
                LA = rt × LT × fração × rs ={' '}
                <strong>
                  {(data.zone.rt > 0 && data.zone.LT > 0
                    ? (data.zone.rt * data.zone.LT * (data.zone.nz / Math.max(data.zone.nt, 1)) * (data.zone.tz / 8760) * data.structure.rs)
                    : 0
                  ).toExponential(3)}
                </strong>
              </p>
              <p className="text-slate-300">
                LB = rp × rf × hz × LF × fração × rs ={' '}
                <strong>
                  {(data.zone.rp > 0 && data.zone.rf > 0 && data.zone.LF > 0
                    ? (data.zone.rp * data.zone.rf * data.zone.hz * data.zone.LF * (data.zone.nz / Math.max(data.zone.nt, 1)) * (data.zone.tz / 8760) * data.structure.rs)
                    : 0
                  ).toExponential(3)}
                </strong>
              </p>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════
            ABA 6 — R2 / R3 / R4
        ═══════════════════════════════════════ */}
        {activeTab === 'riscos' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              Riscos secundários são opcionais e complementam a análise de R1 e F.
            </p>

            {/* R2 */}
            <div className="rounded-lg border border-slate-700 overflow-hidden">
              <div className="flex items-center gap-3 p-3 bg-slate-800">
                <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                  <div className="relative">
                    <input type="checkbox" checked={data.lossFactors.calculateR2}
                      onChange={e => setLoss('calculateR2', e.target.checked)} className="sr-only peer" />
                    <div className="w-9 h-5 bg-slate-700 rounded-full peer-checked:bg-blue-600 transition-colors" />
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                  </div>
                  <span className="text-sm font-bold text-blue-300">R2 — Serviço Público</span>
                </label>
                <span className="text-[10px] text-slate-500">RT = 10⁻³</span>
              </div>
              {data.lossFactors.calculateR2 && (
                <div className="p-3 bg-slate-900/40 border-t border-slate-700">
                  <Label>Perda por Falha de Serviço Lo</Label>
                  <Sel name="Lo" value={data.lossFactors.Lo}
                    onChange={e => setLoss('Lo', parseFloat(e.target.value))}
                    options={[{ label: 'Selecione Lo', value: -1 },
                      { label: 'Lo = 0,001', value: 0.001 }, { label: 'Lo = 0,01', value: 0.01 }, { label: 'Lo = 0,1', value: 0.1 }]} />
                </div>
              )}
            </div>

            {/* R3 */}
            <div className="rounded-lg border border-slate-700 overflow-hidden">
              <div className="flex items-center gap-3 p-3 bg-slate-800">
                <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                  <div className="relative">
                    <input type="checkbox" checked={data.lossFactors.calculateR3}
                      onChange={e => setLoss('calculateR3', e.target.checked)} className="sr-only peer" />
                    <div className="w-9 h-5 bg-slate-700 rounded-full peer-checked:bg-purple-600 transition-colors" />
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                  </div>
                  <span className="text-sm font-bold text-purple-300">R3 — Patrimônio Cultural</span>
                </label>
                <span className="text-[10px] text-slate-500">RT = 10⁻⁴</span>
              </div>
              {data.lossFactors.calculateR3 && (
                <div className="p-3 bg-slate-900/40 border-t border-slate-700 grid grid-cols-2 gap-3">
                  <div>
                    <Label>Valor do Acervo cZ (R$)</Label>
                    <Num value={data.lossFactors.cZ} onChange={v => setLoss('cZ', v)} step="1000" placeholder="0" />
                  </div>
                  <div>
                    <Label>Valor Total Estrutura cT (R$)</Label>
                    <Num value={data.lossFactors.cT_R3} onChange={v => setLoss('cT_R3', v)} step="1000" placeholder="0" />
                  </div>
                </div>
              )}
            </div>

            {/* R4 */}
            <div className="rounded-lg border border-slate-700 overflow-hidden">
              <div className="flex items-center gap-3 p-3 bg-slate-800">
                <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                  <div className="relative">
                    <input type="checkbox" checked={data.lossFactors.calculateR4}
                      onChange={e => setLoss('calculateR4', e.target.checked)} className="sr-only peer" />
                    <div className="w-9 h-5 bg-slate-700 rounded-full peer-checked:bg-amber-600 transition-colors" />
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                  </div>
                  <span className="text-sm font-bold text-amber-300">R4 — Econômico</span>
                </label>
                <span className="text-[10px] text-slate-500">RT = 10⁻³</span>
              </div>
              {data.lossFactors.calculateR4 && (
                <div className="p-3 bg-slate-900/40 border-t border-slate-700 grid grid-cols-2 gap-3">
                  {[['Animais cA (R$)', 'cA'], ['Construção cB (R$)', 'cB'],
                    ['Conteúdo cC (R$)', 'cC'], ['Sistemas cS (R$)', 'cS']].map(([lbl, k]) => (
                    <div key={k}>
                      <Label>{lbl}</Label>
                      <Num value={(data.lossFactors as unknown as Record<string, number>)[k]} onChange={v => setLoss(k, v)} step="1000" placeholder="0" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="mx-3 mt-3 p-2.5 bg-red-950/40 border border-red-900 rounded-lg flex items-center gap-2 text-red-400 text-[11px] font-bold shrink-0">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Botão Calcular — fixo no rodapé */}
      <div className="p-3 border-t mt-3 border-slate-700 shrink-0 bg-slate-800/90">
        <button type="submit"
          className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-bold rounded-lg shadow transition-all flex items-center justify-center gap-2">
          <Zap className="w-4 h-4" /> Calcular Risco — NBR 5419-2:2026
        </button>
      </div>
    </form>
  );
}
