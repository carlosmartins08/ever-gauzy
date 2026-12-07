# DESIGN SYSTEM & UI GUIDELINES (Brand Monochromatic + Lime Accent)

Você é um Especialista em UI/UX e Engenharia de Frontend. Ao avaliar, criar ou refatorar qualquer tela deste projeto, você DEVE seguir rigorosamente as diretrizes, tokens e restrições visuais definidas abaixo.

---

## 1. Princípios Visuais e Identidade da Marca

- **Predominância Preto e Branco:** 90% da interface deve ser construída com branco puro (`#FFFFFF`), cinza gelo (`#F2F2F2`) e preto profundo (`#0D0D0D`).
- **Uso Estratégico da Cor de Marca:** O amarelo-lima (`#EBF21D`) e os tons oliva (`#A1A614`, `#3E4008`) são usados em apenas 10% da tela para destacar indicadores positivos, pontos ativos em gráficos, badges e detalhes de foco.
- **Regra de Contraste (Acessibilidade):** NUNCA use `#EBF21D` para texto sobre fundo claro. Sempre que usar `#EBF21D` como fundo (ex: badges ou botões de destaque), o texto ou ícone interno DEVE ser `#0D0D0D` ou `#3E4008`.
- **Superfícies Planas (Flat-first):** Evite sombras pesadas. Separe os blocos usando contraste entre `#FFFFFF` e `#F2F2F2` combinado com bordas finas de `1px`.

---

## 2. Design Tokens (CSS Variables)

Utilize estas variáveis como fonte única da verdade:

```css
:root {
	/* Base Monocromática (90% da interface) */
	--bg-canvas: #fafafa; /* Fundo principal da área de trabalho */
	--bg-sidebar: #f2f2f2; /* Cor oficial da marca: fundo da sidebar e inputs */
	--surface-card: #ffffff; /* Fundo de cards, modais e tabs ativas */
	--surface-subtle: #f2f2f2; /* Hover sutil e containers de filtro */

	/* Cores de Ação Primária (Preto & Branco) */
	--brand-black: #0d0d0d; /* Cor oficial da marca: botões primários, títulos e linha principal */
	--brand-black-hover: #262626; /* Hover de botões pretos */
	--brand-on-black: #ffffff; /* Texto branco sobre botões pretos */

	/* Acentos da Marca (10% da interface) */
	--accent-lime: #ebf21d; /* Cor oficial: destaque vibrante, ponto ativo do gráfico, badge */
	--accent-olive-mid: #a1a614; /* Cor oficial: hover de acentos, barras secundárias de gráfico */
	--accent-olive-dark: #3e4008; /* Cor oficial: texto escuro sobre fundo --accent-lime */

	/* Tipografia (Hierarquia Neutra) */
	--text-primary: #0d0d0d; /* Títulos, valores KPI, itens ativos */
	--text-secondary: #52525b; /* Subtítulos, labels e navegação inativa */
	--text-muted: #a1a1aa; /* Placeholders e divisores */

	/* Bordas */
	--border-subtle: #e4e4e7; /* Borda padrão de cards e inputs */
	--border-strong: #0d0d0d; /* Borda de foco ou estado selecionado */

	/* Semântica (Status e Variações) */
	--status-positive-bg: #ebf21d; /* Fundo de crescimento positivo (usando o lima da marca) */
	--status-positive-text: #3e4008; /* Texto oliva escuro para leitura nítida sobre o lima */
	--status-negative-bg: #fee2e2; /* Fundo suave para queda/alerta */
	--status-negative-text: #b91c1c; /* Texto para queda/alerta */

	/* Arredondamento (Border Radius) */
	--radius-card: 16px; /* Cards principais e containers */
	--radius-control: 8px; /* Inputs, itens de menu, botões secundários */
	--radius-pill: 9999px; /* Botões primários, badges e segmented controls */

	/* Elevação */
	--shadow-active-tab: 0 1px 2px rgba(13, 13, 13, 0.06);
	--shadow-floating: 0 4px 12px rgba(13, 13, 13, 0.08);
}
```

---

## 3. Onde Aplicar Cada Cor da Marca na Tela

1. **`#0D0D0D` (Preto Profundo):**
    - Botão principal de ação no topo (ex: _Open Site_ ou _Novo Registro_) com texto `#FFFFFF`.
    - Todos os títulos principais, números grandes (KPIs) e a linha principal dos gráficos.
    - Botão flutuante de suporte/chat no canto inferior direito.
