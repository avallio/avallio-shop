export interface ShortcutGroup {
  title: string;
  items: { keys: string; action: string }[];
}

// Atalhos do editor. Em Mac, Ctrl vira ⌘. Os atalhos de edição de seção não funcionam enquanto se digita num campo.
export const SHORTCUTS: ShortcutGroup[] = [
  {
    title: "Geral",
    items: [
      { keys: "Ctrl + S", action: "Salvar" },
      { keys: "Ctrl + Z", action: "Desfazer" },
      { keys: "Ctrl + Y  ou  Ctrl + Shift + Z", action: "Refazer" },
      { keys: "Ctrl + /", action: "Ver todos os atalhos" },
    ],
  },
  {
    title: "Ferramentas",
    items: [
      { keys: "Ctrl + Shift + E", action: "Ligar ou desligar o inspetor de pré-visualização" },
      { keys: "Ctrl + Shift + M", action: "Alternar a pré-visualização no celular" },
    ],
  },
  {
    title: "Seções e blocos",
    items: [
      { keys: "Shift + ↑  /  Shift + ↓", action: "Selecionar o item anterior ou o próximo" },
      { keys: "Shift + Enter", action: "Abrir as configurações do item selecionado" },
      { keys: "Alt + ↑  /  Alt + ↓", action: "Mover o item selecionado para cima ou para baixo" },
      { keys: "Ctrl + Shift + H", action: "Ocultar ou exibir o item selecionado" },
      { keys: "Shift + Backspace", action: "Remover o item selecionado" },
      { keys: "Ctrl + Shift + O", action: "Expandir todas as seções" },
      { keys: "Ctrl + Shift + P", action: "Recolher todas as seções" },
    ],
  },
];
