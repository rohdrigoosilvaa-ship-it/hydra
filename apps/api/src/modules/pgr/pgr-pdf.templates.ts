/**
 * Textos institucionais padrão do PGR, transcritos do "PGR Modelo.pdf" (modelo
 * ProtecSeg, 63 páginas) — o PDF gerado reproduz esse documento. Nenhum dado
 * específico do cliente do modelo (razão social, CNPJ, GHEs, riscos, pendências)
 * foi copiado: só a redação institucional, igual para qualquer PGR.
 * Erros de grafia do original foram corrigidos na transcrição.
 */

export const SUMARIO = [
  "1 - INTRODUÇÃO",
  "2 - OBJETIVOS",
  "3 – ABRANGÊNCIA",
  "4 - DEFINIÇÕES",
  "5 - ESTRATÉGIA E METODOLOGIA DE AÇÃO",
  "5.1 - ANTECIPAÇÃO",
  "5.2 – RECONHECIMENTO",
  "5.3 - AVALIAÇÃO DE RISCO",
  "6 - AMBIENTES, CARGOS E INVENTÁRIO DE RISCOS OCUPACIONAIS",
  "7 - DIVULGAÇÕES DO PROGRAMA",
  "8 - REGISTRO",
  "9 - GARANTIA DE IMPLEMENTAÇÃO DO PROGRAMA DE GERENCIAMENTO DE RISCO",
  "10 - CONSIDERAÇÕES GERAIS",
  "11 - PLANO DE AÇÃO E CRONOGRAMA",
  "12 - RESPONSÁVEIS",
  "13 - ANEXOS",
];

export const INTRODUCAO = [
  "Este Documento foi elaborado de acordo com as diretrizes da NR 1 – Disposições Gerais e Gerenciamento de Riscos Ocupacionais, em sua redação vigente, incluindo as alterações da Portaria MTE nº 1.419, de 27 de agosto de 2024, além da Portaria SEPRT nº 6.730, de 9 de março de 2020, que a instituiu.",
  "O GRO - Gerenciamento de Riscos Ocupacionais deve constituir o PGR - Programa de Gerenciamento de Riscos deve contemplar ou estar integrado com planos, programas e outros documentos previstos na legislação de segurança e saúde no trabalho e faz parte de um conjunto de medidas mais amplas contidas nas demais normas regulamentadoras, o qual se articula, principalmente, com a NR 07, PCMSO - Programa de Controle Médico de Saúde Ocupacional.",
  "Este Documento contém o Inventário Geral dos Riscos relacionados às atividades existentes na empresa, compreendendo todas as categorias de riscos à segurança e saúde dos trabalhadores e constitui um dos documentos básicos do Programa de Gerenciamento de Riscos, no que diz respeito ao reconhecimento e avaliação de riscos relacionados a agentes físicos, químicos, biológicos, ergonômicos e de acidentes.",
  "Atende às exigências da Norma Regulamentadora 09, no que diz respeito ao reconhecimento e avaliação de riscos relacionados a agentes químicos, físicos e biológicos.",
  "Atende às exigências da Norma Regulamentadora 17 - Ergonomia, indicando situações nas quais se faz necessário a realização de Análise Ergonômica do Trabalho complementares.",
  "Os dados constantes neste documento servem de base para a elaboração do Plano de Ação Anual de Segurança e Saúde do Trabalho, que contempla as ações de controle a serem mantidas, implementadas ou melhoradas, assim como as atividades de monitoramento das exposições.",
  "Os riscos identificados para cada grupo de trabalhadores expostos irão subsidiar a elaboração ou reformulação do PCMSO.",
];

export const OBJETIVOS_INTRO = "O objetivo deste Inventário Geral de Riscos é:";
export const OBJETIVOS = [
  "Caracterizar exposições a todas as condições perigosas e aos agentes potencialmente nocivos - químicos, físicos, biológicos e outros fatores estressores que constituem cargas de trabalho física e mental significativas.",
  "Caracterizar a intensidade e a variação temporal das exposições para todos os trabalhadores - próprios e de contratadas que atuem em atividades dentro dos limites da empresa.",
  "Avaliar os riscos potenciais à segurança e saúde de todos os trabalhadores.",
  "Priorizar e recomendar ações para controlar exposições que representem riscos inaceitáveis e intoleráveis. Registrar as avaliações ambientais realizadas na empresa.",
  "Comunicar os resultados do processo de levantamento de perigos e avaliação de riscos para todos os trabalhadores envolvidos.",
  "Manter o registro histórico das exposições para todos os trabalhadores de forma que problemas futuros de saúde possam ser analisados e gerenciados com base em informações reais de exposição.",
];

