// ============================================================
// MOTOR DE CÁLCULO — NBR 5419-2:2026
// Todas as fórmulas fiéis às equações A.x, B.x e C.x da norma
// Suporte a múltiplas Zonas de Estudo (Z_S)
// ============================================================
import type { RiskInputData, StudyZone, LineData } from '../types/risk';
import { getPLD, getPLI } from './constants';

// ---------------------
// Riscos Toleráveis (Tabela 4 da norma)
// ---------------------
export const TOLERABLE_RISK_R1 = 1e-5;  // L1 — Vida humana
export const TOLERABLE_RISK_R2 = 1e-3;  // L2 — Serviço público (extinto 2026, informativo)
export const TOLERABLE_RISK_R3 = 1e-4;  // L3 — Patrimônio cultural
export const TOLERABLE_RISK_R4 = 1e-3;  // L4 — Econômico (informativo)
export const TOLERABLE_F_DEFAULT = 1.0; // F — sistemas não críticos

// ---------------------
// Interfaces de resultado por zona
// ---------------------
export interface ZoneRiskComponents {
  RA: number; RB: number; RC: number; RM: number;
  RU: number; RV: number; RW: number; RZ: number;
}

export interface ZoneFreqComponents {
  FB: number; FC: number; FM: number;
  FV: number; FW: number; FZ: number;
}

export interface ZoneResult {
  id: string;
  name: string;
  R1_zone: number;
  F_zone: number;
  components: ZoneRiskComponents;
  freqComponents: ZoneFreqComponents;
  losses: { LA: number; LB: number; LC: number };
  probabilities: { PA: number; PB: number; PC: number; PM: number };
  hasExplosionRisk: boolean;
}

// Somatório de todos os componentes (para totais)
export interface RiskComponents {
  RA: number; RB: number; RC: number; RM: number;
  RU: number; RV: number; RW: number; RZ: number;
}

export interface FreqComponents {
  FB: number; FC: number; FM: number;
  FV: number; FW: number; FZ: number;
}

export interface CalcDetails {
  // Áreas
  AD: number; AM: number;
  AL_P: number; AI_P: number;
  AL_T: number; AI_T: number;
  // Frequências base (globais)
  ND: number; NM: number;
  NL_P: number; NI_P: number;
  NL_T: number; NI_T: number;
  // Probabilidades das linhas (globais)
  PU_P: number; PV_P: number; PW_P: number; PZ_P: number;
  PU_T: number; PV_T: number; PW_T: number; PZ_T: number;
  // Frequência tolerável
  FT: number;
}

export interface RiskResult {
  R1: number;
  F: number;
  R2?: number;
  R3?: number;
  R4?: number;
  components: RiskComponents;       // soma de todas as zonas
  freqComponents: FreqComponents;   // soma de todas as zonas
  details: CalcDetails;             // valores globais (N_X, áreas, linhas)
  zoneResults: ZoneResult[];        // detalhamento por zona
  isTolerableR1: boolean;
  isTolerableF: boolean;
  isTolerableR2?: boolean;
  isTolerableR3?: boolean;
  isTolerableR4?: boolean;
  isTolerable: boolean;
  messages: string[];
}

// ---------------------
// Formatação sem notação científica
// ---------------------
export function formatNumber(num: number): string {
  if (num === 0) return '0';
  if (Math.abs(num) < 0.1) {
    return num.toExponential(2).replace('e', 'x10^').replace('x10^+', 'x10^');
  }
  return Number(num.toFixed(2)).toString();
}

// ---------------------
// Probabilidades compostas para uma linha (globais)
// ---------------------
function calcLineProbabilities(line: LineData) {
  const PLD = getPLD(line.RS, line.UW);
  const PLI = getPLI(line.lineType, line.UW);
  const PU = line.PTU * line.PEB * PLD * line.CLD;   // Eq. B.8
  const PV = line.PEB * PLD * line.CLD;               // Eq. B.9
  const PW = line.PSPD * PLD * line.CLD;              // Eq. B.10
  const PZ = line.PSPD * PLI * line.CLI;              // Eq. B.11
  return { PU, PV, PW, PZ };
}

