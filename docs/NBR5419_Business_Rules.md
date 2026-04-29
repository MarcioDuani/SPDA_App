# Regras de Negócio e Lógica - NBR 5419:2026 (Análise de Risco SPDA)

## 1. Visão Geral (O Cálculo Central)
A norma foca em garantir que tanto o Risco ($R$) quanto a Frequência de Danos ($F$) sejam menores ou iguais aos seus respectivos limites toleráveis ($R_T$ e $F_T$).
**Fórmula Matriz:**
R_x = N_x * P_x * L_x

Onde:
- **N_x**: Número/Frequência de eventos perigosos (Depende de Densidade Local Nd/Ng e Área de Exposição).
- **P_x**: Probabilidade de dano (Atenuadores físicos e nível de proteção do SPDA).
- **L_x**: Fator de perda (Severidade baseada em ocupação, pânico, tipo de solo, etc).

Regra de Aceitação: Somatório fatiado do risco deve ser menor ou igual a R_T.
*Ex: Limite L1 (Vidas) R_T = 10^-5*. Limite L3 (Cultural) R_T = 10^-4.

## 2. Tipos de Riscos (R1 a R4) e Frequência (F)
- **R1 (Perda de Vidas):** R_1 = R_A + R_B + (R_C*) + (R_M*) + R_U + R_V + (R_W*) + (R_Z*)
  *Nota: Componentes com asterisco (*) aplicam-se a locais com risco de explosão ou dano crítico ao sistema interno, caso contrário, R_C e R_M são geralmente ignorados dependendo do L_x.*
- **F (Frequência de Danos):** Métrica nova de 2026. F = F_B + F_C + F_M + F_V + F_W + F_Z. Onde F_x = N_x * P_x. 

## 3. Diretrizes de Construção do Código e UX (Pontos Críticos)
1. **Dropdowns Cascateados (Condicionais React):**
   - Se o usuário selecionar que "Não há risco de explosão/dano especial", esconder imediatamente faturas complexas R_C, R_M, R_W. O UI não pode espantar o projetista.
2. **P_B (Fator de SPDA):**
   - Lançar constante explícita: Classe I = 0.01 | Sem SPDA = 1.0. O Usuário só seleciona a "Classe", o sistema faz o link.
3. **P_A (Tensão Passo/Toque):** 
   - Opções visuais: "Terra", "Asfalto", "Brita". O código puxa o coeficiente de resistividade.
4. **Automatização da Densidade (N_g):**
   - Não pedir o input livre! Usar banco de dados chave-valor (Município -> N_g) do anexo da norma.
5. **Dashboard de Debugging Visual (Diagnóstico):**
   - Se R > 10^-5, o sistema DEVE iterar os componentes de risco e apontar o 'Culpado'. Exemplo visual de output: "Risco estourou em Tensão de Passo (R_A). Sugestão de Medida Protetiva M1: Adicionar malha ou Asfalto. / Risco estourou em R_V: Adicionar DPS na rede de energia."
6. **Autenticação (Licença):**
   - O núcleo do React router deve possuir uma Higher-Order Component ou wrapper que bloquia as telas para usuários sem assinatura validada no Firebase/Supabase.