export const ABRANGENCIA_PARAGRAFOS = [
  "Este Programa abrangerá os riscos identificados no ambiente de trabalho da empresa, conforme estabelecido na NR 1 da Portaria 3214/78.",
  "O processo se inicia com a caracterização básica de cada unidade - processo e ambiente de trabalho, força de trabalho e agentes ambientais e estressores. Esses dados servem de base para definir os grupos homogêneos de exposição (GHE) e atividades não rotineiras ou de empresas contratadas, para os quais os riscos serão reconhecidos e avaliados.",
];
/** Termo em negrito + texto corrido. */
export const ABRANGENCIA_TIPOS: { term: string; text: string }[] = [
  { term: "FÍSICOS", text: ", dentre outros: ruído, vibrações, temperaturas anormais, pressões anormais, radiações ionizantes, radiações não ionizantes e umidade." },
  { term: "QUÍMICOS", text: ", dentre outros: névoa, neblinas, poeiras, fumos, gases e vapores." },
  { term: "BIOLÓGICOS", text: ", dentre outros: bactérias, fungos, protozoários e vírus." },
  { term: "ACIDENTES", text: ", dentre outros: são potencialmente geradores de acidentes (riscos mecânicos), como o arranjo físico deficiente; máquinas e equipamentos sem proteção; ferramentas inadequadas; ou defeituosas; eletricidade; incêndio ou explosão; animais peçonhentos; armazenamento inadequado, dentre outros." },
  { term: "ERGONÔMICOS", text: ", dentre outros: são todas as condições que afetam o bem-estar do indivíduo seja elas físicas mentais ou organizacionais. Podem ser compreendidas como fatores que interferem nas características psicofisiológicas do profissional, provocando desconfortos e problemas de saúde. São exemplos de riscos ergonômicos: levantamento de peso, ritmo excessivo de trabalho, monotonia, repetitividade, postura inadequada." },
];

export const DEFINICOES: { term: string; text: string }[] = [
  { term: "DANO -", text: " É a consequência de um perigo em termos de lesão, doença, ou uma combinação desses." },
  { term: "PERIGO -", text: " Fonte, situação ou ato com potencial para causar lesões ou agravos à saúde." },
  { term: "IDENTIFICAÇÃO DE PERIGOS", text: " – Processo de reconhecimento que um perigo existe, e de definição de suas características." },
  { term: "RISCO", text: " - Combinação da probabilidade de ocorrência de um evento perigoso ou exposição com a gravidade da lesão ou doença que pode ser causada pelo evento ou exposição." },
  { term: "AVALIAÇÃO DE RISCOS -", text: " Processo de avaliação de risco proveniente de perigo, levando em consideração a adequação de qualquer controle existente, e decidindo se o risco é ou não aceitável." },
  { term: "RISCO ACEITÁVEL", text: " - Risco que foi reduzido a um nível que pode ser tolerado pela empresa, levando em consideração suas obrigações legais e sua própria política de SST." },
  { term: "ESTIMATIVA DE RISCO", text: " - Processo para determinar a frequência ou a probabilidade e as consequências de um perigo." },
  { term: "NÍVEL DE AÇÃO -", text: " Corresponde a um valor a partir do qual devem ser iniciadas medidas preventivas de forma a minimizar a probabilidade de que as exposições à agentes ambientais ultrapasse os limites de tolerância. Para agentes químicos, 50% do LT (limite de tolerância); para ruído, dose 0,5, que equivale a 80 dB(A) com incremento de duplicação de dose q = 5 (NR-15) ou 82 dB(A) com q = 3 (NHO-01)." },
  { term: "LIMITE DE TOLERÂNCIA", text: " - LT - Concentração ou intensidade máxima ou mínima, relacionada à natureza e o tempo de exposição ao agente, que não causará dano à saúde do trabalhador, durante sua vida laboral (item 15.1.5 da NR 15, Portaria 3214)." },
  { term: "VALOR TETO -", text: " Concentração que não pode ser excedida durante nenhum momento da exposição do trabalhador." },
  { term: "GRUPO HOMOGÊNEO DE EXPOSIÇÃO (GHE) -", text: " Grupo de trabalhadores que têm o mesmo perfil de exposição aos perigos, por realizarem tarefas essencialmente idênticas ou similares do ponto de vista da exposição (também chamado de grupo de exposição similar). A “Caracterização Básica” é um conceito presente nas Estratégias de Amostragem da AIHA e representa o processo inicial de conhecimento que permite estruturar as avaliações para todos os trabalhadores da empresa." },
];
export const DEFINICOES_FINAIS = [
  "Trata-se de conhecer as três vertentes da questão: os ambientes de trabalho, os trabalhadores expostos e os agentes ambientais.",
  "A partir desse estudo integrado, o profissional responsável pelos levantamentos será capaz de definir a unidade de trabalho, que são os grupos homogêneos de exposição (GHE).",
  "Ou seja, depois de observar e conhecer as exposições, reunir os trabalhadores em grupos que possuem as mesmas chances de exposição a um dado agente. Essa “igualdade” provém do desenvolvimento de rotinas e tarefas essencialmente idênticas ou similares do ponto de vista da exposição.",
  "Observação: a relação entre perigo e dano é a de causa e efeito. Exemplo: ruído (perigo/causa) → PAIR – perda auditiva induzida por ruído (dano/efeito).",
];

