/* ==========================================================================
   SIXSYS — Configuração das Galerias de Prints da Home
   --------------------------------------------------------------------------
   ONDE COLOCAR OS PRINTS:
     assets/screenshots/<produto>/<arquivo>.webp (ou .png)

   Com 2 ou mais prints, a galeria passa automaticamente em corte seco
   (sem animação) a cada `intervalMs` e libera navegação manual + ampliação.
   ========================================================================== */

window.SIXSYS_GALLERY_CONFIG = {
  intervalMs: 4500,
  products: {
    papyrus: [
      {
        src: "/assets/screenshots/papyrus/overview-screen.png",
        alt: "Visão geral do Papyrus com resumo de documentos, tarefas, vencimentos e atividades recentes",
        caption: "Visão geral com indicadores e atividades recentes"
      },
      {
        src: "/assets/screenshots/papyrus/documets-screen.png",
        alt: "Tela de documentos do Papyrus com busca e filtros por categoria, pasta, status e vencimento",
        caption: "Busca e filtros por categoria, pasta, status e validade"
      },
      {
        src: "/assets/screenshots/papyrus/document-overview.png",
        alt: "Detalhes de um documento no Papyrus com versão, classificação, arquivo atual e ações de aprovação",
        caption: "Detalhes do documento, versões, etiquetas e envio para aprovação"
      }
    ],
    "smart-guide": [
      {
        src: "/assets/screenshots/smart-guide/treinamentos-screen.png",
        alt: "Catálogo de treinamentos do Smart Guide com busca, filtros por categoria e barra de progresso",
        caption: "Catálogo de treinamentos com busca, categorias e progresso"
      },
      {
        src: "/assets/screenshots/smart-guide/treinamento-detail.png",
        alt: "Detalhes de um treinamento no Smart Guide com botão de iniciar estudo, download offline e exportação em PDF",
        caption: "Detalhes do guia com início de estudo, acesso offline e exportação em PDF"
      },
      {
        src: "/assets/screenshots/smart-guide/meus-treinamentos-screen.png",
        alt: "Tela Meus Treinamentos do Smart Guide para criar e gerenciar conteúdos publicados, rascunhos e arquivados",
        caption: "Criação e gestão de treinamentos publicados, rascunhos e arquivados"
      }
    ],
    d1sheet: [],
    sheetverse: [],
    data2sql: [
      {
        src: "/assets/screenshots/data2sql/drop-file.png",
        alt: "Tela inicial do Data2SQL para arrastar e soltar arquivos CSV, Excel, JSON ou XML",
        caption: "Importação rápida de arquivos CSV, Excel, JSON e XML",
        position: "center"
      },
      {
        src: "/assets/screenshots/data2sql/file-etl.png",
        alt: "Pré-visualização de tabela no Data2SQL com ajuste de colunas, tipos de dados e escolha do banco",
        caption: "Visualização dos dados e ajuste de colunas, tipos e tabela"
      },
      {
        src: "/assets/screenshots/data2sql/sql-output.png",
        alt: "Saída SQL gerada pelo Data2SQL com CREATE TABLE e INSERT prontos para copiar ou baixar",
        caption: "Script SQL pronto para copiar ou baixar"
      }
    ],
    core: [
      {
        src: "/assets/screenshots/core/core-hub.png",
        alt: "Visão geral modular do SIXSYS Core com os módulos Pessoas, Cadastros Gerais, Catálogo e Estoque, Fluxos e Plataforma",
        caption: "Suíte modular SIXSYS Core: SIX.HCM, SIX.BIZ, SIX.WMS, SIX.FLOW e SIX.CORE"
      },
      {
        src: "/assets/screenshots/core/core-flow.png",
        alt: "Editor visual de processos SIX.FLOW no SIXSYS Core com gatilhos, aprovações e chamadas de API",
        caption: "Motor visual SIX.FLOW para fluxos personalizáveis e aprovações"
      },
      {
        src: "/assets/screenshots/core/core-wms.png",
        alt: "Tela de Catálogo e Estoque do SIXSYS Core com busca, filtros e tabela de itens",
        caption: "Módulo operacional integrado com busca avançada e ações rápidas"
      }
    ]
  }
};
