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
    "orla-pms": [
      {
        src: "/assets/screenshots/orla-pms/01-calendario.png",
        alt: "Calendário multi-unidades do ORLA PMS em linha do tempo com reservas, bloqueios e diárias",
        caption: "Calendário multi-unidades com proteção em tempo real contra conflitos"
      },
      {
        src: "/assets/screenshots/orla-pms/02-inicio.png",
        alt: "Central Hoje do ORLA PMS com chegadas, saídas, hospedados, parcelas e checklists do dia",
        caption: "Central de Operação diária com chegadas, saídas e ocupação"
      },
      {
        src: "/assets/screenshots/orla-pms/03-reserva-financeiro.png",
        alt: "Detalhe financeiro de reserva no ORLA PMS com composição da estadia, taxas, parcelas e estornos",
        caption: "Composição financeira transparente, taxas extras e controle de parcelas"
      },
      {
        src: "/assets/screenshots/orla-pms/09-contratos.png",
        alt: "Editor e emissão de contratos de hospedagem em PDF no ORLA PMS com campos automáticos",
        caption: "Editor de contratos personalizados com emissão definitiva em PDF"
      },
      {
        src: "/assets/screenshots/orla-pms/14-gerador-divulgacao.png",
        alt: "Gerador de Divulgação do ORLA PMS para criar artes prontas para Stories, Feed e WhatsApp",
        caption: "Site próprio e Gerador de Divulgação para Instagram, Stories e WhatsApp"
      },
      {
        src: "/assets/screenshots/orla-pms/05-indicadores.png",
        alt: "Painel de indicadores gerenciais, ocupação, diária média e metas do ORLA PMS",
        caption: "Indicadores de ocupação, diária média, metas e relatórios gerenciais"
      }
    ],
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
        src: "/assets/screenshots/smart-guide/01-meu-aprendizado.png",
        alt: "Painel Meu Aprendizado do Smart Guide com treinamentos obrigatórios, prazos, certificados recentes e dúvidas",
        caption: "Painel do colaborador com treinamentos obrigatórios, prazos, dúvidas e certificados"
      },
      {
        src: "/assets/screenshots/smart-guide/02-catalogo.png",
        alt: "Catálogo de treinamentos corporativos do Smart Guide com busca, categorias e filtros por nível",
        caption: "Catálogo completo de treinamentos com busca, categorias e filtros por nível"
      },
      {
        src: "/assets/screenshots/smart-guide/03-trilhas.png",
        alt: "Trilhas de aprendizagem sequenciais do Smart Guide com desbloqueio progressivo por etapa",
        caption: "Trilhas de aprendizagem estruturadas com pré-requisitos e progressão guiada"
      },
      {
        src: "/assets/screenshots/smart-guide/04-editor.png",
        alt: "Estúdio de criação de treinamentos do Smart Guide com etapas, editor visual rico, avaliações e versões",
        caption: "Estúdio de criação de treinamentos com editor visual, avaliações e controle de versões"
      },
      {
        src: "/assets/screenshots/smart-guide/05-gestao.png",
        alt: "Painel de gestão do Smart Guide com indicadores de conformidade, atividade diária e desempenho por departamento",
        caption: "Painel gerencial com conformidade por departamento, prazos e indicadores da equipe"
      },
      {
        src: "/assets/screenshots/smart-guide/06-certificados.png",
        alt: "Gestão de modelos de certificado corporativos do Smart Guide com layouts personalizáveis",
        caption: "Modelos de certificado personalizáveis com emissão automática e validação pública"
      }
    ],
    ftas: [
      {
        src: "/assets/screenshots/ftas/02-dashboards.png",
        alt: "Estúdio de Dashboards do FTAS com velocidade média, pico, ranking de veículos, gráfico de evolução e mapa",
        caption: "Painéis gerenciais personalizados com indicadores, ranking de veículos e mapa"
      },
      {
        src: "/assets/screenshots/ftas/01-live.png",
        alt: "Monitor Operacional Ao Vivo do FTAS com veículos online, última leitura e indicadores em tempo real",
        caption: "Monitor operacional em tempo real com status e última leitura de cada ativo"
      },
      {
        src: "/assets/screenshots/ftas/03-explorer.png",
        alt: "Explorador de Telemetria do FTAS comparando velocidade e rotação do motor em gráfico sincronizado",
        caption: "Comparativo interativo de múltiplos indicadores (ex.: Velocidade × RPM)"
      },
      {
        src: "/assets/screenshots/ftas/04-maps.png",
        alt: "Mapa de rotas e replay temporal do FTAS exibindo trajeto do veículo no mapa",
        caption: "Mapa de trajetos históricos com reprodução passo a passo no tempo"
      },
      {
        src: "/assets/screenshots/ftas/05-reports.png",
        alt: "Estúdio de Relatórios do FTAS com resumos automáticos e exportação para CSV, Excel e PDF",
        caption: "Relatórios completos com totais automáticos e exportação em Excel e PDF"
      },
      {
        src: "/assets/screenshots/ftas/06-alerts.png",
        alt: "Central de Incidentes e Alertas do FTAS com ocorrências de excesso de velocidade e ações rápidas",
        caption: "Central de alertas e cercas eletrônicas para agir rápido em desvios operacionais"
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
