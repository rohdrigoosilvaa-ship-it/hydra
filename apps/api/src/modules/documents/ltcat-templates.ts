/** Textos padrão do LTCAT (estrutura e linguagem do laudo de referência). Revisão técnica: responsável técnico do laudo. */

export interface LtcatChapter {
  n: string;
  title: string;
  paragraphs?: string[];
  terms?: { term: string; text: string }[];
  bullets?: string[];
  after?: string[];
}

export const LTCAT_CHAPTERS: LtcatChapter[] = [
  {
    n: "1",
    title: "1. OBJETIVO",
    paragraphs: [
      "O LTCAT tem por finalidade cumprir as exigências da legislação previdenciária — art. 58 da Lei nº 8.213/1991, com a redação dada pela Lei nº 9.528/1997 — e dar sustentabilidade técnica às condições ambientais existentes na empresa e subsidiar o enquadramento das atividades referentes ao recolhimento das denominadas alíquotas suplementares do Seguro de Acidentes do Trabalho (SAT), criadas pela Lei nº 9.732/1998.",
      "A comprovação da efetiva exposição do segurado aos agentes nocivos será feita mediante formulário, na forma estabelecida pelo Instituto Nacional do Seguro Social (INSS), emitido pela empresa ou seu preposto, com base em laudo técnico de condições ambientais do trabalho expedido por médico do trabalho ou engenheiro de segurança do trabalho, nos termos da legislação trabalhista.",
      "Do laudo técnico deverá constar informação sobre a existência de tecnologia de proteção coletiva ou individual que diminua a intensidade do agente agressivo a limites de tolerância e recomendação sobre a sua adoção pelo estabelecimento respectivo.",
    ],
  },
  {
    n: "2",
    title: "2. CONDIÇÕES PRELIMINARES",
    paragraphs: ["O levantamento de dados foi realizado em todos os setores da empresa informados no cadastro, conforme a caracterização dos processos e ambientes de trabalho apresentada neste laudo."],
  },
  {
    n: "3",
    title: "3. CÓDIGOS DO SISTEMA SEFIP/GFIP",
    paragraphs: [
      "Para classificação da ocorrência, deve ser consultada a tabela de classificação dos agentes nocivos (Anexo IV do Regulamento da Previdência Social, aprovado pelo Decreto nº 3.048/1999). Para comprovar que o trabalhador está exposto a agentes nocivos, é necessário que a empresa mantenha o Perfil Profissiográfico Previdenciário (PPP), conforme o art. 58 da Lei nº 8.213/1991.",
      "GFIP — Guia de Recolhimento do Fundo de Garantia do Tempo de Serviço e Informações à Previdência Social. Para trabalhadores com apenas um vínculo empregatício (ou uma fonte pagadora):",
    ],
    bullets: [
      "Código 00 — Indicativo de não ter havido, em nenhum momento, exposição a qualquer agente nocivo. Trabalhador nunca esteve exposto.",
      "Código 01 — Indicativo de ter havido, em algum momento, exposição a algum agente nocivo, mas posteriormente devidamente neutralizado.",
      "Código 02 — Exposição a agente nocivo (aposentadoria especial aos 15 anos de trabalho).",
      "Código 03 — Exposição a agente nocivo (aposentadoria especial aos 20 anos de trabalho).",
      "Código 04 — Exposição a agente nocivo (aposentadoria especial aos 25 anos de trabalho).",
    ],
    after: [
      "Repercussão econômica: códigos 0 e 1 — não há incidência de alíquota suplementar; código 2 — alíquota suplementar de 12% sobre o salário bruto dos trabalhadores; código 3 — 9%; código 4 — 6%.",
      "Para trabalhadores com mais de um vínculo empregatício (ou mais de uma fonte pagadora), os códigos equivalentes são: 05 (nunca esteve exposto), 06 (15 anos), 07 (20 anos) e 08 (25 anos).",
    ],
  },
  {
    n: "3.1",
    title: "3.1 Trabalho permanente, não ocasional nem intermitente",
    paragraphs: [
      "Trabalho permanente é aquele em que o segurado, no exercício de suas funções, está exposto efetivamente a agentes nocivos físicos, químicos e biológicos ou à associação destes.",
      "Trabalho não ocasional nem intermitente é aquele em que, na jornada de trabalho, não houve interrupção ou suspensão do exercício de atividade com exposição aos agentes nocivos, ou seja, não foi exercida de forma alternada atividade comum com especial.",
      "Indissociável: aquilo que é inseparável, que não pode ser separado.",
    ],
  },
  {
    n: "3.1.1",
    title: "3.1.1 Agentes nocivos constatados no LTCAT",
    paragraphs: [
      "Conforme o art. 156 do Regulamento da Previdência Social, são consideradas condições especiais que prejudicam a saúde ou a integridade física, conforme definido no Anexo IV do RPS (Decreto nº 3.048/1999), a exposição a agentes nocivos químicos, físicos ou biológicos ou a associação desses agentes, em concentração ou intensidade e tempo de exposição que ultrapasse os limites de tolerância ou que, dependendo do agente, torne a simples exposição em condição especial prejudicial à saúde.",
      "Os agentes nocivos não arrolados no Anexo IV do RPS não serão considerados para fins de concessão da aposentadoria especial. As atividades constantes no Anexo IV são exemplificativas, salvo para agentes biológicos.",
      "O núcleo da hipótese de incidência tributária, objeto do direito à aposentadoria especial, é composto de: I — nocividade, que no ambiente de trabalho é entendida como situação combinada ou não de substâncias, energias e demais fatores de risco reconhecidos, capazes de trazer ou ocasionar danos à saúde ou à integridade física do trabalhador; II — permanência, assim entendida como trabalho não ocasional nem intermitente, durante quinze, vinte ou vinte e cinco anos, no qual a exposição do empregado ao agente nocivo seja indissociável da produção do bem ou da prestação do serviço.",
      "Para apuração da nocividade, o agente nocivo é considerado: I — qualitativo, quando a nocividade é presumida e independe de mensuração, constatada pela simples presença do agente no ambiente de trabalho, conforme os anexos 6, 13, 13-A e 14 da NR-15 e o Anexo IV do RPS; II — quantitativo, quando a nocividade é considerada pela ultrapassagem dos limites de tolerância ou doses, dispostos nos anexos 1, 2, 3, 5, 8, 11 e 12 da NR-15, por meio da mensuração da intensidade ou da concentração, consideradas no tempo efetivo da exposição no ambiente de trabalho.",
    ],
  },
  {
    n: "4",
    title: "4. PERFIL PROFISSIOGRÁFICO PREVIDENCIÁRIO — PPP",
    paragraphs: [
      "O PPP constitui-se em um documento histórico laboral do trabalhador que reúne, entre outras informações, dados administrativos, registros ambientais e resultados de monitoramento biológico, durante todo o período em que este exerceu suas atividades.",
      "O PPP tem como finalidade: I — comprovar as condições para habilitação de benefícios e serviços previdenciários, em especial; II — prover o trabalhador de meios de prova produzidos pelo empregador perante a Previdência Social, a outros órgãos públicos e aos sindicatos; III — prover a empresa de meios de prova produzidos em tempo real, de modo a organizar e individualizar as informações contidas em seus diversos setores ao longo dos anos; IV — possibilitar aos administradores públicos e privados acesso a bases de informações fidedignas, como fonte primária de informação estatística.",
      "O PPP será impresso: I — por ocasião da rescisão do contrato de trabalho, em duas vias, com fornecimento de uma via para o trabalhador, mediante recibo; II — para fins de requerimento de reconhecimento de períodos laborados em condições especiais; III — para fins de análise de benefícios por incapacidade, quando solicitado pelo INSS; IV — para simples conferência por parte do trabalhador, pelo menos uma vez ao ano.",
      "O PPP deverá ser assinado por representante legal da empresa, com poderes específicos outorgados por procuração, contendo a indicação dos responsáveis técnicos legalmente habilitados, por período, pelos registros ambientais e resultados de monitoração biológica. A prestação de informações falsas no PPP constitui crime de falsidade ideológica, nos termos do art. 297 do Código Penal. As informações constantes no PPP são de caráter privativo do trabalhador, constituindo crime, nos termos da Lei nº 9.029/1995, práticas discriminatórias decorrentes de sua exigibilidade por outrem. O PPP e a comprovação de entrega ao trabalhador deverão ser mantidos na empresa por vinte anos.",
    ],
  },
  {
    n: "5",
    title: "5. APOSENTADORIA ESPECIAL",
    paragraphs: [
      "A relação dos agentes nocivos químicos, físicos, biológicos ou associação de agentes prejudiciais à saúde ou à integridade física, considerados para fins de concessão de aposentadoria especial, consta do Anexo IV do Regulamento da Previdência Social (RPS), aprovado pelo Decreto nº 3.048, de 6 de maio de 1999, observadas as alterações dadas pelo Decreto nº 10.410, de 30 de junho de 2020, para a comprovação da efetiva exposição do segurado do INSS aos agentes nocivos.",
      "As conclusões de enquadramento deste laudo são indicativas, baseadas nos dados cadastrados, e devem ser confirmadas pelo responsável técnico antes da emissão.",
    ],
  },
  {
    n: "7",
    title: "7. RECOMENDAÇÕES TÉCNICAS",
    bullets: [
      "Ter como prioridade a eliminação dos riscos. Não sendo possível, deve-se neutralizar ou minimizar o risco, primeiro por meio do uso dos EPC — Equipamentos de Proteção Coletiva e, em segundo plano, utilizando os Equipamentos de Proteção Individual (EPI) apropriados ao fator de risco;",
      "Efetuar treinamentos de capacitação específicos para cada atividade em razão da exposição dos riscos, bem como cursos de capacitação exigidos pelas Normas Regulamentadoras;",
      "Realizar auditorias de segurança do trabalho para garantir o cumprimento dos procedimentos relativos à saúde e segurança do trabalhador;",
      "Cumprir as recomendações e cronogramas de ações definidos no Programa de Gerenciamento de Riscos — PGR;",
      "Ser rigoroso nos temas ligados aos EPI, como: evidências da compra, registros de entrega, periodicidade de troca, validade dos equipamentos e seu CA — Certificado de Aprovação, treinamentos, armazenamento e fiscalização quanto ao seu uso.",
    ],
  },
  {
    n: "8",
    title: "8. EMBASAMENTO LEGAL — PORTARIA 3.214/78",
    paragraphs: ["Os limites de tolerância e graus de insalubridade são os estabelecidos pela NR-15 e seus anexos."],
  },
  {
    n: "9",
    title: "9. REFERÊNCIAS BIBLIOGRÁFICAS",
    bullets: [
      "Legislação de Segurança e Medicina do Trabalho, Lei nº 6.514/1977, que regulamentou a Portaria nº 3.214/1978, do Ministério do Trabalho e Emprego.",
      "Lei nº 8.213/1991 e alterações de seu texto pelas Leis nº 9.032/1995, 9.528/1997 e 9.732/1998.",
      "Decretos regulamentadores da Previdência Social: Decreto nº 3.048/1999, Decreto nº 4.032/2001 e Decreto nº 10.410/2020.",
      "Instruções Normativas do INSS/PRES em vigor (a IN nº 128/2022 é citada no parecer técnico).",
      "Normas de Higiene Ocupacional da Fundacentro (NHO 01 — Avaliação da exposição ocupacional ao ruído).",
    ],
  },
];

