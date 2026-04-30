// ============================================================
// CONSTANTES NBR 5419-2:2026 — Tabelas normativas completas
// ============================================================

// ---------------------
// TABELA A.1 — Fator CD/CDJ de localização da estrutura
// ---------------------
export const CD_OPTIONS = [
  { label: 'Selecione a Localização (Cd)', value: -1 },
  { label: 'Isolada no topo de colina ou promontório (Cd = 2)', value: 2.0 },
  { label: 'Isolada — sem objetos nas vizinhanças ou objetos bem mais baixos (Cd = 1)', value: 1.0 },
  { label: 'Rodeada por objetos de mesma altura ou ligeiramente mais baixos (Cd = 0,5)', value: 0.5 },
  { label: 'Rodeada por objetos significativamente mais altos (Cd = 0,25)', value: 0.25 },
];

// ---------------------
// TABELA A.2 — Fator CI de instalação da linha elétrica
// ---------------------
export const CI_OPTIONS = [
  { label: 'Selecione o tipo de Instalação da Linha (Ci)', value: -1 },
  { label: 'Linha Aérea (Ci = 1)', value: 1.0 },
  { label: 'Linha Subterrânea (Ci = 0,5)', value: 0.5 },
  { label: 'Linha subterrânea em eletrodo de aterramento em malha (Ci = 0,01)', value: 0.01 },
];

// ---------------------
// TABELA A.3 — Fator CT do tipo de linha elétrica
// ---------------------
export const CT_OPTIONS = [
  { label: 'Selecione o Tipo da Linha (Ct)', value: -1 },
  { label: 'Linha de energia BT ou sinal (Ct = 1)', value: 1.0 },
  { label: 'Linha AT com transformador de enrolamentos eletricamente separados (Ct = 0,2)', value: 0.2 },
];

// ---------------------
// TABELA A.4 — Fator CE ambiental da linha elétrica
// ---------------------
export const CE_OPTIONS = [
  { label: 'Selecione o Ambiente da Linha (Ce)', value: -1 },
  { label: 'Rural (Ce = 1)', value: 1.0 },
  { label: 'Suburbano — densidade média de estruturas (Ce = 0,5)', value: 0.5 },
  { label: 'Urbano — alta densidade de estruturas (Ce = 0,1)', value: 0.1 },
  { label: 'Urbano com estruturas acima de 20 m (Ce = 0,01)', value: 0.01 },
];

// ---------------------
// TABELA B.1 — PTA: proteção contra choque na ESTRUTURA (tensão passo/toque)
// ---------------------
export const PTA_OPTIONS = [
  { label: 'Selecione a proteção contra choque na estrutura (PTA)', value: -1 },
  { label: 'Nenhuma medida de proteção (PTA = 1)', value: 1.0 },
  { label: 'Avisos de alerta (PTA = 0,1)', value: 0.1 },
  { label: 'Isolação elétrica — mín. 3mm polietileno nas descidas — somente toque (PTA = 0,01)', value: 0.01 },
  { label: 'Malha de equipotencialização do solo (asfalto/malha reticulada) — somente passo (PTA = 10⁻⁵)', value: 0.00001 },
  { label: 'Estrutura metálica contínua / concreto armado como descida natural (PTA = 10⁻³)', value: 0.001 },
  { label: 'Restrições físicas fixas — toque e passo bloqueados (PTA = 0)', value: 0 },
];

// ---------------------
// TABELA B.2 — PB: probabilidade de danos físicos conforme NP do SPDA
// ---------------------
export const PB_OPTIONS = [
  { label: 'Selecione o Nível de Proteção SPDA (PB)', value: -1 },
  { label: 'Sem SPDA (PB = 1)', value: 1.0 },
  { label: 'SPDA Nível IV (PB = 0,2)', value: 0.2 },
  { label: 'SPDA Nível III (PB = 0,1)', value: 0.1 },
  { label: 'SPDA Nível II (PB = 0,05)', value: 0.05 },
  { label: 'SPDA Nível I (PB = 0,02)', value: 0.02 },
  { label: 'SPDA NP I + concreto armado como descida natural (PB = 0,01)', value: 0.01 },
  { label: 'Cobertura metálica natural + concreto armado como descida natural (PB = 0,001)', value: 0.001 },
];

