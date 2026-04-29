# ESTADO ATUAL DO PROJETO - PROSPDA (GERENCIAMENTO DE RISCO NBR 5419:2026)
**Data de Salvamento:** Fase 5 Concluída e Validada.

## 1. O que é o projeto?
Um aplicativo Web "Premium" e veloz em React + Vite + TailwindCSS v4 + TypeScript para cálculo de Risco de SPDA (Parte 2 da norma 5419:2026). Substitui planilhas de Excel antigas (feitas baseadas na lógica Tupan) por um sistema de formulário interativo focado na melhor **Experiência do Projetista (UX)**.

## 2. O que já está 100% pronto e Validado pelo Especialista?
*   **Design System & UI:** Layout Escuro Premium (Dark Mode), responsivo. Formulário dividido em 6 acordions lógicos (Geometria do Prédio, Fatores Ambientais, Linhas de Energia, Proteção e Ocupação, $P_x$ e $L_x$).
*   **Perfis Inteligentes (Smart Presets):** Em vez de caçar dados na norma, o usuário clica me "Hospital", "Indústria", "Residencial", etc. O sistema autocompleta em background dezenas de fatores letais: $L_f$ (Fogo), $P_B$ (Probabilidade SPDA exigida), Aciona as calculadoras de Risco R2, R3 e R4 sozinhas usando frações de ocupação ($n_z / n_t \times t_z / 8760$).
*   **Motor Matemático Fiel (`riskEngine.ts`):** 
    *   Calcula Áreas ($A_d, A_m, A_l$).
    *   Calcula Frequências ($N_d, N_m, N_l$) dependendo de $N_g$ (Densidade de Raios).
    *   Calcula Frequência de Danos ($F$) nova métrica de 2026 e avalia restrição ($F_T$).
    *   Calcula Riscos $R_1, R_2, R_3, R_4$ aplicando matrizes restritas. Componentes implementados isoladamente ($R_A, R_B, R_C, R_M, R_U, R_V, R_W, R_Z$).
*   **Inteligência de Diagnóstico ("Jogo dos 7 Erros"):**
    *   O Painel Preto de Resultados (App.tsx) não reponde só "Passou" ou "Reprovou". Ele atua como Analista Chefe. 
    *   Se $R_A$ falhar, ele fala: "A culpa é do Solo ($P_A$). SPDA não resolve. Trate o chão!". 
    *   Se $R_U$ falhar, ele fala: "O choque na linha está alto. Encape condutores internamente ($P_U$)".
    *   Se for Fogo ($R_B$ / $R_V$), ele exige melhor SPDA ou DPS.
    *   Reconhece Isolamento e barreiras físicas para $P_A$ (Tensão de Passo) e $P_U$ (Tensão de Toque).

## 3. Diretrizes de Arquitetura que NÃO DEVEM SER MUDADAS
*   O cálculo matemático JAMAIS usa a heurística cega do pior caso se existirem dados no campo. Ele sempre vai buscar o valor exato cruzado de $L_x$ (por ex: usa $t_z/8760$ estritamente para não estourar laudos reais e práticos).
*   Abas de $R_2$ (Serviço Público), $R_3$ (Cultura) e $R_4$ (Econômico) SÓ aparecem ou processam seus forms independentes se a chave `lossFactors.calculateR_x` respectiva estiver ligada (UI condicional enxuta!).
*   Toda formatação decimal de resultados usa o renderizador de precisão do `riskEngine.ts` sem notação científica maluca, e com métricas toleráveis corretas pra cada componente do Risco.

## 4. Onde Paramos / Próximos Passos (Fase 6)
Paramos EXATAMENTE na porta de entrada da **Fase 6.**
1.  **Segurança e Autenticação (Firebase):** Criar tela de Login blindada e "Gatekeeper" de Rotas, garantindo que só projetistas assinantes abram a calculadora de Risco.
2.  **Módulo de Geração de Laudo / Relatório Técnico em PDF:** Transformar todos os resultados parciais em um documento oficial, elegante (A4), chancelado, com todas as memórias de cálculo ($N_d, R_A, R_B$, mitigação assumida de SPDA e DPS Classe adotada) para anexar ao CREA/Mutua/CBMERJ.

**O sistema de arquivos local base é:** `app-spda/` com `src/components/RiskForm.tsx`, `src/App.tsx`, `src/lib/riskEngine.ts` e `src/types/risk.ts`.