/** Tabela do Anexo 1 da NR-15 (ruído contínuo ou intermitente): nível dB(A) → máxima exposição diária permitida. */
export const RUIDO_NR15: [number, string][] = [
  [85, "8 horas"], [86, "7 horas"], [87, "6 horas"], [88, "5 horas"], [89, "4 horas e 30 minutos"], [90, "4 horas"],
  [91, "3 horas e 30 minutos"], [92, "3 horas"], [93, "2 horas e 40 minutos"], [94, "2 horas e 15 minutos"],
  [95, "2 horas"], [96, "1 hora e 45 minutos"], [98, "1 hora e 15 minutos"], [100, "1 hora"], [102, "45 minutos"],
  [104, "35 minutos"], [105, "30 minutos"], [106, "25 minutos"], [108, "20 minutos"], [110, "15 minutos"],
  [112, "10 minutos"], [114, "8 minutos"], [115, "7 minutos"],
];
export const RUIDO_NOTA = "São considerados insalubres em grau médio os trabalhos realizados com exposição a níveis de ruído acima dos limites de tolerância estabelecidos, sem o uso de EPI — Equipamento de Proteção Individual adequado.";

/** Demais agentes insalubres: risco → norma. */
export const DEMAIS_AGENTES: [string, string][] = [
  ["Calor", "NR-15 — Anexo 3"], ["Radiações ionizantes", "NR-15 — Anexo 5"], ["Condições hiperbáricas", "NR-15 — Anexo 6"],
  ["Radiações não ionizantes", "NR-15 — Anexo 7"], ["Vibrações", "NR-15 — Anexo 8"], ["Frio", "NR-15 — Anexo 9"],
  ["Umidade", "NR-15 — Anexo 10"], ["Agentes químicos — por limite de exposição", "NR-15 — Anexo 11"],
  ["Agentes químicos — poeiras minerais", "NR-15 — Anexo 12"], ["Agentes químicos — qualitativo", "NR-15 — Anexo 13"],
  ["Agentes químicos — benzeno e seus compostos", "NR-15 — Anexo 13-A"], ["Agentes biológicos", "NR-15 — Anexo 14"],
];