// ---------------------
// TABELA B.3 — PSPD: probabilidade de falha por nível DPS coordenado (sistemas internos)
// ---------------------
export const PSPD_OPTIONS = [
  { label: 'Selecione o DPS Coordenado de Sistemas Internos (PSPD)', value: -1 },
  { label: 'Nenhum DPS coordenado (PSPD = 1)', value: 1.0 },
  { label: 'DPS coordenado NP III-IV (PSPD = 0,05)', value: 0.05 },
  { label: 'DPS coordenado NP II (PSPD = 0,02)', value: 0.02 },
  { label: 'DPS coordenado NP I (PSPD = 0,01)', value: 0.01 },
  { label: 'DPS acima de NP I (PSPD = 0,005)', value: 0.005 },
];

// ---------------------
// TABELA B.4 — CLD e CLI: fator de blindagem/aterramento/isolação da linha externa
// Retorna { cld, cli }
// ---------------------
export type CLD_CLI_Key =
  | 'aerea_nao_blindada'
  | 'subterranea_nao_blindada'
  | 'energia_neutro_multiaterrado'
  | 'subterranea_blindada_nao_interligada'
  | 'aerea_blindada_nao_interligada'
  | 'blindada_interligada'
  | 'cabo_protecao_eletroduto_interligado'
  | 'sem_linha_fibra'
  | 'interface_isolante';

export const CLD_CLI_OPTIONS: { label: string; key: CLD_CLI_Key; cld: number; cli: number }[] = [
  { label: 'Selecione o tipo de linha e proteção', key: '' as unknown as CLD_CLI_Key, cld: -1, cli: -1 },
  { label: 'Linha aérea não blindada — sem equipotencialização (CLD=1, CLI=1)', key: 'aerea_nao_blindada', cld: 1, cli: 1 },
  { label: 'Linha subterrânea não blindada — sem equipotencialização (CLD=1, CLI=1)', key: 'subterranea_nao_blindada', cld: 1, cli: 1 },
  { label: 'Linha de energia com neutro multiaterrado (CLD=1, CLI=0,2)', key: 'energia_neutro_multiaterrado', cld: 1, cli: 0.2 },
  { label: 'Linha subterrânea blindada — blindagem NÃO interligada (CLD=1, CLI=0,3)', key: 'subterranea_blindada_nao_interligada', cld: 1, cli: 0.3 },
  { label: 'Linha aérea blindada — blindagem NÃO interligada (CLD=1, CLI=0,1)', key: 'aerea_blindada_nao_interligada', cld: 1, cli: 0.1 },
  { label: 'Linha blindada (aérea/subterr.) — blindagem INTERLIGADA ao BEP (CLD=1, CLI=0)', key: 'blindada_interligada', cld: 1, cli: 0 },
  { label: 'Cabo de proteção / eletroduto metálico interligado ao BEP (CLD=0, CLI=0)', key: 'cabo_protecao_eletroduto_interligado', cld: 0, cli: 0 },
  { label: 'Sem linha / fibra óptica / sistemas independentes (CLD=0, CLI=0)', key: 'sem_linha_fibra', cld: 0, cli: 0 },
  { label: 'Interface isolante conforme NBR 5419-4 (CLD=0, CLI=0)', key: 'interface_isolante', cld: 0, cli: 0 },
];

// ---------------------
// TABELA B.5 — KS3: fator de fiação interna
// ---------------------
export const KS3_OPTIONS = [
  { label: 'Selecione o tipo de fiação interna (KS3)', value: -1 },
  { label: 'Não blindada — sem preocupação no roteamento, laços grandes ~50m² (KS3 = 1)', value: 1.0 },
  { label: 'Não blindada — evita grandes laços ~25m² (KS3 = 0,5)', value: 0.5 },
  { label: 'Não blindada — evita laços médios ~10m² (KS3 = 0,2)', value: 0.2 },
  { label: 'Não blindada — evita pequenos laços ~0,5m² (KS3 = 0,01)', value: 0.01 },
  { label: 'Cabo blindado ou em conduto metálico aterrado (KS3 = 0,0001)', value: 0.0001 },
];