export const ESTRATEGIA = {
  antecipacao: "O responsável da empresa deverá assegurar que toda modificação e/ou novo projeto a ser implantado seja avaliado preliminarmente com relação a identificação de perigos e avaliação dos riscos potencialmente presentes.",
  reconhecimento: [
    "Para elaboração do reconhecimento foi realizada a caracterização de todos os trabalhadores: cargo, função na empresa, atividades que realizam, setores onde estão lotados, datas de admissão no setor, regime de revezamento, com o objetivo de estudar como eles se relacionam com os processos e com os agentes /perigos presentes nestes processos e no ambiente.",
    "Para cada setor da empresa então é feito um mapeamento dos processos e atividades existentes com o objetivo de identificar os grupos de trabalhadores que realizam atividades similares visando facilitar a identificação de perigos na empresa. A estes grupos de trabalhadores damos o nome de GHE.",
    "Cada processo pode ser constituído de um ou mais GHE, isto será determinado levando-se em conta a similaridade de cada atividade realizada e consequentemente quanto a exposição aos mesmos perigos.",
    "Em seguida caracteriza-se o ambiente de trabalho para cada GHE: setor (local físico onde realiza suas atividades), verificando-se as condições sanitárias, iluminação, ventilação, estado de conservação, etc.",
    "Para cada GHE então é realizado a identificação dos perigos levando em conta as atividades, máquinas equipamentos, ferramentas, toxicidade dos produtos químicos que utilizam, agentes e perigos presentes e a eficácia das medidas de proteção existentes. Em seguida realiza-se a avaliação qualitativa dos riscos e a priorização de ações e/ou avaliações necessárias ao seu controle.",
  ],
  avaliacaoEtapa1: "Esta primeira etapa representa o processo de conhecer os ambientes de trabalho, os trabalhadores expostos e os agentes ocupacionais.",
  classificacaoLabel: "Matriz de risco",
  matrizIntro: "A Matriz de Risco utilizada neste Programa de Gerenciamento de Riscos é uma matriz no formato 5x5. Esta matriz funciona para avaliações qualitativas e quantitativas, pois as tabelas de gradações sugeridas possuem as estimativas adequadas para ambas as avaliações. Matriz adaptada de AIHA – A Strategy for Assessing and Managing Occupational Exposures, 4ª ed., 2015. Para agentes sem limite de tolerância na NR-15, adota-se como referência o TLV da ACGIH. Os níveis não decorrem apenas do produto entre probabilidade e severidade: a severidade tem mais peso, por isso um mesmo produto pode resultar em níveis diferentes (por exemplo, 12 é Alto em P3 x S4 e Médio em P4 x S3).",
};