// ---------------------
// Cálculo das perdas e probabilidades de uma zona
// ---------------------
function calcZone(
  zone: StudyZone,
  nt: number,
  rs: number,
  ND: number, NM: number,
  NL_P: number, NI_P: number,
  NL_T: number, NI_T: number,
  PU_P: number, PV_P: number, PW_P: number, PZ_P: number,
  PU_T: number, PV_T: number, PW_T: number, PZ_T: number,
): ZoneResult {
  const { nz, tz, hasExplosionRisk, UW_interna } = zone;

  // Guarda: garantir que todos os fatores s\u00e3o n\u00e3o-negativos (sentinelas -1 n\u00e3o devem chegar aqui)
  const LT  = Math.max(0, zone.LT);
  const LF  = Math.max(0, zone.LF);
  const LO  = Math.max(0, zone.LO);
  const rt  = Math.max(0, zone.rt);
  const rp  = Math.max(0, zone.rp);
  const rf  = Math.max(0, zone.rf);
  const hz  = Math.max(0, zone.hz);
  const PTA = Math.max(0, zone.PTA);
  const PB  = Math.max(0, zone.PB);
  const PSPD = Math.max(0, zone.PSPD);
  const CLD  = Math.max(0, zone.CLD);
  const KS1  = Math.max(0, zone.KS1);
  const KS2  = Math.max(0, zone.KS2);
  const KS3  = Math.max(0, zone.KS3);

  // Fração de ocupação
  const frac = (nt > 0 ? nz / nt : 1) * (tz / 8760);

  // --- Perdas (Anexo C) ---
  const LA = rt * LT * frac * rs;           // Eq. C.1 — choque (= LU)
  const LB = rp * rf * hz * LF * frac * rs; // Eq. C.3 — dano físico (= LV)
  const LC = LO * frac * rs;                // Eq. C.4 — falha sistemas (= LM = LW = LZ)

  // --- Probabilidades da estrutura (Anexo B) ---
  const PA = PTA * PB;                                         // Eq. B.1
  const PC = PSPD * CLD;                                       // Eq. B.2
  const KS4 = UW_interna > 0 ? Math.min(1, 1 / UW_interna) : 1;
  const PMS = Math.pow(KS1 * KS2 * KS3 * KS4, 2);           // Eq. B.4
  const PM = PSPD * PMS;                                       // Eq. B.3

  // --- Componentes de risco (R1) ---
  const RA = ND * PA * LA;
  const RB = ND * PB * LB;
  const RC = hasExplosionRisk ? ND * PC * LC : 0;
  const RM = NM * PM * LC;

  const RU = NL_P * PU_P * LA + NL_T * PU_T * LA;
  const RV = NL_P * PV_P * LB + NL_T * PV_T * LB;
  const RW = hasExplosionRisk ? NL_P * PW_P * LC + NL_T * PW_T * LC : 0;
  const RZ = hasExplosionRisk ? NI_P * PZ_P * LC + NI_T * PZ_T * LC : 0;

  const R1_zone = RA + RB + RC + RM + RU + RV + RW + RZ;

  // --- Componentes de frequência (F) ---
  // FB, FC, FM: zona-específicos (dependem das proteções da zona)
  // FV, FW, FZ: linha-específicos, somados uma vez por zona
  const FB = ND * PB;
  const FC = ND * PC;
  const FM = NM * PM;
  const FV = NL_P * PV_P + NL_T * PV_T;
  const FW = hasExplosionRisk ? NL_P * PW_P + NL_T * PW_T : 0;
  const FZ = hasExplosionRisk ? NI_P * PZ_P + NI_T * PZ_T : 0;

  const F_zone = FB + FC + FM + FV + FW + FZ;

  return {
    id: zone.id,
    name: zone.name,
    R1_zone,
    F_zone,
    components: { RA, RB, RC, RM, RU, RV, RW, RZ },
    freqComponents: { FB, FC, FM, FV, FW, FZ },
    losses: { LA, LB, LC },
    probabilities: { PA, PB, PC, PM },
    hasExplosionRisk,
  };
}