// ---------------------
// TABELA B.6 — PTU: proteção contra choque via LINHA ELÉTRICA (tensão de toque)
// ---------------------
export const PTU_OPTIONS = [
  { label: 'Selecione a proteção contra choque na linha (PTU)', value: -1 },
  { label: 'Nenhuma medida de proteção (PTU = 1)', value: 1.0 },
  { label: 'Avisos visíveis de alerta (PTU = 0,1)', value: 0.1 },
  { label: 'Isolação elétrica nos terminais da linha (PTU = 0,01)', value: 0.01 },
  { label: 'Restrições físicas — acesso bloqueado (PTU = 0)', value: 0 },
];

// ---------------------
// TABELA B.7 — PEB: DPS Classe I para ligação equipotencial na entrada da linha
// ---------------------
export const PEB_OPTIONS = [
  { label: 'Selecione o DPS Classe I na entrada da linha (PEB)', value: -1 },
  { label: 'Sem DPS Classe I (PEB = 1)', value: 1.0 },
  { label: 'DPS Classe I NP III-IV (PEB = 0,05)', value: 0.05 },
  { label: 'DPS Classe I NP II (PEB = 0,02)', value: 0.02 },
  { label: 'DPS Classe I NP I (PEB = 0,01)', value: 0.01 },
];

// ---------------------
// TABELA B.8 — PLD: lookup por UW (kV) e RS (Ω/km) da blindagem da linha
// Linhas de energia ou sinal
// ---------------------
export type UW_kV = 0.35 | 0.5 | 1 | 1.5 | 2.5 | 4 | 6;
export type RS_Band = 'nao_blindada' | 'rs_5_20' | 'rs_1_5' | 'rs_0_1';

export const PLD_TABLE: Record<RS_Band, Record<number, number>> = {
  nao_blindada: { 0.35: 1, 0.5: 1, 1: 1, 1.5: 1, 2.5: 1, 4: 1, 6: 1 },
  rs_5_20:      { 0.35: 1, 0.5: 1, 1: 1, 1.5: 1, 2.5: 0.95, 4: 0.9, 6: 0.8 },
  rs_1_5:       { 0.35: 1, 0.5: 1, 1: 0.9, 1.5: 0.8, 2.5: 0.6, 4: 0.3, 6: 0.1 },
  rs_0_1:       { 0.35: 1, 0.5: 0.85, 1: 0.6, 1.5: 0.4, 2.5: 0.2, 4: 0.04, 6: 0.02 },
};

export const RS_OPTIONS = [
  { label: 'Selecione blindagem da linha (RS)', value: '' as unknown as RS_Band },
  { label: 'Não blindada / blindagem não aterrada (RS = n/a)', value: 'nao_blindada' as RS_Band },
  { label: 'Blindada: 5 Ω/km < RS ≤ 20 Ω/km', value: 'rs_5_20' as RS_Band },
  { label: 'Blindada: 1 Ω/km < RS ≤ 5 Ω/km', value: 'rs_1_5' as RS_Band },
  { label: 'Blindada: RS ≤ 1 Ω/km (alta blindagem)', value: 'rs_0_1' as RS_Band },
];

export const UW_OPTIONS = [
  { label: 'Selecione a Tensão Suportável Nominal de Impulso (Uw)', value: -1 },
  { label: 'Uw = 0,35 kV (equipamentos muito sensíveis)', value: 0.35 },
  { label: 'Uw = 0,5 kV', value: 0.5 },
  { label: 'Uw = 1 kV (sinal/dados sensíveis)', value: 1 },
  { label: 'Uw = 1,5 kV (linhas de sinal ou telecom)', value: 1.5 },
  { label: 'Uw = 2,5 kV (energia BT padrão)', value: 2.5 },
  { label: 'Uw = 4 kV', value: 4 },
  { label: 'Uw = 6 kV (distribuição/AT)', value: 6 },
];

// ---------------------
// TABELA B.9 — PLI: lookup por tipo de linha e UW (para descargas PRÓXIMAS à linha - NI)
// ---------------------
export type LineType = 'energia' | 'sinal';

export const PLI_TABLE: Record<LineType, Record<number, number>> = {
  energia: { 1: 1, 1.5: 0.6, 2.5: 0.3, 4: 0.16, 6: 0.1 },
  sinal:   { 1: 1, 1.5: 0.5, 2.5: 0.2, 4: 0.08, 6: 0.04 },
};

export const LINE_TYPE_OPTIONS = [
  { label: 'Selecione o tipo da linha', value: '' as LineType },
  { label: 'Linha de energia elétrica', value: 'energia' as LineType },
  { label: 'Linha de sinal / telecom / dados', value: 'sinal' as LineType },
];