export const TABELA_PROBABILIDADE: { level: number; title: string; subtitle: string; line1: string; line2: string; line3: string }[] = [
  { level: 1, title: "RARO", subtitle: "Controle excelente", line1: "Físico: exposição < 10% do LEO", line2: "Químico: sistema totalmente fechado", line3: "Acidentes e ergonomia: tarefa rara, controles eficazes e sem histórico de ocorrências" },
  { level: 2, title: "POUCO PROVÁVEL", subtitle: "Controle em conformidade legal", line1: "Físico: exposição > 10% e < 50% do LEO", line2: "Químico: sistema fechado, pouca possibilidade de exposição", line3: "Acidentes e ergonomia: tarefa pouco frequente, controles existentes e eficazes" },
  { level: 3, title: "POSSÍVEL", subtitle: "Controle com pequenas deficiências", line1: "Físico: exposição > 50% e < 100% do LEO", line2: "Químico: sistema semiaberto ou aberto com ventilação automática", line3: "Acidentes e ergonomia: tarefa frequente, controles com pequenas deficiências" },
  { level: 4, title: "PROVÁVEL", subtitle: "Controle deficiente", line1: "Físico: exposição > 100% a 500% do LEO (acima do LT = no mínimo nível 4)", line2: "Químico: sistema aberto, ventilação passiva e barreiras", line3: "Acidentes e ergonomia: tarefa habitual, controles deficientes ou ocorrências anteriores" },
  { level: 5, title: "MUITO PROVÁVEL", subtitle: "Controle inexistente", line1: "Físico: exposição superior a 5 x LEO", line2: "Químico: sistema aberto, sem ventilação", line3: "Acidentes e ergonomia: tarefa contínua, sem controles ou com ocorrências frequentes" },
];

/** Estimativa de severidade (AIHA, 2015). */
export const TABELA_POTENCIAL_DANO: { level: number; title: string; definition: string }[] = [
  { level: 1, title: "LEVE", definition: "Lesão leve sem necessidade de atenção médica, incômodos ou mal-estar." },
  { level: 2, title: "BAIXA", definition: "Lesão ou doenças sérias reversíveis." },
  { level: 3, title: "MODERADA", definition: "Lesão ou doenças críticas irreversíveis que podem limitar a capacidade funcional." },
  { level: 4, title: "ALTA", definition: "Lesão ou doença com incapacidade permanente." },
  { level: 5, title: "EXTREMA", definition: "Morte." },
];

export const TEXTO_NIVEIS =
  "A matriz relaciona a probabilidade (1 a 5) com a severidade (1 a 5). O nível do risco resulta dessa combinação e é classificado em cinco categorias: Irrelevante, Baixo, Médio, Alto e Crítico, com o produto probabilidade x severidade indicado em cada quadro. Cada nível possui o seu método de controle sugerido, e a certeza da estimativa da avaliação define se é preciso levantar informação adicional. Riscos ainda não avaliados aparecem como “Pendente de avaliação” e não recebem nível.";

/** Níveis (1 a 5) por probabilidade (linha) e severidade (coluna) — a mesma matriz da avaliação do risco no cargo. */
const NIVEIS_5X5 = [
  [1, 1, 2, 3, 3],
  [1, 2, 3, 3, 4],
  [1, 2, 3, 4, 5],
  [2, 2, 3, 4, 5],
  [2, 3, 4, 5, 5],
];
export const NIVEL_NOME: Record<number, string> = { 1: "Irrelevante", 2: "Baixo", 3: "Médio", 4: "Alto", 5: "Crítico" };

/** Matriz 5x5 para desenhar: linhas da probabilidade 5 (em cima) até 1; colunas da severidade 1 a 5. */
export const MATRIZ_RISCO: { value: number; level: number; label: string }[][] = [5, 4, 3, 2, 1].map((p) =>
  [1, 2, 3, 4, 5].map((s) => {
    const level = NIVEIS_5X5[p - 1]![s - 1]!;
    return { value: p * s, level, label: NIVEL_NOME[level]! };
  }),
);

export const MATRIZ_LEGENDA = "Eixo vertical: PROBABILIDADE (5 em cima, 1 embaixo). Eixo horizontal: SEVERIDADE (1 a 5). Em cada quadro: produto probabilidade x severidade e nível do risco.";

export const EXEMPLO_APLICACAO = [
  { term: "Probabilidade", text: ": ruído contínuo de 95 dB(A) para jornada de 8 horas, acima do limite de tolerância de 85 dB(A) (dose superior a 100%), classifica-se como probabilidade de nível 4 (provável) ou 5 (muito provável), de acordo com a tabela de gradação." },
  { term: "Severidade", text: ": a doença que pode surgir desse ruído (perda auditiva induzida por ruído) classifica-se como “Lesão ou doenças críticas irreversíveis que podem limitar a capacidade funcional”, ou seja, severidade de nível 3 (moderada)." },
  { term: "Nível do Risco", text: ": o nível do risco combina a probabilidade com a severidade. No caso, probabilidade 4 e severidade 3 resultam em 12, com nível Médio na matriz; como a exposição está acima do limite de tolerância, aplica-se a regra abaixo e o risco é, no mínimo, Alto." },
];

