/** Textos padrão do PCMSO (estrutura e linguagem do laudo de referência). Revisão técnica: médico coordenador. */

export interface PcmsoChapter {
  n: number;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  /** Termo em negrito + texto. */
  terms?: { term: string; text: string }[];
  after?: string[];
}

export const PCMSO_CHAPTERS: PcmsoChapter[] = [
  {
    n: 1,
    title: "1. APRESENTAÇÃO",
    paragraphs: [
      "O Programa de Controle Médico de Saúde Ocupacional (PCMSO) é elaborado em atendimento à Norma Regulamentadora nº 7 (NR-7), aprovada pela Portaria MTb nº 3.214/1978, que estabelece a obrigatoriedade de elaboração e implementação, por parte de todos os empregadores e instituições que admitam trabalhadores como empregados, do PCMSO, com o objetivo de promoção e preservação da saúde do conjunto dos seus trabalhadores.",
      "O PCMSO é parte integrante do conjunto mais amplo de iniciativas da empresa no campo da saúde dos trabalhadores, devendo estar articulado com o disposto nas demais Normas Regulamentadoras, em especial com o Programa de Gerenciamento de Riscos (PGR) previsto na NR-1.",
    ],
  },
  {
    n: 2,
    title: "2. CONSIDERAÇÕES GERAIS",
    paragraphs: [
      "O PCMSO tem caráter de prevenção, rastreamento e diagnóstico precoce dos agravos à saúde relacionados ao trabalho, inclusive de natureza subclínica, além da constatação da existência de casos de doenças profissionais ou danos irreversíveis à saúde dos trabalhadores.",
      "O programa deve ser planejado e implantado com base nos riscos à saúde dos trabalhadores identificados nas avaliações previstas nas demais NR, em especial no inventário de riscos do PGR da empresa. Os exames e as periodicidades deste documento decorrem dessa relação entre os riscos de cada cargo e as ações de saúde.",
    ],
  },
  {
    n: 3,
    title: "3. LEGISLAÇÕES APLICADAS",
    bullets: [
      "Constituição Federal de 1988 — artigos 196 a 200.",
      "Consolidação das Leis do Trabalho (CLT) — Capítulo V do Título II, artigos 154 a 201.",
      "Portaria MTb nº 3.214/1978 — Normas Regulamentadoras, em especial a NR-1, NR-4, NR-7, NR-9 (quando aplicável), NR-15, NR-16 e NR-17.",
      "NR-7 — Programa de Controle Médico de Saúde Ocupacional.",
      "NR-1 — Disposições Gerais e Gerenciamento de Riscos Ocupacionais.",
      "Lei nº 8.213/1991 — Planos de Benefícios da Previdência Social.",
      "Lei nº 13.103/2015 — Exame toxicológico para motoristas profissionais (quando aplicável).",
    ],
  },
  {
    n: 4,
    title: "4. DESENVOLVIMENTO DAS AÇÕES DO PCMSO",
    paragraphs: ["O PCMSO tem por objetivos:"],
    bullets: [
      "Promover e preservar a saúde dos trabalhadores da empresa;",
      "Identificar precocemente os agravos à saúde relacionados ao trabalho;",
      "Acompanhar a saúde dos trabalhadores expostos aos riscos ocupacionais identificados no PGR;",
      "Subsidiar a empresa com informações para o controle dos riscos e a melhoria das condições de trabalho.",
    ],
  },
  {
    n: 5,
    title: "5. COMPETE À EMPRESA",
    bullets: [
      "Garantir a elaboração e a efetiva implementação do PCMSO, bem como zelar pela sua eficácia;",
      "Custear sem ônus para o empregado todos os procedimentos relacionados ao PCMSO;",
      "Indicar, dentre os médicos do trabalho da empresa ou contratados, o coordenador responsável pelo PCMSO, e fornecer a ele os resultados das avaliações ambientais e as informações sobre os riscos.",
    ],
  },
  {
    n: 6,
    title: "6. TIPOS DE EXAMES MÉDICOS",
    paragraphs: [
      "Os exames médicos ocupacionais compreendem a avaliação clínica, abrangendo anamnese ocupacional e exame físico e mental, e os exames complementares, realizados de acordo com os termos específicos da NR-7 e conforme os riscos de cada cargo. Compreendem os seguintes tipos:",
    ],
    terms: [
      { term: "Admissional: ", text: "realizado antes que o trabalhador assuma suas atividades." },
      { term: "Periódico: ", text: "realizado nos intervalos definidos neste programa para cada cargo, conforme os riscos a que o trabalhador está exposto e o previsto na NR-7." },
      { term: "De retorno ao trabalho: ", text: "realizado no primeiro dia do retorno do trabalhador ausente por período igual ou superior a 30 (trinta) dias por motivo de doença, acidente ou parto." },
      { term: "De mudança de função: ", text: "realizado antes da data da mudança, sempre que houver alteração de atividade, posto de trabalho ou de setor que implique exposição a risco diferente daquele a que estava exposto." },
      { term: "Demissional: ", text: "realizado até a data da homologação, desde que o último exame médico ocupacional tenha sido realizado há mais de 135 (cento e trinta e cinco) dias para empresas de grau de risco 1 e 2, e há mais de 90 (noventa) dias para empresas de grau de risco 3 e 4." },
    ],
    after: [
      "Para cada exame médico realizado, o médico emitirá o Atestado de Saúde Ocupacional (ASO) em 2 (duas) vias: a primeira ficará arquivada no local de trabalho, à disposição da fiscalização, e a segunda será entregue ao trabalhador. O ASO deve conter: razão social e CNPJ da empresa; nome completo, data de nascimento, número de documento de identidade e função do trabalhador; os riscos ocupacionais específicos existentes ou a ausência deles; indicação dos exames realizados e das datas; definição de apto ou inapto para a função; nome e CRM do médico examinador e do coordenador; data e assinatura do médico.",
    ],
  },
  {
    n: 7,
    title: "7. CLASSIFICAÇÕES DA CONDIÇÃO DE SAÚDE DO COLABORADOR",
    terms: [
      { term: "APTO: ", text: "o trabalhador está em condições de saúde compatíveis com a função e com os riscos a que estará exposto." },
      { term: "INAPTO: ", text: "o trabalhador não apresenta, naquele momento, condições de saúde compatíveis com a função ou com os riscos a que estará exposto, devendo ser encaminhado para as providências cabíveis." },
    ],
  },
  {
    n: 8,
    title: "8. FATORES DE RISCO",
    paragraphs: [
      "Os fatores de risco ocupacionais considerados neste programa são os identificados no inventário de riscos do PGR da empresa, agrupados em físicos, químicos, biológicos, ergonômicos e de acidentes. A relação de perigos e fatores de risco de cada GHE consta no capítulo \"Exames do GHE\" deste documento.",
    ],
  },
  {
    n: 9,
    title: "9. PRONTUÁRIO MÉDICO",
    paragraphs: [
      "Os dados obtidos nos exames médicos, incluindo avaliação clínica e exames complementares, as conclusões e as medidas aplicadas, devem ser registrados em prontuário clínico individual, que ficará sob a responsabilidade do médico coordenador do PCMSO, mantido o sigilo médico.",
      "Os registros dos prontuários médicos devem ser mantidos por, no mínimo, 20 (vinte) anos após o desligamento do trabalhador.",
    ],
  },
  {
    n: 10,
    title: "10. MÉDICO COORDENADOR E RELATÓRIO ANUAL",
    paragraphs: [
      "O médico coordenador é o responsável pela elaboração, pelo planejamento e pelo acompanhamento da execução do PCMSO. Quando a empresa estiver desobrigada de manter médico do trabalho, nos termos do Quadro I da NR-4, a coordenação deve ser exercida por médico do trabalho indicado pela empresa.",
      "O médico coordenador deve elaborar, anualmente, o relatório anual do PCMSO, discriminando, por setores da empresa, o número e a natureza dos exames médicos realizados, incluindo avaliações clínicas e exames complementares, estatísticas de resultados considerados anormais, e o planejamento para o próximo período.",
    ],
  },
  {
    n: 11,
    title: "11. MÉDICO EXAMINADOR",
    paragraphs: ["Médicos responsáveis pela realização dos exames médicos ocupacionais previstos neste programa:"],
  },
  {
    n: 12,
    title: "12. DISPOSIÇÕES GERAIS",
    terms: [
      { term: "12.1 Primeiros socorros: ", text: "a empresa deve garantir a existência de material necessário à prestação de primeiros socorros, considerando as características da atividade desenvolvida, mantendo-o guardado em local adequado e aos cuidados de pessoa treinada para esse fim." },
      { term: "12.2 Acidentes de trabalho: ", text: "em caso de acidente ou doença relacionada ao trabalho, o médico coordenador deve ser comunicado imediatamente para que adote as providências previstas na NR-7." },
      { term: "12.3 NTEP: ", text: "o Nexo Técnico Epidemiológico Previdenciário poderá caracterizar como acidentária a incapacidade decorrente de agravos associados à atividade econômica da empresa, conforme a legislação previdenciária." },
      { term: "12.4 Emissão de CAT: ", text: "a Comunicação de Acidente de Trabalho (CAT) deve ser emitida pela empresa até o primeiro dia útil seguinte ao da ocorrência, e imediatamente em caso de morte, nos termos da Lei nº 8.213/1991." },
      { term: "12.5 Auxílio-doença: ", text: "o trabalhador afastado por mais de 15 (quinze) dias deve ser encaminhado à Previdência Social, retornando ao trabalho somente após exame de retorno." },
      { term: "12.6 Atividades em altura (NR-35): ", text: "a avaliação de saúde para trabalho em altura deve considerar os fatores de risco psicossociais e as condições de saúde do trabalhador, constando no ASO a aptidão específica para a atividade." },
      { term: "12.7 Exame toxicológico: ", text: "para motoristas profissionais, o exame toxicológico de larga janela de detecção deve ser realizado conforme a Lei nº 13.103/2015, quando aplicável ao cargo." },
    ],
  },
  {
    n: 13,
    title: "13. BIBLIOGRAFIA",
    bullets: [
      "BRASIL. Ministério do Trabalho e Emprego. Norma Regulamentadora nº 7 — Programa de Controle Médico de Saúde Ocupacional.",
      "BRASIL. Ministério do Trabalho e Emprego. Norma Regulamentadora nº 1 — Disposições Gerais e Gerenciamento de Riscos Ocupacionais.",
      "BRASIL. Ministério do Trabalho e Emprego. Norma Regulamentadora nº 4 — Serviços Especializados em Segurança e em Medicina do Trabalho.",
      "BRASIL. Lei nº 8.213, de 24 de julho de 1991.",
    ],
  },
];

export const PCMSO_CONCLUSAO =
  "O presente PCMSO foi elaborado com base nas informações de riscos e de cargos fornecidas pela empresa e no inventário de riscos do PGR, devendo ser revisto, no mínimo, a cada 12 meses ou sempre que houver alteração relevante nos riscos, nos cargos ou na legislação.";

export const PENDENTE = "Pendente de confirmação";

/** Plano de ação padrão do PCMSO (meses 0 = todos os meses; "last" = último mês da vigência). */
export const PLANO_PADRAO: { what: string; months: "all" | "last" | number[] }[] = [
  { what: "Realizar os exames admissionais", months: "all" },
  { what: "Realizar os exames periódicos", months: "all" },
  { what: "Realizar os exames de mudança de função", months: "all" },
  { what: "Realizar os exames de retorno ao trabalho", months: "all" },
  { what: "Palestra de prevenção de DST/AIDS", months: [3] },
  { what: "Palestra sobre álcool e drogas", months: [6] },
  { what: "Palestra sobre diabetes", months: [9] },
  { what: "Revisão do PCMSO e relatório anual", months: "last" },
];
