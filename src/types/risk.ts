import type { RS_Band, LineType } from '../lib/constants';

export type ProjectProfile = 'residencial' | 'comercial' | 'hospital' | 'industria' | 'patrimonio' | 'custom';

// ---------------------
// Identificação do Projeto (para memorial de cálculo e relatório)
// ---------------------
export interface ProjectInfo {
  projectName: string;      // Nome da estrutura / projeto
  address: string;          // Endereço completo
  responsibleTech: string;  // Nome do responsável técnico
  artNumber: string;        // ART / RRT / TRT
  analysisDate: string;     // Data da análise (YYYY-MM-DD)
  notes: string;            // Observações adicionais
}

// ---------------------
// Geometria da Estrutura (global)
// ---------------------
export interface StructureData {
  length: number;   // L — comprimento (m)
  width: number;    // W — largura (m)
  height: number;   // H — altura (m)
  Cd: number;       // Tabela A.1 — fator de localização CD
  rs: number;       // Tabela C.7 — tipo de construção (1=robusta, 2=simples)
}

// ---------------------
// Linha Elétrica — Energy (P) ou Signal (T)
// ---------------------
export interface LineData {
  lineType: LineType;
  length: number;
  Ci: number;
  Ce: number;
  Ct: number;
  hasLine: boolean;
  PTU: number;
  PEB: number;
  RS: RS_Band;
  UW: number;
  PSPD: number;
  CLD: number;
  CLI: number;
}

// ---------------------
// Zona de Estudo (Z_S) — NBR 5419-2:2026 Seção 6
// Cada zona tem seus próprios fatores de perda e proteção.
// N_D, N_M, N_L, N_I são da estrutura inteira (compartilhados entre zonas).
// ---------------------
export interface StudyZone {
  id: string;
  name: string;

  // Ocupação da zona
  nz: number;    // pessoas nesta zona
  tz: number;    // horas/ano nesta zona (máx 8760)

  // Valores típicos de perda — Tabela C.2
  LT: number;   // D1 — perda por choque
  LF: number;   // D2 — perda por dano físico/incêndio
  LO: number;   // D3 — perda por falha de sistemas

  // Fatores de redução/aumento — Tabelas C.3–C.6
  rt: number;   // tipo de piso/superfície
  rp: number;   // proteção contra incêndio
  rf: number;   // risco de incêndio/explosão
  hz: number;   // perigo especial (pânico/evacuação)

  // Proteção SPDA e choque — Tabelas B.1–B.2
  PTA: number;             // medidas contra tensão passo/toque
  PB: number;              // nível de proteção SPDA
  hasExplosionRisk: boolean; // ativa RC, RW, RZ, FW, FZ nesta zona

  // Sistemas internos — Tabelas B.3–B.5
  PSPD: number;        // DPS coordenado de sistemas internos
  CLD: number;         // fator de blindagem da fiação interna
  KS1: number;         // blindagem de malha da estrutura/SPDA
  KS2: number;         // blindagem de malha interna
  KS3: number;         // roteamento de fiação interna
  UW_interna: number;  // tensão suportável dos equipamentos (kV)
}

// ---------------------
// Amplitude Global (Ng)
// ---------------------
export interface DensityData {
  ng: number;
}

// ---------------------
// Riscos Secundários (R2, R3, R4) — opcionais/informativos
// ---------------------
export interface LossFactorsData {
  calculateR2: boolean;
  Lo: number;
  calculateR3: boolean;
  cZ: number;
  cT_R3: number;
  calculateR4: boolean;
  cA: number;
  cB: number;
  cC: number;
  cS: number;
}

// ---------------------
// Input completo — nova arquitetura multi-zona
// ---------------------
export interface RiskInputData {
  projectInfo: ProjectInfo;  // Identificação do projeto (não afeta cálculo)
  structure: StructureData;
  lineP: LineData;
  lineT: LineData;
  zones: StudyZone[];        // uma ou mais zonas de estudo
  nt: number;                // total de pessoas na estrutura (compartilhado entre zonas)
  isCriticalSystem: boolean; // FT = 0,1 se true (NBR 5419-2:2026 Seção 7)
  density: DensityData;
  lossFactors: LossFactorsData;
}