/** Regras da metodologia (exposição acima do LT, correspondência de termos e hierarquia de controles). */
export const REGRA_ACIMA_LT =
  "Regra: exposição medida acima do limite de tolerância (LT) resulta em probabilidade de, no mínimo, nível 4 e, portanto, risco no mínimo Alto, independentemente da matriz.";
export const CORRESPONDENCIA_CLASSIFICACAO =
  "Correspondência entre o nível do risco e a classificação usada nos quadros do inventário: Irrelevante = Aceitável · Baixo = Tolerável · Médio = Moderado · Alto = Substancial · Crítico = Intolerável.";
export const HIERARQUIA_CONTROLES =
  "As medidas de controle seguem a hierarquia: 1) eliminação do perigo; 2) substituição; 3) controles de engenharia e proteção coletiva (EPC); 4) medidas administrativas e organização do trabalho; 5) equipamentos de proteção individual (EPI).";

export const METODOS_CONTROLE =
  "Os métodos de controle são classificados de acordo com o nível do risco e grau de certeza da estimativa da avaliação. Os níveis de risco mais altos devem ter prioridade na ação de controle. A ação de controle é classificada de acordo com o cálculo exposto na Matriz de risco seguindo a tabela abaixo.";

/** Uma linha por nível de risco (1 a 5), com a ação sugerida quando a estimativa é certa. */
export const MEDIDAS_SUGERIDAS: { value: number; color: "n1" | "n2" | "n3" | "n4" | "n5"; text: string }[] = [
  { value: 1, color: "n1", text: "Irrelevante. Nenhuma ação é necessária. Nenhuma informação adicional é necessária." },
  { value: 2, color: "n2", text: "Baixo. Nenhum controle adicional é necessário. Se a estimativa tiver certeza média ou baixa, levantar informação adicional." },
  { value: 3, color: "n3", text: "Médio. Controle adicional se for possível e viável. Se a estimativa tiver certeza média ou baixa, levantar informação adicional." },
  { value: 4, color: "n4", text: "Alto. Controle necessário. Se a estimativa tiver certeza média ou baixa, o controle deve vir junto com informação adicional." },
  { value: 5, color: "n5", text: "Crítico. Ação imediata ou interrupção da atividade. Se a estimativa tiver certeza média ou baixa, o controle deve vir junto com informação adicional." },
];

export const MEDIDAS_NOTA =
  "Esta classificação padrão dos métodos de controle funciona apenas para o Inventário de Riscos e não deve ser adotada como método único para o Plano de Ação. Contudo, como as ações de controle serão feitas baseadas no inventário, estas classificações servem para definir a prioridade das ações.";

export const DIVULGACOES = [
  "Os documentos e os procedimentos operacionais que integram o Programa de Gerenciamento de Risco (PGR) estarão disponíveis aos empregados nas respectivas áreas de atuação.",
  "A atualização do PGR será realizada quando da ocorrência de alterações significativas de ordem tecnológica, operacional, legal ou regulatória que provoquem a necessidade de adequação dos documentos que o integram ou ainda quando for recomendado na auditoria anual.",
  "Cabe aos responsáveis pelas respectivas áreas procederem a divulgação das atualizações dos documentos que integram o PGR, após as devidas aprovações, respeitadas eventuais restrições para o manuseio e circulação quando se tratar de documentos controlados.",
];

export const REGISTRO = [
  "O histórico das atualizações do PGR deve ser mantido por um período mínimo de 20 (vinte) anos ou pelo período estabelecido em normatização específica - NR-1.5.7.3.3.1.",
  "O PGR deve ser apresentado à CIPA - Comissão Interna de Prevenção de Acidentes ou, quando a empresa não for obrigada a constituí-la, ao designado de que trata a NR-5, conforme o Quadro I da NR-5 e o dimensionamento da empresa, registrando-se a apresentação em ata.",
];

export const GARANTIA_IMPLEMENTACAO =
  "O acompanhamento e o desenvolvimento deste programa são de responsabilidade do responsável pela implementação indicado pela empresa na seção de assinaturas deste documento (nome e cargo), que deverá implementar as ações e promover as condições e recursos necessários para a execução do planejamento anual, podendo delegar ou contratar terceiros para este fim.";

