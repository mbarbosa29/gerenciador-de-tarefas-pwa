---
name: ui-sem-cara-de-ia
description: Diretrizes práticas de front-end sóbrio, mobile-first e ergonômico para iPhone 11 (Safari iOS), evitando estética genérica de IA.
---

# UI Sóbria & Mobile-First (Anti-AI-Slop)

Aplique estas regras em todo componente visual, página, modal ou estado de tela.

## O que evitar (padrão genérico de IA)
- **Cores e efeitos:** nada de gradientes roxo/azul/ciano neon, *glow*, *glassmorphism* decorativo (`backdrop-blur` sem função real) ou sombras difusas exageradas (`shadow-xl`/`shadow-2xl` em cards comuns).
- **Ícones e textos:** nunca use emojis como ícone de UI ou em títulos/botões. Use ícones vetoriais simples e uniformes (ex.: `lucide-react` com `strokeWidth={1.75}`). Evite textos inflados ou "marketing" em um app pessoal de tarefas.
- **Layout:** não crie *hero sections* gigantes empurrando a lista de tarefas para baixo, nem excesso de cards aninhados dentro de cards.

## O que fazer
- **Superfícies e hierarquia:** use cores sólidas neutras (ex.: fundo `zinc-50` / `zinc-950`, superfícies `white` / `zinc-900`) e separação por bordas finas (`border-zinc-200` / `border-zinc-800`) ou divisores simples.
- **Cor de destaque:** apenas uma cor primária sóbria para ação principal (ex.: botão de criar/salvar) e cores semânticas contidas para prioridade (`baixa`, `média`, `alta`) e erro.
- **Tipografia:** priorize legibilidade com `tabular-nums` em contadores e datas. Hierarquia clara por peso e contraste (não por tamanho exagerado).
- **Ergonomia iPhone 11 (Safari iOS):**
  - Largura confortável em `390px` sem overflow horizontal.
  - Alvos de toque ≥ `44x44px`.
  - Inputs com `text-base` (`16px` ou maior) para evitar zoom automático do Safari ao focar.
  - Respeitar `env(safe-area-inset-top)` e `env(safe-area-inset-bottom)` em headers fixos, barras inferiores e bottom sheets.
- **Estados completos e discretos:**
  - *Skeletons* simples com pulso suave no carregamento inicial.
  - Estados vazios objetivos com ação direta (ex.: botão "Nova tarefa" ou "Limpar filtros").
  - Feedback curto e acessível (`aria-live="polite"`) sem poluir a tela.
  - Respeitar `prefers-reduced-motion`.

## Dica de revisão antes de finalizar
Percorra os componentes criados e verifique: *"Isto parece um app nativo/utilitário real feito por um dev front-end sênior ou um template gerado por IA?"* Se houver qualquer efeito decorativo sem função, remova.