// ---------------------
// TABELA C.2 — LT, LF, LO: valores típicos de perda
// ---------------------
export const LT_OPTIONS = [
  { label: 'Selecione a perda típica por choque (LT)', value: -1 },
  { label: 'LT = 10⁻² — Todos os tipos de estrutura', value: 0.01 },
];

export const LF_OPTIONS = [
  { label: 'Selecione a perda típica por dano físico/incêndio (LF)', value: -1 },
  { label: 'LF = 0,1 — Risco de explosão', value: 0.1 },
  { label: 'LF = 0,1 — Hospital, hotel, escola, edifício cívico', value: 0.1 },
  { label: 'LF = 0,05 — Entretenimento público, igreja, museu', value: 0.05 },
  { label: 'LF = 0,02 — Industrial, comercial', value: 0.02 },
  { label: 'LF = 0,01 — Outros (residencial, etc.)', value: 0.01 },
];

export const LO_OPTIONS = [
  { label: 'Selecione a perda típica por falha de sistemas (LO)', value: -1 },
  { label: 'LO = 0,1 — Risco de explosão', value: 0.1 },
  { label: 'LO = 0,01 — UTI / bloco cirúrgico de hospital', value: 0.01 },
  { label: 'LO = 0,001 — Outras partes de hospital', value: 0.001 },
  { label: 'LO = 0 — Sem risco de morte por falha de sistemas (Comum)', value: 0 },
];

// ---------------------
// TABELA C.3 — rt: fator de redução pelo tipo de superfície/piso
// ---------------------
export const RT_OPTIONS = [
  { label: 'Selecione o tipo de superfície/piso (rt)', value: -1 },
  { label: 'Terra, concreto (rt = 10⁻²)', value: 0.01 },
  { label: 'Mármore, cerâmica (rt = 10⁻³)', value: 0.001 },
  { label: 'Brita, tapete, carpete (rt = 10⁻⁴)', value: 0.0001 },
  { label: 'Asfalto, linóleo, madeira / muito isolante (rt = 10⁻⁵)', value: 0.00001 },
];

// ---------------------
// TABELA C.4 — rp: fator de redução pelas providências contra incêndio
// ---------------------
export const RP_OPTIONS = [
  { label: 'Selecione a proteção contra incêndio (rp)', value: -1 },
  { label: 'Nenhuma providência / zona com risco de explosão (rp = 1)', value: 1.0 },
  { label: 'Extintores, hidrantes, alarme manual, compartimentos, rotas de escape (rp = 0,5)', value: 0.5 },
  { label: 'Instalação automática de supressão ou alarme automático (rp = 0,2)', value: 0.2 },
];

// ---------------------
// TABELA C.5 — rf: fator de redução pelo risco de incêndio/explosão
// ---------------------
export const RF_OPTIONS = [
  { label: 'Selecione o risco de incêndio/explosão (rf)', value: -1 },
  { label: 'Explosão — Zona 0, 20 ou explosivos sólidos (rf = 1)', value: 1.0 },
  { label: 'Explosão — Zona 1, 21 (rf = 0,1)', value: 0.1 },
  { label: 'Explosão — Zona 2, 22 (rf = 0,001)', value: 0.001 },
  { label: 'Incêndio Alto — carga ≥ 800 MJ/m² ou material combustível (rf = 0,1)', value: 0.1 },
  { label: 'Incêndio Normal — carga 400–800 MJ/m² (rf = 0,01)', value: 0.01 },
  { label: 'Incêndio Baixo — carga < 400 MJ/m² (rf = 0,001)', value: 0.001 },
  { label: 'Nenhum risco de incêndio ou explosão (rf = 0)', value: 0 },
];

// ---------------------
// TABELA C.6 — hz: fator de aumento por perigo especial (pânico/evacuação)
// ---------------------
export const HZ_OPTIONS = [
  { label: 'Selecione o perigo especial/pânico (hz)', value: -1 },
  { label: 'Sem perigo especial (hz = 1)', value: 1 },
  { label: 'Baixo pânico — ≤2 andares e ≤100 pessoas (hz = 2)', value: 2 },
  { label: 'Médio pânico — cultural/esportivo 100–1000 pessoas (hz = 5)', value: 5 },
  { label: 'Dificuldade de evacuação — hospitais, imobilizados (hz = 5)', value: 5 },
  { label: 'Alto pânico — cultural/esportivo >1000 pessoas (hz = 10)', value: 10 },
];