export const CONSIDERACOES_GERAIS = [
  "Procuramos em nossos trabalhos, optar pela imparcialidade, justificando os resultados e conclusões com a legislação vigente. Esperamos que este seja útil para a finalidade a que se destina que as dúvidas sejam encaminhadas aos responsáveis pela elaboração, para os devidos esclarecimentos, e que possíveis sugestões sejam apresentadas para o seu aperfeiçoamento.",
  "Ao final, o que esperamos é a satisfação do nosso cliente e que o trabalho seja objetivo, correto na linguagem e atenda ao propósito a que se destina: preservar a vida e a saúde do trabalhador.",
  "Cabe salientar que, implantação e o gerenciamento do PGR - Programa de Gerenciamento de Risco é de responsabilidade da empresa. Recomendamos que a empresa confira os dados constantes do presente documento e comunique ao responsável técnico qualquer divergência.",
];

export const CONSIDERACOES_DESTAQUE =
  "A avaliação dos riscos deve ser revista a cada 2 (dois) anos ou antes, após mudanças nos processos, acidentes ou identificação de novos riscos (NR-1, item 1.5.4.4.6). O plano de ação é anual e seu andamento é acompanhado pelo cronograma.";

/** Subseções do capítulo 9 (NR-1) — texto-base que a empresa deve complementar com os dados reais. */
export const GESTAO_NR1: { title: string; text: string }[] = [
  { title: "9.1 Preparação para emergências (NR-1, item 1.5.6)", text: "A empresa deve manter procedimentos de resposta a situações de emergência com os cenários aplicáveis às suas atividades (por exemplo: incêndio, acidente com máquinas, atropelamento, vazamento de combustível, acidentes com animais peçonhentos), a descrição da resposta, os primeiros socorros, o hospital de referência e a brigada. Cenários, responsáveis e recursos: pendente de confirmação pela empresa." },
  { title: "9.2 Gestão de terceiros (NR-1, item 1.5.8)", text: "A empresa deve estabelecer regras de acesso, circulação e permanência para motoristas e demais prestadores de serviço no pátio e na balança, com registro de integração e informação sobre os riscos do local." },
  { title: "9.3 Análise de acidentes e doenças (NR-1, item 1.5.5.5)", text: "Acidentes e doenças relacionados ao trabalho devem ser comunicados, investigados e analisados, com emissão da CAT e envio do evento S-2210 ao eSocial, e os resultados devem retroalimentar o inventário de riscos e o plano de ação." },
  { title: "9.4 Consulta aos trabalhadores (NR-1, item 1.5.3.3)", text: "A percepção dos trabalhadores sobre os riscos deve ser consultada e registrada, e o registro mantido junto aos documentos do programa." },
  { title: "9.5 Fatores de risco psicossociais", text: "Os fatores de risco psicossociais serão levantados em campo (método, participantes e fatores por GHE) e incluídos no inventário e no plano de ação. Levantamento pendente." },
  { title: "9.6 Envio do inventário ao médico coordenador do PCMSO", text: "O inventário de riscos deve ser encaminhado ao médico coordenador do PCMSO, mantendo-se o registro do envio (data e responsável)." },
];

export const PENDENCIAS_INTRO =
  "Registram-se as informações que dependem de dado não disponível nos documentos fornecidos e que devem ser complementadas pela empresa:";

export const RESPONSAVEIS_TEXTO =
  "O profissional abaixo assinado, é o responsável técnico pela elaboração deste documento, cabendo à empresa a responsabilidade pela implementação.";

export const ANEXOS_LISTA = [
  "MODELO DE FICHA DE EPI;",
  "CERTIFICADO DE CALIBRAÇÃO DO EQUIPAMENTO DE MEDIÇÃO;",
  "RELATÓRIO DE MEDIÇÃO (DOSIMETRIA DE RUÍDO), QUANDO HOUVER;",
  "AEP – ANÁLISE ERGONÔMICA PRELIMINAR (NR-17), QUANDO HOUVER;",
  "PLANO DE RESPOSTA A EMERGÊNCIAS, QUANDO HOUVER;",
  "MATRIZ DE EPI POR GHE, QUANDO HOUVER;",
  "REGISTRO DE DIVULGAÇÃO DO PGR E DE CONSULTA AOS TRABALHADORES, QUANDO HOUVER.",
];