/** Fundamentação legal sugerida pelo nome do perigo (só físico/químico/biológico). */
export function legalBasisFor(name: string): string | null {
  const n = name.toLowerCase();
  if (/ru[ií]do/.test(n)) return "NR-15 — Atividades e operações insalubres, Anexo nº 1 — Limites de tolerância para ruído contínuo ou intermitente";
  if (/calor/.test(n)) return "NR-15 — Anexo nº 3 — Limites de tolerância para exposição ao calor";
  if (/vibra/.test(n)) return "NR-15 — Anexo nº 8 — Vibrações";
  if (/frio/.test(n)) return "NR-15 — Anexo nº 9 — Frio";
  if (/umidade/.test(n)) return "NR-15 — Anexo nº 10 — Umidade";
  if (/poeira/.test(n)) return "NR-15 — Anexo nº 12 — Limites de tolerância para poeiras minerais";
  if (/ionizante/.test(n) && !/n[aã]o/.test(n)) return "NR-15 — Anexo nº 5 — Radiações ionizantes";
  if (/n[aã]o ionizante|radia/.test(n)) return "NR-15 — Anexo nº 7 — Radiações não ionizantes";
  if (/biol|bact|v[ií]rus|fung|parasit|esgoto|lixo|res[ií]duo/.test(n)) return "NR-15 — Anexo nº 14 — Agentes biológicos";
  return null;
}