// ---------------------
// FUNÇÃO PRINCIPAL DE CÁLCULO
// ---------------------
export function calculateRisk(data: RiskInputData): RiskResult {
  const { structure, lineP, lineT, zones, nt, isCriticalSystem, density, lossFactors } = data;
  const { length: L, width: W, height: H, Cd } = structure;
  const { ng } = density;
  const rs = structure.rs;

  // ============================================================
  // 1. ÁREAS DE EXPOSIÇÃO EQUIVALENTE (Anexo A)
  // ============================================================
  const AD = L * W + 2 * (3 * H) * (L + W) + Math.PI * Math.pow(3 * H, 2); // Eq. A.1
  const AM = 2 * 500 * (L + W) + Math.PI * Math.pow(500, 2);                // Eq. A.6

  const areasP = { AL: lineP.hasLine ? 40 * lineP.length : 0, AI: lineP.hasLine ? 4000 * lineP.length : 0 };
  const areasT = { AL: lineT.hasLine ? 40 * lineT.length : 0, AI: lineT.hasLine ? 4000 * lineT.length : 0 };

  // ============================================================
  // 2. FREQUÊNCIAS DE EVENTOS PERIGOSOS (Anexo A)
  // ============================================================
  const ND = ng * AD * Cd * 1e-6;  // Eq. A.3
  const NM = ng * AM * 1e-6;       // Eq. A.5 — sem CD

  const NL_P = lineP.hasLine ? ng * areasP.AL * lineP.Ci * lineP.Ce * lineP.Ct * 1e-6 : 0; // Eq. A.7
  const NI_P = lineP.hasLine ? ng * areasP.AI * lineP.Ci * lineP.Ce * lineP.Ct * 1e-6 : 0; // Eq. A.9
  const NL_T = lineT.hasLine ? ng * areasT.AL * lineT.Ci * lineT.Ce * lineT.Ct * 1e-6 : 0;
  const NI_T = lineT.hasLine ? ng * areasT.AI * lineT.Ci * lineT.Ce * lineT.Ct * 1e-6 : 0;

  // ============================================================
  // 3. PROBABILIDADES DAS LINHAS (Anexo B) — globais, compartilhadas entre zonas
  // ============================================================
  const probP = lineP.hasLine ? calcLineProbabilities(lineP) : null;
  const probT = lineT.hasLine ? calcLineProbabilities(lineT) : null;

  const PU_P = probP?.PU ?? 0;
  const PV_P = probP?.PV ?? 0;
  const PW_P = probP?.PW ?? 0;
  const PZ_P = probP?.PZ ?? 0;
  const PU_T = probT?.PU ?? 0;
  const PV_T = probT?.PV ?? 0;
  const PW_T = probT?.PW ?? 0;
  const PZ_T = probT?.PZ ?? 0;

  // ============================================================
  // 4. LOOP POR ZONA — cada zona tem seus fatores de perda e proteção
  // ============================================================
  const zoneResults: ZoneResult[] = zones.map(zone =>
    calcZone(zone, nt, rs, ND, NM, NL_P, NI_P, NL_T, NI_T, PU_P, PV_P, PW_P, PZ_P, PU_T, PV_T, PW_T, PZ_T)
  );

  // ============================================================
  // 5. TOTAIS — soma de todas as zonas
  // ============================================================
  const R1 = zoneResults.reduce((s, z) => s + z.R1_zone, 0);

  // Para F: FB, FC, FM são zona-específicos; FV, FW, FZ dependem das linhas e são
  // somados por zona (cada zona representa um sistema eletrônico diferente)
  const F = zoneResults.reduce((s, z) => s + z.F_zone, 0);

  const components: RiskComponents = {
    RA: zoneResults.reduce((s, z) => s + z.components.RA, 0),
    RB: zoneResults.reduce((s, z) => s + z.components.RB, 0),
    RC: zoneResults.reduce((s, z) => s + z.components.RC, 0),
    RM: zoneResults.reduce((s, z) => s + z.components.RM, 0),
    RU: zoneResults.reduce((s, z) => s + z.components.RU, 0),
    RV: zoneResults.reduce((s, z) => s + z.components.RV, 0),
    RW: zoneResults.reduce((s, z) => s + z.components.RW, 0),
    RZ: zoneResults.reduce((s, z) => s + z.components.RZ, 0),
  };

  const freqComponents: FreqComponents = {
    FB: zoneResults.reduce((s, z) => s + z.freqComponents.FB, 0),
    FC: zoneResults.reduce((s, z) => s + z.freqComponents.FC, 0),
    FM: zoneResults.reduce((s, z) => s + z.freqComponents.FM, 0),
    FV: zoneResults.reduce((s, z) => s + z.freqComponents.FV, 0),
    FW: zoneResults.reduce((s, z) => s + z.freqComponents.FW, 0),
    FZ: zoneResults.reduce((s, z) => s + z.freqComponents.FZ, 0),
  };

  // ============================================================
  // 6. FREQUÊNCIA TOLERÁVEL — NBR 5419-2:2026 Seção 7
  // ============================================================
  const anyExplosion = zones.some(z => z.hasExplosionRisk);
  const FT = (isCriticalSystem || anyExplosion) ? 0.1 : TOLERABLE_F_DEFAULT;

  // ============================================================
  // 7. RISCOS SECUNDÁRIOS — informativos (Anexo D)
  //    R2: extinto na NBR 2026, substituído por F
  //    R3: normativo apenas para patrimônio cultural
  //    R4: estritamente opcional/informativo
  // ============================================================
  let R2: number | undefined;
  let R3: number | undefined;
  let R4: number | undefined;
  let isTolerableR2: boolean | undefined;
  let isTolerableR3: boolean | undefined;
  let isTolerableR4: boolean | undefined;

  if (lossFactors.calculateR2 && lossFactors.Lo >= 0) {
    R2 = (freqComponents.FB + freqComponents.FV + freqComponents.FC + freqComponents.FM + freqComponents.FW + freqComponents.FZ) * lossFactors.Lo;
    isTolerableR2 = R2 <= TOLERABLE_RISK_R2;
  }

  if (lossFactors.calculateR3) {
    R3 = components.RB + components.RV; // R3 = RB + RV
    isTolerableR3 = R3 <= TOLERABLE_RISK_R3;
  }

  if (lossFactors.calculateR4) {
    const ct = lossFactors.cA + lossFactors.cB + lossFactors.cC + lossFactors.cS;
    if (ct > 0) {
      const L4s = lossFactors.cS / ct;
      R4 = (freqComponents.FB + freqComponents.FV) * 1.0 +
           (freqComponents.FC + freqComponents.FM + freqComponents.FW + freqComponents.FZ) * L4s;
      isTolerableR4 = R4 <= TOLERABLE_RISK_R4;
    }
  }

  // ============================================================
  // 8. AVALIAÇÃO FINAL
  //    isTolerable: R1 + F normativos; R3 normativo se patrimônio cultural
  //    R2 e R4 NUNCA entram em isTolerable (informativos)
  // ============================================================
  const isTolerableR1 = R1 <= TOLERABLE_RISK_R1;
  const isTolerableF = F <= FT;
  const isTolerable =
    isTolerableR1 &&
    isTolerableF &&
    (R3 === undefined || (isTolerableR3 ?? true));

  // ============================================================
  // 9. DIAGNÓSTICO INTELIGENTE
  // ============================================================
  const messages: string[] = [];

  const getNPLabel = (pb: number) => {
    if (pb >= 1)    return 'Sem SPDA';
    if (pb >= 0.2)  return 'NP IV';
    if (pb >= 0.1)  return 'NP III';
    if (pb >= 0.05) return 'NP II';
    if (pb >= 0.02) return 'NP I';
    if (pb >= 0.01) return 'NP I + descida natural';
    return 'NP especial';
  };

  if (!isTolerable) {
    if (!isTolerableR1)
      messages.push(`🔴 R1 = ${formatNumber(R1)} — excede o limite RT = ${formatNumber(TOLERABLE_RISK_R1)}.`);
    if (!isTolerableF)
      messages.push(`🔴 F = ${formatNumber(F)} — excede FT = ${FT.toFixed(1)} (${isCriticalSystem || anyExplosion ? 'sistema crítico' : 'não crítico'}).`);
    if (R3 !== undefined && !isTolerableR3)
      messages.push(`🔴 R3 = ${formatNumber(R3)} — excede RT = ${formatNumber(TOLERABLE_RISK_R3)} (patrimônio cultural).`);

    messages.push('⚠️ Medidas de proteção são EXIGIDAS para aprovação.');

    // Zona com maior risco
    const worstZone = [...zoneResults].sort((a, b) => b.R1_zone - a.R1_zone)[0];
    if (worstZone && zoneResults.length > 1)
      messages.push(`💡 Zona "${worstZone.name}" contribui com ${((worstZone.R1_zone / R1) * 100).toFixed(1)}% do risco total.`);

    const thresh = TOLERABLE_RISK_R1 * 0.3;
    if (components.RA > thresh)
      messages.push('💡 RA alto: choque na estrutura. Verifique PTA (piso isolante) e nível SPDA (PB).');
    if (components.RB > thresh)
      messages.push('💡 RB alto: incêndio por descarga na estrutura. SPDA de nível superior reduz PB.');
    if (components.RU > thresh)
      messages.push('💡 RU alto: choque via linha. Instale isolação (PTU) e DPS Classe I (PEB).');
    if (components.RV > thresh)
      messages.push('💡 RV alto: incêndio por descarga na linha. DPS Classe I (PEB) é a medida principal.');
    if (components.RM > thresh)
      messages.push('💡 RM alto: falha de sistemas por descargas próximas. Blindagem (KS1, KS2) e DPS (PSPD).');
    if (!isTolerableF && freqComponents.FM > F * 0.3)
      messages.push('💡 FM domina F: descargas próximas causam falha frequente. Aumente blindagem e DPS.');
  } else {
    const minPB = Math.min(...zoneResults.map(z => z.probabilities.PB));
    const protMeasures: string[] = [];
    if (minPB < 1) protMeasures.push(`SPDA ${getNPLabel(minPB)}`);
    if (lineP.PEB < 1 || lineT.PEB < 1) protMeasures.push('DPS Classe I na entrada');

    if (protMeasures.length === 0) {
      messages.push('✅ APROVADO — Estrutura passa sem proteção especial!');
    } else {
      messages.push(`✅ APROVADO — Com as medidas: ${protMeasures.join(', ')}.`);
    }
    messages.push(`R1 = ${formatNumber(R1)} ≤ ${formatNumber(TOLERABLE_RISK_R1)}`);
    messages.push(`F = ${formatNumber(F)} ≤ ${FT.toFixed(1)} (${isCriticalSystem || anyExplosion ? 'sistema crítico' : 'não crítico'})`);
    if (R3 !== undefined) messages.push(`R3 = ${formatNumber(R3)} ≤ ${formatNumber(TOLERABLE_RISK_R3)} — Patrimônio cultural`);
    if (R2 !== undefined) messages.push(`ℹ️ R2 = ${formatNumber(R2)} (informativo — não normativo na NBR 5419-2:2026)`);
    if (R4 !== undefined) messages.push(`ℹ️ R4 = ${formatNumber(R4)} (informativo — estritamente opcional)`);
  }

  return {
    R1, F, R2, R3, R4,
    components,
    freqComponents,
    details: {
      AD, AM,
      AL_P: areasP.AL, AI_P: areasP.AI,
      AL_T: areasT.AL, AI_T: areasT.AI,
      ND, NM,
      NL_P, NI_P, NL_T, NI_T,
      PU_P, PV_P, PW_P, PZ_P,
      PU_T, PV_T, PW_T, PZ_T,
      FT,
    },
    zoneResults,
    isTolerableR1,
    isTolerableF,
    isTolerableR2,
    isTolerableR3,
    isTolerableR4,
    isTolerable,
    messages,
  };
}
