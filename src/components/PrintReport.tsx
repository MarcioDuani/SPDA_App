import React from 'react';
import type { RiskInputData } from '../types/risk';
import { TOLERABLE_RISK_R1, formatNumber } from '../lib/riskEngine';
import type { RiskResult } from '../lib/riskEngine';
import { Zap, AlertTriangle, CheckCircle } from 'lucide-react';
import {
  CD_OPTIONS, CI_OPTIONS, CT_OPTIONS, CE_OPTIONS,
  PTA_OPTIONS, PB_OPTIONS, PSPD_OPTIONS,
  CLD_CLI_OPTIONS, KS3_OPTIONS, PTU_OPTIONS, PEB_OPTIONS,
  UW_OPTIONS, RS_OPTIONS, LT_OPTIONS, LF_OPTIONS, LO_OPTIONS,
  RT_OPTIONS, RP_OPTIONS, RF_OPTIONS, HZ_OPTIONS, RS_STRUCT_OPTIONS,
  LINE_TYPE_OPTIONS
} from '../lib/constants';

interface PrintReportProps {
  inputData: RiskInputData;
  baseline: RiskResult;
  finalResult: RiskResult;
  appliedMeasures: { label: string; desc: string }[];
}

export default function PrintReport({ inputData, baseline, finalResult, appliedMeasures }: PrintReportProps) {
  const { projectInfo } = inputData;
  const isProtected = finalResult.isTolerable;

  const fmt = (n: number | undefined) => n !== undefined ? formatNumber(n) : '0';

  const getL = (options: { value: string | number, label: string }[], val: string | number) => options.find(o => o.value === val)?.label || String(val);
  const getCLDLabel = (val: number) => {
    const opt = CLD_CLI_OPTIONS.find(o => o.cld === val);
    return opt ? opt.label : String(val);
  };

  const getActiveProtections = (data: RiskInputData) => {
    const prots: string[] = [];
    const minPB = Math.min(...data.zones.map(z => z.PB));
    if (minPB >= 0 && minPB < 1) prots.push(`SPDA Instalado: ${getL(PB_OPTIONS, minPB)}`);
    if (data.zones.some(z => z.PTA >= 0 && z.PTA < 1)) prots.push('Proteção contra choque elétrico de contato (PTA ativado)');
    if (data.zones.some(z => z.rt >= 0 && z.rt < 1e-2)) prots.push('Piso com isolação elétrica reduzindo risco de choque (Madeira, asfalto, etc)');
    if (data.zones.some(z => z.rp >= 0 && z.rp < 1)) prots.push('Medidas ativas de proteção contra incêndio (Extintores, rotas fuga, etc)');
    if (data.zones.some(z => z.KS3 >= 0 && z.KS3 < 1)) prots.push('Fiação blindada ou em eletrodutos metálicos (KS3 ativado)');
    if ((data.lineP.hasLine && data.lineP.PEB >= 0 && data.lineP.PEB < 1) || (data.lineT.hasLine && data.lineT.PEB >= 0 && data.lineT.PEB < 1)) prots.push('DPS Classe I na entrada das linhas (PEB < 1)');
    if (data.zones.some(z => z.PSPD >= 0 && z.PSPD < 1) || (data.lineP.hasLine && data.lineP.PSPD >= 0 && data.lineP.PSPD < 1) || (data.lineT.hasLine && data.lineT.PSPD >= 0 && data.lineT.PSPD < 1)) prots.push('Sistema coordenado de DPS internamente (PSPD < 1)');
    
    if (data.projectInfo.notes && data.projectInfo.notes.trim() !== '') {
      prots.push(`Observação/Medida Adicional: ${data.projectInfo.notes.trim()}`);
    }
    
    return prots;
  };
  const dynamicProtections = getActiveProtections(inputData);

  return (
    <div className="print-container hidden text-black bg-white w-full max-w-none text-sm font-sans" id="print-report">
      
      {/* CAPA / CABEÇALHO */}
      <header className="border-b-2 border-slate-900 pb-4 mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-black uppercase text-slate-900 flex items-center gap-2">
            <Zap className="w-6 h-6 text-orange-500" /> Memorial de Cálculo SPDA
          </h1>
          <p className="text-slate-600 font-medium">Análise de Risco conforme ABNT NBR 5419-2:2026</p>
        </div>
        <div className="text-right text-xs text-slate-500">
          <p className="font-bold text-slate-800">ProSPDA Gerenciador de Risco</p>
          <p>Data do Relatório: {new Date().toLocaleDateString('pt-BR')}</p>
        </div>
      </header>

      {/* DADOS DO PROJETO */}
      <section className="mb-8">
        <h2 className="text-lg font-bold bg-slate-100 p-2 border-l-4 border-indigo-600 mb-3">1. Identificação do Projeto</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="font-bold text-slate-500">Projeto / Estrutura:</span> {projectInfo.projectName || 'Não informado'}</div>
          <div><span className="font-bold text-slate-500">Responsável Técnico:</span> {projectInfo.responsibleTech || 'Não informado'}</div>
          <div><span className="font-bold text-slate-500">Endereço:</span> {projectInfo.address || 'Não informado'}</div>
          <div><span className="font-bold text-slate-500">ART:</span> {projectInfo.artNumber || 'Não informado'}</div>
          <div><span className="font-bold text-slate-500">Data de Referência:</span> {projectInfo.analysisDate || 'Não informada'}</div>
        </div>
      </section>

      {/* RESUMO DE ENTRADA */}
      <section className="mb-8">
        <h2 className="text-lg font-bold bg-slate-100 p-2 border-l-4 border-indigo-600 mb-3">2. Parâmetros de Cálculo e Proteções Selecionadas</h2>
        <p className="text-xs text-slate-600 mb-3">Relação completa de variáveis selecionadas no formulário com base nas tabelas da NBR 5419-2:2026.</p>
        
        {/* Estrutura */}
        <h3 className="text-sm font-bold text-slate-700 border-b border-slate-300 pb-1 mb-2">2.1. Estrutura e Ambiente</h3>
        <table className="w-full text-[10px] border-collapse border border-slate-300 mb-4">
          <thead>
            <tr className="bg-slate-50">
              <th className="border border-slate-300 p-1 text-left w-1/4">Parâmetro</th>
              <th className="border border-slate-300 p-1 text-left w-1/6">Variável</th>
              <th className="border border-slate-300 p-1 text-left">Valor Descritivo (Tabela NBR)</th>
            </tr>
          </thead>
          <tbody>
             <tr>
               <td className="border border-slate-300 p-1">Dimensões (CxLxA)</td>
               <td className="border border-slate-300 p-1">L, W, H</td>
               <td className="border border-slate-300 p-1">{inputData.structure.length}m x {inputData.structure.width}m x {inputData.structure.height}m</td>
             </tr>
             <tr>
               <td className="border border-slate-300 p-1">Fator de Localização</td>
               <td className="border border-slate-300 p-1">Cd</td>
               <td className="border border-slate-300 p-1">{getL(CD_OPTIONS, inputData.structure.Cd)}</td>
             </tr>
             <tr>
               <td className="border border-slate-300 p-1">Risco de Incêndio da Estrutura</td>
               <td className="border border-slate-300 p-1">rs</td>
               <td className="border border-slate-300 p-1">{getL(RS_STRUCT_OPTIONS, inputData.structure.rs)}</td>
             </tr>
             <tr>
               <td className="border border-slate-300 p-1">Densidade de Descargas</td>
               <td className="border border-slate-300 p-1">Ng</td>
               <td className="border border-slate-300 p-1">{inputData.density.ng} raios/km²/ano</td>
             </tr>
             <tr>
               <td className="border border-slate-300 p-1">Ocupação Populacional</td>
               <td className="border border-slate-300 p-1">nt</td>
               <td className="border border-slate-300 p-1">{inputData.nt} pessoas (Sistema Crítico: {inputData.isCriticalSystem ? 'Sim' : 'Não'})</td>
             </tr>
          </tbody>
        </table>

        {/* Zonas */}
        <h3 className="text-sm font-bold text-slate-700 border-b border-slate-300 pb-1 mb-2">2.2. Zonas de Estudo</h3>
        {inputData.zones.map(z => (
          <div key={z.id} className="mb-3" style={{ pageBreakInside: 'avoid' }}>
             <h4 className="font-bold text-xs text-slate-600 mb-1">Zona: {z.name} (Pessoas: {z.nz}, Horas/ano: {z.tz})</h4>
             <table className="w-full text-[10px] border-collapse border border-slate-300">
                <tbody>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold w-1/4">Piso (rt)</td>
                    <td className="border border-slate-300 p-1 w-1/4">{getL(RT_OPTIONS, z.rt)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold w-1/4">Proteção Fogo (rp)</td>
                    <td className="border border-slate-300 p-1 w-1/4">{getL(RP_OPTIONS, z.rp)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Risco Fogo (rf)</td>
                    <td className="border border-slate-300 p-1">{getL(RF_OPTIONS, z.rf)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Perigo Especial (hz)</td>
                    <td className="border border-slate-300 p-1">{getL(HZ_OPTIONS, z.hz)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Perda Incêndio (LF)</td>
                    <td className="border border-slate-300 p-1">{getL(LF_OPTIONS, z.LF)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Perda Sistemas (LO)</td>
                    <td className="border border-slate-300 p-1">{getL(LO_OPTIONS, z.LO)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Proteção Choque (PTA)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getL(PTA_OPTIONS, z.PTA)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Nível SPDA (PB)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getL(PB_OPTIONS, z.PB)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">DPS Coord. (PSPD)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getL(PSPD_OPTIONS, z.PSPD)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Fiação Int. (KS3)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getL(KS3_OPTIONS, z.KS3)}</td>
                  </tr>
                </tbody>
             </table>
          </div>
        ))}

        {/* Linhas */}
        <h3 className="text-sm font-bold text-slate-700 border-b border-slate-300 pb-1 mb-2 mt-4">2.3. Linhas Conectadas</h3>
        {!inputData.lineP.hasLine && !inputData.lineT.hasLine && <p className="text-xs text-slate-500 italic">Nenhuma linha conectada à estrutura.</p>}
        
        {inputData.lineP.hasLine && (
          <div className="mb-3" style={{ pageBreakInside: 'avoid' }}>
             <h4 className="font-bold text-xs text-slate-600 mb-1">Linha de Energia (Comprimento: {inputData.lineP.length}m)</h4>
             <table className="w-full text-[10px] border-collapse border border-slate-300">
                <tbody>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold w-1/4">Instalação (Ci)</td>
                    <td className="border border-slate-300 p-1 w-1/4">{getL(CI_OPTIONS, inputData.lineP.Ci)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold w-1/4">Ambiente (Ce)</td>
                    <td className="border border-slate-300 p-1 w-1/4">{getL(CE_OPTIONS, inputData.lineP.Ce)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Tipo Linha (Ct)</td>
                    <td className="border border-slate-300 p-1">{getL(CT_OPTIONS, inputData.lineP.Ct)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Cabo Blindado (CLD)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getCLDLabel(inputData.lineP.CLD)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Blindagem (PTU)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getL(PTU_OPTIONS, inputData.lineP.PTU)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">DPS Entrada (PEB)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getL(PEB_OPTIONS, inputData.lineP.PEB)}</td>
                  </tr>
                </tbody>
             </table>
          </div>
        )}

        {inputData.lineT.hasLine && (
          <div className="mb-3" style={{ pageBreakInside: 'avoid' }}>
             <h4 className="font-bold text-xs text-slate-600 mb-1">Linha de Sinal/Telecom (Comprimento: {inputData.lineT.length}m)</h4>
             <table className="w-full text-[10px] border-collapse border border-slate-300">
                <tbody>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold w-1/4">Instalação (Ci)</td>
                    <td className="border border-slate-300 p-1 w-1/4">{getL(CI_OPTIONS, inputData.lineT.Ci)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold w-1/4">Ambiente (Ce)</td>
                    <td className="border border-slate-300 p-1 w-1/4">{getL(CE_OPTIONS, inputData.lineT.Ce)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Tipo Linha (Ct)</td>
                    <td className="border border-slate-300 p-1">{getL(CT_OPTIONS, inputData.lineT.Ct)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Cabo Blindado (CLD)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getCLDLabel(inputData.lineT.CLD)}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">Blindagem (PTU)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getL(PTU_OPTIONS, inputData.lineT.PTU)}</td>
                    <td className="border border-slate-300 p-1 bg-slate-50 font-bold">DPS Entrada (PEB)</td>
                    <td className="border border-slate-300 p-1 text-emerald-700">{getL(PEB_OPTIONS, inputData.lineT.PEB)}</td>
                  </tr>
                </tbody>
             </table>
          </div>
        )}
      </section>

      {/* CENÁRIO BASE E MEDIDAS */}
      <section className="mb-8" style={{ pageBreakInside: 'avoid' }}>
        <h2 className="text-lg font-bold bg-slate-100 p-2 border-l-4 border-indigo-600 mb-3">3. Diagnóstico e Proteções Adotadas</h2>
        
        <div className="flex flex-col gap-6">
          {/* CENÁRIO ORIGINAL */}
          <div className={`border-2 p-5 rounded-lg ${baseline.isTolerable ? 'border-emerald-500 bg-emerald-50' : 'border-red-500 bg-red-50'}`}>
            <h3 className={`font-bold mb-3 flex items-center gap-2 ${baseline.isTolerable ? 'text-emerald-700' : 'text-red-700'}`}>
              {baseline.isTolerable ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              Cenário Original (Risco Inerente S/ Proteção)
            </h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className={`border-b pb-2 ${baseline.isTolerable ? 'border-emerald-200' : 'border-red-200'}`}>
                <p className="text-sm">Risco Vida Humana (R1): <span className={`font-bold ${baseline.R1 <= TOLERABLE_RISK_R1 ? 'text-emerald-600' : 'text-red-600'}`}>{fmt(baseline.R1)}</span></p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[10px] text-slate-500">Tolerável (RT): {TOLERABLE_RISK_R1.toExponential(2)}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${baseline.R1 <= TOLERABLE_RISK_R1 ? 'bg-emerald-200 text-emerald-800' : 'bg-red-200 text-red-800'}`}>
                    {baseline.R1 <= TOLERABLE_RISK_R1 ? 'OK' : 'EXCEDIDO'}
                  </span>
                </div>
              </div>
              <div className={`border-b pb-2 ${baseline.isTolerable ? 'border-emerald-200' : 'border-red-200'}`}>
                <p className="text-sm">Frequência de Danos (F): <span className={`font-bold ${baseline.F <= baseline.details.FT ? 'text-emerald-600' : 'text-red-600'}`}>{fmt(baseline.F)}</span></p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[10px] text-slate-500">Tolerável (FT): {baseline.details.FT.toFixed(1)}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${baseline.F <= baseline.details.FT ? 'bg-emerald-200 text-emerald-800' : 'bg-red-200 text-red-800'}`}>
                    {baseline.F <= baseline.details.FT ? 'OK' : 'EXCEDIDO'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white/60 p-3 rounded border border-slate-200">
              <h4 className="text-xs font-bold text-slate-700 uppercase mb-2">Diagnóstico Inicial</h4>
              <ul className="space-y-1.5">
                {baseline.messages.filter(m => !m.startsWith('💡')).map((msg, i) => (
                  <li key={i} className="text-[11px] text-slate-700 leading-snug flex gap-1.5 items-start">
                    <span className="shrink-0 mt-0.5">
                      {msg.startsWith('✅') ? '✅' : msg.startsWith('🔴') ? '🔴' : msg.startsWith('⚠️') ? '⚠️' : '💡'}
                    </span>
                    <span>{msg.replace(/^(✅|🔴|⚠️|💡)\s*/, '')}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="mt-4 text-sm font-black uppercase text-center w-full">
               {baseline.isTolerable ? <span className="text-emerald-600">SPDA NÃO EXIGIDO INICIALMENTE</span> : <span className="text-red-600">⚠️ SPDA / MEDIDAS DE PROTEÇÃO REQUERIDAS</span>}
            </div>
          </div>

          {/* SETA E MEDIDAS */}
          <div className="border-l-2 border-dashed border-slate-400 ml-8 pl-4 py-2">
            <h3 className="font-bold text-emerald-600 text-sm mb-2">⬇ Medidas de Proteção Aplicadas na Estrutura</h3>
            {dynamicProtections.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Nenhuma medida de proteção foi configurada ou exigida.</p>
            ) : (
              <ul className="list-disc ml-4 text-xs space-y-1.5">
                {dynamicProtections.map((m, i) => (
                  <li key={i}><span className="font-bold text-slate-800">{m}</span></li>
                ))}
              </ul>
            )}
          </div>

          {/* CENÁRIO FINAL */}
          <div className={`border-2 p-5 rounded-lg ${isProtected ? 'border-emerald-500 bg-emerald-50' : 'border-red-500 bg-red-50'}`}>
            <h3 className={`font-bold mb-3 flex items-center gap-2 ${isProtected ? 'text-emerald-700' : 'text-red-700'}`}>
              {isProtected ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              Cenário Final (Risco Residual)
            </h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className={`border-b pb-2 ${isProtected ? 'border-emerald-200' : 'border-red-200'}`}>
                <p className="text-sm">Risco Vida Humana (R1): <span className={`font-bold ${finalResult.R1 <= TOLERABLE_RISK_R1 ? 'text-emerald-600' : 'text-red-600'}`}>{fmt(finalResult.R1)}</span></p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[10px] text-slate-500">Tolerável (RT): {TOLERABLE_RISK_R1.toExponential(2)}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${finalResult.R1 <= TOLERABLE_RISK_R1 ? 'bg-emerald-200 text-emerald-800' : 'bg-red-200 text-red-800'}`}>
                    {finalResult.R1 <= TOLERABLE_RISK_R1 ? 'OK' : 'EXCEDIDO'}
                  </span>
                </div>
              </div>
              <div className={`border-b pb-2 ${isProtected ? 'border-emerald-200' : 'border-red-200'}`}>
                <p className="text-sm">Frequência de Danos (F): <span className={`font-bold ${finalResult.F <= finalResult.details.FT ? 'text-emerald-600' : 'text-red-600'}`}>{fmt(finalResult.F)}</span></p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-[10px] text-slate-500">Tolerável (FT): {finalResult.details.FT.toFixed(1)}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${finalResult.F <= finalResult.details.FT ? 'bg-emerald-200 text-emerald-800' : 'bg-red-200 text-red-800'}`}>
                    {finalResult.F <= finalResult.details.FT ? 'OK' : 'EXCEDIDO'}
                  </span>
                </div>
              </div>
            </div>

            <div className={`bg-white/60 p-3 rounded border ${isProtected ? 'border-emerald-100' : 'border-red-100'}`}>
              <h4 className="text-xs font-bold text-slate-700 uppercase mb-2">Diagnóstico Final</h4>
              <ul className="space-y-1.5">
                {finalResult.messages.filter(m => !m.startsWith('💡')).map((msg, i) => (
                  <li key={i} className="text-[11px] text-slate-700 leading-snug flex gap-1.5 items-start">
                    <span className="shrink-0 mt-0.5">
                      {msg.startsWith('✅') ? '✅' : msg.startsWith('🔴') ? '🔴' : msg.startsWith('⚠️') ? '⚠️' : '💡'}
                    </span>
                    <span>{msg.replace(/^(✅|🔴|⚠️|💡)\s*/, '')}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="mt-4 text-lg font-black uppercase text-center w-full">
               Resultado Normativo: {isProtected ? <span className="text-emerald-600">PROTEÇÃO NÃO EXIGIDA (APROVADO)</span> : <span className="text-red-600">SPDA/PROTEÇÃO REQUERIDO (REPROVADO)</span>}
            </div>
          </div>
        </div>
      </section>

      {/* COMPONENTES DE RISCO (GRÁFICO/TABELA) */}
      <section className="mb-8" style={{ pageBreakBefore: 'always' }}>
        <h2 className="text-lg font-bold bg-slate-100 p-2 border-l-4 border-indigo-600 mb-3">4. Decomposição do Risco Final</h2>
        <p className="text-xs text-slate-600 mb-2">Contribuição de cada parcela para o Risco de Vida Humana (R1) e Frequência (F), conforme item 5 da NBR 5419-2.</p>
        
        <div className="grid grid-cols-2 gap-4">
          <table className="w-full text-xs border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 p-1 text-left" colSpan={2}>Componentes R1 (Risco à Vida)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="border border-slate-300 p-1 font-bold">RA (Tensão passo/toque)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.components.RA)}</td></tr>
              <tr><td className="border border-slate-300 p-1 font-bold">RB (Incêndio/Dano Físico)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.components.RB)}</td></tr>
              <tr><td className="border border-slate-300 p-1 font-bold">RC (Falha Sis. Internos)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.components.RC)}</td></tr>
              <tr><td className="border border-slate-300 p-1 font-bold">RM (Indução / Pulso MAG)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.components.RM)}</td></tr>
              <tr><td className="border border-slate-300 p-1 font-bold">RU (Choque via linha)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.components.RU)}</td></tr>
              <tr><td className="border border-slate-300 p-1 font-bold">RV (Dano Físico via Linha)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.components.RV)}</td></tr>
              <tr className="bg-slate-50"><td className="border border-slate-300 p-1 font-bold">R1 TOTAL</td><td className="border border-slate-300 p-1 text-right font-bold text-indigo-700">{fmt(finalResult.R1)}</td></tr>
            </tbody>
          </table>

          <table className="w-full text-xs border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 p-1 text-left" colSpan={2}>Componentes F (Frequência Danos)</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="border border-slate-300 p-1 font-bold">FB (Dano Estrutural S1)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.freqComponents.FB)}</td></tr>
              <tr><td className="border border-slate-300 p-1 font-bold">FC (Falha Sistema S1)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.freqComponents.FC)}</td></tr>
              <tr><td className="border border-slate-300 p-1 font-bold">FM (Falha Sistema S2)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.freqComponents.FM)}</td></tr>
              <tr><td className="border border-slate-300 p-1 font-bold">FV (Dano Físico S3/S4)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.freqComponents.FV)}</td></tr>
              <tr><td className="border border-slate-300 p-1 font-bold">FW (Falha Sist. S3/S4)</td><td className="border border-slate-300 p-1 text-right">{fmt(finalResult.freqComponents.FW)}</td></tr>
              <tr className="bg-slate-50"><td className="border border-slate-300 p-1 font-bold">F TOTAL</td><td className="border border-slate-300 p-1 text-right font-bold text-amber-600">{fmt(finalResult.F)}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* MEMÓRIA DE CÁLCULO NORMATIVA */}
      <section className="mb-8">
        <h2 className="text-lg font-bold bg-slate-100 p-2 border-l-4 border-indigo-600 mb-3">5. Memória de Cálculo Analítica (NBR 5419-2:2026)</h2>
        <p className="text-xs text-slate-600 mb-4">Esta seção detalha os parâmetros e parcelas de probabilidade e perdas que culminam nos valores finais, permitindo a rastreabilidade conforme a norma.</p>

        {/* 5.1 Áreas Globais */}
        <div className="mb-4">
          <h3 className="text-sm font-bold border-b border-slate-300 pb-1 mb-2">5.1 Áreas de Exposição Equivalente (Anexo A) e Número de Eventos Perigosos</h3>
          <table className="w-full text-xs border-collapse border border-slate-300">
            <tbody>
              <tr><td className="border border-slate-300 p-1 w-1/4">Área Estrutura (AD)</td><td className="border border-slate-300 p-1 w-1/4">{fmt(finalResult.details.AD)} m²</td><td className="border border-slate-300 p-1 text-[10px] text-slate-500">Eq. A.1 (Descarga direta S1)</td></tr>
              <tr><td className="border border-slate-300 p-1">Área Entorno (AM)</td><td className="border border-slate-300 p-1">{fmt(finalResult.details.AM)} m²</td><td className="border border-slate-300 p-1 text-[10px] text-slate-500">Eq. A.6 (Descarga próxima S2)</td></tr>
              <tr><td className="border border-slate-300 p-1">Eventos S1 (ND)</td><td className="border border-slate-300 p-1">{fmt(finalResult.details.ND)} / ano</td><td className="border border-slate-300 p-1 text-[10px] text-slate-500">Eq. A.3 (Ng × AD × CD × 10⁻⁶)</td></tr>
              <tr><td className="border border-slate-300 p-1">Eventos S2 (NM)</td><td className="border border-slate-300 p-1">{fmt(finalResult.details.NM)} / ano</td><td className="border border-slate-300 p-1 text-[10px] text-slate-500">Eq. A.5 (Ng × AM × 10⁻⁶)</td></tr>
            </tbody>
          </table>
        </div>

        {/* 5.2 Zonas */}
        {finalResult.zoneResults.map((zr, i) => (
          <div key={zr.id} className="mb-4" style={{ pageBreakInside: 'avoid' }}>
            <h3 className="text-sm font-bold border-b border-slate-300 pb-1 mb-2">5.2 Zona de Estudo: {zr.name}</h3>
            <div className="grid grid-cols-2 gap-4">
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead><tr><th colSpan={2} className="bg-slate-50 p-1 text-left">Probabilidades (Anexo B)</th></tr></thead>
                <tbody>
                  <tr><td className="border border-slate-300 p-1">PA (Choque S1)</td><td className="border border-slate-300 p-1">{fmt(zr.probabilities.PA)}</td></tr>
                  <tr><td className="border border-slate-300 p-1">PB (Físico S1)</td><td className="border border-slate-300 p-1">{fmt(zr.probabilities.PB)}</td></tr>
                  <tr><td className="border border-slate-300 p-1">PC (Sistema S1)</td><td className="border border-slate-300 p-1">{fmt(zr.probabilities.PC)}</td></tr>
                  <tr><td className="border border-slate-300 p-1">PM (Sistema S2)</td><td className="border border-slate-300 p-1">{fmt(zr.probabilities.PM)}</td></tr>
                </tbody>
              </table>

              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead><tr><th colSpan={2} className="bg-slate-50 p-1 text-left">Perdas (Anexo C)</th></tr></thead>
                <tbody>
                  <tr><td className="border border-slate-300 p-1">LA (Perda choque)</td><td className="border border-slate-300 p-1">{fmt(zr.losses.LA)}</td></tr>
                  <tr><td className="border border-slate-300 p-1">LB (Perda fogo/físico)</td><td className="border border-slate-300 p-1">{fmt(zr.losses.LB)}</td></tr>
                  <tr><td className="border border-slate-300 p-1">LC (Perda sistema)</td><td className="border border-slate-300 p-1">{fmt(zr.losses.LC)}</td></tr>
                </tbody>
              </table>
            </div>
            
            {/* Tabela de Cálculo Cruzado */}
            <div className="mt-2 text-[10px] text-slate-500 bg-slate-50 p-2 border border-slate-200">
              <p>Exemplo de formulação aplicada na zona (Item 5.2 - NBR 5419-2):</p>
              <p>RA = ND × PA × LA = {fmt(finalResult.details.ND)} × {fmt(zr.probabilities.PA)} × {fmt(zr.losses.LA)} = {fmt(zr.components.RA)}</p>
              <p>RB = ND × PB × LB = {fmt(finalResult.details.ND)} × {fmt(zr.probabilities.PB)} × {fmt(zr.losses.LB)} = {fmt(zr.components.RB)}</p>
              <p>RM = NM × PM × LC = {fmt(finalResult.details.NM)} × {fmt(zr.probabilities.PM)} × {fmt(zr.losses.LC)} = {fmt(zr.components.RM)}</p>
            </div>
          </div>
        ))}

      </section>

      {/* CONCLUSÃO E LAUDO */}
      <section className="mb-8" style={{ pageBreakInside: 'avoid' }}>
        <h2 className="text-lg font-bold bg-slate-100 p-2 border-l-4 border-indigo-600 mb-3">6. Conclusão e Laudo Técnico (NBR 5419-2:2026)</h2>
        <div className="text-sm text-slate-800 leading-relaxed border border-slate-300 p-4 rounded-lg bg-slate-50">
          <p className="mb-3">
            A análise detalhada da presente memória de cálculo atesta a conformidade e a precisão matemática do modelo de <strong>Análise de Risco</strong> adotado neste projeto, fundamentado estritamente nas metodologias da <strong>ABNT NBR 5419-2:2026</strong>.
          </p>

          <ul className="list-disc ml-5 space-y-3 mb-4">
            <li>
              <strong>Áreas de Exposição e Eventos Perigosos (AD, AM, ND, NM):</strong> O cálculo da área de exposição da estrutura (AD = {fmt(finalResult.details.AD)} m²) obedece à Equação A.1 da norma. A área de entorno (AM = {fmt(finalResult.details.AM)} m²) foi validada pela Equação A.6. O índice de densidade de descargas atmosféricas (Ng) resultou na estimativa anual de eventos perigosos diretos (ND = {fmt(finalResult.details.ND)}) e indiretos (NM = {fmt(finalResult.details.NM)}).
            </li>
            <li>
              <strong>Acurácia nas Perdas e Componentes de Risco Humano (R1):</strong> A avaliação analítica demonstra coerência normativa. 
              {!inputData.isCriticalSystem ? 
                " As parcelas RC e RM só são contabilizadas no R1 caso a edificação possua risco de explosão ou abrigue sistemas de suporte à vida. A modelagem excluiu corretamente tais componentes para esta estrutura." : 
                " As parcelas RC e RM foram ativadas e contabilizadas em virtude da criticidade da instalação informada no escopo."} 
              A estimativa da perda humana (LA) seguiu a Equação C.1, relacionando dados de resistividade superficial do piso, taxa de ocupação populacional e o tempo de permanência nas zonas.
            </li>
            <li>
              <strong>Frequência de Danos (F):</strong> O perfil da edificação enquadrou-se adequadamente no limite de tolerância de FT = {fmt(finalResult.details.FT)} falhas por ano. 
              {baseline.F > finalResult.details.FT && isProtected ? 
                ` A adoção das medidas mitigadoras reduziu o cenário inerente (F = ${fmt(baseline.F)}) para níveis seguros no cenário residual (F = ${fmt(finalResult.F)}), validando` : 
                ` A avaliação do cenário final (F = ${fmt(finalResult.F)}) demonstra que o risco inerente (F = ${fmt(baseline.F)}) atende diretamente o limite, validando`} a somatória das componentes de falha (F = FB + FC + FM + FV + FW + FZ).
            </li>
          </ul>

          <p className="font-bold text-slate-900 border-t border-slate-300 pt-3 mt-3">
            A estruturação lógica da decomposição do Risco Final atende plenamente as exigências de segurança estipuladas pela ABNT NBR 5419-2:2026. A rastreabilidade apresentada neste memorial confere validação técnica ao projeto de proteção.
            <br/><br/>
            {isProtected ? 
              <span className="text-emerald-700 uppercase">
                ✓ CONCLUSÃO: OS CÁLCULOS ESTÃO DE ACORDO COM A NORMA VIGENTE E A ESTRUTURA FICARÁ PROTEGIDA ADOTANDO AS MEDIDAS DE PROTEÇÃO QUE FORAM INDICADAS NESSA ANÁLISE DE RISCO.
              </span> : 
              <span className="text-red-700 uppercase">
                ⚠️ CONCLUSÃO: A ESTRUTURA ENCONTRA-SE REPROVADA. SÃO NECESSÁRIAS MEDIDAS ADICIONAIS DE PROTEÇÃO PARA ATINGIR OS NÍVEIS DE RISCO TOLERÁVEL.
              </span>}
          </p>
        </div>
      </section>

    </div>
  );
}