export const PARECER_RUIDO =
  "IN nº 128/2022, art. 290, parágrafo único: nos casos de exposição do segurado ao agente nocivo ruído, acima dos limites legais de tolerância, a declaração do empregador, no âmbito do Perfil Profissiográfico Previdenciário (PPP), sobre a eficácia do Equipamento de Proteção Individual (EPI) não descaracteriza o enquadramento como atividade especial para fins de aposentadoria.";

export const REQUISITOS_EPI: string[] = [
  "Foi tentada a implementação de medidas de proteção coletiva, de caráter administrativo ou de organização, optando-se pelo EPI por inviabilidade técnica, insuficiência ou interinidade, ou ainda em caráter complementar ou emergencial?",
  "Foram observadas as condições de funcionamento do EPI ao longo do tempo, conforme especificação técnica do fabricante nacional ou importador, ajustadas às condições de campo?",
  "Foi observado o uso ininterrupto do EPI ao longo do tempo, conforme especificação técnica do fabricante nacional ou importador, ajustadas às condições de campo?",
  "Foi observado o prazo de validade do CA no momento da compra do EPI?",
  "É observada a periodicidade de troca definida pelo fabricante nacional ou importador e/ou programas ambientais, comprovada mediante recibo assinado pelo usuário em época própria?",
  "É observada a higienização conforme orientação do fabricante nacional ou importador?",
];

export const PENDENTE = "Pendente de confirmação";
export const ANEXOS = ["ANEXO IV DO REGULAMENTO DA PREVIDÊNCIA SOCIAL (DECRETO Nº 3.048/1999, REDAÇÃO VIGENTE) — anexar a versão atualizada;", "CERTIFICADO DE CALIBRAÇÃO DOS EQUIPAMENTOS DE MEDIÇÃO E RELATÓRIOS DE MEDIÇÃO, QUANDO HOUVER."];
