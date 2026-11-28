/* ==========================================================================
   SIXSYS — Arquitetura Bilíngue (PT-BR ativo / EN preparado para /en/)
   ========================================================================== */

window.SIXSYS_I18N = {
  "pt-BR": {
    copied: "E-mail copiado",
    copyEmail: "Copiar e-mail",
    menuOpen: "MENU",
    menuClose: "FECHAR"
  },
  en: {
    copied: "Email copied",
    copyEmail: "Copy email",
    menuOpen: "MENU",
    menuClose: "CLOSE"
  }
};

window.sixsysT = function sixsysT(key) {
  const htmlLang = (document.documentElement.lang || "pt-BR").toLowerCase();
  const locale = htmlLang.startsWith("en") ? "en" : "pt-BR";
  return (window.SIXSYS_I18N[locale] && window.SIXSYS_I18N[locale][key]) || key;
};