// ---------------------
// TABELA C.7 — rs: fator pelo tipo de construção
// ---------------------
export const RS_STRUCT_OPTIONS = [
  { label: 'Selecione o tipo de construção (rs)', value: -1 },
  { label: 'Robusta — metálica ou concreto armado (rs = 1)', value: 1 },
  { label: 'Simples — madeira ou alvenaria simples (rs = 2)', value: 2 },
];

// ---------------------
// BANCO DE DADOS Ng — Município → Densidade de raios (Tabela F.1)
// Valores representativos para uso no app
// ---------------------
export const STATES_NG_MOCK = [
  { state: 'AC', city: 'Rio Branco', ng: 10 },
  { state: 'AL', city: 'Maceió', ng: 8 },
  { state: 'AM', city: 'Manaus', ng: 14 },
  { state: 'AP', city: 'Macapá', ng: 12 },
  { state: 'BA', city: 'Salvador', ng: 4 },
  { state: 'BA', city: 'Feira de Santana', ng: 6 },
  { state: 'CE', city: 'Fortaleza', ng: 4 },
  { state: 'DF', city: 'Brasília', ng: 14 },
  { state: 'ES', city: 'Vitória', ng: 6 },
  { state: 'GO', city: 'Goiânia', ng: 16 },
  { state: 'MA', city: 'São Luís', ng: 8 },
  { state: 'MG', city: 'Belo Horizonte', ng: 10 },
  { state: 'MG', city: 'Uberlândia', ng: 14 },
  { state: 'MS', city: 'Campo Grande', ng: 16 },
  { state: 'MT', city: 'Cuiabá', ng: 18 },
  { state: 'PA', city: 'Belém', ng: 12 },
  { state: 'PB', city: 'João Pessoa', ng: 4 },
  { state: 'PE', city: 'Recife', ng: 4 },
  { state: 'PI', city: 'Teresina', ng: 6 },
  { state: 'PI', city: 'Acauã', ng: 4 },
  { state: 'PR', city: 'Curitiba', ng: 8 },
  { state: 'PR', city: 'Londrina', ng: 10 },
  { state: 'RJ', city: 'Rio de Janeiro', ng: 6 },
  { state: 'RJ', city: 'Niterói', ng: 6 },
  { state: 'RN', city: 'Natal', ng: 4 },
  { state: 'RO', city: 'Porto Velho', ng: 12 },
  { state: 'RR', city: 'Boa Vista', ng: 10 },
  { state: 'RS', city: 'Porto Alegre', ng: 6 },
  { state: 'SC', city: 'Florianópolis', ng: 6 },
  { state: 'SC', city: 'Blumenau', ng: 8 },
  { state: 'SE', city: 'Aracaju', ng: 4 },
  { state: 'SP', city: 'São Paulo', ng: 22 },
  { state: 'SP', city: 'Campinas', ng: 20 },
  { state: 'SP', city: 'Ribeirão Preto', ng: 16 },
  { state: 'SP', city: 'Santos', ng: 14 },
  { state: 'SP', city: 'São José dos Campos', ng: 18 },
  { state: 'TO', city: 'Palmas', ng: 16 },
];

// ---------------------
// Funções utilitárias para lookup de PLD e PLI
// ---------------------
export function getPLD(rs: RS_Band, uw: number): number {
  const row = PLD_TABLE[rs] ?? PLD_TABLE['nao_blindada'];
  // Encontrar o UW mais próximo disponível
  const keys = Object.keys(row).map(Number).sort((a, b) => a - b);
  // Usar valor do UW mais próximo (arredondar para baixo)
  let best = keys[0];
  for (const k of keys) {
    if (k <= uw) best = k;
  }
  return row[best] ?? 1;
}

export function getPLI(lineType: LineType, uw: number): number {
  const row = PLI_TABLE[lineType] ?? PLI_TABLE['energia'];
  const keys = Object.keys(row).map(Number).sort((a, b) => a - b);
  let best = keys[0];
  for (const k of keys) {
    if (k <= uw) best = k;
  }
  return row[best] ?? 1;
}