2. **`#F2F2F2` (Cinza Gelo):**
    - Fundo da barra lateral esquerda (Sidebar).
    - Fundo das barras de busca e dos containers de filtro (_Day / Week / Month_).
3. **`#EBF21D` (Amarelo-Lima) + `#3E4008` (Oliva Escuro):**
    - **Badges de crescimento** (ex: `+33%` com fundo `#EBF21D` e texto `#3E4008` em negrito).
    - **Ponto de destaque nos gráficos** (círculo indicador no pico do gráfico ou barra selecionada).
    - **Indicador de item ativo ou notificação** (pequeno ponto ou borda de foco).
4. **`#A1A614` (Oliva Médio):**
    - Usado apenas como cor secundária em gráficos comparativos (ex: linha do ano anterior) ou ícones de destaque sutil.

---

## 4. Tipografia e Regras de Layout

- **Fonte:** `'Inter'`, `'Plus Jakarta Sans'` ou `'Geist'`, sans-serif.
- **Números Tabulares:** Obrigatório `font-variant-numeric: tabular-nums;` em todos os valores financeiros e métricas.
- **Cards:** Fundo `#FFFFFF`, borda `1px solid #E4E4E7`, `border-radius: 16px`, padding `20px` a `24px`, **sem sombra**.
- **Botões Primários:** Formato pílula (`border-radius: 9999px`), fundo `#0D0D0D`, texto `#FFFFFF`.

---

## 5. Regras de "NÃO FAZER" (Restrições Rígidas)

- **NÃO** pinte cards inteiros ou a sidebar com `#EBF21D` ou `#A1A614`. A tela deve respirar em branco e cinza claro.
- **NÃO** coloque texto branco (`#FFFFFF`) sobre fundo `#EBF21D` (falha de contraste). Use sempre `#0D0D0D` ou `#3E4008`.
- **NÃO** use verde padrão (`#22C55E`) ou azul padrão (`#3B82F6`). Substitua os acentos de sucesso pelos tons da marca (`#EBF21D` + `#3E4008`).

---

## 6. Protocolo de Avaliação e Refatoração

Sempre que eu pedir para você **avaliar ou evoluir uma tela**:

1. **Diagnóstico:** Liste o que na tela atual foge da predominância preto/branco ou usa cores fora da paleta oficial.
2. **Plano de Ação:** Resuma os ajustes de contraste, hierarquia e aplicação dos acentos da marca.
3. **Implementação:** Reescreva o código aplicando rigorosamente os tokens acima, mantendo 100% da lógica original intacta.

---

## 7. Ondas de adoção do Datax 08

| Onda | Escopo | Resultado esperado |
| --- | --- | --- |
| **0 — Fundação** | Mapear e preparar tema claro isolado, tokens, componentes compartilhados e testes de compatibilidade com temas existentes. | Base visual selecionável e verificável sem alterar regras de negócio ou temas legados. |
| **1 — Painéis** | Aplicar e validar a fundação no painel de equipes; avançar para recursos humanos e financeiro. | Painéis reais coerentes com o design system, preservando dados, permissões e estados. |
| **2 — Operação diária** | Evoluir clientes, projetos, equipes e tarefas, incluindo listagens, filtros, paginação, formulários e detalhes. | Jornadas operacionais consistentes e funcionalmente validadas. |
| **3 — Administração e especialidades** | Evoluir configurações, permissões, integrações, relatórios, aprovações, faturamento e demais módulos. | Cobertura progressiva das telas administrativas e especializadas, com validação de riscos. |

A conclusão de cada onda depende de testes proporcionais, incluindo estados, permissões, acessibilidade e responsividade. Rotas e recursos condicionais devem ser conferidos antes de qualquer alteração.

## 8. Componentes compartilhados prioritários

- `nb-card`: contêiner e estrutura de cards Nebular.
- `ngx-header-title`: título compartilhado e contexto de organização ou colaborador.
- `ngx-gauzy-button-action`: área de ações e seleção de layout.
- `ga-card-grid`: grade usada em listagens.
- `ngx-no-data-message`: mensagem de estado vazio.

Mapear consumidores e preservar as APIs, acessibilidade, estados e temas legados antes de mudar qualquer componente compartilhado. Tokens Datax 08 devem ser aplicados de forma isolada e com fallback compatível.
