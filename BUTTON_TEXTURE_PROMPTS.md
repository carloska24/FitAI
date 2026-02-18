# Prompts Oficiais - Texturas de Botoes

Este arquivo guarda o prompt oficial usado para gerar as imagens dos botoes de sessao (`CAFE`, `ALMOCO`, `JANTA`, `LANCHE`).

## Prompt Base (oficial)

```text
Crie uma imagem PNG textura Neumorphism (soft UI) com fundo transparente, tamanho EXATO 168x72 px (2x para uso em botão 84x36).
Quero SOMENTE um botão em formato pílula ocupando 100% do canvas (encostando nas bordas, sem margens externas).
Estilo: neumorphism claro premium (soft UI), relevo realista e suave, com luz vindo do topo-esquerda.
Detalhes visuais:
- base branco gelo (#F3F4F6 a #E5E7EB)
- highlight suave na borda superior
- sombra macia inferior/direita
- leve sombra interna para profundidade
- aparência limpa, elegante, minimalista
- sem texto, sem ícones, sem símbolos, sem ruído pesado
- sem fundo/cenário, sem objetos extras
Saída final: apenas o botão pílula centralizado no próprio canvas, pronto para usar como background de botão em app mobile.
```

## Regras de uso no projeto

- Arquivo usado no app: `apps/web/public/textures/texture-button-grain-dark.png`
- Dimensao alvo do arquivo final: `168x72`
- Dimensao do botao no app: `84x36`
- No CSS, manter o centro da arte:
  - `background-position: center center;`
  - `background-size: 100% 100%;`

## Checklist rapido antes de testar

- A imagem gerada esta realmente em `168x72`
- O botao ocupa o canvas inteiro (sem margem branca externa)
- O arquivo foi salvo exatamente em `apps/web/public/textures/texture-button-grain-dark.png`
- Recarregar com cache limpo (`Ctrl + F5`)
