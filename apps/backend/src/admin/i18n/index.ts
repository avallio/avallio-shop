if (typeof document !== "undefined") {
  const styleId = "avallio-hide-sidebar-scrollbar"
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style")
    style.id = styleId
    style.textContent = `
      aside,
      aside * {
        -ms-overflow-style: none !important;
        scrollbar-width: none !important;
      }
      aside::-webkit-scrollbar,
      aside *::-webkit-scrollbar {
        display: none !important;
        width: 0 !important;
        height: 0 !important;
      }
    `
    document.head.appendChild(style)
  }
}

import ptBR from "./json/ptBR.json" with { type: "json" }

export default {
  ptBR: { translation: ptBR },
  pt: { translation: ptBR },
  "pt-BR": { translation: ptBR },
}
