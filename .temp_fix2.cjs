const fs = require('fs');
let code = fs.readFileSync('src/components/PrintReport.tsx', 'utf8');

const newSection2 = `      {/* RESUMO DE ENTRADA */}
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
        {!inputData.lineP.hasLine && !inputData.lineT.hasLine && <p className="text-xs text-slate-500 italic">Nenhuma linha selecionada.</p>}
        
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
        
        <div className="flex flex-col gap-4">
          <div className="border border-slate-300 p-4 rounded-lg bg-slate-50">
            <h3 className="font-bold text-slate-700 mb-2">Cenário Original (Risco Inerente S/ Proteção)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm">Risco Vida Humana (R1): <span className="font-bold text-red-600">{fmt(baseline.R1)}</span></p>
                <p className="text-[10px] text-slate-500">Tolerável: {TOLERABLE_RISK_R1.toExponential(0)}</p>
              </div>
              <div>
                <p className="text-sm">Frequência de Danos (F): <span className="font-bold text-red-600">{fmt(baseline.F)}</span></p>
                <p className="text-[10px] text-slate-500">Tolerável: {baseline.details.FT.toFixed(1)}</p>
              </div>
            </div>
          </div>

          <div className="border-l-2 border-dashed border-slate-400 ml-8 pl-4 py-2">
            <h3 className="font-bold text-emerald-600 text-sm mb-2">⬇ Medidas de Proteção Aplicadas</h3>
            {dynamicProtections.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Nenhuma medida adicional simulada.</p>
            ) : (
              <ul className="list-disc ml-4 text-xs space-y-1">
                {dynamicProtections.map((m, i) => (
                  <li key={i}><span className="font-bold text-slate-800">{m}</span></li>
                ))}
              </ul>
            )}
          </div>`;

const searchRegex = /\{\/\* RESUMO DE ENTRADA \*\/\}.*?<\/div>\s*\}\)\}\s*<\/ul>\s*\)\}\s*<\/div>/s;

if (searchRegex.test(code)) {
    code = code.replace(searchRegex, newSection2);
    fs.writeFileSync('src/components/PrintReport.tsx', code);
    console.log('Successfully updated PrintReport sections');
} else {
    console.error('Regex match failed');
    process.exit(1);
}
