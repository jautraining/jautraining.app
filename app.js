(function(){
const ICON_BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
const ICON_CLIP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/></svg>';
const ICON_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const ICON_SIDE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16M10 9l-3 3 3 3"/></svg>';
const ICON_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 14v4M10 16h4"/></svg>';
const LOGO = 'img/logo.webp';
const LOGO_K = 'img/logo-preto.webp';
const LOGO_HI = 'img/logo-hi.webp';
const CHEETAH = 'img/cheetah.webp';
const DAYS = [
  {k:'seg', l:'Seg', f:'Segunda-feira', n:1}, {k:'ter', l:'Ter', f:'Terça-feira', n:2}, {k:'qua', l:'Qua', f:'Quarta-feira', n:3},
  {k:'qui', l:'Qui', f:'Quinta-feira', n:4}, {k:'sex', l:'Sex', f:'Sexta-feira', n:5}, {k:'sab', l:'Sáb', f:'Sábado', n:6}, {k:'dom', l:'Dom', f:'Domingo', n:0}
];
const todayKey = ['dom','seg','ter','qua','qui','sex','sab'][new Date().getDay()];
const MUSCLES = [
  ['peitoral','Peitoral'], ['delt_ant','Deltoide anterior'], ['delt_med','Deltoide medial'], ['delt_post','Deltoide posterior'], ['trapezio','Trapézio'], ['costas','Costas'], ['lombar','Lombar'],
  ['biceps','Bíceps'], ['triceps','Tríceps'], ['antebraco','Antebraço'], ['abdomen','Abdômen'], ['obliquos','Oblíquos'],
  ['gluteos','Glúteos'], ['abdutores','Glúteo médio'], ['quadriceps','Quadríceps'], ['adutores','Adutores'],
  ['posteriores','Posteriores de coxa'], ['panturrilha','Panturrilha'], ['tibial','Tibial anterior']
];
// grupos pequenos que não entram na lista "Sem volume" (quase ninguém treina direto)
const MINOR_M = new Set(['tibial']);
const MNAME = Object.fromEntries(MUSCLES);
const uid = () => Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 9);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const fmtKg = n => Number(n).toLocaleString('pt-BR', {maximumFractionDigits: 1});

/* ---------- seed data ---------- */
const N_ABD = 'Manter o abdômen sempre ativo, explorar a amplitude e controlar a cadência.';
const N_AGACH = 'Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atenta à cadência do movimento.';
const N_PELV = 'Manter o abdômen sempre ativo, explore a amplitude na hora da descida e contraia bem o glúteo ao subir. Fique atenta à cadência do movimento.';
const N_FLEX = 'Manter o abdômen sempre ativo, tronco estável e focar em flexionar o joelho, contraindo os posteriores ao fazer a força.';
const N_EXTQ = 'Manter o abdômen sempre ativo, tronco estável e contrair o glúteo ao final do movimento.';
const N_OMB = 'Manter o abdômen sempre ativo, tronco estável e elevar os braços na linha do ombro.';
const N_TRI = 'Manter o abdômen sempre ativo e o tronco estável, alongando bem o tríceps ao descer e contraindo bem ao subir.';
const N_COST = 'Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco.';

function L(id, name, primary, secondary, instructions){ return {id, name, primary, secondary, instructions, video: '', custom: false, cat: 'musc'}; }
function seedLibrary(){ return withDefaults([
  L('agach-livre','Agachamento livre',['quadriceps','gluteos'],['adutores','lombar','abdomen'],N_AGACH),
  L('agach-hack','Agachamento hack',['quadriceps','gluteos'],['adutores'],N_AGACH),
  L('leg-press','Leg press horizontal',['quadriceps','gluteos'],['adutores'],'Ajustar o banco para que tenha uma boa amplitude, sem que gere dor ou desconforto na execução.'),
  L('elev-pelvica','Elevação pélvica máquina',['gluteos'],['posteriores'],N_PELV),
  L('rdl-belt','RDL no belt squat',['posteriores','gluteos'],['lombar'],'Manter o abdômen sempre ativo e focar no movimento de jogar o quadril para trás, alongando os posteriores.'),
  L('abdutora','Cadeira abdutora',['abdutores'],['gluteos'],N_ABD),
  L('extensora','Cadeira extensora',['quadriceps'],[],N_ABD),
  L('flexora','Cadeira flexora',['posteriores'],['panturrilha'],N_FLEX),
  L('flexora-vert','Flexora vertical',['posteriores'],['panturrilha'],N_FLEX),
  L('terra-sumo','Levantamento terra sumô',['gluteos','posteriores'],['adutores','quadriceps','lombar','trapezio'],'Manter o abdômen sempre ativo e direcionar a força para empurrar o chão, focando nos membros inferiores.'),
  L('bulgaro','Búlgaro com halteres',['quadriceps','gluteos'],['adutores'],'Manter o abdômen sempre ativo, explorar a amplitude ao máximo e direcionar o movimento numa diagonal ao subir e descer.'),
  L('abd-polia','Abdução de quadril na polia',['abdutores'],['gluteos'],'Manter o abdômen sempre ativo, tronco estável e levemente à frente. Fazer força para que o glúteo puxe a polia e manter a atenção na cadência.'),
  L('ext-quadril','Extensão de quadril na polia',['gluteos'],['posteriores'],N_EXTQ),
  L('desenv-neutro','Desenvolvimento neutro em pé com halteres',['delt_ant'],['delt_med','triceps','trapezio'],'Manter o abdômen sempre ativo, tronco estável e cotovelos levemente à frente.'),
  L('elev-lateral','Elevação lateral com halteres',['delt_med'],['trapezio'],N_OMB),
  L('remada-alta','Remada alta unilateral na polia',['delt_med','trapezio'],['biceps'],N_OMB),
  L('supino-halter','Supino reto com halteres',['peitoral'],['delt_ant','triceps'],'Manter o abdômen sempre ativo, cotovelos estáveis e explorar a amplitude ao descer.'),
  L('triceps-frances','Tríceps francês na polia com corda',['triceps'],[],N_TRI),
  L('triceps-testa','Tríceps testa com halteres',['triceps'],[],N_TRI),
  L('abd-polia-flex','Abdominal na polia',['abdomen'],['obliquos'],'Ajoelhada de frente para a polia, flexione o tronco contraindo o abdômen. Os braços só seguram a corda, não puxam.'),
  L('abd-infra','Abdominal infra no solo',['abdomen'],[],'Lombar apoiada no chão o tempo todo. Eleve o quadril usando o abdômen, sem dar impulso com as pernas.'),
  L('remada-curvada','Remada curvada pronada com barra',['costas'],['delt_post','biceps','lombar','trapezio'],N_COST),
  L('remada-maq','Remada máquina pegada neutra',['costas'],['biceps'],N_COST),
  L('puxada-media','Puxada média anatômica',['costas'],['biceps'],N_COST),
  L('pulldown','Pulldown',['costas'],['triceps'],'Iniciar o movimento sempre pela extensão dos ombros, contraindo as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco.'),
  L('rosca-direta','Rosca direta com halteres',['biceps'],['antebraco'],'Cotovelos fixos ao lado do corpo. Suba contraindo o bíceps e desça controlando, sem balançar o tronco.'),
  L('facepull','Facepull',['delt_post','trapezio'],['costas'],N_COST),
  L('rosca-martelo','Rosca martelo na polia',['biceps','antebraco'],[],'Pegada neutra, cotovelos fixos ao lado do corpo e descida controlada.'),
  L('rotacao-tronco','Rotação de tronco semiajoelhado com anilha',['obliquos'],['abdomen'],'Manter o abdômen sempre ativo e focar a força na rotação do tronco, sem perder a estabilização.'),
  L('panturrilha-pe','Panturrilha em pé',['panturrilha'],[],'Desça até alongar bem a panturrilha, segure 1 segundo e suba o máximo que conseguir.'),
  L('prancha','Prancha',['abdomen'],['obliquos','delt_ant'],'Cotovelos abaixo dos ombros, quadril alinhado e glúteo contraído. Respire sem perder a posição.'),
  L('puxada-frente','Puxada frontal',['costas'],['biceps'],N_COST),
  L('afundo','Afundo com halteres',['quadriceps','gluteos'],['adutores'],'Passo largo, tronco estável e desça até o joelho de trás quase tocar o chão.'),
  L('stiff','Stiff com barra',['posteriores','gluteos'],['lombar'],'Joelhos levemente flexionados, barra rente às pernas e quadril indo para trás até alongar os posteriores. Coluna neutra o tempo todo.'),
  L("supino-reto-barra","Supino reto com barra",["peitoral"],["delt_ant", "triceps"],"Manter o abdômen sempre ativo, escápulas encaixadas no banco e explorar a amplitude ao descer, sem perder o controle dos cotovelos."),
  L("supino-incl-barra","Supino inclinado com barra",["peitoral"],["delt_ant", "triceps"],"Manter o abdômen sempre ativo, escápulas encaixadas no banco e explorar a amplitude ao descer, sem perder o controle dos cotovelos."),
  L("supino-incl-halter","Supino inclinado com halteres",["peitoral"],["delt_ant", "triceps"],"Manter o abdômen sempre ativo, escápulas encaixadas no banco e explorar a amplitude ao descer, sem perder o controle dos cotovelos."),
  L("supino-decl-barra","Supino declinado com barra",["peitoral"],["triceps", "delt_ant"],"Manter o abdômen sempre ativo, escápulas encaixadas no banco e explorar a amplitude ao descer, sem perder o controle dos cotovelos."),
  L("supino-decl-halter","Supino declinado com halteres",["peitoral"],["triceps", "delt_ant"],"Manter o abdômen sempre ativo, escápulas encaixadas no banco e explorar a amplitude ao descer, sem perder o controle dos cotovelos."),
  L("supino-maq","Supino reto na máquina",["peitoral"],["delt_ant", "triceps"],"Manter o abdômen sempre ativo, escápulas encaixadas no encosto e empurrar até quase estender os braços, voltando devagar."),
  L("supino-incl-maq","Supino inclinado na máquina",["peitoral"],["delt_ant", "triceps"],"Manter o abdômen sempre ativo, escápulas encaixadas no encosto e empurrar até quase estender os braços, voltando devagar."),
  L("supino-smith","Supino reto no Smith",["peitoral"],["delt_ant", "triceps"],"Manter o abdômen sempre ativo, escápulas encaixadas no banco e explorar a amplitude ao descer, sem perder o controle dos cotovelos."),
  L("supino-incl-smith","Supino inclinado no Smith",["peitoral"],["delt_ant", "triceps"],"Manter o abdômen sempre ativo, escápulas encaixadas no banco e explorar a amplitude ao descer, sem perder o controle dos cotovelos."),
  L("crucifixo-reto","Crucifixo reto com halteres",["peitoral"],["delt_ant"],"Manter o abdômen sempre ativo, cotovelos levemente flexionados e fixos. Abra até sentir o peitoral alongar e feche contraindo bem."),
  L("crucifixo-incl","Crucifixo inclinado com halteres",["peitoral"],["delt_ant"],"Manter o abdômen sempre ativo, cotovelos levemente flexionados e fixos. Abra até sentir o peitoral alongar e feche contraindo bem."),
  L("peck-deck","Voador (peck deck)",["peitoral"],["delt_ant"],"Manter o abdômen sempre ativo, cotovelos levemente flexionados e fixos. Abra até sentir o peitoral alongar e feche contraindo bem."),
  L("crossover-alto","Crossover na polia alta",["peitoral"],["delt_ant"],"Manter o abdômen sempre ativo, tronco estável e cotovelos levemente flexionados. Junte as mãos à frente contraindo bem o peitoral."),
  L("crossover-medio","Crossover na polia média",["peitoral"],["delt_ant"],"Manter o abdômen sempre ativo, tronco estável e cotovelos levemente flexionados. Junte as mãos à frente contraindo bem o peitoral."),
  L("crossover-baixo","Crossover na polia baixa",["peitoral"],["delt_ant"],"Manter o abdômen sempre ativo, tronco estável e cotovelos levemente flexionados. Junte as mãos à frente contraindo bem o peitoral."),
  L("crossover-unilateral","Crossover unilateral na polia",["peitoral"],["delt_ant", "obliquos"],"Manter o abdômen sempre ativo, tronco estável e cotovelos levemente flexionados. Junte as mãos à frente contraindo bem o peitoral."),
  L("pullover-halter","Pullover com halter",["peitoral", "costas"],["triceps"],"Manter o abdômen sempre ativo, quadril estável e levar o halter para trás da cabeça até alongar bem, voltando com os cotovelos levemente flexionados."),
  L("paralelas-peito","Mergulho nas paralelas (ênfase peitoral)",["peitoral", "triceps"],["delt_ant"],"Tronco levemente inclinado à frente e cotovelos um pouco abertos. Desça até sentir o peitoral alongar, sem forçar o ombro, e suba empurrando."),
  L("flexao","Flexão de braço",["peitoral"],["triceps", "delt_ant", "abdomen"],"Corpo alinhado da cabeça aos pés, abdômen e glúteo contraídos. Desça até o peito quase tocar o chão e empurre de volta."),
  L("flexao-joelhos","Flexão de braço com joelhos apoiados",["peitoral"],["triceps", "delt_ant"],"Joelhos apoiados e corpo alinhado dos joelhos à cabeça, com o abdômen contraído. Desça até o peito quase tocar o chão e empurre de volta."),
  L("flexao-inclinada","Flexão inclinada (mãos elevadas)",["peitoral"],["triceps", "delt_ant"],"Mãos apoiadas num banco ou banco de step. Corpo alinhado da cabeça aos pés, abdômen e glúteo contraídos. Desça até o peito quase tocar o chão e empurre de volta."),
  L("flexao-declinada","Flexão declinada (pés elevados)",["peitoral", "delt_ant"],["triceps", "abdomen"],"Pés apoiados num banco. Corpo alinhado da cabeça aos pés, abdômen e glúteo contraídos. Desça até o peito quase tocar o chão e empurre de volta."),
  L("flexao-elastico","Flexão de braço com elástico",["peitoral"],["triceps", "delt_ant", "abdomen"],"Elástico passado pelas costas e preso nas mãos. Corpo alinhado da cabeça aos pés, abdômen e glúteo contraídos. Desça até o peito quase tocar o chão e empurre de volta."),
  L("supino-elastico","Supino em pé com elástico",["peitoral"],["delt_ant", "triceps"],"Elástico preso atrás na altura do peito. Abdômen ativo, um pé à frente e empurrar para a frente até quase estender os braços. Ajuste a tensão do elástico para chegar perto da falha na faixa de repetições."),
  L("crucifixo-elastico","Crucifixo em pé com elástico",["peitoral"],["delt_ant"],"Elástico preso atrás na altura do peito. Manter o abdômen sempre ativo, cotovelos levemente flexionados e fixos. Abra até sentir o peitoral alongar e feche contraindo bem."),
  L("barra-fixa-pronada","Barra fixa pronada",["costas"],["biceps", "delt_post", "antebraco"],"Pegada um pouco mais aberta que os ombros. Puxe levando o peito em direção à barra, com as escápulas descendo, e desça até estender bem os braços."),
  L("barra-fixa-supinada","Barra fixa supinada",["costas", "biceps"],["antebraco"],"Pegada na largura dos ombros com as palmas para você. Puxe até o queixo passar a barra e desça controlando até estender os braços."),
  L("barra-fixa-assistida","Barra fixa assistida (graviton)",["costas"],["biceps", "delt_post"],"Iniciar o movimento puxando as escápulas para baixo e levar os cotovelos em direção ao corpo, contraindo bem as costas. Evite jogar o tronco para trás."),
  L("barra-fixa-elastico","Barra fixa com elástico de assistência",["costas"],["biceps", "delt_post"],"Elástico preso na barra e apoiado nos pés ou joelhos. Iniciar o movimento puxando as escápulas para baixo e levar os cotovelos em direção ao corpo, contraindo bem as costas. Evite jogar o tronco para trás."),
  L("barra-fixa-negativa","Barra fixa negativa",["costas"],["biceps", "antebraco"],"Comece com o queixo acima da barra (subindo num banco) e desça o mais devagar que conseguir, de 3 a 5 segundos, até estender os braços."),
  L("puxada-supinada","Puxada frontal supinada",["costas"],["biceps"],"Iniciar o movimento puxando as escápulas para baixo e levar os cotovelos em direção ao corpo, contraindo bem as costas. Evite jogar o tronco para trás."),
  L("puxada-triangulo","Puxada com triângulo",["costas"],["biceps"],"Iniciar o movimento puxando as escápulas para baixo e levar os cotovelos em direção ao corpo, contraindo bem as costas. Evite jogar o tronco para trás."),
  L("puxada-unilateral","Puxada unilateral na polia",["costas"],["biceps"],"Iniciar o movimento puxando as escápulas para baixo e levar os cotovelos em direção ao corpo, contraindo bem as costas. Evite jogar o tronco para trás."),
  L("puxada-elastico","Puxada alta com elástico",["costas"],["biceps"],"Elástico preso no alto. Iniciar o movimento puxando as escápulas para baixo e levar os cotovelos em direção ao corpo, contraindo bem as costas. Evite jogar o tronco para trás."),
  L("pulldown-corda","Pulldown com corda",["costas"],["triceps"],"Iniciar o movimento sempre pela extensão dos ombros, contraindo as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."),
  L("remada-baixa-triangulo","Remada baixa com triângulo",["costas"],["biceps", "delt_post"],"Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."),
  L("remada-baixa-aberta","Remada baixa pegada aberta",["costas", "delt_post"],["biceps", "trapezio"],"Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."),
  L("remada-baixa-unilateral","Remada baixa unilateral na polia",["costas"],["biceps", "delt_post"],"Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."),
  L("remada-maq-pronada","Remada máquina pegada pronada",["costas", "delt_post"],["biceps", "trapezio"],"Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."),
  L("remada-articulada","Remada articulada unilateral",["costas"],["biceps", "delt_post"],"Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."),
  L("serrote","Remada unilateral com halter (serrote)",["costas"],["biceps", "delt_post"],"Mão e joelho apoiados no banco, coluna neutra. Puxe o halter levando o cotovelo em direção ao quadril, contraindo bem as costas."),
  L("remada-curvada-supinada","Remada curvada supinada com barra",["costas"],["biceps", "lombar", "delt_post"],"Tronco inclinado à frente com a coluna neutra e abdômen ativo. Puxe levando os cotovelos para trás, contraindo bem as costas."),
  L("remada-curvada-halteres","Remada curvada com halteres",["costas"],["biceps", "lombar", "delt_post"],"Tronco inclinado à frente com a coluna neutra e abdômen ativo. Puxe levando os cotovelos para trás, contraindo bem as costas."),
  L("remada-curvada-smith","Remada curvada no Smith",["costas"],["biceps", "lombar", "delt_post"],"Tronco inclinado à frente com a coluna neutra e abdômen ativo. Puxe levando os cotovelos para trás, contraindo bem as costas."),
  L("remada-cavalinho","Remada cavalinho (T-bar)",["costas"],["biceps", "delt_post", "lombar"],"Tronco inclinado à frente com a coluna neutra e abdômen ativo. Puxe levando os cotovelos para trás, contraindo bem as costas."),
  L("remada-seal","Remada no banco inclinado com halteres",["costas"],["biceps", "delt_post"],"Peito apoiado no banco inclinado. Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."),
  L("remada-invertida","Remada invertida (australiana)",["costas"],["biceps", "delt_post", "abdomen"],"Corpo alinhado embaixo da barra, glúteo e abdômen contraídos. Puxe o peito em direção à barra juntando as escápulas."),
  L("remada-elastico","Remada com elástico",["costas"],["biceps", "delt_post"],"Elástico preso à frente na altura do peito. Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."),
  L("terra-convencional","Levantamento terra convencional",["posteriores", "gluteos", "lombar"],["quadriceps", "trapezio", "costas", "antebraco"],"Barra rente às canelas, coluna neutra e abdômen bem ativo. Empurre o chão com os pés e estenda quadril e joelhos juntos, mantendo a barra colada ao corpo."),
  L("extensao-lombar","Extensão lombar no banco romano",["lombar"],["gluteos", "posteriores"],"Quadril apoiado no banco e tronco descendo com a coluna neutra. Suba até alinhar o corpo, sem hiperestender a lombar."),
  L("superman","Superman (extensão lombar no solo)",["lombar"],["gluteos", "delt_post"],"Deitado de barriga para baixo, eleve braços e pernas juntos contraindo lombar e glúteo, segure 1 segundo e desça devagar."),
  L("good-morning","Good morning com barra",["posteriores", "lombar"],["gluteos"],"Barra apoiada nos ombros, joelhos levemente flexionados. Leve o quadril para trás inclinando o tronco com a coluna neutra e volte contraindo o glúteo."),
  L("encolhimento-barra","Encolhimento com barra",["trapezio"],["antebraco"],"Braços estendidos e tronco estável. Eleve os ombros em direção às orelhas, segure 1 segundo e desça devagar, sem girar os ombros."),
  L("encolhimento-halteres","Encolhimento com halteres",["trapezio"],["antebraco"],"Braços estendidos ao lado do corpo e tronco estável. Eleve os ombros em direção às orelhas, segure 1 segundo e desça devagar."),
  L("desenv-barra","Desenvolvimento militar com barra em pé",["delt_ant"],["delt_med", "triceps", "trapezio", "abdomen"],"Manter o abdômen sempre ativo, tronco estável e empurrar o peso para cima sem arquear a lombar. Glúteo contraído para proteger a lombar."),
  L("desenv-sentado","Desenvolvimento sentado com halteres",["delt_ant"],["delt_med", "triceps"],"Manter o abdômen sempre ativo, tronco estável e empurrar o peso para cima sem arquear a lombar."),
  L("desenv-maq","Desenvolvimento na máquina",["delt_ant"],["delt_med", "triceps"],"Manter o abdômen sempre ativo, tronco estável e empurrar o peso para cima sem arquear a lombar."),
  L("desenv-smith","Desenvolvimento no Smith",["delt_ant"],["delt_med", "triceps"],"Manter o abdômen sempre ativo, tronco estável e empurrar o peso para cima sem arquear a lombar."),
  L("desenv-arnold","Desenvolvimento Arnold",["delt_ant", "delt_med"],["triceps"],"Manter o abdômen sempre ativo. Comece com as palmas para você e gire os punhos enquanto sobe, terminando com as palmas para a frente."),
  L("desenv-unilateral","Desenvolvimento unilateral em pé com halter",["delt_ant"],["delt_med", "triceps", "obliquos"],"Manter o abdômen sempre ativo, tronco estável e empurrar o peso para cima sem arquear a lombar. Não deixe o tronco inclinar para o lado."),
  L("landmine-press","Landmine press (desenvolvimento na barra apoiada)",["delt_ant"],["peitoral", "triceps", "abdomen"],"Manter o abdômen sempre ativo, tronco estável e empurrar o peso para cima sem arquear a lombar."),
  L("desenv-elastico","Desenvolvimento com elástico",["delt_ant"],["delt_med", "triceps"],"Elástico preso embaixo dos pés. Manter o abdômen sempre ativo, tronco estável e empurrar o peso para cima sem arquear a lombar. Ajuste a tensão do elástico para chegar perto da falha na faixa de repetições."),
  L("pike-pushup","Flexão pike (ênfase ombro)",["delt_ant"],["triceps", "delt_med"],"Quadril elevado formando um V invertido. Desça a cabeça em direção ao chão entre as mãos e empurre de volta."),
  L("elev-lateral-sentado","Elevação lateral sentado com halteres",["delt_med"],["trapezio"],"Manter o abdômen sempre ativo, tronco estável e elevar os braços na linha do ombro, conduzindo pelos cotovelos."),
  L("elev-lateral-polia","Elevação lateral unilateral na polia",["delt_med"],["trapezio"],"Manter o abdômen sempre ativo, tronco estável e elevar os braços na linha do ombro, conduzindo pelos cotovelos."),
  L("elev-lateral-maq","Elevação lateral na máquina",["delt_med"],["trapezio"],"Manter o abdômen sempre ativo, tronco estável e elevar os braços na linha do ombro, conduzindo pelos cotovelos."),
  L("elev-lateral-elastico","Elevação lateral com elástico",["delt_med"],["trapezio"],"Elástico preso embaixo dos pés. Manter o abdômen sempre ativo, tronco estável e elevar os braços na linha do ombro, conduzindo pelos cotovelos. Ajuste a tensão do elástico para chegar perto da falha na faixa de repetições."),
  L("elev-frontal-halteres","Elevação frontal com halteres",["delt_ant"],["peitoral"],"Manter o abdômen sempre ativo, tronco estável e elevar até a linha dos ombros, descendo devagar e sem balançar o corpo."),
  L("elev-frontal-anilha","Elevação frontal com anilha",["delt_ant"],["peitoral"],"Manter o abdômen sempre ativo, tronco estável e elevar até a linha dos ombros, descendo devagar e sem balançar o corpo."),
  L("elev-frontal-polia","Elevação frontal na polia",["delt_ant"],["peitoral"],"Manter o abdômen sempre ativo, tronco estável e elevar até a linha dos ombros, descendo devagar e sem balançar o corpo."),
  L("remada-alta-barra","Remada alta com barra",["delt_med", "trapezio"],["biceps"],"Manter o abdômen sempre ativo, tronco estável e elevar os braços na linha do ombro, conduzindo pelos cotovelos."),
  L("remada-alta-halteres","Remada alta com halteres",["delt_med", "trapezio"],["biceps"],"Manter o abdômen sempre ativo, tronco estável e elevar os braços na linha do ombro, conduzindo pelos cotovelos."),
  L("crucifixo-inverso-halteres","Crucifixo inverso com halteres",["delt_post"],["trapezio", "costas"],"Tronco inclinado à frente com a coluna neutra. Manter o abdômen sempre ativo, tronco estável e abrir os braços conduzindo pelos cotovelos, contraindo a parte de trás do ombro."),
  L("crucifixo-inverso-banco","Crucifixo inverso no banco inclinado",["delt_post"],["trapezio", "costas"],"Peito apoiado no banco inclinado. Manter o abdômen sempre ativo, tronco estável e abrir os braços conduzindo pelos cotovelos, contraindo a parte de trás do ombro."),
  L("crucifixo-inverso-maq","Crucifixo inverso na máquina (voador inverso)",["delt_post"],["trapezio", "costas"],"Manter o abdômen sempre ativo, tronco estável e abrir os braços conduzindo pelos cotovelos, contraindo a parte de trás do ombro."),
  L("crucifixo-inverso-polia","Crucifixo inverso na polia",["delt_post"],["trapezio", "costas"],"Manter o abdômen sempre ativo, tronco estável e abrir os braços conduzindo pelos cotovelos, contraindo a parte de trás do ombro."),
  L("facepull-elastico","Face pull com elástico",["delt_post", "trapezio"],["costas"],"Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco. Ajuste a tensão do elástico para chegar perto da falha na faixa de repetições."),
  L("rotacao-externa","Rotação externa de ombro na polia",["delt_post"],[],"Cotovelo colado ao corpo e dobrado a 90 graus. Gire o antebraço para fora sem afastar o cotovelo, devagar e com carga leve."),
  L("elev-y","Elevação em Y no banco inclinado",["delt_post", "trapezio"],["delt_med"],"Peito apoiado no banco inclinado, polegares para cima. Eleve os braços formando um Y, contraindo as escápulas, e desça devagar."),
  L("rosca-direta-barra","Rosca direta com barra",["biceps"],["antebraco"],"Cotovelos fixos ao lado do corpo. Suba contraindo o bíceps e desça controlando, sem balançar o tronco."),
  L("rosca-w","Rosca direta com barra W",["biceps"],["antebraco"],"Cotovelos fixos ao lado do corpo. Suba contraindo o bíceps e desça controlando, sem balançar o tronco."),
  L("rosca-alternada","Rosca alternada com halteres",["biceps"],["antebraco"],"Cotovelos fixos ao lado do corpo. Suba contraindo o bíceps e desça controlando, sem balançar o tronco. Gire o punho para fora ao subir."),
  L("rosca-martelo-halteres","Rosca martelo com halteres",["biceps", "antebraco"],[],"Pegada neutra, cotovelos fixos ao lado do corpo e descida controlada."),
  L("rosca-martelo-cruzada","Rosca martelo cruzada",["biceps", "antebraco"],[],"Pegada neutra, levando o halter em direção ao ombro oposto. Cotovelos fixos e descida controlada."),
  L("rosca-scott-barra","Rosca Scott com barra W",["biceps"],["antebraco"],"Braços bem apoiados no banco Scott. Desça até quase estender os cotovelos, sem soltar o peso, e suba contraindo o bíceps."),
  L("rosca-scott-maq","Rosca Scott na máquina",["biceps"],["antebraco"],"Braços bem apoiados no banco. Desça até quase estender os cotovelos e suba contraindo o bíceps."),
  L("rosca-scott-unilateral","Rosca Scott unilateral com halter",["biceps"],["antebraco"],"Braço bem apoiado no banco Scott. Desça até quase estender o cotovelo e suba contraindo o bíceps."),
  L("rosca-concentrada","Rosca concentrada",["biceps"],[],"Sentado, cotovelo apoiado na parte interna da coxa. Suba contraindo bem o bíceps e desça devagar até estender o braço."),
  L("rosca-polia","Rosca direta na polia",["biceps"],["antebraco"],"Cotovelos fixos ao lado do corpo. Suba contraindo o bíceps e desça controlando, sem balançar o tronco."),
  L("rosca-polia-corda","Rosca na polia com corda",["biceps", "antebraco"],[],"Pegada neutra na corda e cotovelos fixos ao lado do corpo. Suba afastando levemente as mãos e desça controlando."),
  L("rosca-bayesian","Rosca na polia de costas (unilateral)",["biceps"],[],"De costas para a polia, braço levemente atrás do corpo. Suba contraindo o bíceps sem levar o cotovelo à frente."),
  L("rosca-inclinada","Rosca no banco inclinado com halteres",["biceps"],["antebraco"],"Costas apoiadas no banco inclinado e braços soltos para trás. Cotovelos fixos ao lado do corpo. Suba contraindo o bíceps e desça controlando, sem balançar o tronco."),
  L("rosca-inversa","Rosca inversa com barra",["antebraco", "biceps"],[],"Pegada pronada (palmas para baixo), cotovelos fixos ao lado do corpo. Suba sem dobrar os punhos e desça devagar."),
  L("rosca-elastico","Rosca direta com elástico",["biceps"],["antebraco"],"Elástico preso embaixo dos pés. Cotovelos fixos ao lado do corpo. Suba contraindo o bíceps e desça controlando, sem balançar o tronco. Ajuste a tensão do elástico para chegar perto da falha na faixa de repetições."),
  L("flexao-punho","Flexão de punho com barra",["antebraco"],[],"Antebraços apoiados nas coxas com as palmas para cima. Flexione os punhos levando a barra para cima e desça até alongar."),
  L("extensao-punho","Extensão de punho com barra",["antebraco"],[],"Antebraços apoiados nas coxas com as palmas para baixo. Estenda os punhos levando a barra para cima e desça devagar."),
  L("farmer-walk","Caminhada do fazendeiro (farmer walk)",["antebraco", "trapezio"],["abdomen", "obliquos"],"Um halter pesado em cada mão, ombros para trás e abdômen ativo. Caminhe com passos curtos sem deixar o tronco balançar."),
  L("triceps-corda","Tríceps na polia com corda",["triceps"],[],"Manter o abdômen sempre ativo, cotovelos fixos ao lado do corpo e estender bem os braços, contraindo o tríceps ao final. Abra levemente a corda no final."),
  L("triceps-barra","Tríceps na polia com barra reta",["triceps"],[],"Manter o abdômen sempre ativo, cotovelos fixos ao lado do corpo e estender bem os braços, contraindo o tríceps ao final."),
  L("triceps-v","Tríceps na polia com barra V",["triceps"],[],"Manter o abdômen sempre ativo, cotovelos fixos ao lado do corpo e estender bem os braços, contraindo o tríceps ao final."),
  L("triceps-unilateral","Tríceps unilateral na polia",["triceps"],[],"Manter o abdômen sempre ativo, cotovelos fixos ao lado do corpo e estender bem os braços, contraindo o tríceps ao final."),
  L("triceps-testa-w","Tríceps testa com barra W",["triceps"],[],"Manter o abdômen sempre ativo e o tronco estável, alongando bem o tríceps ao descer e contraindo bem ao subir. Cotovelos apontando para cima, sem abrir."),
  L("triceps-testa-polia","Tríceps testa na polia",["triceps"],[],"Manter o abdômen sempre ativo e o tronco estável, alongando bem o tríceps ao descer e contraindo bem ao subir. Cotovelos apontando para cima, sem abrir."),
  L("triceps-frances-halter","Tríceps francês com halter",["triceps"],[],"Manter o abdômen sempre ativo e o tronco estável, alongando bem o tríceps ao descer e contraindo bem ao subir."),
  L("triceps-frances-w","Tríceps francês com barra W",["triceps"],[],"Manter o abdômen sempre ativo e o tronco estável, alongando bem o tríceps ao descer e contraindo bem ao subir."),
  L("triceps-coice","Tríceps coice com halter",["triceps"],[],"Tronco inclinado e cotovelo fixo ao lado do corpo. Estenda o braço para trás contraindo o tríceps e volte devagar."),
  L("triceps-coice-polia","Tríceps coice na polia",["triceps"],[],"Tronco inclinado e cotovelo fixo ao lado do corpo. Estenda o braço para trás contraindo o tríceps e volte devagar."),
  L("triceps-maq","Tríceps na máquina",["triceps"],[],"Manter o abdômen sempre ativo, cotovelos fixos ao lado do corpo e estender bem os braços, contraindo o tríceps ao final."),
  L("mergulho-banco","Mergulho no banco",["triceps"],["delt_ant", "peitoral"],"Mãos apoiadas no banco atrás do corpo e quadril perto do banco. Desça dobrando os cotovelos para trás e suba estendendo os braços."),
  L("paralelas-triceps","Mergulho nas paralelas (ênfase tríceps)",["triceps"],["peitoral", "delt_ant"],"Tronco mais reto e cotovelos apontando para trás. Desça até os cotovelos chegarem a 90 graus e suba estendendo os braços."),
  L("supino-fechado","Supino fechado com barra",["triceps", "peitoral"],["delt_ant"],"Mãos na largura dos ombros e cotovelos próximos ao corpo. Desça a barra até o peito e empurre estendendo os braços."),
  L("flexao-diamante","Flexão diamante",["triceps", "peitoral"],["delt_ant", "abdomen"],"Mãos juntas embaixo do peito formando um losango. Corpo alinhado da cabeça aos pés, abdômen e glúteo contraídos. Desça até o peito quase tocar o chão e empurre de volta."),
  L("triceps-elastico","Tríceps com elástico",["triceps"],[],"Elástico preso no alto. Manter o abdômen sempre ativo, cotovelos fixos ao lado do corpo e estender bem os braços, contraindo o tríceps ao final. Ajuste a tensão do elástico para chegar perto da falha na faixa de repetições."),
  L("agach-smith","Agachamento no Smith",["quadriceps", "gluteos"],["adutores"],"Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("agach-frontal","Agachamento frontal com barra",["quadriceps"],["gluteos", "abdomen", "adutores"],"Barra apoiada na frente dos ombros, cotovelos altos e tronco ereto. Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("agach-goblet","Agachamento goblet",["quadriceps", "gluteos"],["adutores", "abdomen"],"Halter ou kettlebell junto ao peito, tronco ereto. Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("agach-sumo-halter","Agachamento sumô com halter",["adutores", "gluteos"],["quadriceps"],"Pés afastados e apontando para fora, halter entre as pernas. Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("agach-box","Agachamento com barra no caixote (box squat)",["quadriceps", "gluteos"],["posteriores", "adutores", "lombar"],"Desça até sentar de leve no caixote, sem relaxar o tronco, e suba empurrando o chão. Manter o abdômen sempre ativo."),
  L("agach-pendulo","Agachamento pêndulo",["quadriceps", "gluteos"],["adutores"],"Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("belt-squat","Agachamento no belt squat",["quadriceps", "gluteos"],["adutores"],"Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("agach-peso-corporal","Agachamento com peso corporal",["quadriceps", "gluteos"],["adutores"],"Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("agach-elastico","Agachamento com elástico",["quadriceps", "gluteos"],["adutores", "abdutores"],"Elástico embaixo dos pés e nas mãos à altura dos ombros. Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("agach-salto","Agachamento com salto",["quadriceps", "gluteos"],["panturrilha"],"Desça no agachamento e suba explodindo num salto. Aterrisse suave, com os joelhos alinhados aos pés."),
  L("wall-sit","Agachamento isométrico na parede",["quadriceps"],["gluteos"],"Costas apoiadas na parede e joelhos a 90 graus, alinhados com os pés. Segure a posição respirando normalmente."),
  L("sissy","Agachamento sissy",["quadriceps"],[],"Calcanhares elevados e quadril alinhado ao tronco. Leve os joelhos à frente descendo devagar e volte contraindo o quadríceps."),
  L("leg-press-45","Leg press 45°",["quadriceps", "gluteos"],["adutores"],"Ajustar o banco para que tenha uma boa amplitude, sem que gere dor ou desconforto na execução. Não tire o quadril do encosto."),
  L("leg-press-unilateral","Leg press unilateral",["quadriceps", "gluteos"],["adutores"],"Ajustar o banco para que tenha uma boa amplitude, sem que gere dor ou desconforto. Joelho alinhado ao pé durante todo o movimento."),
  L("extensora-unilateral","Cadeira extensora unilateral",["quadriceps"],[],"Manter o abdômen sempre ativo, explorar a amplitude e controlar a cadência."),
  L("hack-smith","Hack no Smith",["quadriceps", "gluteos"],["adutores"],"Pés um pouco à frente do corpo. Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("bulgaro-smith","Búlgaro no Smith",["quadriceps", "gluteos"],["adutores"],"Manter o abdômen sempre ativo, explorar a amplitude ao máximo e direcionar o movimento numa diagonal ao subir e descer."),
  L("bulgaro-peso","Búlgaro com peso corporal",["quadriceps", "gluteos"],["adutores"],"Manter o abdômen sempre ativo, explorar a amplitude ao máximo e direcionar o movimento numa diagonal ao subir e descer."),
  L("afundo-barra","Afundo com barra",["quadriceps", "gluteos"],["adutores"],"Manter o abdômen sempre ativo, tronco estável e descer até o joelho de trás quase tocar o chão, empurrando o chão com a perna da frente."),
  L("afundo-smith","Afundo no Smith",["quadriceps", "gluteos"],["adutores"],"Manter o abdômen sempre ativo, tronco estável e descer até o joelho de trás quase tocar o chão, empurrando o chão com a perna da frente."),
  L("afundo-reverso","Recuo com halteres",["gluteos", "quadriceps"],["adutores"],"Dê o passo para trás. Manter o abdômen sempre ativo, tronco estável e descer até o joelho de trás quase tocar o chão, empurrando o chão com a perna da frente."),
  L("recuo-smith","Recuo no Smith",["gluteos", "quadriceps"],["adutores"],"Dê o passo para trás. Manter o abdômen sempre ativo, tronco estável e descer até o joelho de trás quase tocar o chão, empurrando o chão com a perna da frente."),
  L("afundo-cruzado","Afundo cruzado (curtsy)",["gluteos", "abdutores"],["quadriceps", "adutores"],"Leve a perna para trás e cruzada, como numa reverência. Tronco estável e suba empurrando com a perna da frente."),
  L("passada","Passada (avanço caminhando) com halteres",["quadriceps", "gluteos"],["adutores"],"Passos largos e alternados, tronco estável. Manter o abdômen sempre ativo, tronco estável e descer até o joelho de trás quase tocar o chão, empurrando o chão com a perna da frente."),
  L("step-up","Subida no banco (step-up) com halteres",["quadriceps", "gluteos"],["adutores"],"Pé inteiro apoiado no banco. Suba empurrando com a perna de cima, sem dar impulso com a de baixo, e desça controlando."),
  L("cadeira-adutora","Cadeira adutora",["adutores"],[],"Manter o abdômen sempre ativo, explorar a amplitude e controlar a cadência."),
  L("adutor-polia","Adução de quadril na polia",["adutores"],[],"Tronco estável e perna de apoio firme. Puxe a perna em direção à linha do corpo, cruzando levemente, e volte devagar."),
  L("elev-pelvica-barra","Elevação pélvica com barra",["gluteos"],["posteriores"],"Manter o abdômen sempre ativo, explore a amplitude na descida e contraia bem o glúteo ao subir. Queixo levemente para o peito e sem hiperestender a lombar."),
  L("elev-pelvica-smith","Elevação pélvica no Smith",["gluteos"],["posteriores"],"Manter o abdômen sempre ativo, explore a amplitude na descida e contraia bem o glúteo ao subir. Queixo levemente para o peito e sem hiperestender a lombar."),
  L("elev-pelvica-unilateral","Elevação pélvica unilateral",["gluteos"],["posteriores", "abdutores"],"Manter o abdômen sempre ativo, explore a amplitude na descida e contraia bem o glúteo ao subir. Queixo levemente para o peito e sem hiperestender a lombar."),
  L("elev-pelvica-elastico","Elevação pélvica com elástico",["gluteos"],["posteriores", "abdutores"],"Elástico acima dos joelhos, empurrando para fora. Manter o abdômen sempre ativo, explore a amplitude na descida e contraia bem o glúteo ao subir. Queixo levemente para o peito e sem hiperestender a lombar."),
  L("ponte-gluteo","Ponte de glúteo no solo",["gluteos"],["posteriores"],"Manter o abdômen sempre ativo, explore a amplitude na descida e contraia bem o glúteo ao subir. Queixo levemente para o peito e sem hiperestender a lombar."),
  L("ponte-unilateral","Ponte de glúteo unilateral",["gluteos"],["posteriores", "abdutores"],"Manter o abdômen sempre ativo, explore a amplitude na descida e contraia bem o glúteo ao subir. Queixo levemente para o peito e sem hiperestender a lombar."),
  L("frog-pump","Frog pump",["gluteos"],["abdutores"],"Deitado, solas dos pés juntas e joelhos abertos. Eleve o quadril contraindo bem o glúteo e desça devagar."),
  L("gluteo-4-apoios","Glúteo 4 apoios com caneleira",["gluteos"],["posteriores"],"Em quatro apoios, abdômen ativo e coluna neutra. Eleve a perna empurrando o calcanhar para cima, sem arquear a lombar."),
  L("gluteo-polia-4-apoios","Glúteo na polia em 4 apoios",["gluteos"],["posteriores"],"Em quatro apoios, abdômen ativo e coluna neutra. Leve a perna para trás e para cima contraindo o glúteo, sem arquear a lombar."),
  L("gluteo-maq","Glúteo na máquina (coice)",["gluteos"],["posteriores"],"Manter o abdômen sempre ativo, tronco estável e contrair o glúteo ao final do movimento."),
  L("ext-quadril-elastico","Extensão de quadril com elástico (coice)",["gluteos"],["posteriores"],"Manter o abdômen sempre ativo, tronco estável e contrair o glúteo ao final do movimento. Ajuste a tensão do elástico para chegar perto da falha na faixa de repetições."),
  L("abdutora-inclinada","Cadeira abdutora com tronco inclinado",["abdutores", "gluteos"],[],"Tronco inclinado à frente, sem tirar o quadril do banco. Manter o abdômen sempre ativo, tronco estável e abrir as pernas usando o glúteo, controlando a volta."),
  L("abducao-deitado","Abdução de quadril deitado de lado",["abdutores"],["gluteos"],"Deitado de lado com o corpo alinhado. Eleve a perna de cima sem girar o quadril e desça devagar."),
  L("abducao-elastico","Abdução de quadril com elástico",["abdutores"],["gluteos"],"Elástico acima dos joelhos. Manter o abdômen sempre ativo, tronco estável e abrir as pernas usando o glúteo, controlando a volta. Ajuste a tensão do elástico para chegar perto da falha na faixa de repetições."),
  L("caminhada-lateral","Caminhada lateral com elástico",["abdutores"],["gluteos"],"Elástico acima dos joelhos ou nos tornozelos, semiagachado. Dê passos laterais curtos sem deixar os joelhos entrarem."),
  L("clamshell","Concha (clamshell) com elástico",["abdutores"],["gluteos"],"Deitado de lado, joelhos flexionados e pés juntos. Abra o joelho de cima sem girar o quadril e feche devagar."),
  L("stiff-halteres","Stiff com halteres",["posteriores", "gluteos"],["lombar"],"Joelhos levemente flexionados, peso rente às pernas e quadril indo para trás até alongar os posteriores. Coluna neutra o tempo todo."),
  L("stiff-unilateral","Stiff unilateral com halter",["posteriores", "gluteos"],["lombar", "abdutores"],"Joelhos levemente flexionados, peso rente às pernas e quadril indo para trás até alongar os posteriores. Coluna neutra o tempo todo. Quadril alinhado, sem girar."),
  L("stiff-smith","Stiff no Smith",["posteriores", "gluteos"],["lombar"],"Joelhos levemente flexionados, peso rente às pernas e quadril indo para trás até alongar os posteriores. Coluna neutra o tempo todo."),
  L("stiff-elastico","Stiff com elástico",["posteriores", "gluteos"],["lombar"],"Elástico embaixo dos pés. Joelhos levemente flexionados, peso rente às pernas e quadril indo para trás até alongar os posteriores. Coluna neutra o tempo todo."),
  L("rdl-barra","Levantamento terra romeno (RDL) com barra",["posteriores", "gluteos"],["lombar", "antebraco"],"Manter o abdômen sempre ativo e focar no movimento de jogar o quadril para trás, alongando os posteriores. Barra rente às pernas."),
  L("terra-trap","Levantamento terra com trap bar",["quadriceps", "gluteos", "posteriores"],["lombar", "trapezio", "antebraco"],"Coluna neutra e abdômen bem ativo. Empurre o chão com os pés e suba estendendo quadril e joelhos juntos."),
  L("hiperextensao-gluteo","Hiperextensão 45° (ênfase glúteo)",["gluteos"],["posteriores", "lombar"],"Quadril na borda do apoio e costas levemente arredondadas. Suba contraindo o glúteo, sem hiperestender a lombar."),
  L("pull-through","Pull-through na polia",["gluteos"],["posteriores"],"De costas para a polia, corda entre as pernas. Leve o quadril para trás e volte estendendo o quadril, contraindo bem o glúteo."),
  L("kettlebell-swing","Kettlebell swing",["gluteos", "posteriores"],["lombar", "abdomen"],"O movimento vem do quadril, não dos braços. Jogue o quadril para trás e estenda com força, deixando o kettlebell subir até a altura do peito."),
  L("mesa-flexora","Mesa flexora",["posteriores"],["panturrilha"],"Manter o abdômen sempre ativo, tronco estável e focar em flexionar o joelho, contraindo os posteriores ao fazer a força. Quadril colado no banco."),
  L("flexora-elastico","Flexão de joelho com elástico",["posteriores"],["panturrilha"],"Deitado de barriga para baixo, elástico no tornozelo. Manter o abdômen sempre ativo, tronco estável e focar em flexionar o joelho, contraindo os posteriores ao fazer a força."),
  L("flexora-caneleira","Flexora em pé com caneleira",["posteriores"],["panturrilha"],"Manter o abdômen sempre ativo, tronco estável e focar em flexionar o joelho, contraindo os posteriores ao fazer a força."),
  L("flexao-nordica","Flexão nórdica",["posteriores"],[],"Ajoelhado com os tornozelos presos. Desça o tronco à frente o mais devagar que conseguir, mantendo o quadril estendido, e use as mãos para voltar."),
  L("flexora-bola","Flexão de joelho na bola suíça",["posteriores"],["gluteos"],"Deitado com os calcanhares na bola e quadril elevado. Puxe a bola em direção ao glúteo sem deixar o quadril cair."),
  L("panturrilha-sentado","Panturrilha sentado",["panturrilha"],[],"Desça até alongar bem a panturrilha, segure 1 segundo e suba o máximo que conseguir."),
  L("panturrilha-leg","Panturrilha no leg press",["panturrilha"],[],"Desça até alongar bem a panturrilha, segure 1 segundo e suba o máximo que conseguir."),
  L("panturrilha-smith","Panturrilha no Smith",["panturrilha"],[],"Desça até alongar bem a panturrilha, segure 1 segundo e suba o máximo que conseguir."),
  L("panturrilha-unilateral","Panturrilha unilateral com halter",["panturrilha"],[],"Desça até alongar bem a panturrilha, segure 1 segundo e suba o máximo que conseguir."),
  L("panturrilha-degrau","Panturrilha no degrau (peso corporal)",["panturrilha"],[],"Desça até alongar bem a panturrilha, segure 1 segundo e suba o máximo que conseguir."),
  L("abd-supra","Abdominal supra no solo",["abdomen"],[],"Lombar apoiada no chão. Suba as escápulas contraindo o abdômen, sem puxar o pescoço com as mãos."),
  L("abd-supra-anilha","Abdominal supra com anilha",["abdomen"],[],"Anilha junto ao peito e lombar apoiada no chão. Suba as escápulas contraindo o abdômen e desça devagar."),
  L("abd-maq","Abdominal na máquina",["abdomen"],["obliquos"],"Flexione o tronco contraindo o abdômen. Os braços só seguram, a força vem do abdômen."),
  L("abd-elastico","Abdominal ajoelhado com elástico",["abdomen"],["obliquos"],"Ajoelhado de frente para o elástico preso no alto, flexione o tronco contraindo o abdômen. Os braços só seguram, não puxam."),
  L("abd-bicicleta","Abdominal bicicleta",["abdomen", "obliquos"],[],"Lombar apoiada no chão. Leve o cotovelo em direção ao joelho oposto, alternando, sem puxar o pescoço."),
  L("abd-cruzado","Abdominal cruzado (oblíquo) no solo",["obliquos"],["abdomen"],"Lombar apoiada no chão. Suba girando o tronco em direção ao joelho oposto e desça devagar."),
  L("abd-remador","Abdominal remador",["abdomen"],[],"Sentado, tronco levemente para trás. Traga os joelhos ao peito e estenda de novo, sem apoiar os pés no chão."),
  L("abd-canivete","Abdominal canivete (V-up)",["abdomen"],["obliquos"],"Deitado, suba tronco e pernas ao mesmo tempo tentando tocar os pés com as mãos, e desça controlando."),
  L("toque-calcanhar","Toque no calcanhar",["obliquos"],["abdomen"],"Deitado com os joelhos dobrados e escápulas fora do chão. Incline o tronco para os lados tocando os calcanhares."),
  L("elev-pernas-paralela","Elevação de pernas na paralela",["abdomen"],["obliquos"],"Costas apoiadas e braços firmes no apoio. Eleve os joelhos ou as pernas enrolando o quadril, sem dar impulso."),
  L("elev-pernas-barra","Elevação de pernas na barra fixa",["abdomen"],["obliquos", "antebraco"],"Pendurado na barra, sem balançar. Eleve os joelhos ou as pernas enrolando o quadril e desça devagar."),
  L("abd-roda","Abdominal com roda (ab wheel)",["abdomen"],["obliquos", "costas"],"Ajoelhado, abdômen bem ativo e glúteo contraído. Role a roda à frente até onde conseguir sem arquear a lombar e volte."),
  L("dead-bug","Dead bug",["abdomen"],["obliquos"],"Deitado, braços e joelhos para cima e lombar colada no chão. Estenda braço e perna opostos devagar, sem tirar a lombar do chão."),
  L("hollow","Canoinha (hollow hold)",["abdomen"],[],"Deitado, lombar colada no chão, braços e pernas estendidos e elevados. Segure a posição respirando normalmente."),
  L("prancha-lateral","Prancha lateral",["obliquos"],["abdomen", "abdutores"],"Cotovelo abaixo do ombro e corpo alinhado, quadril elevado. Segure a posição sem deixar o quadril cair."),
  L("prancha-toque-ombro","Prancha alta com toque no ombro",["abdomen"],["obliquos", "delt_ant"],"Em prancha com braços estendidos e pés afastados. Toque o ombro oposto alternando, sem deixar o quadril girar."),
  L("mountain-climber","Escalador (mountain climber)",["abdomen"],["delt_ant", "quadriceps"],"Em prancha com braços estendidos. Traga os joelhos ao peito alternando, em ritmo constante e sem elevar o quadril."),
  L("pallof","Pallof press na polia",["obliquos", "abdomen"],[],"De lado para a polia, mãos no peito. Estenda os braços à frente resistindo à rotação do tronco e volte devagar."),
  L("pallof-elastico","Pallof press com elástico",["obliquos", "abdomen"],[],"De lado para o elástico, mãos no peito. Estenda os braços à frente resistindo à rotação do tronco e volte devagar."),
  L("russian-twist","Rotação russa (russian twist) com anilha",["obliquos"],["abdomen"],"Sentado com o tronco inclinado para trás e coluna neutra. Gire o tronco levando a anilha de um lado para o outro."),
  L("woodchop","Lenhador na polia (woodchopper)",["obliquos"],["abdomen", "delt_ant"],"Braços estendidos segurando a polia. Gire o tronco puxando na diagonal, com o abdômen ativo e os pés firmes."),
  L("flexao-lateral","Flexão lateral de tronco com halter",["obliquos"],["abdomen"],"Halter numa das mãos, tronco ereto. Incline para o lado do halter e volte contraindo o oblíquo do outro lado."),
  L("burpee","Burpee",["quadriceps", "peitoral"],["gluteos", "triceps", "abdomen", "delt_ant"],"Agache, apoie as mãos, leve os pés para trás, faça uma flexão, volte os pés e suba com um salto. Ritmo constante e controlado."),
  L("crucifixo-polia-deitado","Crucifixo deitado na polia",["peitoral"],["delt_ant"],"Manter o abdômen sempre ativo, cotovelos levemente flexionados e fixos. Abra até sentir o peitoral alongar e feche contraindo bem."),
  L("supino-incl-elastico","Supino inclinado com elástico",["peitoral"],["delt_ant", "triceps"],"Elástico preso embaixo, atrás do corpo. Abdômen ativo e empurrar para a frente e para cima até quase estender os braços."),
  L("chest-press-unilateral","Supino unilateral na máquina",["peitoral"],["delt_ant", "triceps", "obliquos"],"Manter o abdômen sempre ativo, escápulas encaixadas no encosto e empurrar até quase estender o braço, sem girar o tronco."),
  L("puxada-neutra-aberta","Puxada pegada neutra aberta",["costas"],["biceps", "delt_post"],"Iniciar o movimento puxando as escápulas para baixo e levar os cotovelos em direção ao corpo, contraindo bem as costas. Evite jogar o tronco para trás."),
  L("remada-baixa-supinada","Remada baixa pegada supinada",["costas"],["biceps"],"Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."),
  L("remada-alta-polia-corda","Remada alta na polia com corda",["delt_med", "trapezio"],["biceps"],"Manter o abdômen sempre ativo, tronco estável e elevar os braços na linha do ombro, conduzindo pelos cotovelos."),
  L("desenv-barra-sentado","Desenvolvimento com barra sentado",["delt_ant"],["delt_med", "triceps"],"Manter o abdômen sempre ativo, tronco estável e empurrar o peso para cima sem arquear a lombar."),
  L("rosca-zottman","Rosca Zottman",["biceps", "antebraco"],[],"Suba com as palmas para cima, gire no topo e desça com as palmas para baixo, devagar. Cotovelos fixos ao lado do corpo."),
  L("rosca-spider","Rosca spider no banco inclinado",["biceps"],[],"Peito apoiado no banco inclinado e braços soltos para baixo. Suba contraindo bem o bíceps e desça até estender os cotovelos."),
  L("triceps-frances-polia-unilateral","Tríceps francês unilateral na polia",["triceps"],[],"Manter o abdômen sempre ativo e o tronco estável, alongando bem o tríceps ao descer e contraindo bem ao subir."),
  L("agach-sumo-barra","Agachamento sumô com barra",["adutores", "gluteos"],["quadriceps", "lombar"],"Pés afastados e apontando para fora, joelhos seguindo a linha dos pés. Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("bulgaro-barra","Búlgaro com barra",["quadriceps", "gluteos"],["adutores", "abdomen"],"Manter o abdômen sempre ativo, explorar a amplitude ao máximo e direcionar o movimento numa diagonal ao subir e descer."),
  L("leg-press-horiz-unilateral","Leg press horizontal unilateral",["quadriceps", "gluteos"],["adutores"],"Ajustar o banco para que tenha uma boa amplitude, sem que gere dor ou desconforto. Joelho alinhado ao pé durante todo o movimento."),
  L("hack-invertido","Hack invertido (de frente para a máquina)",["gluteos", "quadriceps"],["posteriores", "adutores"],"Peito apoiado na máquina e quadril indo para trás na descida. Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Fique atento à cadência do movimento."),
  L("step-up-lateral","Subida lateral no banco",["gluteos", "abdutores"],["quadriceps"],"De lado para o banco, pé de cima inteiro apoiado. Suba empurrando com essa perna, sem impulso da de baixo, e desça devagar."),
  L("abducao-maq-pe","Abdução de quadril em pé na máquina",["abdutores"],["gluteos"],"Manter o abdômen sempre ativo, tronco estável e abrir as pernas usando o glúteo, controlando a volta."),
  L("abducao-caneleira","Abdução de quadril em pé com caneleira",["abdutores"],["gluteos"],"Apoiado com as mãos, tronco estável. Abra a perna para o lado usando o glúteo, sem inclinar o corpo, e volte devagar."),
  L("coice-caneleira","Coice em pé com caneleira",["gluteos"],["posteriores"],"Apoiado com as mãos e tronco levemente à frente. Leve a perna para trás contraindo o glúteo, sem arquear a lombar."),
  L("flexora-sentada-unilateral","Cadeira flexora unilateral",["posteriores"],["panturrilha"],"Manter o abdômen sempre ativo, tronco estável e focar em flexionar o joelho, contraindo os posteriores ao fazer a força."),
  L("prancha-elev-perna","Prancha com elevação de perna",["abdomen"],["gluteos", "obliquos"],"Em prancha com os cotovelos apoiados, eleve uma perna de cada vez sem girar o quadril. Abdômen e glúteo contraídos."),
  L("abd-infra-declinado","Abdominal infra no banco declinado",["abdomen"],[],"Segure firme no banco e eleve o quadril usando o abdômen, sem dar impulso com as pernas. Desça devagar."),
  L("afundo-salto","Afundo com salto",["quadriceps", "gluteos"],["panturrilha", "adutores"],"Desça no afundo e troque as pernas no ar com um salto. Aterrisse suave e com o tronco estável.")
]);}
const TEMPO_IDS = ["prancha", "farmer-walk", "wall-sit", "hollow", "prancha-lateral", "mountain-climber", "prancha-elev-perna"];
function withDefaults(list){ list.forEach(l => { if (TEMPO_IDS.includes(l.id)) l.defMeas = 'tempo'; }); return list; }
function seedMethods(){ return [
  {id:'normal', name:'Normal', desc:'Séries tradicionais: faça as repetições, descanse o intervalo indicado e repita.'},
  {id:'conjugado', name:'Conjugado (bi-set)', desc:'Dois exercícios em sequência, sem descanso entre eles. Faça a série do A, vá direto para o B e só então descanse o intervalo indicado.'},
  {id:'dropset', tec:'drop', name:'Drop-set', desc:'Na última série, ao chegar perto da falha, reduza a carga de 20 a 30% e continue sem descanso até a falha de novo.'},
  {id:'restpause', tec:'blocos', name:'Rest-pause', desc:'Vá até perto da falha, descanse de 10 a 15 segundos e faça mais algumas repetições com a mesma carga. Repita 2 ou 3 vezes.'},
  {id:'piramide', name:'Pirâmide crescente', desc:'Aumente a carga a cada série e diminua as repetições, seguindo a faixa indicada para cada série.'},
  {id:'isometria', name:'Isometria no pico', desc:'Segure 2 a 3 segundos na posição de maior contração em todas as repetições.'},
  {id:'cluster', tec:'blocos', name:'Cluster', desc:'Divida a série em blocos curtos com a mesma carga, descansando de 10 a 20 segundos entre um bloco e outro.'}
];}
const STYPES = {aq:{l:'Aquecimento'}, prep:{l:'Preparatória'}, trab:{l:'Trabalho'}};
function buildSeries(sets, reps, o){
  o = o || {}; const out = [];
  if (o.warmup) out.push({type:'aq', reps:'12'});
  if (o.prep) out.push({type:'prep', reps:o.prep});
  const work = [];
  String(reps || '').split('\n').map(s => s.trim()).filter(Boolean).forEach(l => {
    const m = l.match(/^(\d+)\s*x\s+(.+)$/i);
    if (m) for (let i = 0; i < +m[1]; i++) work.push(m[2]); else work.push(l);
  });
  const n = Math.max(1, parseInt(sets) || 1);
  while (work.length < n) work.push(work[work.length - 1] || '10 a 12');
  work.slice(0, n).forEach(r => out.push({type:'trab', reps:r}));
  return out;
}
function P(items, sets, reps, rest, o){ o = o || {}; return {id: uid(), items, method: o.method || (items.length > 1 ? 'conjugado' : 'normal'), series: buildSeries(sets, reps, o), rest, notes: o.notes || '', alt: o.alt || []}; }

const BASE = {'agach-livre':30,'leg-press':80,'elev-pelvica':50,'rdl-belt':40,'abdutora':45,'extensora':35,'desenv-neutro':8,'elev-lateral':5,'remada-alta':7,'supino-halter':12,'triceps-frances':15,'abd-polia-flex':20,'triceps-testa':6,'abd-infra':0,'terra-sumo':40,'flexora':30,'bulgaro':8,'abd-polia':7,'ext-quadril':10,'remada-curvada':25,'remada-maq':35,'puxada-media':35,'pulldown':20,'rosca-direta':7,'facepull':15,'rosca-martelo':12,'rotacao-tronco':5,'agach-hack':40,'flexora-vert':20,'stiff':35};
const CMTS = {
  'seg|2|agach-livre':'Senti um leve incômodo no joelho esquerdo na última série, diminuí a amplitude.',
  'qua|1|bulgaro':'Usei halteres de 10 kg porque os de 12 estavam ocupados.',
  'qui|1|remada-maq':'Trocaram a máquina, a pegada neutra agora é mais aberta.',
  'ter|3|elev-lateral':'Cansei muito na última série, só saíram 10.'
};
function sessionDate(n, w){
  const d = new Date(); d.setHours(18, 30, 0, 0);
  let diff = (d.getDay() - n + 7) % 7; if (diff === 0) diff = 7;
  d.setDate(d.getDate() - diff - 7 * (w - 1)); return d.toISOString();
}
function rangeNums(t){ const m = String(t).match(/(\d+)\D+(\d+)/); if (m) return [+m[1], +m[2]]; const k = parseInt(t); return [k || 10, k || 10]; }
const SKIP = ['seg|7','sex|10','qua|9','qui|8','sex|7','seg|6','ter|6','qui|6','sex|5','ter|4','qua|3','sex|2','ter|1'];
function seedSeen(students){
  const seen = {};
  students.forEach(st => st.logs.slice().sort((a, b) => a.date < b.date ? -1 : 1).slice(0, -4).forEach(l => seen[l.id] = true));
  return seen;
}
function seedHistory(st, o){
  o = o || {}; const logs = [], WEEKS = o.weeks || 10, cutoff = new Date(Date.now() - (o.cutoffDays || 0) * 864e5);
  for (let w = WEEKS; w >= 1; w--){
    DAYS.forEach(dd => {
      const day = st.days[dd.k]; if (!day.ex.length || SKIP.includes(dd.k + '|' + w)) return;
      if (new Date(sessionDate(dd.n, w)) > new Date() || new Date(sessionDate(dd.n, w)) > cutoff) return;
      const prog = Math.round((WEEKS - w) * 0.4);
      const entries = day.ex.map(ex => {
        let wi = -1;
        const sets = ex.series.map(sr => { const type = sr.type, t = sr.reps; if (type === 'trab') wi++;
          return {done: true, type, parts: ex.items.map((lid, pi) => {
          const base = BASE[lid] || 10;
          const step = base >= 40 ? 5 : base >= 20 ? 2.5 : 1;
          const tp = t.split(/\s*\+\s*/)[pi] || t;
          const [lo, hi] = rangeNums(tp);
          const top = base + step * prog;
          if (type !== 'trab'){ const kg = Math.max(step, Math.round(top * (type === 'aq' ? 0.5 : 0.75) / step) * step); return {kg: base ? String(kg) : '', reps: String(hi)}; }
          const extra = wi === 0 ? 0 : ((wi + w + pi) % 3 === 0 ? 0 : step);
          const reps = Math.max(lo, hi - ((wi + w) % 3) - (extra ? 1 : 0));
          return {kg: base ? String(top + extra) : '', reps: String(reps)};
        })}; });
        const old = o.oldProto && w >= 7 && ex.items[0] === 'rdl-belt';
        return {exId: old ? 'old-' + ex.id : ex.id, items: old ? ['stiff'] : ex.items.slice(), method: ex.method, sets, comment: CMTS[dd.k + '|' + w + '|' + ex.items[0]] || ''};
      });
      logs.push({id: uid(), date: sessionDate(dd.n, w), day: dd.k, title: day.title, protocol: o.oldProto && w >= 7 ? o.oldProto : st.protocol, entries, sample: true});
    });
  }
  logs.sort((a, b) => a.date < b.date ? -1 : 1);
  st.logs = logs; st.last = logs.length ? logs[logs.length - 1].date : null;
}
// ===== só nos rascunhos: aluno fictício "Jau Training" para testar o app por dentro =====
const isDraft = () => { try { return /\.jautraining-app\.pages\.dev$/.test(location.hostname) || location.hostname === 'localhost'; } catch(_){ return false; } };
const testStu = () => (db.students || []).find(s => s.test);
function makeTestStudent(){
  const has = id => (db.library || []).some(x => x.id === id);
  const X = (items, ...a) => items.every(has) ? P(items, ...a) : null;
  const D = (title, exs, cardio) => Object.assign({title, ex: exs.filter(Boolean)}, cardio ? {cardio} : {});
  const days = {
    seg: D('Upper', [X(['supino-halter'], 3, '8 a 10', '2:00 a 2:30', {warmup: true}), X(['remada-curvada'], 3, '8 a 10', '2:00 a 2:30'), X(['desenv-neutro'], 3, '10 a 12', '1:30 a 2:00'), X(['puxada-frente'], 3, '10 a 12', '1:30 a 2:00'), X(['elev-lateral'], 3, '12 a 15', '1:00 a 1:30'), X(['rosca-direta', 'triceps-frances'], 3, '12 a 15 + 12 a 15', '1:00 a 1:30')]),
    ter: D('Lower', [X(['agach-livre'], 3, '8 a 10', '2:00 a 2:30', {warmup: true, prep: '6 a 8'}), X(['stiff'], 3, '8 a 10', '2:00 a 2:30'), X(['leg-press'], 3, '10 a 12', '2:00 a 2:30'), X(['flexora'], 3, '10 a 12', '1:30 a 2:00'), X(['panturrilha-pe'], 3, '12 a 15', '1:00 a 1:30'), X(['abd-infra'], 3, '12 a 15', '1:00')]),
    qua: D('Cardio', [], [{mod: 'Esteira inclinada', dur: '30 min', int: 'Moderada, dá pra conversar', when: '', obs: 'Inclinação entre 8 e 10%, sem segurar no apoio.'}]),
    qui: D('Push · Empurrar', [X(['supino-halter'], 3, '8 a 10', '2:00 a 2:30', {warmup: true}), X(['desenv-neutro'], 3, '10 a 12', '1:30 a 2:00'), X(['elev-lateral'], 4, '12 a 15', '1:00 a 1:30'), X(['triceps-testa'], 3, '10 a 12', '1:30'), X(['triceps-frances'], 3, '12 a 15', '1:00 a 1:30')]),
    sex: D('Pull · Puxar', [X(['remada-curvada'], 3, '8 a 10', '2:00 a 2:30', {warmup: true}), X(['puxada-media'], 3, '10 a 12', '1:30 a 2:00'), X(['remada-maq'], 3, '10 a 12', '1:30 a 2:00'), X(['facepull'], 3, '12 a 15', '1:00 a 1:30'), X(['rosca-direta'], 3, '10 a 12', '1:30'), X(['rosca-martelo'], 3, '12 a 15', '1:00 a 1:30')]),
    sab: D('Legs · Pernas', [X(['agach-hack'], 3, '10 a 12', '2:00 a 2:30', {warmup: true}), X(['rdl-belt'], 3, '10 a 12', '2:00 a 2:30'), X(['bulgaro'], 3, '10 a 12', '2:00'), X(['extensora'], 3, '12 a 15', '1:30'), X(['flexora-vert'], 3, '12 a 15', '1:30'), X(['abdutora'], 3, '12 a 15', '1:30')],
      [{mod: 'Bike de spinning', fmt: 'hiit', dur: '10 tiros de 30s forte / 90s leve', int: 'Forte nos tiros', when: 'depois', obs: ''}]),
    dom: D('Descanso', [])
  };
  return {id: uid(), test: true, name: 'Jau Training', email: '', planDue: '', plan: '', protocol: 'Protocolo de teste', focus: 'Perfil fictício para testar o app (rascunho)', cardio: '', privNotes: 'Aluno fictício, criado só para testes no rascunho.', schedule: 'fixo', perWeek: '', days, logs: [], last: null};
}
function testStuHTML(){
  if (!isDraft() || testStu()) return '';
  return `<div class="tststu"><p class="small"><b>Aluno de teste</b> · Cria o perfil fictício <b>Jau Training</b> com uma ficha Upper/Lower + Push/Pull/Legs, cardio na quarta e no sábado, para você anotar cargas e cardios no rascunho.</p><button type="button" class="btn sm" data-act="test-stu">Criar aluno de teste</button></div>`;
}
function seed(){
  const st = {
    id: 'caroline', name: 'Caroline Monteiro', protocol: 'Protocolo 11',
    focus: 'Manutenção de volume e hipertrofia muscular geral',
    cardio: 'A aluna relatou que faz remo aos sábados.',
    privNotes: 'Exemplo: relatou desconforto leve no joelho esquerdo em agachamento profundo. Prefere treinar à noite.',
    days: {
      seg: {title:'Inferiores Completo', cardio:[{mod:'Esteira inclinada', dur:'20 min', int:'Moderada, dá pra conversar', when:'depois', obs:'Inclinação entre 8 e 10%, sem segurar no apoio.'}], ex:[
        P(['agach-livre'],3,'1x 10 a 12\n2x 8 a 10','2:00 a 2:30',{warmup:true, prep:'6 a 8'}),
        P(['leg-press'],3,'10 a 12','2:00 a 2:30',{alt:['agach-hack']}),
        P(['elev-pelvica'],3,'8 a 10','2:00 a 2:30'),
        P(['rdl-belt'],4,'10 a 12','2:00 a 2:30'),
        P(['abdutora'],3,'12 a 15','1:30 a 2:00'),
        P(['extensora'],3,'10 a 12','1:30 a 2:00')]},
      ter: {title:'Ombros, Peitoral e Tríceps', ex:[
        P(['desenv-neutro'],3,'12 a 15','1:30 a 2:00',{warmup:true}),
        P(['elev-lateral'],4,'12 a 15','1:30 a 2:00'),
        P(['remada-alta'],3,'10 a 12','1:00 a 1:30'),
        P(['supino-halter'],3,'8 a 10','2:00 a 2:30'),
        P(['triceps-frances','abd-polia-flex'],3,'12 a 15 + 12 a 15','1:00 a 1:30'),
        P(['triceps-testa','abd-infra'],3,'10 a 12 + 12 a 15','1:00 a 1:30')]},
      qua: {title:'Inferiores Completo', ex:[
        P(['terra-sumo'],3,'1x 10 a 12\n2x 8 a 10','2:00 a 2:30',{warmup:true}),
        P(['flexora'],3,'10 a 12','1:30 a 2:00'),
        P(['bulgaro'],3,'10 a 12','2:00 a 2:30',{alt:['afundo']}),
        P(['abd-polia'],3,'10 a 12','1:30 a 2:00'),
        P(['ext-quadril'],3,'10 a 12','1:30 a 2:00')]},
      qui: {title:'Costas e Bíceps', ex:[
        P(['remada-curvada'],3,'10 a 12','2:00 a 2:30',{warmup:true}),
        P(['remada-maq'],4,'2x 12 a 15\n2x 10 a 12','1:30 a 2:00'),
        P(['puxada-media'],3,'10 a 12','1:30 a 2:00',{alt:['puxada-frente']}),
        P(['pulldown','rosca-direta'],3,'10 a 12 + 12 a 15','1:30 a 2:00'),
        P(['facepull','rosca-martelo'],3,'10 a 12 + 10 a 12','1:00 a 1:30'),
        P(['rotacao-tronco'],3,'10 a 12','1:00 a 1:30')]},
      sex: {title:'Inferiores Completo', ex:[
        P(['agach-hack'],3,'10 a 12','2:00 a 2:30',{warmup:true}),
        P(['elev-pelvica'],3,'8 a 10','2:00 a 2:30'),
        P(['rdl-belt'],4,'10 a 12','2:00 a 2:30'),
        P(['flexora-vert'],3,'10 a 12','1:30 a 2:00'),
        P(['abdutora'],3,'12 a 15','1:30 a 2:00'),
        P(['ext-quadril'],3,'10 a 12','1:30 a 2:00')]},
      sab: {title:'Barquinho', ex:[], cardio:[{mod:'Remo', dur:'', int:'Confortável', when:'livre', obs:'O remo que você já faz aos sábados vale como cardio da semana.'}]},
      dom: {title:'Descanso', ex:[]}
    },
    logs: [], last: null
  };
  seedHistory(st, {oldProto: 'Protocolo 10'});
  const rf = JSON.parse(JSON.stringify(st));
  Object.assign(rf, {id:'rafael', name:'Rafael Souza (exemplo)', protocol:'Protocolo 3', focus:'Hipertrofia', cardio:'', privNotes:''});
  Object.values(rf.days).forEach(d => d.ex.forEach(e => e.id = uid()));
  seedHistory(rf, {weeks: 6, cutoffDays: 9});
  return {library: seedLibrary(), methods: seedMethods(), students: [st, rf], drafts: {}, draftMeta: {}, settings: {wa: '5521984183052'}, seen: seedSeen([st, rf]), mig: 5};
}

let saveT;
function save(){ clearTimeout(saveT); saveT = setTimeout(() => { cacheWrite(); scheduleSync(); }, 150); }
let db = emptyDb();

const state = {mode:'aluno', sid: undefined, day: todayKey, dayPicked:false, feedF:'todos', feedN:20, copy:null, imp:null, sumOpen:false, obStep:0, newOpen:false, sdataOpen:false, volOpen:false, openEx:{}, editLog:null, logDraft:null, histN:5, stab:'inicio', evoLib:null, evoMode:'serie', fperiod:'mes',
  psec:'painel', pview:'list', ptab:'hist', editDay:'seg', picker:null, libOpen:null, libQ:'', libM:''};
const app = document.getElementById('app');

/* ---------- nuvem: login, banco de dados e sincronização ---------- */
const CFG = window.JAU_CONFIG || {};
const CONSENT_VERSION = 'teste-2026-10';
const RECOVERY_LINK = /type=recovery/.test(location.hash);
const APP_URL = location.origin + location.pathname.replace(/index\.html$/, '');
const AUTH = {screen: 'loading', view: RECOVERY_LINK ? 'recovery' : 'login', user: null, profile: null, msg: '', err: '', busy: false};
const SYNC = {synced: {}, ver: {}, since: {}, fullAt: 0, conflict: false, status: 'ok', timer: null, running: false, again: false, retry: 0, retryT: null, lastPull: 0, pulling: false, pendingRender: false};
let sb = null;
try {
  if (window.supabase && CFG.supabaseUrl && !/COLE_AQUI/.test(CFG.supabaseUrl + CFG.supabaseKey))
    sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}});
} catch(e){ sb = null; }
if (sb) sb.auth.onAuthStateChange((ev, session) => {
  if (ev === 'PASSWORD_RECOVERY'){ AUTH.view = 'recovery'; AUTH.user = session && session.user; setTimeout(() => { AUTH.screen = 'auth'; AUTH.err = AUTH.msg = ''; render(); }, 0); }
});
const isP = () => !!(AUTH.profile && AUTH.profile.role === 'personal');
const cacheKey = () => 'jau-cache-v1:' + (AUTH.user ? AUTH.user.id : 'anon');
function emptyDb(){ return {library: [], methods: [], students: [], drafts: {}, draftMeta: {}, settings: {wa: ''}, seen: {}, onboarded: {}}; }
function cacheWrite(){ if (!AUTH.user) return; try { localStorage.setItem(cacheKey(), JSON.stringify({db, synced: SYNC.synced, ver: SYNC.ver, since: SYNC.since, fullAt: SYNC.fullAt, profile: AUTH.profile})); } catch(e){} }
function cacheRead(){ try { const c = JSON.parse(localStorage.getItem(cacheKey()) || 'null'); return c && c.db ? c : null; } catch(e){ return null; } }

/* Cada linha do banco vira uma "foto" em texto. Salvar = enviar só as fotos que mudaram. */
function snap(){
  const m = {}, P = isP(), logIds = new Set();
  db.students.forEach(s => {
    if (P){
      const {id, logs, privNotes, last, email, userId, ...rest} = s;
      m['stu:' + id] = JSON.stringify({email: email || null, data: rest});
      m['prv:' + id] = JSON.stringify(privNotes || '');
    }
    (s.logs || []).forEach(l => { const {id, date, ...rest} = l; logIds.add(id); m['log:' + id] = JSON.stringify({student_id: s.id, date, data: rest}); });
  });
  if (P){
    db.library.forEach((l, i) => { const {id, ...rest} = l; m['lib:' + id] = JSON.stringify({ord: i, data: rest}); });
    db.methods.forEach((x, i) => { const {id, ...rest} = x; m['met:' + id] = JSON.stringify({ord: i, data: rest}); });
    m['set:wa'] = JSON.stringify((db.settings && db.settings.wa) || '');
    if (db.settings && db.settings.libVer) m['set:libver'] = JSON.stringify(db.settings.libVer);
    if (db.settings && db.settings.volRange) m['set:volrange'] = JSON.stringify(db.settings.volRange);
    if (db.settings && db.settings.feedOpened) m['set:feedopen'] = JSON.stringify(db.settings.feedOpened);
    if (db.settings && db.settings.faltaMail) m['set:faltamail'] = JSON.stringify(db.settings.faltaMail);
    if (db.settings && db.settings.pesq) m['set:pesquisa'] = JSON.stringify(db.settings.pesq);
    if (db.settings && db.settings.prog === 'off') m['set:prog'] = JSON.stringify('off');
    if (db.settings && db.settings.anamMsg) m['set:anammsg'] = JSON.stringify(db.settings.anamMsg);
    Object.keys(db.seen || {}).forEach(k => { if (db.seen[k] && logIds.has(k)) m['seen:' + k] = '1'; });
  }
  return m;
}
const TBL = {
  lib: {t: 'library', pk: 'id', ts: 'updated_at', row: (id, v) => ({id, ord: v.ord, data: v.data})},
  met: {t: 'methods', pk: 'id', ts: 'updated_at', row: (id, v) => ({id, ord: v.ord, data: v.data})},
  set: {t: 'settings', pk: 'key', row: (id, v) => ({key: id, value: v})},
  stu: {t: 'students', pk: 'id', ts: 'updated_at', row: (id, v) => ({id, email: v.email, data: v.data})},
  prv: {t: 'student_private', pk: 'student_id', ts: 'updated_at', row: (id, v) => ({student_id: id, notes: v})},
  log: {t: 'logs', pk: 'id', ts: 'updated_at', row: (id, v) => ({id, student_id: v.student_id, date: v.date, data: v.data})},
  seen: {t: 'feed_seen', pk: 'log_id', ts: 'seen_at', row: id => ({log_id: id})}
};
const UP_ORDER = ['lib', 'met', 'set', 'stu', 'prv', 'log', 'seen'], DEL_ORDER = ['seen', 'log', 'prv', 'stu', 'met', 'lib', 'set'];
/* Versão de cada linha que este aparelho conhece (data da última alteração no banco). */
const kindsFor = P => P ? ['lib', 'met', 'stu', 'prv', 'log', 'seen'] : ['lib', 'met', 'stu', 'log'];
const verOf = (p, id) => { const v = SYNC.ver[p] && SYNC.ver[p][id]; return v ? v[0] : null; };
function setVer(p, id, ts, ord){ (SYNC.ver[p] = SYNC.ver[p] || {})[id] = ord == null ? [ts] : [ts, ord]; if (ts && (!SYNC.since[p] || ts > SYNC.since[p])) SYNC.since[p] = ts; }
function diff(){
  const cur = snap(), prev = SYNC.synced, up = {}, del = {};
  const pre = k => k.slice(0, k.indexOf(':'));
  Object.keys(cur).forEach(k => { if (prev[k] !== cur[k]) (up[pre(k)] = up[pre(k)] || []).push(k); });
  Object.keys(prev).forEach(k => { if (!(k in cur)) (del[pre(k)] = del[pre(k)] || []).push(k); });
  return {cur, up, del, n: Object.keys(up).length + Object.keys(del).length};
}
const hasPending = () => diff().n > 0;
async function selectIn(T, cols, ids){
  const out = [];
  for (let i = 0; i < ids.length; i += 100){
    const {data, error} = await sb.from(T.t).select(cols).in(T.pk, ids.slice(i, i + 100));
    if (error) throw error;
    out.push(...(data || []));
  }
  return out;
}
/* Antes de gravar por cima de uma linha que já existe, confere se outro aparelho mexeu nela. */
async function guard(p, ks, cur, prev){
  const T = TBL[p]; if (!T.ts || !SYNC.ver[p]) return ks;
  const ids = ks.map(k => k.slice(p.length + 1)).filter(id => verOf(p, id));
  if (!ids.length) return ks;
  const srv = await selectIn(T, T.pk + ',' + T.ts, ids), now = {};
  srv.forEach(r => now[r[T.pk]] = r[T.ts]);
  const changed = ids.filter(id => now[id] && now[id] !== verOf(p, id)), gone = ids.filter(id => !now[id]);
  if (!changed.length && !gone.length) return ks;
  const rows = changed.length ? await selectIn(T, '*', changed) : [];
  rows.forEach(r => applyRow(p, r));
  gone.forEach(id => dropRow(p, id));
  finishApply(p === 'lib' || p === 'met' ? [] : [p]);
  const fresh = snap(), hit = new Set([...changed, ...gone].map(id => p + ':' + id));
  hit.forEach(k => { if (k in fresh){ prev[k] = fresh[k]; cur[k] = fresh[k]; } else { delete prev[k]; delete cur[k]; } });
  SYNC.conflict = true;
  return ks.filter(k => !hit.has(k));
}
async function push(){
  if (!sb || !AUTH.user) return;
  const {cur, up, del} = diff(), prev = SYNC.synced;
  for (const p of UP_ORDER){
    let ks = up[p]; if (!ks) continue;
    ks = await guard(p, ks, cur, prev);
    const T = TBL[p];
    for (let i = 0; i < ks.length; i += 200){
      const part = ks.slice(i, i + 200);
      const rows = part.map(k => T.row(k.slice(p.length + 1), JSON.parse(cur[k])));
      let q = sb.from(T.t).upsert(rows, {onConflict: T.pk});
      if (T.ts && p !== 'seen') q = q.select(T.pk + ',' + T.ts + (p === 'lib' || p === 'met' ? ',ord' : ''));
      const {data, error} = await q;
      if (error) throw error;
      (data || []).forEach(r => setVer(p, r[T.pk], r[T.ts], r.ord));
      part.forEach(k => prev[k] = cur[k]);
    }
  }
  for (const p of DEL_ORDER){
    const ks = del[p]; if (!ks) continue;
    for (let i = 0; i < ks.length; i += 200){
      const part = ks.slice(i, i + 200), ids = part.map(k => k.slice(p.length + 1));
      const {error} = await sb.from(TBL[p].t).delete().in(TBL[p].pk, ids);
      if (error) throw error;
      part.forEach(k => delete prev[k]);
      if (SYNC.ver[p]) ids.forEach(id => delete SYNC.ver[p][id]);
    }
  }
  cacheWrite();
  if (SYNC.conflict){
    SYNC.conflict = false; dataVer++;
    toast('Isto foi alterado em outro aparelho ao mesmo tempo. Fiquei com a versão mais nova.');
    if (typing() || state.done || state.editLog) SYNC.pendingRender = true; else render();
  }
  if (up.stu && isP()) setTimeout(() => refresh(true), 1500);
}
const isNetErr = e => !e || (!e.code && /fetch|network|load failed|timeout/i.test(String(e.message || e)));
function setSync(st){
  const was = SYNC.status; SYNC.status = st;
  const c = document.getElementById('syncchip'); if (!c) return;
  if (st === 'offline'){ c.textContent = 'Sem internet. Está tudo salvo no aparelho e vai pra nuvem quando o sinal voltar.'; c.hidden = false; }
  else if (st === 'error'){ c.textContent = 'Não consegui salvar na nuvem. Tentando de novo…'; c.hidden = false; }
  else { c.hidden = true; if (st === 'ok' && (was === 'offline' || was === 'error')) toast('Tudo salvo na nuvem.'); }
}
function scheduleSync(delay){ if (!sb || !AUTH.user) return; clearTimeout(SYNC.timer); SYNC.timer = setTimeout(runSync, delay == null ? 700 : delay); }
async function runSync(){
  if (!sb || !AUTH.user) return;
  if (SYNC.running){ SYNC.again = true; return; }
  SYNC.running = true;
  try { await push(); SYNC.retry = 0; setSync('ok'); }
  catch(e){
    console.error('sync', e); SYNC.retry++;
    setSync(navigator.onLine === false || isNetErr(e) ? 'offline' : 'error');
    clearTimeout(SYNC.retryT); SYNC.retryT = setTimeout(runSync, Math.min(60000, 3000 * SYNC.retry));
  } finally {
    SYNC.running = false;
    if (SYNC.again){ SYNC.again = false; scheduleSync(150); }
  }
}
async function fetchAll(t, pk, cols, since){
  const out = [];
  for (let from = 0; ; from += 1000){
    let q = sb.from(t).select(cols || '*');
    if (since) q = q.gt(since[0], since[1]);
    const {data, error} = await q.order(pk).range(from, from + 999);
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) return out;
  }
}
const byOrd = (a, b) => (a.ord - b.ord) || (a.id < b.id ? -1 : 1);
function fixStudent(s){
  s.days = s.days || {}; DAYS.forEach(x => { s.days[x.k] = s.days[x.k] || {title: '', ex: []}; if (!s.days[x.k].ex) s.days[x.k].ex = []; });
  s.last = (s.logs || []).reduce((m, x) => !m || x.date > m ? x.date : m, null);
  return s;
}
/* Aplica uma linha que veio do banco nos dados do aparelho. */
function applyRow(p, r){
  const T = TBL[p], id = r[T.pk];
  if (p === 'lib' || p === 'met'){
    const arr = p === 'lib' ? db.library : db.methods, o = Object.assign({id}, r.data), i = arr.findIndex(x => x.id === id);
    if (i >= 0) arr[i] = o; else arr.push(o);
    setVer(p, id, r[T.ts], r.ord);
  } else if (p === 'stu'){
    let s = db.students.find(x => x.id === id);
    if (!s){ s = {id, logs: [], privNotes: ''}; db.students.push(s); }
    Object.keys(s).forEach(k => { if (!['id', 'logs', 'privNotes'].includes(k)) delete s[k]; });
    Object.assign(s, r.data, {email: r.email || '', userId: r.user_id || null});
    fixStudent(s); setVer(p, id, r[T.ts]);
  } else if (p === 'prv'){
    const s = db.students.find(x => x.id === id); if (s) s.privNotes = r.notes || '';
    setVer(p, id, r[T.ts]);
  } else if (p === 'log'){
    db.students.forEach(s => { if (s.logs && s.logs.some(l => l.id === id)) s.logs = s.logs.filter(l => l.id !== id); });
    const s = db.students.find(x => x.id === r.student_id);
    if (s){ s.logs = s.logs || []; s.logs.push(Object.assign({id, date: r.date}, r.data)); }
    setVer(p, id, r[T.ts]);
  } else if (p === 'seen'){ db.seen[id] = true; setVer(p, id, r[T.ts]); }
}
function dropRow(p, id){
  if (p === 'lib') db.library = db.library.filter(x => x.id !== id);
  else if (p === 'met') db.methods = db.methods.filter(x => x.id !== id);
  else if (p === 'stu'){
    const s = db.students.find(x => x.id === id);
    if (s && SYNC.ver.log) (s.logs || []).forEach(l => delete SYNC.ver.log[l.id]);
    db.students = db.students.filter(x => x.id !== id);
  }
  else if (p === 'prv'){ const s = db.students.find(x => x.id === id); if (s) s.privNotes = ''; }
  else if (p === 'log') db.students.forEach(s => { if (s.logs) s.logs = s.logs.filter(l => l.id !== id); });
  else if (p === 'seen') delete db.seen[id];
  if (SYNC.ver[p]) delete SYNC.ver[p][id];
}
function finishApply(kinds){
  const ord = (p, x) => { const v = SYNC.ver[p] && SYNC.ver[p][x.id]; return v && v[1] != null ? v[1] : 1e9; };
  if (kinds.includes('lib')) db.library.sort((a, b) => ord('lib', a) - ord('lib', b));
  if (kinds.includes('met')) db.methods.sort((a, b) => ord('met', a) - ord('met', b));
  if (kinds.includes('log') || kinds.includes('stu')) db.students.forEach(s => {
    s.logs = (s.logs || []).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0); fixStudent(s);
  });
}
/* Primeira vez (ou uma vez por dia): baixa tudo. */
async function pullFull(P){
  const [lib, met, set, stus, logs, prv, seen] = await Promise.all([
    fetchAll('library', 'id'), fetchAll('methods', 'id'), fetchAll('settings', 'key'), fetchAll('students', 'id'), fetchAll('logs', 'id'),
    P ? fetchAll('student_private', 'student_id') : Promise.resolve([]), P ? fetchAll('feed_seen', 'log_id') : Promise.resolve([])]);
  if (hasPending()) return false;
  const logsBy = {}, prvBy = {};
  SYNC.ver = {}; SYNC.since = {};
  logs.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : (a.created_at < b.created_at ? -1 : 1))
    .forEach(r => { (logsBy[r.student_id] = logsBy[r.student_id] || []).push(Object.assign({id: r.id, date: r.date}, r.data)); setVer('log', r.id, r.updated_at); });
  prv.forEach(r => { prvBy[r.student_id] = r.notes || ''; setVer('prv', r.student_id, r.updated_at); });
  db.library = lib.sort(byOrd).map(r => { setVer('lib', r.id, r.updated_at, r.ord); return Object.assign({id: r.id}, r.data); });
  db.methods = met.sort(byOrd).map(r => { setVer('met', r.id, r.updated_at, r.ord); return Object.assign({id: r.id}, r.data); });
  applySettings(set);
  db.seen = Object.fromEntries(seen.map(r => { setVer('seen', r.log_id, r.seen_at); return [r.log_id, true]; }));
  db.students = stus.sort((a, b) => a.created_at < b.created_at ? -1 : 1).map(r => {
    setVer('stu', r.id, r.updated_at);
    return fixStudent(Object.assign({id: r.id, email: r.email || '', userId: r.user_id || null}, r.data, {privNotes: P ? (prvBy[r.id] || '') : '', logs: logsBy[r.id] || []}));
  });
  kindsFor(P).forEach(p => SYNC.ver[p] = SYNC.ver[p] || {});
  SYNC.fullAt = Date.now();
  return true;
}
function applySettings(set){
  const wa = set.find(r => r.key === 'wa'), lv = set.find(r => r.key === 'libver'), vr = set.find(r => r.key === 'volrange'), fo = set.find(r => r.key === 'feedopen');
  db.settings = Object.assign({}, db.settings, {wa: wa && typeof wa.value === 'string' ? wa.value : '', libVer: lv && typeof lv.value === 'number' ? lv.value : 0}, vr && vr.value && typeof vr.value === 'object' ? {volRange: vr.value} : {}, fo && typeof fo.value === 'string' ? {feedOpened: fo.value} : {});
  const fm = set.find(r => r.key === 'faltamail'); if (fm && fm.value && typeof fm.value === 'object') db.settings.faltaMail = fm.value;
  const pq = set.find(r => r.key === 'pesquisa'); if (pq && pq.value && typeof pq.value === 'object') db.settings.pesq = pq.value; else delete db.settings.pesq;
  const pg = set.find(r => r.key === 'prog'); if (pg && pg.value === 'off') db.settings.prog = 'off'; else delete db.settings.prog;
  const am = set.find(r => r.key === 'anammsg'); if (am && typeof am.value === 'string' && am.value.trim()) db.settings.anamMsg = am.value; else delete db.settings.anamMsg;
}
/* No dia a dia: baixa só as linhas alteradas desde a última vez e confere se algo foi apagado. */
async function pullDelta(P){
  const kinds = kindsFor(P);
  const back = p => SYNC.since[p] || '1970-01-01T00:00:00Z';
  const [set, ...res] = await Promise.all([fetchAll('settings', 'key'), ...kinds.map(async p => {
    const T = TBL[p];
    const [rows, cnt] = await Promise.all([fetchAll(T.t, T.pk, '*', [T.ts, back(p)]), sb.from(T.t).select(T.pk, {count: 'exact', head: true})]);
    if (cnt.error) throw cnt.error;
    return {p, rows: rows.filter(r => r[T.ts] !== verOf(p, r[T.pk])), count: cnt.count};
  })]);
  // Quantidade diferente: alguma linha foi apagada (ou chegou sem aparecer acima). Confere a lista de ids.
  for (const x of res){
    const T = TBL[x.p], known = Object.assign({}, SYNC.ver[x.p] || {});
    x.rows.forEach(r => known[r[T.pk]] = [r[T.ts]]);
    if (typeof x.count === 'number' && x.count !== Object.keys(known).length){
      const ids = await fetchAll(T.t, T.pk, T.pk + ',' + T.ts), live = new Set(ids.map(r => r[T.pk]));
      x.gone = Object.keys(known).filter(id => !live.has(id));
      const miss = ids.filter(r => !known[r[T.pk]] || (r[T.ts] !== known[r[T.pk]][0] && !x.rows.some(y => y[T.pk] === r[T.pk]))).map(r => r[T.pk]);
      if (miss.length) x.rows.push(...await selectIn(T, '*', miss));
    }
  }
  if (hasPending()) return false;
  const before = JSON.stringify(db.settings);
  applySettings(set);
  let touched = before !== JSON.stringify(db.settings);
  const order = ['lib', 'met', 'stu', 'prv', 'log', 'seen'];
  res.sort((a, b) => order.indexOf(a.p) - order.indexOf(b.p)).forEach(x => {
    x.rows.forEach(r => applyRow(x.p, r));
    (x.gone || []).forEach(id => dropRow(x.p, id));
    if (x.rows.length || (x.gone || []).length) touched = true;
  });
  if (touched) finishApply(kinds);
  return touched;
}
/* Baixa do banco. Devolve true se algo mudou. */
async function pull(){
  if (!sb || SYNC.pulling) return false;
  SYNC.pulling = true;
  try {
    const P = isP();
    const full = !SYNC.fullAt || Date.now() - SYNC.fullAt > 864e5 || kindsFor(P).some(p => !SYNC.ver[p]);
    const before = full ? JSON.stringify([db.library, db.methods, db.students, db.settings, db.seen]) : null;
    const res = full ? await pullFull(P) : await pullDelta(P);
    SYNC.lastPull = Date.now();
    if (full && res === false) return false;
    if (!full && !res) return false;
    SYNC.synced = snap(); dataVer++; cacheWrite();
    if (!db.students.find(s => s.id === state.sid)) state.sid = db.students[0] && db.students[0].id;
    return full ? before !== JSON.stringify([db.library, db.methods, db.students, db.settings, db.seen]) : true;
  } finally { SYNC.pulling = false; }
}
const typing = () => { const a = document.activeElement; return !!(a && a.matches && a.matches('input,textarea,select')); };
async function refresh(force){
  if (!sb || AUTH.screen !== 'app' || (!force && Date.now() - SYNC.lastPull < 20000)) return;
  try {
    if (hasPending()) await runSync();
    const changed = await pull();
    if (changed){ if (typing() || state.done || state.editLog) SYNC.pendingRender = true; else render(); }
  } catch(e){ if (isNetErr(e)) setSync('offline'); }
}
document.addEventListener('focusout', () => setTimeout(() => { if (SYNC.pendingRender && !typing() && !state.done && !state.editLog){ SYNC.pendingRender = false; render(); } }, 120));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible'){ runSync(); refresh(); } });
window.addEventListener('online', () => { runSync(); refresh(true); });
setInterval(() => { if (document.visibilityState === 'visible' && isP()) refresh(); }, 60000);

/* ---------- entrar ---------- */
async function boot(){
  if (!sb){ AUTH.screen = 'error'; AUTH.err = 'O app ainda não foi ligado ao banco de dados. Falta preencher o arquivo config.js.'; render(); return; }
  let session = null;
  try { const {data} = await sb.auth.getSession(); session = data && data.session; } catch(e){ session = null; }
  if (AUTH.view === 'recovery' && session){ AUTH.user = session.user; AUTH.screen = 'auth'; render(); return; }
  if (!session){ AUTH.screen = 'auth'; render(); return; }
  if (/access_token|type=signup/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  await enter(session.user);
}
async function enter(user){
  AUTH.user = user; AUTH.err = AUTH.msg = '';
  if (AUTH.view === 'recovery'){ AUTH.screen = 'auth'; render(); return; }
  const c = cacheRead();
  if (c){ db = Object.assign(emptyDb(), c.db); SYNC.synced = c.synced || {}; SYNC.ver = c.ver || {}; SYNC.since = c.since || {}; SYNC.fullAt = c.fullAt || 0; AUTH.profile = c.profile || null; }
  else { db = emptyDb(); SYNC.synced = {}; SYNC.ver = {}; SYNC.since = {}; SYNC.fullAt = 0; AUTH.profile = null; }
  try {
    const {data, error} = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();
    if (error) throw error;
    if (data) AUTH.profile = data;
  } catch(e){
    if (!AUTH.profile){ AUTH.screen = 'error'; AUTH.err = isNetErr(e) ? 'Sem internet. No primeiro acesso o app precisa de conexão. Conecte-se e tente de novo.' : 'Não consegui carregar sua conta (' + (e.message || e) + ').'; render(); return; }
  }
  if (!AUTH.profile){ AUTH.screen = 'error'; AUTH.err = 'Sua conta existe, mas o banco de dados ainda não foi configurado. Avise o seu personal.'; render(); return; }
  if (!isP() && (!AUTH.profile.consent_terms_at || !AUTH.profile.consent_health_at)){ AUTH.screen = 'consent'; render(); return; }
  await openApp(!!c);
}
/* Biblioteca nova: renomeia o afundo reverso e acrescenta só os exercícios que faltam (por id e por nome). */
const LIB_V = 5;
function metUpgrade(){
  const T = {dropset: 'drop', restpause: 'blocos'};
  db.methods.forEach(m => { if (T[m.id] && m.tec === undefined) m.tec = T[m.id]; });
  if (!db.methods.some(m => m.id === 'cluster' || norm(m.name) === 'cluster')) db.methods.push(seedMethods().find(m => m.id === 'cluster'));
}
// ===== Revisão da biblioteca (dez/2026), aprovada pelo Jau. Só muda alguma coisa quando o personal toca em "Aplicar". =====
const LIBREV = {"del":[["serrote","c-xuijxjgd73zv"],["c-v5xyv6w6q9he","c-xlf9egjep4yk"],["terra-trap","c-m2z6h9v1ks1t"],["leg-press-unilateral","c-i5u586owlbuu"],["rosca-polia-corda","rosca-martelo"],["desenv-sentado","c-xt5005y7fdbt"],["remada-maq-pronada","c-wycthsf30jks"],["caminhada-lateral","c-t5ea50z9k5yh"],["triceps-barra","c-y0swslq6le1p"]],"ren":{"c-xt5005y7fdbt":["Desenvolvimento com Halteres","Desenvolvimento sentado com halteres"],"c-wycthsf30jks":["Remada Pronada Máquina","Remada máquina pegada pronada"],"puxada-frente":["Puxada pronada","Puxada pronada com barra reta"],"puxada-supinada":["Puxada frontal supinada","Puxada supinada com barra reta"],"agach-livre":["Agachamento livre","Agachamento livre com barra"],"agach-goblet":["Agachamento goblet","Agachamento goblet (taça)"],"c-y0swslq6le1p":["Tríceps Direto na Polia","Tríceps direto na polia"],"c-xu8d0huqvont":["Supino Inclinado com Halteres","Supino inclinado com halteres"],"c-xthrkvqzba88":["Remada Alta na Polia","Remada alta na polia"],"c-xlf9egjep4yk":["Step Up na Plataforma do Belt","Step up na plataforma do belt squat"],"c-xi7ewe16t0ei":["Agachamento no Belt Squat","Agachamento no belt squat"],"c-x2dpfzhasjhm":["Pallof Press na Polia","Pallof press na polia"],"c-x0i8kp04ycj1":["Abdominal Remador com Carga","Abdominal remador com carga"],"c-wzh25dxosiex":["Elevação Frontal na Polia","Elevação frontal na polia"],"c-f17bef9bgswf":["Remada VTOM Neutra","Remada VTOM neutra"],"c-wy37qayzpu14":["Remada VTOM Neutra Unilateral","Remada VTOM neutra unilateral"],"c-wknrh9un9opx":["Panturrilha em Base de Afundo","Panturrilha em base de afundo"],"c-wiqpxlvyxkfa":["Agachamento no smith","Agachamento no Smith"],"c-wikwb8qexf7r":["Afundo com Barra Entre Pernas","Afundo com barra entre as pernas"],"rosca-direta":["Rosca Direta com Halteres","Rosca direta com halteres"],"c-yog4251ly52j":["Nórdica Reversa","Nórdica reversa"],"remada-alta-barra":["Remada alta com barra","Remada alta com barra"],"c-zr4sxv99q51c":["Abdominal supra com as pernas esticadas","Abdominal supra com as pernas esticadas"],"c-u3n27psvfxju":["Agachamento com barra hexagonal e tripla extensão","Agachamento com barra hexagonal e tripla extensão"],"c-y0wl96qeergs":["Abdominal supra no banco romano","Abdominal supra no banco romano"],"c-ruf5kn12ar8t":["Remada curvada pronada máquina","Remada curvada máquina pegada pronada"],"c-seglxaaka1tj":["Remada curvada neutra máquina","Remada curvada máquina pegada neutra"],"c-hqrfuxmjdtio":["Remada articulada supinada","Remada articulada pegada supinada"],"remada-baixa-aberta":["Remada baixa pegada aberta","Remada baixa pegada pronada com barra reta"],"remada-baixa-supinada":["Remada baixa pegada supinada","Remada baixa pegada supinada com barra reta"],"remada-baixa-triangulo":["Remada baixa com triângulo","Remada baixa pegada neutra com triângulo"],"c-t5ea50z9k5yh":["Deslocamento lateral com band","Deslocamento lateral com miniband"],"clamshell":["Glúteo ostra com band","Glúteo ostra deitado com miniband"],"abducao-elastico":["Abdução de quadril com elástico","Abdução de quadril em pé com miniband"],"elev-pelvica-elastico":["Elevação pélvica com elástico","Elevação pélvica com miniband"],"ext-quadril-elastico":["Extensão de quadril com elástico","Extensão de quadril com miniband"],"c-ljqjkcwzry7a":["Elevação Y no solo","Elevação em Y no solo"],"c-pzda9rpv2qu2":["Rotação de torácica no solo","Rotação torácica no solo"],"c-9gmyvt44z5sn":["Mobilidade de quadril/ tornozelo para o lado","Mobilidade de quadril e tornozelo para o lado"],"c-9g3hhchoz3s7":["Mobilidade de quadril/ tornozelo para frente","Mobilidade de quadril e tornozelo para a frente"]},"mus":{"c-psrljciwgn02":[["quadriceps"],["abdomen"]],"c-jp3at9ytf6xf":[["tibial"],[]]},"elas":["c-altwuofxt8pt","c-8ljsp3crd881","c-q11rfby1dj68","flexao-elastico","supino-elastico","crucifixo-elastico","barra-fixa-elastico","puxada-elastico","remada-elastico","desenv-elastico","elev-lateral-elastico","facepull-elastico","rosca-elastico","triceps-elastico","agach-elastico","elev-pelvica-elastico","ext-quadril-elastico","abducao-elastico","clamshell","stiff-elastico","flexora-elastico","abd-elastico","pallof-elastico","supino-incl-elastico","c-t5ea50z9k5yh","c-w7inoq8eh5jp"],"ins":{"c-ljqjkcwzry7a":"Deitado de barriga para baixo, braços estendidos à frente formando um Y e polegares para cima. Eleve os braços do chão puxando as escápulas para trás e para baixo, sem tirar o peito do chão. Segure 1 a 2 segundos no alto e desça devagar.","c-altwuofxt8pt":"Cotovelos colados ao corpo e dobrados a 90°, segurando o elástico com as duas mãos. Gire os antebraços para fora abrindo o elástico, sem afastar os cotovelos do corpo, e volte devagar.","c-8qkkydcng6z9":"Com halteres leves, puxe os cotovelos para os lados até a altura dos ombros. Mantendo os cotovelos no lugar, gire os antebraços para cima e estenda os braços acima da cabeça. Volte fazendo o caminho inverso, devagar.","c-8ljsp3crd881":"Elástico preso no tornozelo e num ponto fixo atrás. Em pé, tronco ereto e abdômen ativo, eleve o joelho à frente até a altura do quadril, sem inclinar o tronco para trás, e volte devagar.","c-q1b9embdt5ao":"Segure o halter na vertical pela parte de baixo, cotovelo dobrado a 90° e punho firme. Mantenha o halter equilibrado sem deixar tombar, com o ombro estável e o abdômen ativo.","c-q11rfby1dj68":"Segure o elástico à frente, na altura do peito, com os braços estendidos. Abra os braços para os lados juntando as escápulas, sem encolher os ombros, e volte devagar.","c-q0nbdmbpvcn1":"De frente para a parede, antebraços apoiados no rolo na altura do peito. Deslize o rolo para cima estendendo os braços, sem encolher os ombros e sem arquear a lombar, e volte devagar.","c-q0540f1xmb8y":"Segure o bastão à frente do corpo com as mãos bem afastadas. Com os braços estendidos, leve o bastão por cima da cabeça até atrás do corpo e volte, sem dobrar os cotovelos. Aproxime as mãos aos poucos conforme ganhar amplitude.","c-pzqpuc5dhq92":"De lado para o espaldar, apoie o antebraço na altura do ombro com o cotovelo dobrado a 90°. Gire o tronco para o lado oposto até sentir o alongamento no peitoral, sem forçar o ombro. Respire fundo e sustente.","c-pzda9rpv2qu2":"Deitado de lado, joelhos dobrados a 90° e braços estendidos à frente. Abra o braço de cima girando o tronco até as costas se aproximarem do chão, com os olhos acompanhando a mão e os joelhos parados. Volte devagar.","c-9h2clwooaxkc":"Sentado no chão, joelhos flexionados, pernas um pouco afastadas e calcanhares apoiados no chão, as duas pernas apontando para a mesma direção. Gire o quadril levando os dois joelhos para um lado o máximo que conseguir, volte e leve para o outro lado, sem tirar os calcanhares do chão.","c-9gmyvt44z5sn":"Em base ajoelhada: um joelho apoiado no chão, alinhado com o tronco, e a outra perna apontada para o lado, com o joelho e o pé virados para esse lado e o pé inteiro no chão. Leve o peso para essa perna, direcionando o quadril para o chão e flexionando o joelho e o tornozelo, sem tirar o calcanhar do chão, e volte à posição inicial.","c-9g3hhchoz3s7":"Em base ajoelhada: joelho de trás apoiado no chão e perna da frente flexionada, com o joelho apontando para a frente e o pé inteiro no chão. Leve o peso do corpo para a frente, flexionando o joelho e o tornozelo da frente sem tirar o calcanhar do chão, e volte à posição inicial.","abducao-elastico":"Miniband acima dos joelhos ou nos tornozelos. Em pé, apoiado se precisar, afaste a perna para o lado sem inclinar o tronco e sem girar o pé para fora. Volte devagar, sem perder a tensão do elástico."},"new":[["rv-puxada-pronada-fechada","Puxada pronada fechada com barra reta",["costas"],["biceps","delt_post"],"Mãos na largura dos ombros. Iniciar o movimento puxando as escápulas para baixo e levar a barra até a parte de cima do peito, contraindo bem as costas. Evite jogar o tronco para trás."],["rv-puxada-supinada-anatomica","Puxada supinada anatômica",["costas"],["biceps"],"Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."],["rv-puxada-articulada-pronada","Puxada articulada pegada pronada",["costas"],["biceps","delt_post"],"Ajuste o banco para que as coxas fiquem bem presas. Iniciar o movimento com a retração das escápulas e contrair bem as costas ao final. Mantenha o abdômen ativo e evite balançar o tronco."],["rv-puxada-articulada-unilateral","Puxada articulada unilateral",["costas"],["biceps"],"Ajuste o banco para que as coxas fiquem bem presas. Puxe um braço de cada vez levando o cotovelo em direção ao quadril, sem girar o tronco, e contraia bem as costas ao final."],["rv-barra-fixa-neutra","Barra fixa pegada neutra",["costas"],["biceps","antebraco"],"Palmas das mãos de frente uma para a outra. Iniciar o movimento puxando as escápulas para baixo e subir até o queixo passar a altura das mãos, sem balançar o corpo. Desça controlando até estender os braços."],["rv-supino-reto-halter-neutra","Supino reto com halteres pegada neutra",["peitoral"],["delt_ant","triceps"],"Palmas das mãos de frente uma para a outra e escápulas encaixadas no banco. Desça os halteres ao lado do peito com os cotovelos próximos ao corpo e empurre para cima contraindo o peitoral."],["rv-crucifixo-incl-polia","Crucifixo inclinado na polia",["peitoral"],["delt_ant"],"Banco inclinado entre as polias baixas. Cotovelos levemente flexionados e fixos. Abra os braços alongando o peitoral e feche contraindo bem, sem bater as mãos."],["rv-paralela-assistida","Paralela assistida (graviton)",["peitoral","triceps"],["delt_ant"],"Ajuste o peso de assistência: quanto mais peso, mais fácil. Tronco levemente inclinado à frente, desça até os ombros ficarem na altura dos cotovelos e empurre até estender os braços, sem encolher os ombros."],["rv-elev-lateral-cross","Elevação lateral no cross com cabos cruzados",["delt_med"],["trapezio"],"De pé no meio do cross, cada mão segurando o cabo do lado oposto. Eleve os braços para os lados até a altura dos ombros, cotovelos levemente flexionados, sem encolher os ombros. Desça controlando."],["rv-encolhimento-smith","Encolhimento no Smith",["trapezio"],["antebraco"],"Braços estendidos e barra junto ao corpo. Eleve os ombros em direção às orelhas, segure 1 segundo no alto e desça devagar, sem girar os ombros e sem dobrar os cotovelos."],["rv-rotacao-externa-halter","Rotação externa de ombro com halter deitado de lado",["delt_post"],[],"Deitado de lado, cotovelo de cima dobrado a 90° e apoiado na lateral do corpo (uma toalha entre o cotovelo e o corpo ajuda). Gire o antebraço para cima sem afastar o cotovelo e desça devagar. Use carga leve.","mob"],["rv-rosca-scott-polia","Rosca Scott na polia",["biceps"],["antebraco"],"Banco Scott de frente para a polia baixa, braços bem apoiados. Desça até quase estender os cotovelos e suba contraindo o bíceps."],["rv-rosca-unilateral-polia","Rosca direta unilateral na polia",["biceps"],["antebraco"],"De frente para a polia baixa, cotovelo fixo ao lado do corpo. Suba contraindo o bíceps e desça controlando até quase estender o braço, sem balançar o tronco."],["rv-rosca-inversa-polia","Rosca inversa na polia",["antebraco","biceps"],[],"Barra reta na polia baixa, pegada pronada (palmas para baixo). Cotovelos fixos ao lado do corpo, suba sem dobrar os punhos e desça controlando."],["rv-triceps-supinado-polia","Tríceps na polia pegada supinada",["triceps"],[],"Barra reta na polia alta, pegada supinada (palmas para cima). Cotovelos fixos ao lado do corpo, estenda os braços contraindo bem o tríceps e volte devagar."],["rv-triceps-testa-barra","Tríceps testa com barra reta",["triceps"],[],"Manter o abdômen sempre ativo e o tronco estável, alongando bem o tríceps ao descer e contraindo bem ao subir. Cotovelos apontando para cima, sem abrir."],["rv-triceps-frances-unilateral","Tríceps francês unilateral com halter",["triceps"],[],"Halter atrás da cabeça com o cotovelo apontando para cima. Manter o abdômen sempre ativo, alongar bem o tríceps ao descer e estender o braço contraindo bem, sem abrir o cotovelo."],["rv-agach-zercher","Agachamento Zercher",["quadriceps","gluteos"],["adutores","abdomen","lombar"],"Barra apoiada na dobra dos cotovelos, junto ao corpo, e tronco ereto. Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto. Use uma proteção na barra se incomodar os braços."],["rv-agach-frontal-smith","Agachamento frontal no Smith",["quadriceps"],["gluteos","adutores"],"Barra apoiada na frente dos ombros, cotovelos altos e tronco ereto. Manter o abdômen sempre ativo e explorar o máximo de amplitude que conseguir, sem gerar desconforto."],["rv-agach-cossaco","Agachamento cossaco",["adutores","quadriceps"],["gluteos"],"Pés bem afastados. Desça para um lado flexionando o joelho dessa perna e mantendo a outra estendida com a ponta do pé para cima. Calcanhar no chão e tronco ereto. Volte ao centro e alterne."],["rv-agach-espanhol","Agachamento espanhol com elástico",["quadriceps"],["gluteos"],"Elástico grosso preso num ponto fixo e passado atrás dos joelhos. Afaste-se até o elástico ficar tenso e agache com o tronco ereto e a canela na vertical, deixando o elástico segurar os joelhos. Suba empurrando o chão.","elas"],["rv-agach-box-pistol","Agachamento unilateral no banco (box pistol)",["quadriceps","gluteos"],["adutores","abdomen"],"Em pé numa perna, de costas para o banco. Desça controlando até sentar de leve no banco, com a outra perna à frente, e suba empurrando o chão sem impulso. Ajuste a altura do banco para a sua amplitude."],["rv-bulgaro-ipsilateral","Búlgaro com halter ipsilateral",["quadriceps","gluteos"],["adutores","obliquos"],"Halter na mão do mesmo lado da perna da frente, sem inclinar o tronco para o lado do peso. Manter o abdômen sempre ativo, explorar a amplitude ao máximo e direcionar o movimento numa diagonal ao subir e descer."],["rv-bulgaro-goblet","Búlgaro goblet (halter à frente)",["quadriceps","gluteos"],["adutores","abdomen"],"Halter seguro na frente do peito. Manter o abdômen sempre ativo, explorar a amplitude ao máximo e direcionar o movimento numa diagonal ao subir e descer."],["rv-bulgaro-deficit","Búlgaro em déficit com halteres",["gluteos","quadriceps"],["adutores"],"Pé da frente sobre uma anilha ou step baixo, para descer mais. Manter o abdômen sempre ativo, explorar a amplitude ao máximo e direcionar o movimento numa diagonal ao subir e descer."],["rv-recuo-barra","Recuo com barra",["gluteos","quadriceps"],["adutores"],"Barra apoiada nas costas. Dê o passo para trás. Manter o abdômen sempre ativo, tronco estável e descer até o joelho de trás quase tocar o chão, empurrando o chão com a perna da frente."],["rv-recuo-deficit","Recuo em déficit com halteres (no step)",["gluteos","quadriceps"],["adutores","posteriores"],"Em cima de um step baixo, dê o passo para trás e desça até o joelho de trás quase tocar o chão. Manter o abdômen sempre ativo e o tronco levemente inclinado à frente, empurrando o step com a perna da frente para subir."],["rv-recuo-contralateral","Recuo com halter contralateral",["gluteos","quadriceps"],["adutores","obliquos"],"Halter na mão do lado oposto à perna da frente. Dê o passo para trás. Manter o abdômen sempre ativo, tronco estável e descer até o joelho de trás quase tocar o chão, empurrando o chão com a perna da frente."],["rv-afundo-lateral","Afundo lateral com halter",["quadriceps","gluteos"],["adutores"],"Halter seguro na frente do peito. Dê um passo largo para o lado e desça flexionando o joelho dessa perna, com o quadril para trás e a outra perna estendida. Empurre o chão para voltar ao centro."],["rv-elev-pelvica-halter","Elevação pélvica com halter",["gluteos"],["posteriores"],"Halter apoiado sobre o quadril. Manter o abdômen sempre ativo, explore a amplitude na descida e contraia bem o glúteo ao subir. Queixo levemente para o peito e sem hiperestender a lombar."],["rv-mesa-flexora-unilateral","Mesa flexora unilateral",["posteriores"],["panturrilha"],"Uma perna de cada vez. Manter o abdômen sempre ativo, tronco estável e focar em flexionar o joelho, contraindo os posteriores ao fazer a força."],["rv-panturrilha-belt","Panturrilha no belt squat",["panturrilha"],[],"Ponta dos pés na plataforma e calcanhares livres. Desça os calcanhares alongando bem a panturrilha, suba o máximo que conseguir e segure 1 segundo no alto, sem dobrar os joelhos."],["rv-suitcase","Carregamento unilateral (suitcase carry)",["obliquos"],["abdomen","antebraco","trapezio"],"Halter ou kettlebell pesado em uma mão só. Caminhe com o tronco ereto, sem inclinar para o lado do peso, abdômen ativo e ombros alinhados. Troque de mão na volta.","musc","tempo"]],"insOld":{"c-9h2clwooaxkc":"Sentado no chão, uma perna à frente e a outra para o lado, as duas com o joelho dobrado a 90°. Com o tronco ereto, gire os joelhos para o outro lado trocando a posição das pernas, sem usar as mãos se conseguir. Vá ganhando amplitude aos poucos.","c-9g3hhchoz3s7":"Em base de afundo, com o joelho de trás apoiado no chão. Leve o joelho da frente por cima da ponta do pé sem tirar o calcanhar do chão e empurre o quadril à frente. Sustente um instante e volte.","c-9gmyvt44z5sn":"Pés bem afastados. Desloque o peso para um lado flexionando o joelho e levando-o por cima da ponta do pé, com o calcanhar no chão e a outra perna estendida. Sustente um instante e alterne os lados."}};

const lrN = s => norm(String(s || '').trim());
// o que ainda falta fazer (a revisão pode ser aplicada de novo sem duplicar nada)
function libRevPlan(){
  const has = id => db.library.some(l => l.id === id), L0 = id => db.library.find(l => l.id === id), R = LIBREV;
  const del = R.del.filter(([a, b]) => has(a) && has(b)).map(([a, b]) => ({a, b, used: (r => r.f + r.h)(libRefs(a))}));
  const ren = Object.entries(R.ren).filter(([id, [o, n]]) => { const l = L0(id); return l && l.name !== n && lrN(l.name) === lrN(o); });
  const mus = Object.entries(R.mus).filter(([id, [p]]) => { const l = L0(id); return l && JSON.stringify(l.primary || []) !== JSON.stringify(p); });
  const elas = R.elas.filter(id => { const l = L0(id); return l && l.cat !== 'elas'; });
  const ins = Object.entries(R.ins).filter(([id]) => { const l = L0(id), cur = String((l || {}).instructions || '').trim(); return l && (!cur || (R.insOld && R.insOld[id] === cur)); });
  const names = new Set(db.library.map(l => lrN(l.name)));
  const add = R.new.filter(n => !has(n[0]) && !names.has(lrN(n[1])));
  return {del, ren, mus, elas, ins, add, total: del.length + ren.length + mus.length + elas.length + ins.length + add.length};
}
function libRevApply(){
  const P = libRevPlan(), L0 = id => db.library.find(l => l.id === id); let moved = 0;
  P.del.forEach(({a, b}) => { const x = L0(a), k = L0(b); if (!x || !k) return;
    const r = libRefs(a); if (r.f || r.h){ libReplace(a, b); moved++; }
    if (!k.video && x.video) k.video = x.video; if (!String(k.instructions || '').trim() && x.instructions) k.instructions = x.instructions;
    db.library = db.library.filter(l => l.id !== a); });
  P.ren.forEach(([id, [, n]]) => { const l = L0(id); if (l) l.name = n; });
  P.mus.forEach(([id, [p, s]]) => { const l = L0(id); if (l){ l.primary = p.slice(); l.secondary = s.slice(); } });
  P.elas.forEach(id => { const l = L0(id); if (l) l.cat = 'elas'; });
  P.ins.forEach(([id, txt]) => { const l = L0(id); if (l) l.instructions = txt; });
  P.add.forEach(([id, name, pri, sec, ins, cat, meas]) => { const l = {id, name, primary: pri.slice(), secondary: sec.slice(), instructions: ins, video: '', custom: true, cat: cat || 'musc'}; if (meas === 'tempo') l.defMeas = 'tempo'; db.library.push(l); });
  save(); return {P, moved};
}
function libRevHTML(){
  if (!isP()) return '';
  const P = libRevPlan(); if (!P.total) return '';
  const nm = id => esc((db.library.find(l => l.id === id) || {}).name || id);
  const li = (t, arr) => arr.length ? `<li><b>${t}</b><span>${arr.join(' · ')}</span></li>` : '';
  return `<details class="librev card"><summary><span><b>Revisão da biblioteca</b><small>${P.del.length ? P.del.length + ' repetidos · ' : ''}${P.ren.length ? P.ren.length + ' nomes · ' : ''}${P.add.length ? P.add.length + ' novos' : ''}${P.elas.length ? ' · grupo Elástico e miniband' : ''}</small></span></summary>
    <ul class="lrlist">
      ${li('Apagar ou juntar (o histórico passa para o que fica)', P.del.map(d => nm(d.a) + ' → ' + nm(d.b) + (d.used ? ' <em>(em uso: junta)</em>' : '')))}
      ${li('Renomear', P.ren.map(([id, [, n]]) => nm(id) + ' → ' + esc(n)))}
      ${li('Corrigir músculos', P.mus.map(([id]) => nm(id)))}
      ${li('Passar para Elástico e miniband', P.elas.map(nm))}
      ${li('Escrever orientação', P.ins.map(([id]) => nm(id)))}
      ${li('Acrescentar', P.add.map(n => esc(n[1])))}
    </ul>
    <p class="hint">Fichas, cargas e histórico dos alunos são mantidos. Antes de aplicar, baixe um backup em Ajustes por segurança.</p>
    <button type="button" class="btn block" data-act="librev-go">Aplicar revisão da biblioteca</button></details>`;
}
function libUpgrade(){
  const v0 = db.settings.libVer || 0;
  if (v0 >= LIB_V) return false;
  catUpgrade();
  if (v0 >= 4){ db.settings.libVer = LIB_V; return true; }
  if (v0 >= 3){ metUpgrade(); db.settings.libVer = LIB_V; return true; }
  metUpgrade();
  const RENAME = {'afundo-reverso': ['Afundo reverso com halteres', 'Recuo com halteres']};
  db.library.forEach(l => { const r = RENAME[l.id]; if (r && l.name === r[0]) l.name = r[1]; });
  const ids = new Set(db.library.map(l => l.id)), names = new Set(db.library.map(l => norm(l.name)));
  seedLibrary().forEach(l => { if (!ids.has(l.id) && !names.has(norm(l.name))) db.library.push(l); });
  db.settings.libVer = LIB_V;
  return true;
}
async function openApp(hasCache){
  state.mode = isP() ? 'personal' : 'aluno';
  if (!isP()) state.stab = state.stab || 'treino';
  if (hasCache && (db.students.length || db.library.length)){ AUTH.screen = 'app'; if (!db.students.find(s => s.id === state.sid)) state.sid = db.students[0] && db.students[0].id; render(); }
  else { AUTH.screen = 'loading'; render(); }
  try { if (hasPending()) await push(); } catch(e){}
  let pulled = false;
  try { await pull(); pulled = true; setSync(hasPending() ? 'offline' : 'ok'); }
  catch(e){
    console.error('pull', e);
    if (AUTH.screen !== 'app'){ AUTH.screen = 'error'; AUTH.err = isNetErr(e) ? 'Sem internet. Conecte-se e tente de novo.' : 'Não consegui carregar os dados (' + (e.message || e) + ').'; render(); return; }
    setSync(isNetErr(e) ? 'offline' : 'error');
  }
  if (isP()){
    let seeded = false;
    if (!db.library.length){ db.library = seedLibrary(); db.settings.libVer = LIB_V; seeded = true; }
    else if (pulled && libUpgrade()) seeded = true;
    if (!db.methods.length){ db.methods = seedMethods(); seeded = true; }
    if (!db.settings.wa){ db.settings.wa = '5521984183052'; seeded = true; }
    if (seeded){ cacheWrite(); runSync(); }
  } else if (!db.students.length){ AUTH.screen = 'waiting'; render(); return; }
  AUTH.screen = 'app';
  if (!db.students.find(s => s.id === state.sid)) state.sid = db.students[0] && db.students[0].id;
  render();
}
async function logout(){
  try { await sb.auth.signOut({scope: 'local'}); } catch(e){}
  try { localStorage.removeItem(cacheKey()); } catch(e){}
  clearTimeout(SYNC.timer); clearTimeout(SYNC.retryT);
  db = emptyDb(); SYNC.synced = {}; SYNC.ver = {}; SYNC.since = {}; SYNC.fullAt = 0; AUTH.user = null; AUTH.profile = null; AUTH.screen = 'auth'; AUTH.view = 'login'; AUTH.err = AUTH.msg = '';
  state.done = null; state.sid = undefined; state.psec = 'painel'; state.pview = 'list'; state.stab = 'treino';
  setSync('ok'); render(); top();
}
function authErr(e){
  const m = String((e && e.message) || e || '');
  if (/invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.';
  if (/email not confirmed/i.test(m)) return 'Falta confirmar o e-mail. Abra o link que enviamos (veja também o spam) e depois entre.';
  if (/already registered|already been registered/i.test(m)) return 'Esse e-mail já tem conta. Toque em "Entrar" ou em "Esqueci minha senha".';
  if (/rate limit|security purposes|too many/i.test(m)) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
  if (/password/i.test(m) && /least|short|weak/i.test(m)) return 'A senha precisa ter pelo menos 8 caracteres.';
  if (/same.*password|different from the old/i.test(m)) return 'A nova senha precisa ser diferente da anterior.';
  if (isNetErr(e)) return 'Sem conexão com a internet.';
  return 'Não deu certo: ' + m;
}
const ICON_EYE = '<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/></svg>';
function pwField(id, label, auto){ return `<label>${label}<span class="pw"><input id="${id}" type="password" autocomplete="${auto}" minlength="8" required><button type="button" class="pwtog" data-act="pw-toggle" data-v="${id}" aria-label="Mostrar senha">${ICON_EYE}</button></span></label>`; }
function authView(){
  const band = `<header class="band authband"><div class="wrap"><img class="logo logo-w" src="${LOGO}" alt="Jau Training, Online Strength Coaching" width="560" height="406"><img class="logo logo-k" src="${LOGO_K}" alt="" aria-hidden="true" width="560" height="406"></div></header>`;
  const err = AUTH.err ? `<p class="autherr" role="alert">${esc(AUTH.err)}</p>` : '';
  const msg = AUTH.msg ? `<p class="authmsg" role="status">${esc(AUTH.msg)}</p>` : '';
  const out = AUTH.user ? `<button type="button" class="linkbtn" data-act="logout">Sair desta conta</button>` : '';
  const wrap = inner => band + `<main class="wrap auth">${inner}</main>`;
  if (AUTH.screen === 'loading') return band + `<main class="wrap skel" aria-busy="true" aria-label="Carregando seus treinos"><div class="sk sk-t"></div><div class="sk sk-h"></div><div class="sk-row">${'<div class="sk"></div>'.repeat(7)}</div><div class="sk sk-c"></div><div class="sk sk-c tall"></div><div class="sk sk-c"></div></main>`;
  if (AUTH.screen === 'error') return wrap(`<section class="card authcard"><h2>Não deu pra abrir</h2><p>${esc(AUTH.err)}</p><button class="btn block" type="button" data-act="auth-retry">Tentar de novo</button>${out}</section>`);
  if (AUTH.screen === 'waiting' && ANF.open) return wrap(anamForm());
  if (AUTH.screen === 'waiting') return wrap(`<section class="card authcard"><p class="eyebrow">Conta criada</p><h2>Falta só o seu personal liberar</h2>
    <p>Você entrou com <b>${esc(AUTH.user && AUTH.user.email)}</b>. Assim que o Jau cadastrar este e-mail na sua ficha, ela aparece aqui.</p>
    <p class="muted small">Se você passou outro e-mail pra ele, avise ou entre com o e-mail certo.</p>
    ${waitingAnam()}<button class="btn block ghost" type="button" data-act="auth-retry">Atualizar</button>${out}</section>`);
  if (AUTH.screen === 'consent') return wrap(`<section class="card authcard consent"><p class="eyebrow">Antes de começar</p><h2>Seus dados no Jau Training</h2>
    <p>Para montar e acompanhar o seu treino, o app guarda o seu nome e e-mail, a sua ficha, as cargas e repetições que você registra, as observações que você escreve nos exercícios e a frequência dos treinos.</p>
    <ul class="clist">
      <li><b>Quem vê:</b> só você e o seu personal. Os dados não são vendidos nem compartilhados com terceiros.</li>
      <li><b>Onde ficam:</b> num banco de dados protegido por senha (Supabase), com servidor em São Paulo.</li>
      <li><b>Seus direitos:</b> você pode pedir uma cópia, a correção ou a exclusão dos seus dados, e retirar esta autorização quando quiser, direto com o seu personal.</li>
      <li><b>Fase de testes:</b> o app ainda está sendo testado e pode mudar.</li>
    </ul>${err}
    <form id="f-consent" class="authform">
      <label class="ck"><input type="checkbox" id="c-terms" required><span>Li e aceito os termos de uso e a política de privacidade acima.</span></label>
      <label class="ck"><input type="checkbox" id="c-health" required><span>Autorizo o uso dos meus dados de saúde e treino (cargas, frequência e observações sobre dores ou desconfortos) para a prescrição e o acompanhamento do meu treino.</span></label>
      <button class="btn block" type="submit" ${AUTH.busy ? 'disabled' : ''}>Começar</button>
    </form>${out}</section>`);
  const v = AUTH.view, busy = AUTH.busy ? 'disabled' : '';
  if (v === 'signup') return wrap(`<section class="card authcard"><p class="eyebrow">Primeiro acesso</p><h2>Criar sua conta</h2>
    <p class="muted small">Use o mesmo e-mail que você passou pro seu personal. É por ele que a sua ficha aparece.</p>${err}${msg}
    <form id="f-signup" class="form authform">
      <label>Seu nome<input id="a-name" autocomplete="name" required></label>
      <label>E-mail<input id="a-email" type="email" autocomplete="email" inputmode="email" required></label>
      ${pwField('a-pass', 'Crie uma senha <span class="hint">Mínimo de 8 caracteres.</span>', 'new-password')}
      <button class="btn block" type="submit" ${busy}>${AUTH.busy ? 'Criando…' : 'Criar conta'}</button>
    </form>
    <p class="authalt">Já tem conta? <button type="button" class="linkbtn" data-act="auth-view" data-v="login">Entrar</button></p></section>`);
  if (v === 'sent') return wrap(`<section class="card authcard"><p class="eyebrow">Quase lá</p><h2>Confirme o seu e-mail</h2>
    <p>Enviamos um link para <b>${esc(AUTH.sentTo || '')}</b>. Abra o e-mail (olhe também o spam e as promoções) e toque no link. Você volta pra cá já com a conta ativa.</p>
    <button class="btn block quiet" type="button" data-act="auth-view" data-v="login">Voltar para entrar</button></section>`);
  if (v === 'forgot') return wrap(`<section class="card authcard"><p class="eyebrow">Recuperar acesso</p><h2>Esqueci minha senha</h2>
    <p class="muted small">Digite o seu e-mail. Enviamos um link para você criar uma senha nova.</p>${err}${msg}
    <form id="f-forgot" class="form authform"><label>E-mail<input id="a-email" type="email" autocomplete="email" inputmode="email" required></label>
      <button class="btn block" type="submit" ${busy}>${AUTH.busy ? 'Enviando…' : 'Enviar link'}</button></form>
    <p class="authalt"><button type="button" class="linkbtn" data-act="auth-view" data-v="login">Voltar para entrar</button></p></section>`);
  if (v === 'recovery') return wrap(`<section class="card authcard"><p class="eyebrow">Recuperar acesso</p><h2>Crie uma senha nova</h2>${err}${msg}
    ${AUTH.user ? `<form id="f-recovery" class="form authform">${pwField('a-pass', 'Nova senha <span class="hint">Mínimo de 8 caracteres.</span>', 'new-password')}
      <button class="btn block" type="submit" ${busy}>${AUTH.busy ? 'Salvando…' : 'Salvar nova senha'}</button></form>`
      : `<p>Este link expirou ou já foi usado. Peça um novo.</p><button class="btn block" type="button" data-act="auth-view" data-v="forgot">Pedir novo link</button>`}</section>`);
  return wrap(`<section class="card authcard"><p class="eyebrow">Bem-vindo</p><h2>Entrar</h2>${err}${msg}
    <form id="f-login" class="form authform">
      <label>E-mail<input id="a-email" type="email" autocomplete="email" inputmode="email" required></label>
      ${pwField('a-pass', 'Senha', 'current-password')}
      <button class="btn block" type="submit" ${busy}>${AUTH.busy ? 'Entrando…' : 'Entrar'}</button>
    </form>
    <p class="authalt"><button type="button" class="linkbtn" data-act="auth-view" data-v="forgot">Esqueci minha senha</button></p>
    <p class="authalt">Primeiro acesso? <button type="button" class="linkbtn" data-act="auth-view" data-v="signup">Criar conta</button></p></section>`);
}
function authBusy(on){ AUTH.busy = on; const f = document.querySelector('.authform'); if (f) f.querySelectorAll('button[type=submit]').forEach(b => b.disabled = on); }
document.addEventListener('submit', async e => {
  const id = e.target.id;
  if (!['f-login', 'f-signup', 'f-forgot', 'f-recovery', 'f-consent'].includes(id)) return;
  e.preventDefault();
  if (AUTH.busy || !sb) return;
  const val = x => { const el = document.getElementById(x); return el ? el.value.trim() : ''; };
  const email = val('a-email').toLowerCase(), pass = (document.getElementById('a-pass') || {}).value || '';
  if ((id === 'f-signup' || id === 'f-recovery') && pass.length < 8){ AUTH.err = 'A senha precisa ter pelo menos 8 caracteres.'; render(); return; }
  AUTH.err = AUTH.msg = ''; authBusy(true);
  try {
    if (id === 'f-login'){
      const {data, error} = await sb.auth.signInWithPassword({email, password: pass});
      if (error) throw error;
      AUTH.busy = false; await enter(data.user); return;
    }
    if (id === 'f-signup'){
      const {data, error} = await sb.auth.signUp({email, password: pass, options: {emailRedirectTo: APP_URL, data: {name: val('a-name')}}});
      if (error) throw error;
      if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) throw new Error('already registered');
      AUTH.busy = false;
      if (data.session){ await enter(data.user); return; }
      AUTH.sentTo = email; AUTH.view = 'sent'; render(); return;
    }
    if (id === 'f-forgot'){
      const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo: APP_URL});
      if (error) throw error;
      AUTH.msg = 'Pronto! Se existir uma conta com esse e-mail, o link chega em instantes. Olhe também o spam.';
    }
    if (id === 'f-recovery'){
      const {data, error} = await sb.auth.updateUser({password: pass});
      if (error) throw error;
      history.replaceState(null, '', location.pathname + location.search);
      AUTH.busy = false; AUTH.view = 'login'; toast('Senha nova salva.'); await enter(data.user || AUTH.user); return;
    }
    if (id === 'f-consent'){
      if (!document.getElementById('c-terms').checked || !document.getElementById('c-health').checked){ AUTH.err = 'Marque as duas autorizações para continuar.'; AUTH.busy = false; render(); return; }
      const now = new Date().toISOString();
      const {error} = await sb.from('profiles').update({consent_terms_at: now, consent_health_at: now, consent_version: CONSENT_VERSION}).eq('id', AUTH.user.id);
      if (error) throw error;
      Object.assign(AUTH.profile, {consent_terms_at: now, consent_health_at: now, consent_version: CONSENT_VERSION});
      AUTH.busy = false; await openApp(false); return;
    }
  } catch(err){ AUTH.err = authErr(err); }
  AUTH.busy = false; render();
});

/* ---------- convite e conta ---------- */
function accessHTML(s){
  if (s.userId) return '<span class="acc ok">App ativo</span>';
  if (s.email) return `<span class="acc wait">Convite pendente</span><button type="button" class="linkbtn small" data-act="invite" data-v="${s.id}">Enviar convite</button>`;
  return '<span class="acc none">Sem e-mail de acesso</span>';
}
function inviteMsg(s){
  const first = s.name.trim().split(' ')[0];
  return `Oi, ${first}! Seu treino agora está no app da Jau Training. 🐆\n\n1. Abra: ${APP_URL}\n2. Toque em "Criar conta" e use este e-mail: ${s.email}\n3. Confirme no link que chega no seu e-mail (olhe o spam também)\n4. Para abrir como app:\n• no iPhone, Abra o link no Safari > Vá em Compartilhar > Adicionar à Tela de Início.\n• no Android, Abra o link no Chrome > Toque no menu ⋮ > Instalar app.\n\nQualquer dúvida, me chama! 🫶🏾`;
}
async function shareText(text, okMsg){
  try { if (navigator.share && matchMedia('(pointer:coarse)').matches){ await navigator.share({text}); return; } } catch(e){ if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast(okMsg); }
  catch(e){ window.prompt('Copie a mensagem:', text); }
}
function accountHTML(){
  return AUTH.user ? `<div class="acct"><span class="muted small">Conectado como <b>${esc(AUTH.user.email)}</b></span><button class="icon" type="button" data-act="logout">Sair</button></div>` : '';
}

/* ---------- helpers ---------- */
const stu0 = () => db.students.find(s => s.id === state.sid) || db.students[0];
const stu = () => { const s = stu0(); return s && state.edNext && s.next && state.pview === 'edit' ? nextProxy(s) : s; };
const lib = id => db.library.find(l => l.id === id) || {id, name:'Exercício removido', primary:[], secondary:[], instructions:'', video:''};
const meth = id => db.methods.find(m => m.id === id) || db.methods[0];
const draftKey = () => state.sid + '|' + state.day;
const draft = () => (db.drafts[draftKey()] = db.drafts[draftKey()] || {});
function drEx(exId){ const d = draft(); d[exId] = d[exId] || {sets:{}, comment:''}; if (!d[exId].sets) d[exId].sets = {}; return d[exId]; }
function targets(ex){ return (ex.series && ex.series.length ? ex.series : [{type:'trab', reps:''}]).map(s => s.reps); }

const THEME_KEY = 'jau-tema';
function themeGet(){ try { return localStorage.getItem(THEME_KEY) || 'auto'; } catch(e){ return 'auto'; } }
function themeApply(v){ const r = document.documentElement, mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null; themeApply._v = v; r.dataset.theme = (v === 'light' || v === 'dark') ? v : (mq && !mq.matches ? 'light' : 'dark'); if (mq && !themeApply._l){ themeApply._l = 1; const h = () => themeApply(themeApply._v); mq.addEventListener ? mq.addEventListener('change', h) : mq.addListener(h); } }
themeApply(themeGet());
function themeHTML(){ const v = themeGet();
  return `<section class="card themecard"><p class="eyebrow">Aparência</p><div class="seg" role="group" aria-label="Tema do app">${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(([k, l]) => `<button type="button" data-act="theme" data-v="${k}" aria-pressed="${v === k}">${l}</button>`).join('')}</div><p class="muted small">Automático segue o modo claro ou escuro do seu celular. A escolha fica salva neste aparelho.</p></section>`; }

function mobEditor(d){
  const pk = state.picker, list = d.mob || [];
  return `<section class="card mobed form"><div class="mobhd"><div><p class="eyebrow">Mobilidade</p><b>Antes dos exercícios</b></div><span class="hint">O aluno vê em cards que passam para o lado e só marca como feito.</span></div>
    ${list.map((m, i) => { const l = lib(m.lib); return `<div class="mobrow"><span class="num">${i + 1}</span>
      <span class="nm">${esc(l.name)}<small>${videoUrl(l) ? '<span class="vok">Vídeo ✓</span>' : `<button type="button" class="linkbtn small" data-act="go-lib" data-v="${l.id}">Adicionar vídeo</button>`}</small></span>
      <span class="macts"><button type="button" class="icon" data-act="mob-up" data-v="${m.id}" ${i === 0 ? 'disabled' : ''} aria-label="Subir ${esc(l.name)}">↑</button><button type="button" class="icon" data-act="mob-del" data-v="${m.id}" aria-label="Remover ${esc(l.name)}">✕</button></span>
      <div class="mobf"><label>Séries<input id="mb-s-${m.id}" inputmode="numeric" data-mob="${m.id}" data-mbf="sets" value="${esc(m.sets || '')}"></label>
      <label>${m.meas === 'tempo' ? 'Segundos' : 'Reps'}<input id="mb-r-${m.id}" data-mob="${m.id}" data-mbf="reps" value="${esc(m.reps || '')}" placeholder="${m.meas === 'tempo' ? '30' : '10'}"></label>
      <label>Medida<select id="mb-m-${m.id}" data-mob="${m.id}" data-mbf="meas"><option value="reps" ${m.meas !== 'tempo' ? 'selected' : ''}>Séries × reps</option><option value="tempo" ${m.meas === 'tempo' ? 'selected' : ''}>Séries × tempo</option></select></label></div></div>`; }).join('')}
    ${pk && pk.target === 'mob' ? pickerHTML('Adicionar mobilidade') : `<button class="icon" type="button" data-act="pick-open" data-v="mob">+ Adicionar mobilidade</button>`}
  </section>`;
}
function mobHTML(d){
  const list = (d.mob || []).filter(m => m && m.lib); if (!list.length) return '';
  const dr = db.drafts[draftKey()] || {}, done = list.filter(m => dr['mob:' + m.id]).length;
  return `<section class="mobsec" aria-label="Mobilidade"><div class="mobtop"><div><p class="eyebrow">Mobilidade</p><b>${done} de ${list.length} ${list.length === 1 ? 'feito' : 'feitos'}</b></div>${list.length > 1 ? '<span class="muted small">Arraste para o lado →</span>' : ''}</div>
    <div class="mobcar" id="mobcar">${list.map((m, i) => { const l = lib(m.lib), ok = !!dr['mob:' + m.id], u = videoUrl(l);
      const vid = u ? (ytId(l.video) ? `<button type="button" class="vcard" data-act="vid-open" data-v="${esc(l.id)}"><span class="thumb">${ICON_PLAY}</span><span class="vtxt"><b>Ver execução</b><span>abre aqui no app</span></span></button>`
          : `<a class="vcard" href="${esc(u)}" target="_blank" rel="noopener"><span class="thumb">${ICON_PLAY}</span><span class="vtxt"><b>Ver execução</b><span>abre em outra página</span></span></a>`)
        : `<span class="vcard none"><span class="thumb">${ICON_PLAY}</span><span class="vtxt"><b>Vídeo em breve</b><span>o personal ainda vai adicionar</span></span></span>`;
      const meta = (m.sets ? `${esc(m.sets)} ${String(m.sets).trim() === '1' ? 'série' : 'séries'}` : '') + (m.reps ? `${m.sets ? ' × ' : ''}${esc(m.reps)}${m.meas === 'tempo' ? ' s' : ' reps'}` : '');
      return `<article class="mobcard ${ok ? 'done' : ''}" id="mob-${m.id}"><div class="mobh"><span class="num ${ok ? 'ok' : ''}">${ok ? ICON_CHECK : i + 1}</span><h3>${esc(l.name)}</h3></div>${vid}${meta ? `<p class="mobmeta">${meta}</p>` : ''}
        <button type="button" class="mobchk" data-act="mob-done" data-v="${m.id}" aria-pressed="${ok}">${ICON_CHECK}<span>${ok ? 'Feito' : 'Marcar como feito'}</span></button></article>`; }).join('')}</div></section>`;
}

const CATS = [['musc', 'Musculação'], ['mob', 'Mobilidade'], ['elas', 'Elástico e miniband']];
const catOf = l => l && (l.cat === 'mob' || l.cat === 'elas') ? l.cat : 'musc';
// os de elástico aparecem tanto na escolha da parte principal quanto na da mobilidade
function pickCat(list, q){ const pc = state.picker && state.picker.target === 'mob' ? 'mob' : 'musc', c = list.filter(l => catOf(l) === pc || catOf(l) === 'elas'); return q && !c.length ? list : c; }
function libCats(){ const n = k => db.library.filter(l => !k || catOf(l) === k).length;
  return `<div class="seg libcats" role="group" aria-label="Categoria">${[['', 'Todos'], ...CATS].map(([k, l]) => `<button type="button" data-act="libc" data-v="${k}" aria-pressed="${(state.libC || '') === k}">${k === 'elas' ? 'Elástico' : l}<small>${n(k)}</small></button>`).join('')}</div>`; }
function catUpgrade(){ let ch = false; db.library.forEach(l => { if (l.cat !== 'mob' && l.cat !== 'musc' && l.cat !== 'elas'){ l.cat = /^mob-/.test(l.id) ? 'mob' : 'musc'; ch = true; } }); return ch; }

function exLibEditor(ex){
  if (!state.exLib || state.exLib.split(':')[0] !== ex.id) return '';
  const k = +state.exLib.split(':')[1], id = ex.items[k]; if (!id) return '';
  const l = lib(id), prev = state.libOpen; state.libOpen = l.id; const h = libItem(l); state.libOpen = prev;
  const a = h.indexOf('<div class="libed">'), body = a > -1 ? h.slice(a, h.lastIndexOf('</article>')) : '';
  const u = usage(l.id);
  return `<div class="exlibed"><div class="exlibhd"><div><p class="eyebrow">Editando na biblioteca</p><b>${esc(l.name)}</b></div><button type="button" class="btn sm" data-act="exlib-close">Concluir</button></div>
    <p class="hint">${u > 1 ? `Este exercício está em ${u} fichas: a mudança vale para todas. Para mudar só nesta ficha, use Copiar.` : 'A mudança fica salva na biblioteca.'}</p>${body}</div>`;
}

const ICON_CLOCK = '<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="13" r="8" stroke="currentColor" stroke-width="2"/><path d="M12 9v4l2.5 2M9.5 2.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const clk = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); };
const durTxt = s => { const m = Math.max(1, Math.round(s / 60)); return m >= 60 ? Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0') : m + ' min'; };
const wElapsed = () => { const m = (db.draftMeta || {})[draftKey()]; return m ? Math.max(0, Math.floor((Date.now() - m) / 1000)) : 0; };
function wclockHTML(){ const s = wElapsed(); return `<span class="wclock ${s >= 3600 ? 'long' : ''}" id="wclock" title="Tempo de treino">${ICON_CLOCK}<span>${clk(s)}</span></span>`; }
setInterval(() => { const e = document.getElementById('wclock'); if (!e) return; const s = wElapsed(); e.lastChild.textContent = clk(s); e.classList.toggle('long', s >= 3600); }, 1000);
const day0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const daysTo = iso => Math.round((new Date(iso + 'T12:00') - new Date(isoToday() + 'T12:00')) / 864e5);
function panInfo(){
  const t0 = day0(new Date()), tk = dayKeyOf(new Date());
  return db.students.map(s => {
    const fs = freqStats(s), a = alertFor(s), last = s.logs.length ? s.logs.reduce((m, l) => l.date > m.date ? l : m) : null;
    const idle = last ? Math.round((t0 - day0(last.date)) / 864e5) : null, today = !!last && dayKeyOf(new Date(last.date)) === tk;
    const p = planState(s), due = s.planDue ? daysTo(s.planDue) : null;
    const todayKey = DAYS[(new Date().getDay() + 6) % 7].k;
    const planned = isSeq(s) ? fs.plan > 0 && fs.week < fs.plan : !!(s.days[todayKey] && s.days[todayKey].ex.length);
    return {s, fs, a, last, idle, today, p, due, planned};
  });
}
const PANF = [['todos', 'Todos'], ['atencao', 'Atenção'], ['vencendo', 'Renovação'], ['semtreinar', 'Sem treinar']];
const panMatch = (x, f) => f === 'atencao' ? !!x.a : f === 'vencendo' ? (x.p === 'hoje' || x.p === 'vencido' || x.p === 'breve') : f === 'semtreinar' ? (x.idle === null || x.idle >= 7) : true;
function panList(){
  const q = norm((state.panQ || '').trim()), f = state.panF || 'todos';
  const list = panInfo().filter(x => panMatch(x, f) && (!q || norm(x.s.name).includes(q)))
    .sort((a, b) => (b.a ? 1 : 0) - (a.a ? 1 : 0) || (a.idle === null ? 1e9 : a.idle) - (b.idle === null ? 1e9 : b.idle) || a.s.name.localeCompare(b.s.name, 'pt'));
  if (!list.length) return '<p class="muted small" style="padding:8px 4px">Nenhum aluno aqui.</p>';
  return list.map(x => { const n = Math.max(x.fs.plan, x.fs.week, 1);
    const tag = x.p === 'vencido' ? '<span class="ptag red">Venceu</span>' : x.p === 'hoje' ? '<span class="ptag red">Vence hoje</span>' : x.idle !== null && x.idle >= 4 ? `<span class="ptag amber">${x.idle}d sem treinar</span>` : !x.last ? '<span class="ptag">Sem treinos</span>' : x.today ? '<span class="ptag green">Treinou hoje</span>' : (fbState(x.s) || {}).due ? '<span class="ptag">Feedback</span>' : '';
    return `<button type="button" class="pstu" data-act="pan-open" data-v="${x.s.id}"><span class="pn"><b>${esc(x.s.name)}</b><small>${esc(x.s.protocol || '')}</small></span>
      <span class="pm">${x.last ? 'Último treino ' + esc(whenTxt(x.last.date)) : 'Ainda não treinou'}${x.s.planDue ? ' · vence ' + esc(dueBR(x.s.planDue)) : ''}</span>
      <span class="pbars" title="${x.fs.week} de ${x.fs.plan} treinos nesta semana">${Array.from({length: n}, (_, i) => `<i class="${i < x.fs.week ? 'on' : ''}"></i>`).join('')}</span>${tag}</button>`; }).join('');
}
function panChart(){
  const days = Array.from({length: 14}, (_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - 13 + i); return d; });
  const by = {}; db.students.forEach(s => { const seen = new Set(); s.logs.forEach(l => { const k = dayKeyOf(new Date(l.date)); if (!seen.has(k)){ seen.add(k); by[k] = (by[k] || 0) + 1; } }); });
  const vals = days.map(d => by[dayKeyOf(d)] || 0), mx = Math.max(1, ...vals), tk = dayKeyOf(new Date());
  return `<div class="pchart" role="img" aria-label="Alunos que treinaram por dia nos últimos 14 dias">${days.map((d, i) => { const v = vals[i], isT = dayKeyOf(d) === tk;
    return `<div class="pcol ${isT ? 'today' : ''}"><span class="pv">${v || ''}</span><span class="pbar"><i style="height:${Math.round(v / mx * 100)}%"></i></span><span class="pl ${i % 2 === 1 && !isT ? 'odd' : ''}">${isT ? 'Hoje' : String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0')}</span></div>`; }).join('')}</div>`;
}
function panDue(){
  const list = db.students.filter(s => s.planDue).map(s => ({s, d: daysTo(s.planDue)})).sort((a, b) => a.d - b.d);
  if (!list.length) return '<p class="muted small">Nenhum vencimento cadastrado. Coloque a data em Editar ficha › Dados do aluno.</p>';
  return `<table class="ptable"><thead><tr><th>Aluno</th><th>Vence</th><th>Situação</th></tr></thead><tbody>${list.map(({s, d}) => `<tr data-act="pan-open" data-v="${s.id}"><td><b>${esc(s.name)}</b></td><td>${esc(dueBR(s.planDue))}</td>
    <td><span class="pdue ${d < 0 || d === 0 ? 'red' : d <= 5 ? 'amber' : ''}">${d < 0 ? 'Venceu há ' + (-d) + (d === -1 ? ' dia' : ' dias') : d === 0 ? 'Vence hoje' : 'Faltam ' + d + (d === 1 ? ' dia' : ' dias')}</span></td></tr>`).join('')}</tbody></table>`;
}
function panFeed(){
  const items = allLogs().slice(0, 14);
  if (!items.length) return '<p class="muted small">Os treinos finalizados pelos alunos aparecem aqui.</p>';
  return items.map(({st, l}) => { const nc = l.entries.filter(e => e.comment).length + (l.cardioCmt ? 1 : 0) + (l.effortMsg ? 1 : 0);
    return `<button type="button" class="pact ${isSeen(l) ? '' : 'unread'}" data-act="feed-open" data-v="${st.id}" data-log="${l.id}"><span class="pai">${ICON_CHECK}</span>
      <span class="pat"><b>${esc(st.name)}</b><small>Terminou ${esc(l.title || 'o treino')}${l.dur ? ' · ' + durTxt(l.dur) : ''}${l.effort ? ' · esforço ' + effTxt(l.effort).toLowerCase() : ''}${nc ? ' · ' + nc + (nc === 1 ? ' observação' : ' observações') : ''}</small></span>
      <span class="paw">${esc(whenTxt(l.date))}</span></button>`; }).join('');
}
/* ---------- UX bloco 2 ---------- */
function panPend(){
  const top = [asmNewHTML(), attentionHTML()].join('');
  return `<div class="pl1">${top.replace(/\s/g, '') ? top : '<section class="card pempty"><p class="eyebrow">Precisam de atenção</p><b>Tudo em dia</b><span class="small muted">Sem anamneses novas nem alunos sumidos.</span></section>'}</div><div class="pl2">${fbHTML()}</div>`;
}
function bkDueNow(){ try { const t = bkLast(); return !t || (Date.now() - t) / 864e5 >= 30; } catch(e){ return false; } }
function exSum(ex){
  const w = ex.series.filter(x => x.type === 'trab'), n = (w.length || ex.series.length), r = ((w[0] || ex.series[0] || {}).reps || '').trim();
  let m = ''; try { m = ex.method !== 'normal' ? meth(ex.method).name : ''; } catch(e){}
  return [n + (n === 1 ? ' série' : ' séries'), r, m, ex.rest].filter(Boolean).join(' · ');
}
// ===== Painel do personal (v2): o que fazer hoje no topo, números, listas curtas com a ação ao lado =====
const isoOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dPlus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const wkBR = d => ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][d.getDay()] + ', ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
// troca de protocolo: todo mês no DIA do vencimento do plano (vale para mensal, trimestral, semestral...),
// ajustada para segunda: seg = no dia; ter = segunda anterior; qua a dom = segunda seguinte
function trocaMon(d){ const w = d.getDay(), add = {1: 0, 2: -1, 0: 1, 3: 5, 4: 4, 5: 3, 6: 2}[w]; return dPlus(d, add); }
function lastProtoChange(s){ const a = [s.protoStart || ''].concat((s.protos || []).map(p => p.to || '')).filter(Boolean).sort(); return a.length ? a[a.length - 1].slice(0, 10) : ''; }
const TROCA_ANTES = 5;
function trocaInfo(s, today){
  if (!s.planDue) return null;
  const day = +s.planDue.slice(8, 10); if (!day) return null;
  const t0 = new Date(today || new Date()); t0.setHours(12, 0, 0, 0);
  const last = lastProtoChange(s), nextStart = s.next && s.next.start ? s.next.start.slice(0, 10) : '';
  const delivered = T => { const lim = isoOf(dPlus(T, -10)); return (last && last >= lim) || (nextStart && nextStart >= lim); };
  // mês passado (atrasada), este mês e o próximo
  for (let k = -1; k <= 1; k++){
    const m = new Date(t0.getFullYear(), t0.getMonth() + k, 1, 12), dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const T = trocaMon(new Date(m.getFullYear(), m.getMonth(), Math.min(day, dim), 12));
    const dd = Math.round((T - t0) / 864e5);
    // sem histórico de troca no app (aluno novo ou ficha anterior ao recurso): não acusa atraso, só as próximas
    if (dd < -31 || delivered(T) || (dd < 0 && !last && !nextStart)) continue;
    if (dd > TROCA_ANTES) return null;
    return {T, dd, vencido: daysTo(s.planDue) < 0};
  }
  return null;
}
const trocaChip = x => x.dd < 0 ? `<span class="pdue red">Atrasada ${-x.dd} ${x.dd === -1 ? 'dia' : 'dias'}</span>` : x.dd === 0 ? '<span class="pdue red">Hoje</span>' : `<span class="pdue amber">Em ${x.dd} ${x.dd === 1 ? 'dia' : 'dias'}</span>`;
const initials = n => String(n || '?').trim().split(/\s+/).filter(Boolean).map((p, i, a) => i === 0 || i === a.length - 1 ? p[0] : '').join('').toUpperCase().slice(0, 2);
function renewMsg(s){ const f = s.name.split(' ')[0], d = daysTo(s.planDue);
  return d < 0 ? `Oi, ${f}! Tudo certo? Seu plano venceu dia ${dueBR(s.planDue)}. Bora renovar pra gente seguir com os treinos? Qualquer dúvida, me chama! 💪`
    : `Oi, ${f}! Tudo certo? Passando pra lembrar que seu plano vence ${d === 0 ? 'hoje' : 'dia ' + dueBR(s.planDue)}. Bora renovar pra gente seguir evoluindo? 💪`; }
// gráfico de linha do painel: os dados vão no HTML e o desenho é feito na largura real do card (letras sempre do mesmo tamanho)
function panLine(){
  const days = Array.from({length: 14}, (_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - 13 + i); return d; });
  const by = {}; db.students.forEach(s => { const seen = new Set(); s.logs.forEach(l => { if (l.cardioOnly) return; const k = dayKeyOf(new Date(l.date)); if (!seen.has(k)){ seen.add(k); by[k] = (by[k] || 0) + 1; } }); });
  const data = days.map((d, i) => [i === 13 ? 'Hoje' : String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'), by[dayKeyOf(d)] || 0]);
  return `<div class="plinebox" data-pline='${esc(JSON.stringify(data))}' role="img" aria-label="Alunos que treinaram por dia nos últimos 14 dias"></div>`;
}
function drawPLine(el){
  let data; try { data = JSON.parse(el.dataset.pline); } catch(e){ return; }
  const W = Math.max(260, el.clientWidth || 320), H = W > 560 ? 230 : 180, pl = 26, pr = 14, pt = 24, pb = 26, n = data.length;
  const v = data.map(x => x[1]), mx = Math.max(2, ...v), x = i => pl + i * (W - pl - pr) / (n - 1), y = k => pt + (1 - k / mx) * (H - pt - pb);
  const step = mx <= 4 ? 1 : mx <= 10 ? 2 : 5, every = W > 560 ? 1 : 2; let g = '';
  for (let k = 0; k <= mx; k += step) g += `<line x1="${pl}" x2="${W - pr}" y1="${y(k)}" y2="${y(k)}" stroke="var(--line)"/><text x="${pl - 8}" y="${y(k) + 4}" text-anchor="end">${k}</text>`;
  const d = v.map((k, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(k).toFixed(1)).join(' ');
  g += `<path d="${d} L${x(n - 1)} ${y(0)} L${x(0)} ${y(0)} Z" fill="var(--accent)" opacity=".1"/><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
  v.forEach((k, i) => { const last = i === n - 1; g += `<circle cx="${x(i)}" cy="${y(k)}" r="${last ? 5 : 3.6}" fill="var(--accent)" stroke="var(--surface)" stroke-width="2"/>${k ? `<text class="pv" x="${x(i)}" y="${y(k) - 10}" text-anchor="middle">${k}</text>` : ''}`;
    if ((n - 1 - i) % every === 0) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" ${last ? 'class="hj"' : ''}>${data[i][0]}</text>`; });
  el.innerHTML = `<svg class="pline" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
}
function panelView(){
  const info = panInfo(), today = new Date();
  const done = info.filter(x => x.today), wait = info.filter(x => !x.today && x.planned), planned = done.length + wait.length;
  const trocas = db.students.map(s => ({s, x: trocaInfo(s, today)})).filter(o => o.x).sort((a, b) => a.x.dd - b.x.dd);
  const renov = db.students.filter(s => s.planDue).map(s => ({s, d: daysTo(s.planDue)})).filter(o => o.d <= 7 && o.d >= -30).sort((a, b) => a.d - b.d);
  const allDue = db.students.filter(s => s.planDue).map(s => ({s, d: daysTo(s.planDue)})).sort((a, b) => a.d - b.d);
  const attn = db.students.map(s => ({s, a: alertFor(s)})).filter(o => o.a).sort((p, q) => ({high: 0, mid: 1, info: 2}[p.a.lvl] - {high: 0, mid: 1, info: 2}[q.a.lvl]));
  const noDue = db.students.filter(s => !s.planDue).length;
  const h = today.getHours(), hi = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const me = ((typeof AUTH !== 'undefined' && AUTH.profile && AUTH.profile.name) || 'Jau').split(' ')[0];
  // faixa de destaque: só o mais urgente
  const late = trocas.filter(o => o.x.dd < 0), now0 = trocas.filter(o => o.x.dd === 0), r1 = renov.find(o => o.d === 0), a1 = attn.find(o => o.a.lvl === 'high');
  const grp = late.length ? late : now0;
  const names = l => { const f = l.map(o => o.s.name.split(' ')[0]); return f.length <= 3 ? f.join(', ').replace(/, ([^,]*)$/, ' e $1') : f.slice(0, 3).join(', ') + ' e mais ' + (f.length - 3); };
  const dts = l => { const u = [...new Set(l.map(o => isoOf(o.x.T)))].sort(); return u.length === 1 ? wkBR(l[0].x.T) : 'desde ' + wkBR(new Date(u[0] + 'T12:00')); };
  const hl = grp.length ? {t: late.length ? (late.length === 1 ? 'Temos 1 ficha atrasada' : `Temos ${late.length} fichas atrasadas`) : (now0.length === 1 ? 'Temos 1 ficha para hoje' : `Temos ${now0.length} fichas para hoje`),
      s: `Troca de protocolo ${dts(grp)} · ${esc(names(grp))}`, b: grp.length === 1 ? `<button type="button" class="btn sm" data-act="p-edit" data-v="${grp[0].s.id}">Abrir ficha</button>` : `<button type="button" class="btn sm" data-act="pan-go" data-v="p-fichas">Ver as fichas</button>`}
    : r1 ? {t: `O plano de ${r1.s.name.split(' ')[0]} vence hoje`, s: 'Mande a mensagem de renovação pelo WhatsApp.', b: `<button type="button" class="btn sm" data-act="renew-msg" data-v="${r1.s.id}">Copiar mensagem</button>`}
    : null;
  // segundo aviso, mais discreto: quem precisa de atenção (a lista fica no fim da página)
  const hl2 = attn.length ? {t: attn.length === 1 ? 'Temos 1 aluno que precisa de atenção' : `Temos ${attn.length} alunos que precisam de atenção`, s: esc(names(attn))} : null;
  const pbox = (k, n, l, sub, go) => `<button type="button" class="albox ${k}" data-act="pan-go" data-v="${go}"><b>${n}</b><span>${l}</span><small>${sub}</small></button>`;
  const kpi = (n, l, go, hot) => `<button type="button" class="pkpi ${hot && n ? 'hot' : ''}" data-act="pan-go" data-v="${go}"><b>${n}</b><span>${l}</span></button>`;
  const row = (s, sub, chip, act, lv) => `<div class="prow attn-row"><span class="pav ${lv || ''}" aria-hidden="true">${esc(initials(s.name))}</span><div class="pwho"><button type="button" class="pwhob" data-act="pan-open" data-v="${s.id}"><b>${esc(s.name)}</b><small>${sub}</small></button><span class="ptags">${chip || ''}</span></div>${act || ''}</div>`;
  const sec = (id, title, cnt, body, more) => `<section class="card psec2" id="${id}"><div class="phd"><p class="eyebrow">${title}</p>${cnt !== '' ? `<span class="pcnt">${cnt}</span>` : ''}</div>${body}${more || ''}</section>`;
  const fichas = trocas.length ? trocas.map(o => row(o.s, `${esc(o.s.protocol || 'Protocolo')} · entregar até ${wkBR(o.x.T)}`, trocaChip(o.x) + (o.x.vencido ? '<span class="pdue">Plano vencido</span>' : ''), `<button type="button" class="btn sm ghost" data-act="p-edit" data-v="${o.s.id}">Abrir ficha</button>`)).join('')
    : `<p class="muted small">Nenhuma ficha para entregar nos próximos ${TROCA_ANTES} dias.</p>`;
  const renovList = (state.panDueAll ? allDue : renov);
  const ren = renovList.length ? renovList.map(o => row(o.s, `vence ${esc(wkBR(new Date(o.s.planDue + 'T12:00')))}`, `<span class="pdue ${o.d <= 0 ? 'red' : o.d <= 5 ? 'amber' : ''}">${o.d < 0 ? 'Venceu há ' + (-o.d) + (o.d === -1 ? ' dia' : ' dias') : o.d === 0 ? 'Vence hoje' : 'Em ' + o.d + (o.d === 1 ? ' dia' : ' dias')}</span>`, o.d <= 7 ? `<button type="button" class="btn sm ghost" data-act="renew-msg" data-v="${o.s.id}">Copiar mensagem</button>` : '')).join('')
    : '<p class="muted small">Nenhum plano vencendo nos próximos 7 dias.</p>';
  const att = attn.length ? attn.map(o => row(o.s, esc(o.a.t), '', `<button type="button" class="btn sm ghost" data-act="nudge" data-v="${o.s.id}">Copiar mensagem</button>`, 'lv-' + o.a.lvl)).join('') : '<p class="muted small">Todos em dia: ninguém há 4 dias ou mais sem treinar.</p>';
  const hoje = `${done.length ? `<div class="pchips">${done.map(x => `<button type="button" class="pchip ok" data-act="pan-open" data-v="${x.s.id}">${ICON_CHECK}${esc(x.s.name.split(' ')[0])}</button>`).join('')}</div>` : ''}
    ${wait.length ? `<p class="plabel">Ainda não treinaram</p><div class="pchips">${wait.map(x => `<button type="button" class="pchip" data-act="pan-open" data-v="${x.s.id}">${esc(x.s.name.split(' ').slice(0, 2).join(' '))}</button>`).join('')}</div>` : (done.length ? '' : '<p class="muted small">Ninguém com treino previsto para hoje.</p>')}`;
  const feed = allLogs().slice(0, 6);
  return `<main class="wrap v-painel v-painel2">
    <div class="sectionhead"><div><p class="eyebrow">Painel do personal</p><h2>${hi}, ${esc(me)}</h2><p class="muted small phi">${esc(today.toLocaleDateString('pt-BR', {weekday: 'long', day: '2-digit', month: '2-digit'}))} · ${planned ? done.length + ' de ' + planned + ' já treinaram hoje' : db.students.length + (db.students.length === 1 ? ' aluno' : ' alunos')}</p></div></div>
    ${hl ? `<section class="pdest"><div><b>${esc(hl.t)}</b><span>${hl.s}</span></div>${hl.b}</section>` : ''}
    ${hl2 ? `<section class="pdest2"><span class="pdi" aria-hidden="true">!</span><div><b>${esc(hl2.t)}</b><span>${hl2.s}</span></div><button type="button" class="btn sm ghost" data-act="pan-go" data-v="p-attn">Ver alunos</button></section>` : ''}
    ${asmNewHTML()}
    <div class="alboxes pboxes">${pbox('ativos', trocas.length, trocas.length === 1 ? 'Ficha para atualizar' : 'Fichas para atualizar', late.length ? late.length + (late.length === 1 ? ' atrasada' : ' atrasadas') : 'próximos ' + TROCA_ANTES + ' dias', 'p-fichas')}${pbox('anam', renov.length, renov.length === 1 ? 'Renovação' : 'Renovações', 'vencido ou vence em 7 dias', 'p-renov')}${pbox('renov', attn.length, 'Precisam de atenção', '4 dias ou mais sem treinar', 'p-attn')}</div>
    <div class="pduo">
      ${sec('p-hoje', 'Quem treinou hoje', planned ? done.length + '/' + planned : '', hoje, '')}
      ${sec('p-graf', 'Treinos por dia · últimos 14 dias', '', panLine(), '')}
    </div>
    <section class="card psec2"><div class="phd"><p class="eyebrow">Atividade</p><button type="button" class="linkbtn small" data-act="psec" data-v="feed">Ver tudo</button></div>
      <div class="pfeed2">${feed.length ? feed.map(({st, l}) => `<button type="button" class="pact2 ${isSeen(l) ? '' : 'unread'}" data-act="feed-open" data-v="${st.id}" data-log="${l.id}"><b>${esc(st.name.split(' ')[0])}</b><span>${esc(l.cardioOnly ? 'registrou cardio' : 'terminou ' + (l.title || 'o treino'))}</span><small>${esc(whenTxt(l.date))}</small></button>`).join('') : '<p class="muted small">Os treinos finalizados pelos alunos aparecem aqui.</p>'}</div></section>
    <div class="pstack">
        ${sec('p-fichas', 'Fichas para atualizar', trocas.length || '', fichas, noDue ? `<p class="hint">${noDue} ${noDue === 1 ? 'aluno sem' : 'alunos sem'} vencimento cadastrado ficam fora desta lista. A troca é todo mês no dia do vencimento, na segunda-feira mais próxima.</p>` : '<p class="hint">A troca é todo mês no dia do vencimento, na segunda-feira mais próxima. O aluno aparece 5 dias antes.</p>')}
        ${sec('p-renov', 'Renovações', renov.length || '', ren, allDue.length > renov.length ? `<button type="button" class="linkbtn small pmore2" data-act="pan-dueall">${state.panDueAll ? 'Mostrar só os próximos 7 dias' : 'Ver todos os vencimentos (' + allDue.length + ')'}</button>` : '')}
        ${sec('p-attn', 'Precisam de atenção', attn.length || '', att, '')}
    </div>
    ${bkDueNow() ? bkHTML() : ''}
  </main>`;
}

const EFF = [[1, 'Muito leve', 'sobrou muito', '😌', '#2FC48D'], [2, 'Leve', 'deu para fazer bem', '🙂', '#8BC34A'], [3, 'Normal', 'esforço na medida', '😐', '#F2C230'], [4, 'Pesado', 'puxado, mas fechou', '😣', '#FF8A3D'], [5, 'Exaustivo', 'no limite', '🥵', '#F0463C']];
const effOf = n => EFF.find(x => x[0] === n);
const effTxt = n => { const e = effOf(n); return e ? e[1] : ''; };
const effChip = n => { const e = effOf(n); return e ? `<span class="effchip" style="--ec:${e[4]}">${e[3]} ${e[1]}</span>` : ''; };
function effortView(st){
  const l = st.logs.find(x => x.id === state.done.logId); if (!l){ state.done.step = null; return doneView(st); }
  const sel = state.done.eff || 0;
  return `<main class="wrap v-narrow"><section class="effort">
    <p class="eyebrow">Treino concluído${l.title ? ' · ' + esc(l.title) : ''}</p><h2 class="serif">Como foi o treino?</h2>
    <p class="muted">Escolha o esforço do treino de hoje. Seu personal usa essa nota para ajustar o próximo.</p>
    <div class="efflist" role="radiogroup" aria-label="Esforço do treino">${EFF.map(([n, t, s, e, c]) => `<button type="button" class="effopt" role="radio" data-act="eff-pick" data-v="${n}" aria-checked="${sel === n}" style="--ec:${c}"><span class="effemo" aria-hidden="true">${e}</span><span class="efft"><b>${t}</b><small>${s}</small></span></button>`).join('')}</div>
    <label class="effmsg" for="eff-msg">Quer contar algo ao personal? (opcional)</label>
    <textarea id="eff-msg" rows="3" data-effmsg="1" placeholder="Ex.: senti o ombro no supino, o leg press estava ocupado...">${esc(state.done.msg || '')}</textarea>
    <p class="small muted">Ele recebe junto com a nota.</p>
    <button class="btn block" type="button" data-act="eff-save" ${sel ? '' : 'disabled'}>Salvar e ver meu resultado</button>
    <button class="linkbtn effskip" type="button" data-act="eff-skip">Agora não</button>
  </section></main>`;
}

const BK_TABLES = [['students', 'id'], ['student_private', 'student_id'], ['logs', 'id'], ['library', 'id'], ['methods', 'id'], ['settings', 'key'], ['profiles', 'id'], ['feed_seen', 'log_id'], ['pesquisa_resp', 'id']];
let jszipP = null;
function loadZip(){
  if (jszipP) return jszipP;
  jszipP = new Promise((res, rej) => { const el = document.createElement('script'); el.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    el.onload = () => window.JSZip ? res(window.JSZip) : rej(new Error('zip')); el.onerror = () => { jszipP = null; rej(new Error('zip')); }; document.head.appendChild(el); });
  return jszipP;
}
function toCSV(rows){
  const cols = [...new Set(rows.flatMap(r => Object.keys(r)))];
  const cell = v => { if (v === null || v === undefined) return ''; const s = typeof v === 'object' ? JSON.stringify(v) : String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\r\n');
}
const BK_KEY = 'jau-backup-em';
const bkLast = () => { try { return +localStorage.getItem(BK_KEY) || 0; } catch(e){ return 0; } };
function bkHTML(){
  const t = bkLast(), d = t ? Math.floor((Date.now() - t) / 864e5) : null, cloud = typeof sb !== 'undefined' && !!sb;
  return `<section class="card bkcard ${d === null || d >= 30 ? 'bkdue' : ''}"><div class="bkt"><p class="eyebrow">Backup</p>
    <b>${d === null ? 'Nenhum backup feito neste aparelho' : d === 0 ? 'Último backup: hoje' : 'Último backup: há ' + d + (d === 1 ? ' dia' : ' dias')}</b>
    <span class="small muted">${cloud ? 'Baixa as tabelas do banco em CSV, num arquivo só (.zip).' : 'Baixa uma cópia dos dados deste rascunho.'} Faça uma vez por mês e guarde no computador.</span></div>
    <button type="button" class="btn sm" data-act="bk-go">Baixar backup</button></section>`;
}
// rascunho: exporta a biblioteca com o uso de cada exercício (sem dados de aluno) para a revisão
async function libExport(){
  const use = {}; const u = id => use[id] = use[id] || {fichas: 0, historico: 0, alunos: new Set()};
  db.students.forEach(s => { Object.values(s.days || {}).forEach(d => { (d.ex || []).forEach(e => (e.items || []).concat(e.alt || []).forEach(id => { u(id).fichas++; u(id).alunos.add(s.id); })); (d.mob || []).forEach(m => { if (m && m.lib){ u(m.lib).fichas++; u(m.lib).alunos.add(s.id); } }); });
    (s.logs || []).forEach(l => (l.entries || []).forEach(e => (e.items || []).forEach(id => { u(id).historico++; u(id).alunos.add(s.id); }))); });
  const lib = db.library.map((l, i) => { const x = use[l.id] || {fichas: 0, historico: 0, alunos: new Set()}; return {ordem: i + 1, id: l.id, nome: l.name, categoria: l.cat || 'musc', principais: l.primary || [], secundarios: l.secondary || [], medida: l.defMeas || 'reps', criadoPorVoce: !!l.custom, temVideo: !!l.video, orientacao: l.instructions || '', usoFichas: x.fichas, usoHistorico: x.historico, alunosQueUsam: x.alunos.size}; });
  const out = {gerado: new Date().toISOString(), totalExercicios: lib.length, totalAlunos: db.students.length, musculos: MUSCLES, biblioteca: lib};
  const name = 'jau-biblioteca-revisao-' + isoToday() + '.json', blob = new Blob([JSON.stringify(out, null, 1)], {type: 'application/json'});
  try { const f = new File([blob], name, {type: 'application/json'}); if (navigator.canShare && navigator.canShare({files: [f]})){ await navigator.share({files: [f], title: 'Biblioteca Jau Training'}); return; } } catch(e){ if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Arquivo baixado: ' + name);
}
async function doBackup(b){
  const name = 'jau-backup-' + isoToday(), t0 = b.textContent;
  b.disabled = true; b.textContent = 'Preparando…';
  try {
    let blob, file;
    if (typeof sb !== 'undefined' && sb){
      if (typeof hasPending === 'function' && hasPending()) await runSync();
      const Z = await loadZip(), zip = new Z(), info = [];
      for (const [t, pk] of BK_TABLES){ let rows; try { rows = await fetchAll(t, pk); } catch(e){ if (t === 'pesquisa_resp') rows = []; else throw e; } zip.file(t + '.csv', toCSV(rows)); info.push(t + ': ' + rows.length + (rows.length === 1 ? ' linha' : ' linhas')); }
      zip.file('LEIA-ME.txt', 'Backup do app Jau Training\r\nGerado em ' + new Date().toLocaleString('pt-BR') + '\r\n\r\n' + info.join('\r\n') + '\r\n\r\nCada arquivo .csv é uma tabela do Supabase, no mesmo formato do "Export table as CSV".\r\n');
      blob = await zip.generateAsync({type: 'blob'}); file = name + '.zip';
    } else { blob = new Blob([JSON.stringify(db)], {type: 'application/json'}); file = name + '.json'; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    try { localStorage.setItem(BK_KEY, String(Date.now())); } catch(e){}
    toast('Backup baixado: ' + file); render();
  } catch(e){
    console.error('backup', e);
    toast(navigator.onLine === false ? 'Sem internet. O backup precisa de conexão.' : 'Não consegui gerar o backup. Tente de novo.');
    b.disabled = false; b.textContent = t0;
  }
}

const fbEvery = s => { const v = s.fbEvery === undefined || s.fbEvery === '' ? 14 : +s.fbEvery; return v > 0 ? v : 0; };
function fbState(s){
  const ev = fbEvery(s); if (!ev) return null;
  if (!s.fbLast) return {due: true, first: true, d: 0, ev};
  const next = new Date(s.fbLast + 'T12:00'); next.setDate(next.getDate() + ev);
  const iso = next.getFullYear() + '-' + String(next.getMonth() + 1).padStart(2, '0') + '-' + String(next.getDate()).padStart(2, '0');
  const d = daysTo(iso); return {due: d <= 0, d, ev, next: iso};
}
const fbFreq = ev => ev === 7 ? 'semanal' : ev === 14 ? 'quinzenal' : 'a cada ' + ev + ' dias';
function fbHTML(){
  const all = db.students.map(s => ({s, f: fbState(s)})).filter(x => x.f);
  const due = all.filter(x => x.f.due).sort((a, b) => (a.f.first ? 1 : 0) - (b.f.first ? 1 : 0) || a.f.d - b.f.d);
  const soon = all.filter(x => !x.f.due && x.f.d <= 3).sort((a, b) => a.f.d - b.f.d);
  return `<section class="card pfb"><div class="phd"><p class="eyebrow">Feedbacks</p><span class="muted small">${due.length ? due.length + (due.length === 1 ? ' pendente' : ' pendentes') : 'em dia'}</span></div>
    ${due.length ? `<div class="pfblist">${due.slice(0, state.fbAll ? 999 : 6).map(({s, f}) => `<div class="pfbrow"><span class="pfbt"><button type="button" class="pfbname" data-act="fb-hist" data-v="${s.id}" title="Ver histórico de feedbacks">${esc(s.name)}</button><small>${f.first ? 'Primeiro feedback' : f.d === 0 ? 'É hoje' : 'Atrasado há ' + (-f.d) + (f.d === -1 ? ' dia' : ' dias')} · ${fbFreq(f.ev)}${s.fbLast ? ' · último em ' + esc(dueBR(s.fbLast)) : ''}</small></span>
        ${state.fbOpen === s.id ? '' : `<button type="button" class="btn sm" data-act="fb-open" data-v="${s.id}">Registrar feedback</button>`}</div>
        ${state.fbOpen === s.id ? `<div class="pfbform"><textarea id="fb-note" rows="2" placeholder="Anotação do feedback (opcional): como o aluno está, o que ajustar..."></textarea>
          <div class="row"><button type="button" class="btn sm" data-act="fb-save" data-v="${s.id}">Salvar feedback</button><button type="button" class="btn sm quiet" data-act="fb-cancel">Cancelar</button></div></div>` : ''}`).join('')}</div>${due.length > 6 && !state.fbAll ? `<button type="button" class="linkbtn" data-act="fb-all">Ver todos os ${due.length}</button>` : ''}`
      : '<p class="muted small">Nenhum feedback pendente. Tudo em dia!</p>'}
    ${soon.length ? `<p class="plabel">Próximos dias</p><div class="pchips">${soon.map(({s, f}) => `<span class="pchip">${esc(s.name.split(' ')[0])} · ${f.d === 1 ? 'amanhã' : 'em ' + f.d + ' dias'}</span>`).join('')}</div>` : ''}
  </section>`;
}
function fbEditHTML(s){
  const ev = s.fbEvery === undefined || s.fbEvery === '' ? '14' : String(s.fbEvery), log = (s.fbLog || []).slice(-5).reverse();
  return `<label>Feedback do aluno <span class="hint">O painel avisa quando é hora de pedir o feedback.${s.fbLast ? ' Último: ' + esc(dueBR(s.fbLast)) + '.' : ''}</span>
      <select id="f-fbevery" data-sf="fbEvery">${[['7', 'Semanal'], ['14', 'Quinzenal'], ['0', 'Desligado']].map(([v, l]) => `<option value="${v}" ${ev === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    ${log.length ? `<div class="fblog"><span class="hint">Últimos feedbacks</span>${log.map(x => `<p><b>${esc(dueBR(x.d))}</b>${x.t ? esc(x.t) : '<span class="muted">sem anotação</span>'}</p>`).join('')}<button type="button" class="linkbtn" data-act="fb-hist" data-v="${s.id}">Ver histórico completo</button></div>` : ''}`;
}
function fbTab(s){
  const f = fbState(s), log = (s.fbLog || []).map((x, i) => ({...x, i})).reverse(), open = state.fbOpen === s.id;
  const status = !f ? 'Lembrete desligado' : f.first ? 'Primeiro feedback pendente' : f.d < 0 ? 'Atrasado há ' + (-f.d) + (f.d === -1 ? ' dia' : ' dias') : f.d === 0 ? 'Feedback é hoje' : f.d === 1 ? 'Próximo feedback amanhã' : 'Próximo feedback em ' + f.d + ' dias (' + dueBR(f.next) + ')';
  return `<section class="card fbtab"><div class="phd"><div><p class="eyebrow">Feedbacks${f ? ' · ' + fbFreq(f.ev) : ''}</p><p class="fbst ${f && f.due ? 'due' : ''}">${status}</p></div>
      ${open ? '' : `<button type="button" class="btn sm" data-act="fb-open" data-v="${s.id}">Registrar feedback</button>`}</div>
    ${open ? `<div class="pfbform"><textarea id="fb-note" rows="3" placeholder="O que o aluno contou: como está se sentindo, dores, rotina, o que ajustar..."></textarea>
      <div class="row"><button type="button" class="btn sm" data-act="fb-save" data-v="${s.id}">Salvar feedback</button><button type="button" class="btn sm quiet" data-act="fb-cancel">Cancelar</button></div></div>` : ''}
    ${log.length ? `<div class="fbhist">${log.map(x => state.fbEdit === x.i ? `<div class="fbitem"><p class="fbd">${esc(dateBR(x.d + 'T12:00', {weekday:'long', day:'2-digit', month:'2-digit', year:'numeric'}))}</p>
          <textarea id="fb-edit" rows="3">${esc(x.t || '')}</textarea><div class="row"><button type="button" class="btn sm" data-act="fb-esave" data-v="${x.i}">Salvar</button><button type="button" class="btn sm quiet" data-act="fb-ecancel">Cancelar</button>
          <button type="button" class="linkbtn fbdel" data-act="fb-del" data-v="${x.i}">${state.fbDel === x.i ? 'Toque de novo para apagar' : 'Apagar'}</button></div></div>`
        : `<div class="fbitem"><div class="fbihd"><p class="fbd">${esc(dateBR(x.d + 'T12:00', {weekday:'long', day:'2-digit', month:'2-digit', year:'numeric'}))}</p><button type="button" class="icon" data-act="fb-edit" data-v="${x.i}">Editar</button></div>
          <p class="fbt">${x.t ? esc(x.t) : '<span class="muted">Sem anotação.</span>'}</p></div>`).join('')}</div>`
      : `<div class="empty">Nenhum feedback registrado ainda. Quando você conversar com ${esc(s.name.split(' ')[0])}, toque em "Registrar feedback" e anote o que ele contou. Fica tudo guardado aqui.</div>`}
  </section>`;
}

const PLANS = [['mensal', 'Mensal', 1], ['bimestral', 'Bimestral', 2], ['trimestral', 'Trimestral', 3], ['semestral', 'Semestral', 6], ['anual', 'Anual', 12]];
const planOf = s => PLANS.find(p => p[0] === s.plan);
const planMonths = s => (planOf(s) || [0, '', 1])[2];
const planLbl = s => (planOf(s) || [0, ''])[1];
const renLbl = s => planMonths(s) === 1 ? '+1 mês' : '+' + planMonths(s) + ' meses';
function renewPlan(s){ for (let i = 0; i < planMonths(s); i++) s.planDue = addMonth(s.planDue); }
const anamOk = s => s.anam === 'ok';
const alRenew = s => !!s.planDue && daysTo(s.planDue) <= 7;
const alPass = s => !state.alF || (state.alF === 'ativos' ? anamOk(s) : state.alF === 'anam' ? !anamOk(s) : alRenew(s));
const AL_F = {ativos: 'Alunos ativos', anam: 'Anamnese pendente', renov: 'Para renovação'};
function alBoxes(){
  const all = db.students, at = all.filter(anamOk).length, pend = all.length - at, ren = all.filter(alRenew).length;
  const box = (k, n, sub) => `<button type="button" class="albox ${k}" data-act="al-f" data-v="${k}" aria-pressed="${state.alF === k}"><b>${n}</b><span>${AL_F[k]}</span><small>${sub}</small></button>`;
  return `<div class="alboxes">${box('ativos', at, 'anamnese respondida')}${box('anam', pend, pend ? 'falta responder' : 'todos responderam')}${box('renov', ren, 'vencido ou vence em 7 dias')}</div>`;
}
function alDueTxt(s){ const d = daysTo(s.planDue); return d < 0 ? 'Venceu há ' + (-d) + (d === -1 ? ' dia' : ' dias') : d === 0 ? 'Vence hoje' : d === 1 ? 'Vence amanhã' : 'Vence em ' + d + ' dias'; }
function alDetail(){
  if (state.alF === 'renov'){
    const l = db.students.filter(alRenew).sort((a, b) => daysTo(a.planDue) - daysTo(b.planDue));
    return `<section class="card aldet"><div class="phd"><p class="eyebrow">Para renovação</p><button type="button" class="linkbtn small" data-act="al-f" data-v="renov">Fechar</button></div>
      ${l.length ? `<div class="pfblist">${l.map(s => `<div class="pfbrow"><span class="pfbt"><b>${esc(s.name)}</b><small><span class="alplan ${s.plan ? '' : 'none'}">${s.plan ? planLbl(s) : 'Plano não definido'}</span> · ${alDueTxt(s)} · ${esc(dueBR(s.planDue))}</small></span>
        <button type="button" class="btn sm" data-act="al-renew" data-v="${s.id}">Renovar ${renLbl(s)}</button></div>`).join('')}</div>` : '<p class="muted small">Nenhum plano vencido ou vencendo nos próximos 7 dias.</p>'}
      <p class="hint">Renovar soma ao vencimento o período do plano do aluno (mensal +1 mês, trimestral +3 meses...). O tipo de plano fica nos dados do aluno.</p></section>`;
  }
  if (state.alF === 'anam'){
    const l = db.students.filter(s => !anamOk(s)).sort((a, b) => a.name.localeCompare(b.name, 'pt'));
    return `<section class="card aldet"><div class="phd"><p class="eyebrow">Anamnese pendente</p><button type="button" class="linkbtn small" data-act="al-f" data-v="anam">Fechar</button></div>
      ${l.length ? `<div class="pfblist">${l.map(s => `<div class="pfbrow"><span class="pfbt"><b>${esc(s.name)}</b><small>${s.plan ? planLbl(s) + ' · ' : ''}${s.logs.length ? s.logs.length + (s.logs.length === 1 ? ' treino' : ' treinos') : 'ainda sem treinos'}</small></span>
        <button type="button" class="btn sm quiet" data-act="al-anam" data-v="${s.id}">Marcar como respondida</button></div>`).join('')}</div>` : '<p class="muted small">Todos os alunos já responderam a anamnese.</p>'}
      <p class="hint">Quando o aluno responder a anamnese, marque aqui. Ele passa a contar como aluno ativo.</p></section>`;
  }
  return '';
}
function alFilLine(){
  if (!state.alF) return '';
  const n = db.students.filter(alPass).length;
  return `<p class="alfil">Mostrando: <b>${AL_F[state.alF]}</b> (${n}) <button type="button" class="linkbtn" data-act="al-f" data-v="${state.alF}">Ver todos</button></p>${n ? '' : '<p class="empty">Nenhum aluno neste filtro.</p>'}`;
}

function leTec(e, ei, x, si){
  const tec = tecOfMeth(e.method); if (!tec) return '';
  const pf = findEx(e.exId), pex = pf && pf.ex, dr = tec === 'drop';
  const has = x.parts.some(p => (p.drops && p.drops.length) || (p.blocks && p.blocks.length));
  let show = has || !!(pex && pex.series && pex.series[si] && pex.series[si].m);
  if (!show && !(pex && pex.series && pex.series.some(z => z.m))){ const w = e.sets.map((z, i) => (z.type || 'trab') === 'trab' ? i : -1).filter(i => i >= 0); show = si === w[w.length - 1]; }
  if (!show) return '';
  const base = pex ? tecN(pex) : (dr ? 1 : 2), cnt = Math.max(1, dr ? base : base - 1, ...x.parts.map(p => dr ? (p.drops || []).length : (p.blocks || []).length));
  let out = '';
  for (let k = 0; k < cnt; k++){
    out += `<div class="le-row lex"><span class="lexl">↳ ${dr ? 'Drop ' + (k + 1) : (k + 2) + 'º bloco'}</span>${x.parts.map((p, pi) => {
      const at = `data-e="${ei}" data-s="${si}" data-p="${pi}" data-k="${k}"`, dv = (p.drops && p.drops[k]) || {};
      if (!dr) return `<span class="fld samekg" aria-hidden="true">mesma carga</span><label class="fld"><input id="le-bk-${ei}-${si}-${pi}-${k}" inputmode="numeric" autocomplete="off" data-le="blk" ${at} value="${esc((p.blocks && p.blocks[k]) || '')}" aria-label="Repetições do ${k + 2}º bloco, série ${si + 1}"><span>reps</span></label>`;
      return (nkE(e, pi) ? '<span class="fld nokg">sem carga</span>' : `<label class="fld"><input id="le-dk-${ei}-${si}-${pi}-${k}" inputmode="decimal" autocomplete="off" data-le="dkg" ${at} value="${esc(dv.kg || '')}" aria-label="Carga do drop ${k + 1}, série ${si + 1}"><span>kg</span></label>`)
        + `<label class="fld"><input id="le-dr-${ei}-${si}-${pi}-${k}" inputmode="numeric" autocomplete="off" data-le="dreps" ${at} value="${esc(dv.reps || '')}" aria-label="Repetições do drop ${k + 1}, série ${si + 1}"><span>reps</span></label>`;
    }).join('')}</div>`;
  }
  return `<div class="lexwrap"><span class="tecpill">${esc((db.methods.find(m => m.id === e.method) || {}).name || '')}</span>${out}</div>`;
}

const AUTO_FIN_H = 3;
function buildEntries(d, dr, auto){
  const entries = [];
    d.ex.forEach(ex => {
      const rec = dr[ex.id]; if (!rec) return;
      const used = usedItems(ex, rec);
      const sets = targets(ex).map((_, si) => { const s = (rec.sets || {})[si] || {};
        return {done: !!s.done || (!!auto && (s.parts || []).some(p => p && p.reps)), type: stypeOf(ex, si), parts: used.map((_, pi) => { const sp = (s.parts && s.parts[pi]) || {}, o = {kg: sp.kg || '', reps: sp.reps || ''}; if (sp.ex && plOf(ex, pi)) o.ex = sp.ex;
          const sm = tecOfMeth(ex.method) && ex.series && ex.series[si] && ex.series[si].m;
          if (sm && sp.drops && sp.drops.some(d => d && (d.kg || d.reps))) o.drops = sp.drops.slice(0, tecN(ex)).map(d => ({kg: (d && d.kg) || '', reps: (d && d.reps) || ''}));
          if (sm && sp.blocks && sp.blocks.some(Boolean)) o.blocks = sp.blocks.slice(0, tecN(ex) - 1).map(x => x || '');
          return o; })}; });
      const comment = (rec.comment || '').trim();
      if (comment || sets.some(s => s.done || s.parts.some(p => p.kg || p.reps))) entries.push({exId: ex.id, items: used, alt: used.some((u, k) => u !== ex.items[k]), method: ex.method, meas: ex.items.map((_, k) => measOf(ex, k)), nokg: ex.items.map((_, k) => nkOf(ex, k)), ...(ex.items.some((_, k) => plOf(ex, k)) ? {pl: ex.items.map((_, k) => plOf(ex, k))} : {}), sets, comment, ...(rec.prog && progEligible(ex, rec) ? {prog: rec.prog} : {})});
    });
  return entries;
}
function autoFinish(){
  const M = db.draftMeta; if (!M) return 0;
  const lim = AUTO_FIN_H * 3600e3, now = Date.now(); let n = 0;
  Object.keys(M).forEach(k => {
    const t0 = M[k]; if (!t0 || now - t0 < lim) return;
    const i = k.lastIndexOf('|'), sid = k.slice(0, i), day = k.slice(i + 1), st = db.students.find(s => s.id === sid);
    if (!st){ if (db.students.length) delete M[k]; return; }
    const d = st.days && st.days[day], dr = db.drafts[k];
    if (d && dr){
      const entries = buildEntries(d, dr, true), cc = ((dr.__cardio || {}).comment || '').trim();
      if (entries.length || cc){
        const last = Math.min((db.draftEdit || {})[k] || t0, t0 + lim), date = new Date(last).toISOString(), dur = Math.round((last - t0) / 1000);
        st.logs = st.logs || [];
        st.logs.push(Object.assign({id: uid(), date, day, title: d.title, protocol: st.protocol, entries, auto: 1}, cc ? {cardioCmt: cc} : {}, dur >= 60 && dur <= 5 * 3600 ? {dur} : {}));
        if (!st.last || st.last < date) st.last = date;
        (state.autoFin = state.autoFin || []).push({sid, day, title: d.title || '', date}); n++;
      }
    }
    delete M[k]; delete db.drafts[k]; if (db.draftEdit) delete db.draftEdit[k];
    if (state.sid === sid && state.day === day && state.sumOpen) state.sumOpen = false;
  });
  if (n){ if (typeof dataVer !== 'undefined') dataVer++; save(); }
  return n;
}
function autoBanner(st){
  const l = (state.autoFin || []).filter(x => x.sid === st.id); if (!l.length) return '';
  return `<div class="autofin" role="status"><p><b>${l.length === 1 ? 'Treino finalizado automaticamente' : l.length + ' treinos finalizados automaticamente'}</b>
    ${l.map(x => esc((x.title || 'Treino') + ' · ' + dateBR(x.date, {weekday: 'long', day: '2-digit', month: '2-digit'}))).join('<br>')}<br>
    <span class="muted small">Ficou aberto por mais de ${AUTO_FIN_H} horas, então salvamos as cargas que estavam anotadas. Séries com repetições preenchidas contam como feitas.</span></p>
    <button type="button" class="icon" data-act="auto-ok">Entendi</button></div>`;
}
setInterval(() => { try { if (document.visibilityState === 'visible' && db && db.draftMeta && Object.values(db.draftMeta).some(t => t && Date.now() - t >= AUTO_FIN_H * 3600e3)) render(); } catch(e){} }, 60000);
document.addEventListener('visibilitychange', () => { try { if (document.visibilityState === 'visible' && db && db.draftMeta && Object.values(db.draftMeta).some(t => t && Date.now() - t >= AUTO_FIN_H * 3600e3)) render(); } catch(e){} });

function libRefs(id){
  let f = 0, h = 0;
  db.students.forEach(s => { Object.values(s.days || {}).forEach(d => { (d.ex || []).forEach(e => { if ((e.items || []).includes(id) || (e.alt || []).includes(id)) f++; }); (d.mob || []).forEach(m => { if (m && m.lib === id) f++; }); });
    (s.logs || []).forEach(l => (l.entries || []).forEach(e => { if ((e.items || []).includes(id)) h++; })); });
  return {f, h};
}
function libReplace(from, to){
  const sw = a => (a || []).map(x => x === from ? to : x);
  db.students.forEach(s => { Object.values(s.days || {}).forEach(d => { (d.ex || []).forEach(e => { e.items = sw(e.items); if (e.alt) e.alt = sw(e.alt); }); (d.mob || []).forEach(m => { if (m && m.lib === from) m.lib = to; }); });
    (s.logs || []).forEach(l => (l.entries || []).forEach(e => { if ((e.items || []).includes(from)) e.items = sw(e.items); })); });
  if (typeof dataVer !== 'undefined') dataVer++;
}
const libDupKey = l => norm(l.name).replace(/[^a-z0-9]+/g, ' ').trim();
function libDupes(){ const g = {}; db.library.forEach(l => { const k = libDupKey(l); (g[k] = g[k] || []).push(l); }); return Object.values(g).filter(x => x.length > 1); }
function libDupHTML(){
  const d = libDupes(); if (!d.length) return '';
  return `<details class="dupes"><summary><b>${d.length === 1 ? '1 exercício aparece repetido' : d.length + ' exercícios aparecem repetidos'}</b><span class="muted small">Toque para ver e juntar</span></summary>
    <div class="dupl">${d.map(g => `<div class="duprow"><span>${esc(g[0].name)} <small class="muted">× ${g.length}</small></span><span class="row">${g.map((l, i) => { const r = libRefs(l.id); return `<button type="button" class="icon" data-act="lib-dup" data-v="${l.id}">${i + 1}ª · ${r.f ? 'em ' + r.f + (r.f === 1 ? ' ficha' : ' fichas') : 'sem ficha'}</button>`; }).join('')}</span></div>`).join('')}</div>
    <p class="hint">Abra a cópia que você quer tirar e toque em "Apagar". Escolha a outra como substituta: as fichas e o histórico passam para ela.</p></details>`;
}
function libDelHTML(l){
  const r = libRefs(l.id);
  if (!r.f && !r.h) return `<button type="button" class="icon danger" data-act="lib-del" data-v="${l.id}">Apagar da biblioteca</button>`;
  if (state.libDel !== l.id) return `<button type="button" class="icon danger" data-act="lib-delopen" data-v="${l.id}">Apagar</button>`;
  const k = libDupKey(l), others = db.library.filter(x => x.id !== l.id).sort((a, b) => (libDupKey(b) === k) - (libDupKey(a) === k) || (catOf(b) === catOf(l)) - (catOf(a) === catOf(l)) || a.name.localeCompare(b.name, 'pt'));
  return `<div class="libdel"><p><b>${esc(l.name)}</b> está em ${[r.f ? r.f + (r.f === 1 ? ' ficha' : ' fichas') : '', r.h ? r.h + (r.h === 1 ? ' treino' : ' treinos') + ' do histórico' : ''].filter(Boolean).join(' e ')}. Escolha o exercício que fica no lugar:</p>
    <select id="libdel-to" class="selbox" aria-label="Exercício que fica no lugar">${r.f ? '' : '<option value="">Nenhum (no histórico aparece "Exercício removido")</option>'}${others.map(x => `<option value="${x.id}">${esc(x.name)}${libDupKey(x) === k ? ' (mesmo nome)' : ''}</option>`).join('')}</select>
    <div class="row"><button type="button" class="btn sm danger" data-act="lib-delgo" data-v="${l.id}">Substituir e apagar</button><button type="button" class="btn sm quiet" data-act="lib-delx">Cancelar</button></div></div>`;
}
function methDelHTML(m, u){
  if (m.id === 'normal' || m.id === 'conjugado') return '';
  const h = db.students.reduce((a, s) => a + (s.logs || []).reduce((b, l) => b + (l.entries || []).filter(e => e.method === m.id).length, 0), 0);
  if (!u && !h) return `<button type="button" class="icon danger" data-act="m-del" data-v="${m.id}">Apagar</button>`;
  if (state.mDel !== m.id) return `<button type="button" class="icon danger" data-act="m-delopen" data-v="${m.id}">Apagar</button>`;
  return `<div class="libdel"><p>Os exercícios com <b>${esc(m.name)}</b> passam para:</p>
    <select id="mdel-to" class="selbox" aria-label="Método que fica no lugar">${db.methods.filter(x => x.id !== m.id && x.id !== 'conjugado').map(x => `<option value="${x.id}" ${x.id === 'normal' ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
    <div class="row"><button type="button" class="btn sm danger" data-act="m-delgo" data-v="${m.id}">Trocar e apagar</button><button type="button" class="btn sm quiet" data-act="m-delx">Cancelar</button></div></div>`;
}

const HOMEI = '<svg class="ti" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
function hWeek(st, off, upToNow){
  const ws = +weekStart(new Date()), a = ws - off * 7 * DAY_MS, b = upToNow ? a + (Date.now() - ws) : a + 7 * DAY_MS;
  return st.logs.filter(l => { const t = +new Date(l.date); return t >= a && t < b; }).sort((x, y) => x.date < y.date ? -1 : 1);
}
function hTot(ls){ let sets = 0, vol = 0, dur = 0; ls.forEach(l => { const s = logStats(l); sets += s.sets; vol += s.vol; dur += l.dur || 0; }); return {sets, vol, dur, n: ls.filter(l => !l.cardioOnly).length}; }
const hVol = v => v.toLocaleString('pt-BR') + ' kg';
const hDur = s => { const m = Math.round(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); };
function hDelta(a, b){ if (!b) return '<small class="hdl">—</small>'; const p = Math.round((a - b) / b * 100); return `<small class="hdl ${p > 0 ? 'up' : p < 0 ? 'down' : ''}">${p > 0 ? '▲ ' + p + '%' : p < 0 ? '▼ ' + (-p) + '%' : 'igual'}</small>`; }
function hMuscles(d){ const c = {}; d.ex.forEach(ex => ex.items.forEach(id => lib(id).primary.forEach(m => c[m] = (c[m] || 0) + 1))); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => MNAME[k]); }
function homeToday(st){
  const seq = isSeq(st), k = seq ? nextSlot(st) : todayKey, d = st.days[k] || {title: '', ex: []};
  const today = st.logs.filter(l => dayKeyOf(l.date) === dayKeyOf(new Date()) && (!l.cardioOnly || (l.day === k && !d.ex.length && !(d.mob || []).length)));
  if (today.length && !seq){ const l = today[today.length - 1], s = logStats(l);
    return `<section class="card htoday done"><p class="eyebrow">Treino de hoje</p><div class="htop"><span class="hok">${ICON_CHECK}</span><div><h2 class="serif">${esc(l.title || 'Treino')}</h2><p class="muted small">${l.cardioOnly ? 'Cardio concluído' : `Concluído${l.dur ? ' em ' + hDur(l.dur) : ''} · ${s.sets} séries · ${hVol(s.vol)}${l.effort ? ' · ' + effTxt(l.effort).toLowerCase() : ''}`}</p></div></div>
      <p class="small">Mandou bem! Descanse, coma bem e durma bem: é aí que o músculo cresce.</p></section>`; }
  const has = Object.keys(db.drafts[state.sid + '|' + k] || {}).some(x => x !== '__cardio');
  if (!d.ex.length && !(d.mob || []).length && !cardioList(d).length){
    const nx = DAYS.map((x, i) => DAYS[(DAYS.findIndex(y => y.k === todayKey) + 1 + i) % 7]).find(x => st.days[x.k] && st.days[x.k].ex.length);
    return `<section class="card htoday rest"><p class="eyebrow">Hoje · ${esc(DAYS.find(x => x.k === todayKey).l)}</p><h2 class="serif">${esc(d.title || 'Dia de descanso')}</h2>
      <p class="muted small">Recuperação também é treino.${nx ? ' Próximo: <b>' + esc(nx.l) + '</b> · ' + esc(st.days[nx.k].title || 'treino') : ''}</p></section>`;
  }
  const ns = d.ex.reduce((a, ex) => a + targets(ex).length, 0), mu = hMuscles(d);
  return `<section class="card htoday"><p class="eyebrow">${seq ? 'Próximo treino da sequência' : 'Treino de hoje · ' + esc(DAYS.find(x => x.k === todayKey).l)}</p><h2 class="serif">${esc(d.title || 'Treino')}</h2>
    <p class="muted small">${[d.ex.length ? d.ex.length + (d.ex.length === 1 ? ' exercício' : ' exercícios') : '', ns ? ns + ' séries' : '', (d.mob || []).length ? d.mob.length + ' de mobilidade' : '', cardioList(d).length ? 'cardio' : ''].filter(Boolean).join(' · ')}</p>
    ${mu.length ? `<div class="hchips">${mu.map(m => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
    <button type="button" class="btn block startbtn" data-act="home-go" data-v="${k}"><span class="st-ic">${ICON_PLAY}</span><span><b>${!d.ex.length ? 'Ver treino do dia' : has ? 'Continuar de onde parei' : 'Começar treino'}</b><small>${d.ex.length ? 'Cerca de ' + Math.max(15, Math.round(ns * 2.6 / 5) * 5) + ' min · abre a ficha do dia' : 'Abre na aba Treino'}</small></span></button>${cardioList(d).length ? (() => { const dn = cdTodayLogs(st).filter(l => l.day === k && !l.cardio.extra); return `<button type="button" class="btn block ghost cdhome" data-act="cd-home" data-v="${k}">${ICON_HEART}<span>${dn.length ? 'Cardio feito · ' + esc(cdLine(dn[dn.length - 1].cardio).split(' · ').slice(1, 3).join(' · ')) : 'Registrar cardio · ' + esc(cardioList(d).map(c => [c.mod, c.dur].filter(Boolean).join(' ')).join(' + '))}</span></button>`; })() : ''}</section>`;
}
function homeWeek(st){
  const f = freqStats(st), m = freqMsg(f), cur = hTot(hWeek(st, 0)), prev = hTot(hWeek(st, 1, true));
  return `<section class="card hweek"><div class="sechd"><p class="eyebrow">Sua semana</p><span class="muted small">${f.week} de ${f.plan} treinos</span></div>
    <span class="wdots">${f.weekDays.map(d => `<span class="wd ${d.on ? 'on' : ''} ${d.today ? 'today' : ''}"><i>${d.on ? ICON_CHECK : ''}</i>${d.l[0]}</span>`).join('')}</span>
    <p class="hmsg"><b>${esc(m.h)}</b> <span class="muted">${esc(m.s)}</span></p>
    <div class="hstats">
      <div><span>Volume</span><b>${cur.vol.toLocaleString('pt-BR')}<small> kg</small></b>${hDelta(cur.vol, prev.vol)}</div>
      <div><span>Séries</span><b>${cur.sets}</b>${hDelta(cur.sets, prev.sets)}</div>
      <div><span>Tempo</span><b>${cur.dur ? hDur(cur.dur) : '—'}</b>${cur.dur ? hDelta(cur.dur, prev.dur) : '<small class="hdl">sem cronômetro</small>'}</div>
    </div><p class="hcmp">Setas: comparado com a semana passada até o mesmo dia.</p></section>`;
}
function homeHigh(st){
  const ls = hWeek(st, 0), prs = prHistory(st).prs, out = [];
  const seen = new Map(); ls.forEach(l => (prs[l.id] || []).forEach(p => seen.set(p.libId, {n: lib(p.libId).name, v: p.t ? p.reps + ' s' + (p.kg ? ' com ' + fmtKg(p.kg) + ' kg' : '') : ldV(p.kg, p.pl) + ' × ' + p.reps})));
  seen.forEach(v => out.push(v));
  return `<section class="card hhigh"><div class="sechd"><p class="eyebrow">Recordes da semana</p>${out.length ? `<span class="muted small">${out.length}</span>` : ''}</div>
    ${out.length ? `<div class="hprs">${out.slice(-4).reverse().map(p => `<div><span class="hpi">🏆</span><span><b>${esc(p.n)}</b><small>${esc(p.v)}</small></span></div>`).join('')}</div>`
      : '<p class="muted small">Nenhum recorde ainda nesta semana. O próximo pode sair hoje.</p>'}</section>`;
}
function homeLogs(st){
  const ls = hWeek(st, 0).reverse();
  return `<section class="card hlogs"><div class="sechd"><p class="eyebrow">Treinos desta semana</p><button type="button" class="linkbtn small" data-act="stab" data-v="evolucao">Histórico completo</button></div>
    ${ls.length ? ls.map(l => { const s = logStats(l); return `<div class="hlog"><span class="hld"><b>${esc(dateBR(l.date, {weekday: 'short'}).replace('.', ''))}</b><small>${esc(dateBR(l.date, {day: '2-digit', month: '2-digit'}))}</small></span>
        <span class="hlt"><b>${esc(l.title || 'Treino')}</b><small>${l.cardioOnly ? 'Cardio' + (l.cardioCmt ? ' · com observação' : '') : [l.dur ? hDur(l.dur) : '', s.sets + ' séries', hVol(s.vol)].filter(Boolean).join(' · ')}</small></span>${l.effort ? effChip(l.effort) : ''}</div>`; }).join('')
      : '<p class="muted small">Nenhum treino registrado nesta semana ainda.</p>'}</section>`;
}
function profWeek(st){
  const seq = isSeq(st), ks = seq ? seqSlots(st) : DAYS.map(x => x.k), cur = seq ? nextSlot(st) : todayKey;
  return `<nav class="week pfweek" aria-label="Treinos da semana" style="grid-template-columns:repeat(${Math.max(ks.length, 1)},minmax(0,1fr))">${ks.map(k => { const t = st.days[k] ? st.days[k].title : '';
    return `<button type="button" data-act="pf-day" data-v="${k}" aria-pressed="${k === cur}" class="${!seq && k === todayKey ? 'today' : ''}" title="Ver o treino de ${esc(t || 'descanso')}"><span class="d">${seq ? slotShort(st, k) : DAYS.find(x => x.k === k).l}</span><span class="t">${esc(shortTitle(t))}</span></button>`; }).join('')}</nav>`;
}

/* ---------- primeiro uso ---------- */
function noFicha(st){ return !Object.values(st.days || {}).some(d => d && ((d.ex && d.ex.length) || (d.mob && d.mob.length) || cardioList(d).length)); }
const isNewSt = st => !(st.logs || []).length;
function howCard(){
  const step = (n, t, s) => `<li><span class="hown">${n}</span><div><b>${t}</b><small>${s}</small></div></li>`;
  return `<section class="card howcard"><p class="eyebrow">Como funciona</p><ol class="howlist">
    ${step(1, 'Abra o treino do dia', 'Na aba Treino, toque em Começar treino. Cada exercício tem a orientação e o vídeo de execução.')}
    ${step(2, 'Anote carga e repetições', 'Marque cada série ao terminar. O cronômetro de descanso começa sozinho.')}
    ${step(3, 'Seu personal acompanha', 'Ele vê cada treino e as suas observações, e ajusta a ficha conforme a sua evolução.')}
  </ol></section>`;
}
function fichaWait(st){
  const nm = st.name.trim().split(/\s+/)[0];
  return `<section class="card htoday wait"><p class="eyebrow">Bem-vindo ao Jau Training</p><h2 class="serif">Sua ficha está sendo montada</h2>
    <p class="small">Seu personal está montando o seu treino a partir da sua anamnese. Quando ficar pronta, ela aparece aqui e na aba Treino.</p>
    ${waNum() ? `<a class="btn sm wabtn" href="${esc(waLink('Oi! Aqui é ' + nm + '. Acabei de entrar no app e fiquei com uma dúvida.'))}" target="_blank" rel="noopener">${ICON_CHAT}Tirar uma dúvida no WhatsApp</a>` : ''}</section>`;
}
function homeFirst(st){
  if (noFicha(st)) return `<div class="hgrid"><div class="hcol">${fichaWait(st)}</div><div class="hcol">${howCard()}</div></div>`;
  return `<div class="hgrid"><div class="hcol">${homeToday(st)}</div><div class="hcol">${howCard()}</div></div>`;
}
function evoEmpty(st){
  const it = (t, s) => `<li><b>${t}</b><small>${s}</small></li>`;
  return `<section class="card evempty"><p class="eyebrow">Sua evolução começa no primeiro treino</p><h3>O que vai aparecer aqui</h3>
    <ul class="evlist">${it('Frequência', 'Quantos treinos por semana e a sua sequência de semanas.')}${it('Cargas', 'O gráfico de cada exercício, treino a treino.')}${it('Recordes', 'Cada vez que você superar a sua melhor marca.')}</ul></section>${achSection(st)}`;
}

function homeView(st){ return `<div class="hgrid"><div class="hcol">${homeToday(st)}${homeWeek(st)}</div><div class="hcol">${homeHigh(st)}${homeLogs(st)}</div></div>`; }

let ANIM = '', ANIMDX = 14, JUSTDONE = '', LASTSIG = '';
const RED_MOTION = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function polishAfter(){
  const sig = [state.mode, state.stab, state.psec, state.pview, state.ptab, state.sid, state.done ? (state.done.step || 'fim') : '', state.volMode, state.fperiod].join('|');
  if (!ANIM && LASTSIG && sig !== LASTSIG) ANIM = 'tab'; LASTSIG = sig;
  if (ANIM && !RED_MOTION()){
    const m = app.querySelector('main');
    if (m){ [...m.children].slice(0, 12).forEach((c, i) => c.style.setProperty('--i', i)); m.style.setProperty('--dx', ANIMDX + 'px'); m.classList.add(ANIM === 'day' ? 'enter-day' : 'enter'); setTimeout(() => m.classList.remove('enter', 'enter-day'), 1000); }
    if (ANIM === 'tab') document.querySelectorAll('[data-act=stab][aria-pressed=true],[data-act=psec][aria-pressed=true]').forEach(b => b.classList.add('tpop'));
  }
  if (JUSTDONE && !RED_MOTION()){ const e = document.getElementById('exc-' + JUSTDONE); if (e && e.classList.contains('exdone')){ e.classList.add('justdone'); JUSTDONE = ''; } }
  ANIM = '';
}

const VOL_DEF = {lo: 10, hi: 18};
const volRangeDef = () => Object.assign({}, VOL_DEF, (db.settings && db.settings.volRange) || {});
const volRange = s => Object.assign(volRangeDef(), (s && s.volRange) || {});
function volAdd(o, id, n){ const l = lib(id); (l.primary || []).forEach(m => o[m] = (o[m] || 0) + n); }
const trabN = ex => (ex.series || []).filter(x => x.type === 'trab').length;
function volOfDays(days){
  const week = {}, per = {};
  Object.entries(days || {}).forEach(([k, d]) => { if (!d || !(d.ex || []).length) return; const o = {}; d.ex.forEach(ex => (ex.items || []).forEach(id => volAdd(o, id, trabN(ex)))); per[k] = {title: d.title || '', v: o}; Object.entries(o).forEach(([m, n]) => week[m] = (week[m] || 0) + n); });
  return {week, per};
}
function daysFromLogs(st, proto){
  const out = {}, seen = {};
  st.logs.filter(l => (l.protocol || '') === proto).sort((a, b) => a.date < b.date ? 1 : -1).forEach(l => {
    if (!l.day || seen[l.day]) return; seen[l.day] = 1;
    out[l.day] = {title: l.title || '', ex: l.entries.map(e => ({items: e.items, method: e.method, series: e.sets.map(x => ({type: x.type || 'trab', reps: ''}))}))};
  });
  return out;
}
function volSources(st){
  const out = [{id: 'cur', label: (st.protocol || 'Protocolo atual') + ' · atual', days: st.days}];
  (st.protos || []).slice().reverse().forEach((p, i) => out.push({id: 'v' + (st.protos.length - 1 - i), label: (p.name || 'Versão') + ' · guardado em ' + dueBR(p.to), days: p.days}));
  const names = new Set((st.protos || []).map(p => p.name)); const seen = new Set();
  st.logs.slice().sort((a, b) => a.date < b.date ? 1 : -1).forEach(l => { const p = l.protocol || ''; if (!p || p === st.protocol || names.has(p) || seen.has(p)) return; seen.add(p); out.push({id: 'l:' + p, label: p + ' · pelos treinos feitos', days: daysFromLogs(st, p)}); });
  return out;
}
const fmtS = n => (Math.round(n * 2) / 2).toLocaleString('pt-BR');
let VR = VOL_DEF;
const volCls = n => n < VR.lo ? 'lo' : n > VR.hi ? 'hi' : 'ok';
function volTable(a, b, weekly){
  const ms = MUSCLES.map(([k]) => k).filter(k => (a[k] || 0) + (b ? b[k] || 0 : 0) > 0).sort((x, y) => (a[y] || 0) - (a[x] || 0) || (b ? (b[y] || 0) - (b[x] || 0) : 0));
  if (!ms.length) return '<p class="muted small">Sem séries de trabalho cadastradas.</p>';
  const max = Math.max(1, ...ms.map(k => Math.max(a[k] || 0, b ? b[k] || 0 : 0)));
  return `<div class="vtab" role="table"><div class="vtr vth" role="row"><span role="columnheader">Grupo muscular</span><span role="columnheader">Atual</span>${b ? '<span role="columnheader"><span class="vlg">Anterior</span><span class="vsm" aria-hidden="true">Antes</span></span><span role="columnheader"><span class="vlg">Diferença</span><span class="vsm" aria-hidden="true">Dif.</span></span>' : ''}</div>
    ${ms.map(k => { const x = a[k] || 0, y = b ? b[k] || 0 : 0, d = x - y; return `<div class="vtr" role="row"><span class="vtm" role="cell"><b>${esc(MNAME[k])}</b><i class="vbar ${weekly ? volCls(x) : ''}" style="width:${(x / max * 100).toFixed(1)}%"></i>${b ? `<i class="vbar prev" style="width:${(y / max * 100).toFixed(1)}%"></i>` : ''}</span>
      <span role="cell" class="vnum ${weekly ? volCls(x) : ''}"><b>${fmtS(x)}</b><span class="vlg"> séries</span></span>${b ? `<span role="cell" class="vnum muted">${fmtS(y)}</span><span role="cell" class="vdif ${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '+' : ''}${d ? fmtS(d) : '='}</span>` : ''}</div>`; }).join('')}</div>`;
}
function volView(s){
  VR = volRange(s); const dr = volRangeDef(), own = !!s.volRange;
  const src = volSources(s), A = src[0], bId = state.volB && src.some(x => x.id === state.volB) ? state.volB : (src[1] || {}).id, B = src.find(x => x.id === bId);
  const va = volOfDays(A.days), vb = B ? volOfDays(B.days) : null, mode = state.volMode || 'sem';
  const tot = o => Object.values(o).reduce((x, y) => x + y, 0), ta = tot(va.week), tb = vb ? tot(vb.week) : 0;
  const dayKeys = DAYS.map(x => x.k).filter(k => va.per[k] || (vb && vb.per[k]));
  const dk = dayKeys.includes(state.volDay) ? state.volDay : dayKeys[0];
  return `<section class="card volcmp">
    <div class="vhd"><div><p class="eyebrow">Volume por grupo muscular</p><h3>Séries de trabalho planejadas</h3><p class="muted small">Mesma conta do quadro de volume do app: só os músculos principais, nas séries de trabalho.</p></div>
      <div class="vtot"><span>Total semanal</span><b>${fmtS(ta)}</b><small>${vb ? 'anterior: ' + fmtS(tb) + ' · <em class="' + (ta - tb >= 0 ? 'up' : 'down') + '">' + (ta - tb > 0 ? '+' : '') + fmtS(ta - tb) + '</em>' : 'séries'}</small></div></div>
    <div class="vctl"><label>Comparar com<select id="vol-b" class="selbox" data-change="volb">${src.length > 1 ? src.slice(1).map(x => `<option value="${x.id}" ${x.id === bId ? 'selected' : ''}>${esc(x.label)}</option>`).join('') : '<option value="">Nenhum protocolo anterior ainda</option>'}</select></label>
      <div class="seg" role="group" aria-label="Visão"><button type="button" data-act="volmode" data-v="sem" aria-pressed="${mode === 'sem'}">Semana</button><button type="button" data-act="volmode" data-v="dia" aria-pressed="${mode === 'dia'}">Por treino</button></div></div>
    ${mode === 'sem' ? `<div class="vrange"><span class="vrl">Faixa ideal de ${esc(s.name.split(' ')[0])}</span><label class="vri"><input type="number" inputmode="numeric" min="0" max="60" step="1" id="vr-lo" data-volr="lo" value="${VR.lo}" aria-label="Mínimo de séries por semana"></label><span>a</span><label class="vri"><input type="number" inputmode="numeric" min="0" max="60" step="1" id="vr-hi" data-volr="hi" value="${VR.hi}" aria-label="Máximo de séries por semana"></label><span>séries por semana</span>
        <span class="vrb">${own ? `<button type="button" class="linkbtn small" data-act="volr-def">Usar como padrão para todos</button><button type="button" class="linkbtn small" data-act="volr-reset">Voltar ao padrão (${dr.lo} a ${dr.hi})</button>` : `<span class="muted small">Padrão de todos os alunos</span>`}</span></div>
      <div class="vleg"><span class="lo">Menos de ${VR.lo}: baixo</span><span class="ok">${VR.lo} a ${VR.hi}: ideal</span><span class="hi">Mais de ${VR.hi}: alto</span></div>${volTable(va.week, vb && vb.week, true)}`
      : `<div class="vdays">${dayKeys.map(k => `<button type="button" data-act="volday" data-v="${k}" aria-pressed="${k === dk}"><b>${DAYS.find(x => x.k === k).l}</b><small>${esc(shortTitle((va.per[k] || (vb && vb.per[k]) || {}).title || ''))}</small></button>`).join('')}</div>
         ${dk ? `<p class="small"><b>${esc((va.per[dk] || {}).title || 'Sem treino no atual')}</b>${vb && vb.per[dk] ? ' <span class="muted">· antes: ' + esc(vb.per[dk].title || '—') + '</span>' : ''}</p>${volTable((va.per[dk] || {}).v || {}, vb ? ((vb.per[dk] || {}).v || {}) : null, false)}` : ''}`}
    ${src.length < 2 ? '<p class="hint">Ainda não há protocolo anterior para comparar. Quando você trocar a ficha, toque em "Iniciar próximo protocolo" (ou troque o nome do protocolo na ficha): o atual fica guardado aqui.</p>' : ''}
    <div class="vact"><button type="button" class="btn sm" data-act="pres-open">Apresentar protocolo</button><button type="button" class="btn sm quiet" data-act="new-proto">Iniciar próximo protocolo</button></div>
    <p class="hint">"Iniciar próximo protocolo" guarda a ficha atual para comparar aqui e muda o nome para o próximo número. Trocar o nome do protocolo na ficha faz o mesmo. Ajustes que mantêm o nome só atualizam a ficha atual.</p>
  </section>`;
}
function protoSave(s, name, days){
  if (!name) return false; s.protos = s.protos || [];
  const same = s.protos.length && s.protos[s.protos.length - 1].name === name;
  const v = {name, to: isoToday(), days: JSON.parse(JSON.stringify(days))};
  if (same) s.protos[s.protos.length - 1] = v; else s.protos.push(v);
  if (typeof dataVer !== 'undefined') dataVer++; return true;
}
const nextProtoName = n => { const m = String(n || '').match(/^(.*?)(\d+)\s*$/); return m ? m[1] + (+m[2] + 1) : (n ? n + ' 2' : 'Protocolo 2'); };
function loadFirstLast(st, id){
  const pts = []; st.logs.slice().sort((a, b) => a.date < b.date ? -1 : 1).forEach(l => l.entries.forEach(e => { const pi = e.items.indexOf(id); if (pi < 0) return; let m = 0; e.sets.forEach(x => { if ((x.type || 'trab') !== 'trab') return; const k = partV(e, pi, x.parts[pi] || {}); if (k > m) m = k; }); if (m) pts.push({d: l.date, kg: m, pl: plE(e, pi)}); }));
  return pts.length ? {first: pts[0], last: pts[pts.length - 1], n: pts.length} : null;
}
function presSlides(st){
  VR = volRange(st);
  const va = volOfDays(st.days), src = volSources(st), B = src[1], vb = B ? volOfDays(B.days) : null;
  const days = DAYS.filter(x => st.days[x.k] && (st.days[x.k].ex || []).length);
  const slides = [];
  slides.push(`<div class="ps-cover"><img src="${LOGO}" alt="Jau Training" class="ps-logo"><p class="eyebrow">Apresentação do protocolo</p><h1 class="serif">${esc(st.protocol || 'Protocolo')}</h1><p class="ps-name">${esc(st.name)}</p><p class="muted">${esc(st.focus || '')}</p></div>`);
  slides.push(`<p class="eyebrow">Divisão da semana</p><h2 class="serif">Como fica sua semana</h2><div class="ps-week">${DAYS.map(x => { const d = st.days[x.k] || {}; const n = (d.ex || []).reduce((a, ex) => a + trabN(ex), 0); return `<div class="${n ? '' : 'off'}"><b>${x.l}</b><span>${esc(d.title || 'Descanso')}</span><small>${n ? n + ' séries' : ''}</small></div>`; }).join('')}</div>`);
  days.forEach(x => { const d = st.days[x.k]; slides.push(`<p class="eyebrow">${esc(x.l)} · treino</p><h2 class="serif">${esc(d.title || 'Treino')}</h2><ol class="ps-ex">${d.ex.map(ex => { const m = meth(ex.method); return `<li><b>${esc(ex.items.map(i => lib(i).name).join(' + '))}</b><span>${trabN(ex)} séries${(ex.series || [])[0] && ex.series[0].reps ? ' · ' + esc(ex.series[ex.series.length - 1].reps) + ' reps' : ''}${ex.rest ? ' · descanso ' + esc(ex.rest) : ''}${m && m.id !== 'normal' && m.id !== 'conjugado' ? ' · <em>' + esc(m.name) + '</em>' : ''}</span></li>`; }).join('')}</ol>`); });
  slides.push(`<p class="eyebrow">Volume semanal</p><h2 class="serif">Séries por grupo muscular</h2>${vb ? `<p class="muted small">Comparado com ${esc(B.label)}</p>` : ''}${volTable(va.week, vb && vb.week, true)}`);
  const ids = []; days.forEach(x => st.days[x.k].ex.forEach(ex => ex.items.forEach(i => { if (!ids.includes(i)) ids.push(i); })));
  const ev = ids.map(i => ({i, r: loadFirstLast(st, i)})).filter(x => x.r && x.r.n > 1 && x.r.last.kg > x.r.first.kg).sort((a, b) => (b.r.last.kg - b.r.first.kg) - (a.r.last.kg - a.r.first.kg)).slice(0, 6);
  if (ev.length) slides.push(`<p class="eyebrow">Sua evolução</p><h2 class="serif">Cargas que mais subiram</h2><div class="ps-ev">${ev.map(x => `<div><b>${esc(lib(x.i).name)}</b><span>${ldV(x.r.first.kg, x.r.last.pl)} <i>→</i> <strong>${ldV(x.r.last.kg, x.r.last.pl)}</strong></span><em>${x.r.last.pl ? plDelta(x.r.first.kg, x.r.last.kg) : '+' + fmtKg(x.r.last.kg - x.r.first.kg) + ' kg'} desde ${esc(dueBR(x.r.first.d.slice(0, 10)))}</em></div>`).join('')}</div>`);
  return slides;
}
function presHTML(){
  if (!state.pres) return '';
  const st = db.students.find(s => s.id === state.pres.sid); if (!st){ state.pres = null; return ''; }
  const sl = presSlides(st), i = Math.min(state.pres.i, sl.length - 1); state.pres.i = i;
  return `<div class="pshow" role="dialog" aria-modal="true" aria-label="Apresentação do protocolo"><div class="pres-top"><span class="muted small">${i + 1} de ${sl.length}</span><span><button type="button" class="icon" data-act="pres-pdf">Baixar PDF</button> <button type="button" class="icon" data-act="pres-close">Fechar</button></span></div>
    <div class="pres-slide"><div class="ps-in">${sl[i]}</div></div>
    <div class="pres-nav"><button type="button" class="btn quiet" data-act="pres-go" data-v="${i - 1}" ${i ? '' : 'disabled'}>← Anterior</button><div class="pres-dots">${sl.map((_, k) => `<button type="button" data-act="pres-go" data-v="${k}" aria-label="Slide ${k + 1}" aria-pressed="${k === i}"></button>`).join('')}</div><button type="button" class="btn" data-act="pres-go" data-v="${i + 1}" ${i < sl.length - 1 ? '' : 'disabled'}>Próximo →</button></div></div>`;
}
document.addEventListener('keydown', e => { if (!state.pres) return; if (e.key === 'Escape'){ state.pres = null; render(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ state.pres.i = Math.max(0, state.pres.i + (e.key === 'ArrowRight' ? 1 : -1)); render(); } });

const PTABI = {
  painel: '<svg class="pti" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="9" rx="2" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="3.5" width="7" height="5" rx="2" stroke="currentColor" stroke-width="2"/><rect x="13.5" y="11.5" width="7" height="9" rx="2" stroke="currentColor" stroke-width="2"/><rect x="3.5" y="15.5" width="7" height="5" rx="2" stroke="currentColor" stroke-width="2"/></svg>',
  alunos: '<svg class="pti" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="9" cy="8" r="3.5" stroke="currentColor" stroke-width="2"/><path d="M2.5 20c.9-3.4 3.4-5 6.5-5s5.6 1.6 6.5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M15.5 4.8a3.3 3.3 0 0 1 0 6.4M18 15.4c1.8.7 3 2.2 3.5 4.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  feed: '<svg class="pti" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12h4l2.5-6 5 12 2.5-6h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lib: '<svg class="pti" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  metodos: '<svg class="pti" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5 9-5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M3 13l9 5 9-5" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
};
const measOf = (ex, k) => (ex && ex.meas && ex.meas[k]) || 'reps';

const nkOf = (ex, k) => !!(ex && ex.nokg && ex.nokg[k]);
const nkE = (e, pi) => !!(e && e.nokg && e.nokg[pi]);
/* ---------- carga em placas ---------- */
const plOf = (ex, k) => !!(ex && ex.pl && ex.pl[k]);
const plE = (e, pi) => !!(e && e.pl && e.pl[pi]);
const plVal = (pk, x) => pk + Math.min(Math.max(numKg(x) || 0, 0), 9.9) / 20;
const plDec = v => { const pk = Math.floor(v * 2 + 1e-9) / 2; return {pk, x: Math.round((v - pk) * 200) / 10}; };
const plWord = n => Number(n) === 1 ? 'placa' : 'placas';
const plTxt = (pk, x) => { const e = numKg(x) || 0; return fmtKg(pk) + ' ' + plWord(pk) + (e > 0 ? ' + ' + fmtKg(e) + ' kg' : ''); };
const plShort = (pk, x) => { const e = numKg(x) || 0; return fmtKg(pk) + (e > 0 ? '+' + fmtKg(e) + 'kg' : ''); };
const plTxtV = v => { const d = plDec(v); return plTxt(d.pk, d.x); };
const plShortV = v => { const d = plDec(v); return plShort(d.pk, d.x); };
const plLbl = v => { const d = plDec(v); return fmtKg(d.pk) + ' pl' + (d.x > 0 ? ' +' + fmtKg(d.x) + 'kg' : ''); };
const ldV = (v, pl) => pl ? plTxtV(v) : fmtKg(v) + ' kg';
const partV = (e, pi, p) => { const k = numKg(p && p.kg); return k === null ? null : plE(e, pi) ? plVal(k, p.ex) : k; };
function plDelta(a, b){
  const A = plDec(a), B = plDec(b), dp = B.pk - A.pk, dx = Math.round((B.x - A.x) * 10) / 10;
  if (dp) return (dp > 0 ? '+' : '−') + fmtKg(Math.abs(dp)) + ' ' + plWord(Math.abs(dp));
  if (dx) return (dx > 0 ? '+' : '−') + fmtKg(Math.abs(dx)) + ' kg extra';
  return '=';
}
function plStamp(st, libId){
  (st.logs || []).forEach(l => (l.entries || []).forEach(e => { const pi = (e.items || []).indexOf(libId); if (pi < 0) return;
    if (!e.pl || !e.pl[pi]){ e.pl = (e.items || []).map((_, j) => j === pi ? true : plE(e, j)); } }));
  if (typeof dataVer !== 'undefined') dataVer++;
}

const TEC = {drop: {l: 'Drop', def: 1}, blocos: {l: 'Blocos', def: 3}};
const tecOfMeth = id => { const m = db.methods.find(x => x.id === id); return (m && TEC[m.tec]) ? m.tec : ''; };
const tecN = ex => { const tec = tecOfMeth(ex.method), n = parseInt(ex.tecN); return Math.max(tec === 'blocos' ? 2 : 1, Math.min(6, n || (TEC[tec] ? TEC[tec].def : 2))); };
function partVol(p, kg, r){
  let v = kg && r ? kg * r : 0;
  (p.drops || []).forEach(d => { if (!d) return; const k = numKg(d.kg), n = parseInt(d.reps) || 0; if (k && n) v += k * n; });
  if (kg) (p.blocks || []).forEach(b => { v += kg * (parseInt(b) || 0); });
  return v;
}
function extraTxt(p, u){ u = u || 'kg';
  const out = [];
  (p.drops || []).forEach(d => { if (d && (d.kg || d.reps)) out.push('drop ' + (d.kg ? d.kg + ' ' + u + ' × ' : '') + (d.reps || '–')); });
  const b = (p.blocks || []).filter(Boolean); if (b.length) out.push('blocos ' + [p.reps || '–', ...b].join(' + '));
  return out.length ? ' (' + out.join(', ') + ')' : '';
}
function partTxt(e, p, pi){ const t = e.meas && e.meas[pi] === 'tempo', nk = nkE(e, pi), pl = plE(e, pi); return (nk ? '' : pl ? (p.kg ? plTxt(numKg(p.kg) || 0, p.ex) : '–') + ' × ' : (p.kg || '–') + ' kg × ') + (p.reps || '–') + (t ? ' s' : nk ? ' reps' : '') + extraTxt(p, pl ? 'placas' : 'kg'); }
function measOpts(ex, k){ const v = plOf(ex, k) ? 'preps' : (nkOf(ex, k) ? 's' : '') + measOf(ex, k);
  return [['reps', 'Carga (kg) + reps'], ['preps', 'Placas + reps'], ['sreps', 'Só reps'], ['tempo', 'Carga + tempo'], ['stempo', 'Só tempo']].map(([o, l]) => `<option value="${o}" ${v === o ? 'selected' : ''}>${l}</option>`).join(''); }
function tecBox(ex){
  const tec = tecOfMeth(ex.method); if (!tec) return '';
  const n = tecN(ex), marked = (ex.series || []).filter(s => s.m).length, dr = tec === 'drop';
  return `<div class="tecbox"><div class="tecrow1"><span class="lbl2">${dr ? 'Drop-set' : 'Blocos'} em quais séries?</span>
    <div class="tools"><button type="button" class="icon" data-act="tec-apply" data-ex="${ex.id}" data-v="last">Só na última</button><button type="button" class="icon" data-act="tec-apply" data-ex="${ex.id}" data-v="all">Em todas as de trabalho</button></div></div>
    <label class="tecn">${dr ? 'Drops em cada série' : 'Blocos em cada série, contando o primeiro'}<input id="tecn-${ex.id}" type="number" inputmode="numeric" min="${dr ? 1 : 2}" max="6" data-tecn="${ex.id}" value="${n}"></label>
    <span class="hint">${marked ? `Marcado em ${marked} ${marked === 1 ? 'série' : 'séries'}. Para ajustar uma a uma, use o botão ${TEC[tec].l} de cada série.` : 'Nenhuma série marcada: o aluno vê só a explicação do método.'} ${dr ? 'O aluno anota a carga e as reps de cada drop.' : 'O aluno anota as reps de cada bloco, com a mesma carga.'}</span></div>`;
}
function tecChip(ex, k){ const tec = tecOfMeth(ex.method); if (!tec) return ''; const on = !!(ex.series[k] && ex.series[k].m); if (!on && ex.series[k] && ex.series[k].type !== 'trab') return '';
  return `<button type="button" class="tecchip" data-act="tec-tog" data-ex="${ex.id}" data-i="${k}" aria-pressed="${on}" aria-label="${TEC[tec].l} na série ${k + 1}">${TEC[tec].l}</button>`; }
function tecOn(ex, si){ return !!tecOfMeth(ex.method) && !!(ex.series && ex.series[si] && ex.series[si].m); }
function tecFlag(ex, si){ if (!tecOn(ex, si)) return ''; const m = db.methods.find(x => x.id === ex.method);
  return `<div class="tecflag"><span>${esc(m ? m.name : TEC[tecOfMeth(ex.method)].l)}</span></div>`; }
function tecSub(ex, si, s, np, conj){
  if (!tecOn(ex, si)) return '';
  const tec = tecOfMeth(ex.method), dr = tec === 'drop', n = tecN(ex), L = k => String.fromCharCode(65 + k), rows = [];
  const cnt = dr ? n : n - 1;
  for (let d = 0; d < cnt; d++){
    const lbl = dr ? 'Drop ' + (d + 1) : (d + 2) + 'º bloco';
    const cells = Array.from({length: np}, (_, pi) => {
      const v = (s.parts && s.parts[pi]) || {}, at = `data-k="${d}" data-ex="${ex.id}" data-set="${si}" data-part="${pi}"`;
      const kgCell = !dr ? '<span class="fld samekg" aria-hidden="true">mesma carga</span>' : nkOf(ex, pi) ? '<span class="fld nokg">sem carga</span>'
        : `<label class="fld"><input id="dk-${ex.id}-${si}-${pi}-${d}" inputmode="decimal" autocomplete="off" aria-label="Carga do drop ${d + 1}, série ${si + 1}${conj ? ' ' + L(pi) : ''}" data-in="dkg" ${at} value="${esc(((v.drops && v.drops[d]) || {}).kg || '')}"><span>${plOf(ex, pi) ? 'pl' : 'kg'}</span></label>`;
      const rv = dr ? (((v.drops && v.drops[d]) || {}).reps || '') : ((v.blocks && v.blocks[d]) || '');
      const repCell = `<label class="fld"><input id="${dr ? 'dr' : 'bk'}-${ex.id}-${si}-${pi}-${d}" inputmode="numeric" autocomplete="off" aria-label="Repetições ${dr ? 'do drop ' + (d + 1) : 'do ' + (d + 2) + 'º bloco'}, série ${si + 1}${conj ? ' ' + L(pi) : ''}" data-in="${dr ? 'dreps' : 'blk'}" ${at} value="${esc(rv)}"><span>reps</span></label>`;
      return `<div class="part ${conj ? 'withl' : ''}">${conj ? `<span class="plabel">${L(pi)}</span>` : ''}<span class="target tecl">${lbl}</span>${kgCell}${repCell}</div>`;
    }).join('');
    rows.push(`<div class="set tecx ${s.done ? 'done' : ''}"><span class="sn tecarrow" aria-hidden="true">↳</span><div class="parts ${conj ? 'conj' : ''}">${cells}</div><span class="tecsp"></span></div>`);
  }
  return `<div class="tecsub" id="tsub-${ex.id}-${si}">${rows.join('')}</div>`;
}
const trainOpen = () => { const m = (db.draftMeta || {})[draftKey()]; return !!m && Date.now() - m < 6 * 3600e3; };
function startHTML(d){
  const ns = d.ex.reduce((a, ex) => a + targets(ex).length, 0), has = Object.keys(db.drafts[draftKey()] || {}).some(x => x !== '__cardio');
  return `<button type="button" class="photobtn" data-act="sum-open">${ICON_CAM}<span><b>Ficha do dia numa tela só</b><small>Para mostrar ao professor da academia ou tirar foto</small></span></button>
    <button type="button" class="btn block startbtn" data-act="train-start"><span class="st-ic">${ICON_PLAY}</span><span><b>${has ? 'Continuar de onde parei' : 'Começar treino'}</b><small>${[d.ex.length ? d.ex.length + (d.ex.length === 1 ? ' exercício' : ' exercícios') + ' · ' + ns + ' séries · cerca de ' + Math.max(15, Math.round(ns * 2.6 / 5) * 5) + ' min' : '', (d.mob || []).length ? d.mob.length + ' de mobilidade' : ''].filter(Boolean).join(' · ')}</small></span></button>${cardioCard(d, 'start')}`;
}
/* som no fim do descanso (o iPhone não deixa app web vibrar; o som toca com o app aberto) */
let AC = null;
function audioUnlock(){ try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch(e){ AC = null; } }
function restBeep(){
  try { if (!AC) return; if (AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime + 0.02;
    [0, 0.22, 0.44].forEach((dt, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = i === 2 ? 1175 : 880;
      g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(0.35, t0 + dt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.18);
      o.connect(g); g.connect(AC.destination); o.start(t0 + dt); o.stop(t0 + dt + 0.2); });
  } catch(e){}
}
const tgtFmt = (t, m) => m === 'tempo' && t && !/s|seg|min/i.test(t) ? t + ' s' : t;
const markTxt = b => (b.kg ? ldV(b.kg, b.pl) + ' × ' : '') + b.reps + (b.t ? ' s' : '');
const stypeOf = (ex, i) => (ex.series && ex.series[i] && ex.series[i].type) || 'trab';
const countType = (ex, t) => (ex.series || []).filter(s => s.type === t).length;
const dot = t => `<i class="sdot ${t}" title="${STYPES[t].l}"></i>`;
function restSecs(r){ const m = String(r || '').match(/(\d+):(\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : 90; }
function fmt(s){ s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function lastEntry(st, exId, items){
  for (let k = st.logs.length - 1; k >= 0; k--){ const e = st.logs[k].entries.find(e => e.exId === exId && (!items || e.items.join() === items.join())); if (e) return e; }
  return null;
}
function dateBR(iso, opts){ try { return new Date(iso).toLocaleDateString('pt-BR', opts || {weekday:'short', day:'2-digit', month:'2-digit'}); } catch(e){ return ''; } }
const ddmm = iso => dateBR(iso, {day:'2-digit', month:'2-digit'});
function shortTitle(t){ return (t || '').split(/[ ,]/)[0] || '—'; }
function ytId(url){ const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/); return m ? m[1] : null; }
function videoUrl(l){ const id = ytId(l.video); return id ? 'https://www.youtube.com/watch?v=' + id : (l.video || ''); }
function usage(libId){ let n = 0; db.students.forEach(s => Object.values(s.days).forEach(d => d.ex.forEach(e => { if (e.items.includes(libId)) n++; }))); return n; }
function exName(ex){ return ex.items.map(i => lib(i).name).join(' + '); }

function dayMuscles(day){
  const prim = {}, sec = {};
  const pOn = {}, sOn = {};
  day.ex.forEach(ex => { const n = (ex.series || []).filter(s => s.type === 'trab').length, on = (ex.series || []).some(s => s.type !== 'aq'); ex.items.forEach(id => { const l = lib(id);
    l.primary.forEach(m => { prim[m] = (prim[m] || 0) + n; if (on) pOn[m] = 1; }); l.secondary.forEach(m => { sec[m] = (sec[m] || 0) + n; if (on) sOn[m] = 1; }); }); });
  const levels = {}; MUSCLES.forEach(([k]) => levels[k] = pOn[k] ? 2 : sOn[k] ? 1 : 0);
  return {levels, prim, sec};
}

const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10.5" stroke="currentColor" stroke-width="1.6"/><path d="M10 8.3v7.4l6-3.7z" fill="currentColor"/></svg>';
const ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- body map ---------- */
const HEAD = '<ellipse class="nb" cx="60" cy="18" rx="10.5" ry="13.5"/><path class="nb" d="M55 30 L65 30 L66.5 40 L53.5 40 Z"/>';
const FRONT = [
  ['trapezio','M53.5 38 C48 42 43 44.5 37.5 46.5 L53 46 Z'],
  ['delt_med','M33 47 C29 47.5 24 52 24 60.5 C24 65.5 25 69.5 27 72.5 C28 70 29.2 67.8 30.5 66 C30 61 29.8 56.5 30 53 C30.6 50.5 31.6 48.5 33 47 Z'],
  ['delt_ant','M33 47 C34.5 46.6 36 46.5 37 46.5 C39 48.5 40 51.5 40 55.5 C35.5 58 32.5 61.5 30.5 66 C29.8 61 29.8 56.5 30 53 C30.6 50.5 31.6 48.5 33 47 Z'],
  ['peitoral','M42 49.5 C48 46.5 55 47.5 59.5 49.5 L59.5 71 C52 74 45 73 40 68 C38 62 39 55 42 49.5 Z'],
  ['biceps','M28 75 C30 67 34 61 39 59 C40 68 38 81 35 91 C32 93 29 93 27 90 C26 85 26 80 28 75 Z'],
  ['antebraco','M27 95 C30 96 33 96 35 94 C35 104 32 117 29 127 L24 127 C22 117 23 104 27 95 Z'],
  [null,'M23 129.5 L30 129.5 C31 134 30 139 27 141 C24 140 22 135 23 129.5 Z'],
  ['obliquos','M41 71.5 C44 74 47 75 48.5 76 L48.5 115 C45 112 42 107 41 99 C40 91 40 81 41 71.5 Z'],
  ['abdomen','M50.5 75 L59.5 75 L59.5 118 C55.5 119.5 52.5 118.5 50.5 115.5 Z'],
  [null,'M41 117 C46 119.5 53 121.5 59.5 121 L59.5 124 C56 123.5 53 124 51 125.5 C47 122.5 44 121.5 40.5 122 Z'],
  ['quadriceps','M40 123.5 C45 120.5 52 122.5 55.5 127.5 C56.5 145 55.5 167 53.5 185 C49.5 188 45 188 42 185 C38 167 37 145 40 123.5 Z'],
  ['adutores','M57 126 C58 124 59 122.5 59.5 122 L59.5 138 C58.5 150 57.5 158 56 165 C57 150 57.5 138 57 126 Z'],
  [null,'M43 188.5 C46 190.5 51 190.5 53.5 188.5 L53.5 196 C50 198 46.5 198 43 196 Z'],
  ['panturrilha','M42 199 C46 197 52 197 55 200 C55 214 53 228 51 240 L46 240 C43 228 41 213 42 199 Z'],
  [null,'M45 242 L52 242 C54 246 54 250 52 252 L44 252 C43 249 44 245 45 242 Z']
];
const BACK = [
  ['trapezio','M60 31 L60 79 C55 67 48 57 37.5 48 C43 45 49 42 54 36.5 Z'],
  ['delt_med','M33 47 C29 47.5 24 52 24 60.5 C24 65.5 25 69.5 27 72.5 C28 70 29.2 67.8 30.5 66 C30 61 29.8 56.5 30 53 C30.6 50.5 31.6 48.5 33 47 Z'],
  ['delt_post','M33 47 C34.5 46.6 36 46.5 37 46.5 C39 48.5 40 51.5 40 55.5 C35.5 58 32.5 61.5 30.5 66 C29.8 61 29.8 56.5 30 53 C30.6 50.5 31.6 48.5 33 47 Z'],
  ['costas','M41 57 C47 60 54 68 59.5 81 L59.5 97 C53 101 47 104 43 106 C40 96 38 81 38 68 C38 63 39 59 41 57 Z'],
  ['triceps','M28 75 C30 67 34 61 39 59 C40 68 38 81 35 91 C32 93 29 93 27 90 C26 85 26 80 28 75 Z'],
  ['antebraco','M27 95 C30 96 33 96 35 94 C35 104 32 117 29 127 L24 127 C22 117 23 104 27 95 Z'],
  [null,'M23 129.5 L30 129.5 C31 134 30 139 27 141 C24 140 22 135 23 129.5 Z'],
  ['lombar','M45 107.5 C50 103.5 55 100.5 59.5 99.5 L59.5 117 C54 117 49 116 45 113.5 Z'],
  ['abdutores','M40 110 C42.5 112.5 45 115 47 118 C45 122 42.5 125.5 40 128 C38.8 121.5 38.8 115.5 40 110 Z'],
  ['gluteos','M43.5 118.5 C48 116.5 55 117 59.5 119 L59.5 141 C54 146 47 146 43 141 C40.5 135 40.5 125 43.5 118.5 Z'],
  ['posteriores','M41 146.5 C47 149.5 54 149.5 58 146.5 C58 160 56 174 54 186 C50 189 46 189 43 186 C40 172 39 158 41 146.5 Z'],
  [null,'M43 189 C46 191 51 191 54 189 L53.5 196 C50 197.5 46.5 197.5 43 196 Z'],
  ['panturrilha','M42 199 C45 195 53 195 56 200 C57 211 55 223 52 233 L46 233 C42 223 40 211 42 199 Z'],
  [null,'M46 235 L52 235 L53.5 252 L44 252 Z']
];
function half(shapes, lv){ return shapes.map(([m, d]) => m ? `<path class="mu l${lv[m] || 0}" d="${d}"><title>${MNAME[m]}</title></path>` : `<path class="nb" d="${d}"/>`).join(''); }
function figure(shapes, lv, cap){
  const h = half(shapes, lv);
  return `<figure><svg viewBox="18 0 84 256" role="img" aria-label="Corpo, vista de ${cap.toLowerCase()}">${HEAD}<g>${h}</g><g transform="translate(120 0) scale(-1 1)">${h}</g></svg><figcaption>${cap}</figcaption></figure>`;
}
// mapa novo (bodymap.js): corpo masculino ou feminino, conforme o cadastro do aluno; sem o arquivo, usa o desenho antigo
const BODY_NM = {'delt_ant delt_med delt_post': 'Deltoides', 'gluteos abdutores': 'Glúteos'};
// deltoide por vista: na frente acende pelo anterior e medial; nas costas, pelo posterior e medial
const BODY_VIEW = {Frente: {'delt_ant delt_med delt_post': 'delt_ant delt_med'}, Costas: {'delt_ant delt_med delt_post': 'delt_post delt_med'}};
function figure2(v, lv, cap){
  // cada forma pode ter vários traços; cada traço vira um <path> (alguns começam com movimento relativo)
  const p = v.s.map(([k0, ds]) => { const k = (BODY_VIEW[cap] && BODY_VIEW[cap][k0]) || k0, c = k === 'hr' ? 'hr' : !k ? 'nb' : 'mu l' + Math.max(...k.split(' ').map(m => lv[m] || 0));
    const tt = k && k !== 'hr' ? `<title>${BODY_NM[k0] || MNAME[k] || ''}</title>` : '';
    return ds.map(d => `<path class="${c}" d="${d}">${tt}</path>`).join(''); }).join('');
  return `<figure><svg viewBox="${v.vb}" role="img" aria-label="Corpo, vista de ${cap.toLowerCase()}">${p}</svg><figcaption>${cap}</figcaption></figure>`;
}
const bodySexOf = s => s && s.sex === 'f' ? 'f' : 'm';
function bodyMap(lv, sm, sex){
  const B = window.JAU_BODY && window.JAU_BODY[sex === 'f' ? 'f' : 'm'];
  if (B) return `<div class="bodymap bm2 ${sm ? 'sm' : ''}">${figure2(B.front, lv, 'Frente')}${figure2(B.back, lv, 'Costas')}</div>`;
  return `<div class="bodymap ${sm ? 'sm' : ''}">${figure(FRONT, lv, 'Frente')}${figure(BACK, lv, 'Costas')}</div>`;
}
function legend(){ return '<div class="legend"><span><i></i>Principal</span><span><i class="s"></i>Auxiliar</span><span><i class="z"></i>Não treinado</span></div>'; }
function muscleCard(day, title, sm){
  const {levels, prim, sec} = dayMuscles(day);
  const p = Object.entries(prim).filter(([k]) => levels[k] === 2).sort((a, b) => b[1] - a[1]);
  const s = Object.keys(sec).filter(k => levels[k] === 1);
  // título no topo; mapa e legenda juntos; músculos em dois grupos com nome
  const grp = (lab, items) => items.length ? `<div class="mgrp"><p class="mglab">${lab}</p><div class="mtags">${items.join('')}</div></div>` : '';
  return `<section class="card mapcard mc2 ${sm ? 'sm' : ''}">
    <div class="mhead"><p class="eyebrow">Mapa muscular</p><h3>${esc(title)}</h3></div>
    <div class="mfig">${bodyMap(levels, sm, bodySexOf(stu0()))}${legend()}</div>
    <div class="mlist">${grp('Principais', p.map(([k, n]) => `<span class="mtag"><i></i>${MNAME[k]}${n ? ` <small>${n} ${n === 1 ? 'série' : 'séries'}</small>` : ''}</span>`))}${grp('Auxiliares', s.map(k => `<span class="mtag s"><i></i>${MNAME[k]}</span>`))}${p.length || s.length ? '' : '<p class="small muted">Os exercícios deste treino ainda não têm músculos definidos.</p>'}</div></section>`;
}

/* ---------- alternativas, recordes, conquistas, alertas ---------- */
const ICON_SWAP = '<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h13l-3.5-3.5M19 16H6l3.5 3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_COPY = '<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="2"/><path d="M15.5 5.5V5a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 5v8A1.5 1.5 0 0 0 6 14.5h.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICON_UP = '<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_CAM = '<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.4-2h5.8l1.4 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12.5" r="3.3" stroke="currentColor" stroke-width="2"/></svg>';
const ICON_PLUS = '<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const ICON_CHAT = '<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 19.5l1.3-3.6A7.5 7.5 0 1 1 8.6 18.6z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 10.5h6M9 13.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const waNum = () => String((db.settings && db.settings.wa) || '').replace(/\D/g, '');
const waLink = msg => `https://wa.me/${waNum()}?text=${encodeURIComponent(msg)}`;
const waPretty = () => { const n = waNum().replace(/^55/, ''); return n.length >= 10 ? `(${n.slice(0, 2)}) ${n.slice(2, -4)}-${n.slice(-4)}` : n; };
const ICON_TROPHY = '<svg class="trophy" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3.5h10V8a5 5 0 0 1-10 0V3.5z" fill="currentColor"/><path d="M7 5.5H4.5A2.5 2.5 0 0 0 7 9.5M17 5.5h2.5A2.5 2.5 0 0 1 17 9.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 13v3.5M8.5 20.5h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 16.5h5v4h-5z" fill="currentColor"/></svg>';
function usedItems(ex, rec){ const sw = (rec && rec.swap) || {}; return ex.items.map((id, k) => sw[k] && ex.alt && ex.alt[k] ? ex.alt[k] : id); }
const beats = (c, b) => !b || c.kg > b.kg || (c.kg === b.kg && c.reps > b.reps);
function bestSets(e, pi){
  const out = [];
  e.sets.forEach((s, si) => { if ((s.type || 'trab') !== 'trab' || s.done === false) return; const p = s.parts[pi]; if (!p) return;
    const tmp = !!(e.meas && e.meas[pi] === 'tempo') || nkE(e, pi), kg0 = partV(e, pi, p), r = parseInt(p.reps) || 0; if ((kg0 || tmp) && r) out.push({kg: kg0 || 0, reps: r, si, pl: plE(e, pi)}); });
  return out;
}
let prCache = {k: null, v: null}, dataVer = 0;
function prHistory(st){
  const key = dataVer + '|' + st.id + '|' + st.logs.length + '|' + (st.logs.length ? st.logs[st.logs.length - 1].id : '');
  if (prCache.k === key) return prCache.v;
  const best = {}, prs = {}; let count = 0;
  st.logs.slice().sort((a, b) => a.date < b.date ? -1 : 1).forEach(l => l.entries.forEach(e => e.items.forEach((lid, pi) => {
    bestSets(e, pi).forEach(c => {
      const t = !!(e.meas && e.meas[pi] === 'tempo');
      if (best[lid] && beats(c, best[lid])){ (prs[l.id] = prs[l.id] || []).push({libId: lid, kg: c.kg, reps: c.reps, si: c.si, exId: e.exId, t, pl: c.pl}); count++; }
      if (beats(c, best[lid])) best[lid] = {kg: c.kg, reps: c.reps, date: l.date, t, pl: c.pl};
    });
  })));
  prCache = {k: key, v: {best, prs, count}};
  return prCache.v;
}
function draftPRs(st, ex, rec){
  const out = new Set(); if (!rec || !rec.sets) return out;
  const h = prHistory(st).best;
  usedItems(ex, rec).forEach((lid, pi) => {
    let b = h[lid] ? {kg: h[lid].kg, reps: h[lid].reps} : null; if (!b) return; const isPl = plOf(ex, pi);
    targets(ex).forEach((_, si) => {
      if (stypeOf(ex, si) !== 'trab') return; const s = rec.sets[si]; if (!s || !s.done) return;
      const p = s.parts && s.parts[pi]; if (!p) return;
      const k0 = numKg(p.kg), c = {kg: k0 !== null && isPl ? plVal(k0, p.ex) : k0, reps: parseInt(p.reps) || 0}; if ((!c.kg && measOf(ex, pi) !== 'tempo') || !c.reps) return; c.kg = c.kg || 0;
      if (beats(c, b)){ out.add(si + '-' + pi); b = c; }
    });
  });
  return out;
}
// Conquistas = trilhas (uma medalha que sobe de nível) + medalhas especiais avulsas.
// Quem tem nível é a medalha, não o aluno. Níveis: Bronze, Prata, Ouro, Platina e Diamante (o mais difícil).
const TK = ['b', 's', 'g', 'p', 'd'];
const ACHT = {b: 'Bronze', s: 'Prata', g: 'Ouro', p: 'Platina', d: 'Diamante'};
const ptBR = v => Number(v).toLocaleString('pt-BR');
const jauTxt = d => d < 365 ? Math.floor(d / 30) + (Math.floor(d / 30) === 1 ? ' mês' : ' meses') : (d / 365 >= 2 ? Math.floor(d / 365) + ' anos' : '1 ano');
const TRILHAS = [
  {id: 'treinos', c: 'freq', n: 'Treinos', k: 'total', lv: [10, 50, 100, 250, 500], ic: v => v, l: v => v + ' treinos no total'},
  {id: 'mes', c: 'freq', n: 'Mês forte', k: 'maxMonth', lv: [8, 12, 16, 20, 24], ic: v => 'M' + v, l: v => v + ' treinos no mesmo mês'},
  {id: 'semc', c: 'seq', n: 'Semanas completas', k: 'fullWeeks', lv: [1, 5, 10, 25, 52], ic: v => v + '✓', l: v => v === 1 ? 'Uma semana com todos os treinos do plano' : v + ' semanas com todos os treinos do plano'},
  {id: 'seq', c: 'seq', n: 'Sequência', k: 'bestStreak', lv: [4, 8, 16, 26, 52], ic: v => v + 'S', l: v => v + ' semanas seguidas com 3+ treinos'},
  {id: 'jau', c: 'seq', n: 'Tempo de Jau', k: 'since', lv: [90, 180, 365, 730, 1095], ic: v => v < 365 ? Math.floor(v / 30) + 'M' : v / 365 + 'A', l: v => jauTxt(v) + ' de consultoria', p: jauTxt},
  {id: 'pr', c: 'rec', n: 'Recordes pessoais', k: 'prsX', lv: [5, 25, 50, 100, 250], ic: v => v + 'PR', l: v => v + ' recordes pessoais'},
  {id: 'tons', c: 'carga', n: 'Carga total', k: 'tons', lv: [10, 50, 250, 500, 1000], ic: v => v >= 1000 ? v / 1000 + 'kt' : v + 't', l: v => ptBR(v) + ' toneladas levantadas', u: ' t'},
  {id: 'sess', c: 'carga', n: 'Treino pesado', k: 'sessT', lv: [3, 5, 7, 10, 15], ic: v => v + 't', l: v => v + ' toneladas num só treino', u: ' t'},
  {id: 'week', c: 'carga', n: 'Semana pesada', k: 'weekT', lv: [10, 20, 30, 40, 60], ic: v => v + 't', l: v => v + ' toneladas numa semana', u: ' t'},
  {id: 'sets', c: 'carga', n: 'Séries', k: 'sets', lv: [100, 500, 1000, 2500, 5000], ic: v => v >= 1000 ? v / 1000 + 'k' : v, l: v => ptBR(v) + ' séries de trabalho'},
  {id: 'hrs', c: 'esp', n: 'Horas de treino', k: 'hrs', lv: [10, 50, 100, 250, 500], ic: v => v + 'h', l: v => v + ' horas de treino', u: ' h'},
  {id: 'exs', c: 'esp', n: 'Repertório', k: 'exs', lv: [10, 25, 50, 75, 100], ic: v => v + 'ex', l: v => v + ' exercícios diferentes'}
];
// medalhas especiais avulsas (a cor mostra o quanto é difícil)
const AVULSAS = [
  {id: 't1', c: 'esp', t: 'b', ic: '1', n: 'Primeiro treino', d: 'O começo de tudo', k: 'total', v: 1},
  {id: 'pr1', c: 'esp', t: 'b', ic: 'PR', n: 'Primeiro recorde', d: 'Superou a melhor marca', k: 'prsX', v: 1},
  {id: 'px3', c: 'esp', t: 's', ic: '×3', n: 'Dia inspirado', d: '3 recordes no mesmo treino', k: 'prSess', v: 3},
  {id: 'px5', c: 'esp', t: 'g', ic: '×5', n: 'Dia histórico', d: '5 recordes no mesmo treino', k: 'prSess', v: 5},
  {id: 'early1', c: 'esp', t: 'b', ic: '☀', n: 'Madrugador', d: 'Começou um treino antes das 7h', k: 'early', v: 1},
  {id: 'early10', c: 'esp', t: 'g', ic: '☀10', n: 'Clube das 6', d: '10 treinos começados antes das 7h', k: 'early', v: 10},
  {id: 'night1', c: 'esp', t: 'b', ic: '☾', n: 'Coruja', d: 'Começou um treino depois das 21h', k: 'night', v: 1},
  {id: 'night10', c: 'esp', t: 's', ic: '☾10', n: 'Coruja de carteirinha', d: '10 treinos começados depois das 21h', k: 'night', v: 10},
  {id: 'fds10', c: 'esp', t: 's', ic: 'FDS', n: 'Fim de semana também', d: '10 treinos no sábado ou domingo', k: 'wkend', v: 10}
];
// cada nível de cada trilha vira uma "unidade" para contar e para saber o que é novo no fim do treino
const ACH = AVULSAS.concat(...TRILHAS.map(tr => tr.lv.map((v, i) => ({id: tr.id + '-' + i, tr: tr.id, lvl: i, c: tr.c, t: TK[i], ic: String(tr.ic(v)), n: tr.n, d: tr.l(v), k: tr.k, v}))));
const ACHC = [['freq', 'Frequência'], ['seq', 'Constância'], ['rec', 'Recordes'], ['carga', 'Carga movida'], ['esp', 'Especiais']];
// recordes "de verdade": um por exercício em cada treino, e nunca no primeiro treino daquele exercício
// (no primeiro treino, subir a carga de uma série para outra não é recorde: é o aluno achando a carga)
function prReal(st){
  const k = st.id + '|' + st.logs.length + '|' + (st.logs.length ? st.logs[st.logs.length - 1].id : '');
  if (prReal.c && prReal.c.k === k) return prReal.c.v;
  const prs = prHistory(st).prs, first = {}, bySess = {}; let total = 0;
  st.logs.slice().sort((a, b) => a.date < b.date ? -1 : 1).forEach(l => {
    (l.entries || []).forEach(e => (e.items || []).forEach(lid => { if (!(lid in first)) first[lid] = l.id; }));
    const ex = new Set((prs[l.id] || []).map(p => p.libId).filter(lid => first[lid] !== l.id));
    if (ex.size){ bySess[l.id] = ex.size; total += ex.size; } });
  prReal.c = {k, v: {total, bySess}}; return prReal.c.v;
}
function achMore(st){
  const logs = st.logs || [], prs = prHistory(st).prs, mon = new Map(), wv = new Map(), ex = new Set();
  let maxSess = 0, sets = 0, dur = 0, early = 0, night = 0, wkend = 0, prSess = 0;
  logs.forEach(l => { let v = 0;
    (l.entries || []).forEach(e => { (e.items || []).forEach(i => ex.add(i)); (e.sets || []).forEach(s => { if (s.done === false || (s.type || 'trab') !== 'trab') return; sets++;
      (s.parts || []).forEach((p, pi) => { if ((e.meas && e.meas[pi] === 'tempo') || plE(e, pi)) return; v += partVol(p, numKg(p.kg), parseInt(p.reps) || 0); }); }); });
    maxSess = Math.max(maxSess, v);
    const d = new Date(l.date), s0 = new Date(+d - (l.dur || 0) * 1000), wk = dayKeyOf(weekStart(d)), mk = d.getFullYear() + '-' + d.getMonth();
    wv.set(wk, (wv.get(wk) || 0) + v); if (!l.cardioOnly) mon.set(mk, (mon.get(mk) || 0) + 1);
    dur += l.dur || 0; const h = s0.getHours(); if (h < 7) early++; if (h >= 21) night++; const wd = d.getDay(); if (wd === 0 || wd === 6) wkend++;
    prSess = Math.max(prSess, (prReal(st).bySess[l.id] || 0)); });
  const first = logs.length ? Math.min(...logs.map(l => +new Date(l.date))) : 0;
  const rp = prReal(st);
  return {prsX: rp.total, sessT: maxSess / 1000, weekT: Math.max(0, ...wv.values()) / 1000, sets, hrs: dur / 3600, early, night, wkend, exs: ex.size, prSess, maxMonth: Math.max(0, ...mon.values()), since: first ? Math.floor((Date.now() - first) / 864e5) : 0};
}
function achStats(st){
  const days = trainedDays(st), plan = plannedPerWeek(st), target = Math.max(1, Math.min(3, plan));
  const wk = new Map(); days.forEach(d => { const k = dayKeyOf(weekStart(d)); wk.set(k, (wk.get(k) || 0) + 1); });
  let fullWeeks = 0, bestStreak = 0, cur = 0;
  if (days.length){
    const end = weekStart(new Date()); let w = weekStart(days[0]);
    while (w <= end){ const n = wk.get(dayKeyOf(w)) || 0, isNow = dayKeyOf(w) === dayKeyOf(end);
      if (plan && n >= plan) fullWeeks++;
      if (n >= target){ cur++; bestStreak = Math.max(bestStreak, cur); } else if (!isNow) cur = 0;
      w = new Date(w); w.setDate(w.getDate() + 7); }
  }
  let vol = 0;
  st.logs.forEach(l => l.entries.forEach(e => e.sets.forEach(s => { if (s.done === false || (s.type || 'trab') !== 'trab') return; s.parts.forEach((p, pi) => { if ((e.meas && e.meas[pi] === 'tempo') || plE(e, pi)) return; const kg = numKg(p.kg), r = parseInt(p.reps) || 0; vol += partVol(p, kg, r); }); })));
  return Object.assign({total: st.logs.length, fullWeeks, bestStreak, prs: prHistory(st).count, tons: vol / 1000}, achMore(st));
}
function unlocked(st){ const s = achStats(st); return ACH.filter(a => (s[a.k] || 0) >= a.v); }
const medal = (a, on) => `<span class="medal ${on ? 'on' : ''} t-${a.t || 'b'}" aria-hidden="true"><span>${a.ic}</span></span>`;
// situação de uma trilha: nível atual (-1 = nenhum) e quanto falta para o próximo
function trState(tr, s){
  const x = s[tr.k] || 0; let i = -1; tr.lv.forEach((v, j) => { if (x >= v) i = j; });
  const nx = i < tr.lv.length - 1 ? tr.lv[i + 1] : 0;
  return {x, i, nx, pct: nx ? Math.min(1, x / nx) : 1};
}
const trProg = (tr, x) => tr.p ? tr.p(x) : fmtKg(Math.floor(x * 10) / 10) + (tr.u || '');
function trRow(tr, s){
  const r = trState(tr, s), cur = r.i >= 0 ? TK[r.i] : 'b', on = r.i >= 0;
  const ic = String(tr.ic(on ? tr.lv[r.i] : tr.lv[0]));
  const pips = tr.lv.map((v, j) => `<i class="t-${TK[j]} ${j <= r.i ? 'on' : ''}" title="${ACHT[TK[j]]}: ${esc(tr.l(v))}"></i>`).join('');
  const sub = r.nx ? `${trProg(tr, Math.min(r.x, r.nx))} de ${trProg(tr, r.nx)} para ${ACHT[TK[r.i + 1]]}` : 'Nível máximo';
  return `<div class="trk ${on ? 'on' : ''}">${medal({t: cur, ic}, on)}<div class="trb"><p class="trn"><b>${esc(tr.n)}</b>${on ? `<small class="achtier t-${cur}">${ACHT[cur]}</small>` : ''}</p>
    <span class="trd">${esc(on ? tr.l(tr.lv[r.i]) : 'Bronze com ' + tr.l(tr.lv[0]).replace(/^Uma semana/, '1 semana').toLowerCase())}</span>
    <span class="trpips" aria-hidden="true">${pips}</span>${r.nx ? `<i class="achbar" aria-hidden="true"><i style="width:${Math.round(r.pct * 100)}%"></i></i>` : ''}<span class="trs">${sub}</span></div></div>`;
}
function achSection(st){
  const s = achStats(st), on = a => (s[a.k] || 0) >= a.v, un = ACH.filter(on);
  const av = a => `<div class="ach ${on(a) ? 'on' : ''}">${medal(a, on(a))}<b>${a.n}</b><span>${a.d}</span>${on(a) ? `<small class="achtier t-${a.t}">${ACHT[a.t]}</small>` : ''}</div>`;
  let body;
  if (state.achAll) body = `<p class="achleg">${TK.map(k => `<span class="t-${k}">${ACHT[k]}</span>`).join('')}</p>` + ACHC.map(([c, l]) => {
      const trs = TRILHAS.filter(tr => tr.c === c), avs = c === 'esp' ? AVULSAS : [];
      return `<div class="achcat"><p class="achct">${l}</p>${trs.map(tr => trRow(tr, s)).join('')}${avs.length ? `<p class="achct sm">Medalhas especiais<span>${avs.filter(on).length} de ${avs.length}</span></p><div class="achgrid">${avs.map(av).join('')}</div>` : ''}</div>`; }).join('');
  else {
    const near = TRILHAS.map(tr => ({tr, r: trState(tr, s)})).filter(o => o.r.nx).sort((x, y) => y.r.pct - x.r.pct).slice(0, 4);
    const esp = AVULSAS.filter(on).slice(-4);
    body = (near.length ? `<p class="achct">Mais perto do próximo nível</p>${near.map(o => trRow(o.tr, s)).join('')}` : '') + (esp.length ? `<p class="achct">Medalhas especiais</p><div class="achgrid">${esp.map(av).join('')}</div>` : '');
  }
  return `<section class="card achsec"><div class="sechd"><p class="eyebrow">Conquistas</p><span class="muted small">${un.length} de ${ACH.length}</span></div>${body}
    <button type="button" class="moreb" data-act="ach-all">${state.achAll ? 'Mostrar menos' : 'Ver todas as medalhas'}</button></section>`;
}
function recordsSection(st){
  const h = prHistory(st);
  const all = Object.entries(h.best).map(([id, b]) => ({id, ...b})).sort((a, b) => a.date < b.date ? 1 : -1), rows = state.recAll ? all : all.slice(0, 5);
  if (!rows.length) return '';
  return `<section class="card"><div class="sechd"><p class="eyebrow">Melhores marcas</p><span class="muted small">${prReal(st).total} ${prReal(st).total === 1 ? 'recorde batido' : 'recordes batidos'}</span></div>
    <div class="reclist">${rows.map(r => `<div class="rec">${ICON_TROPHY}<span class="nm">${esc(lib(r.id).name)}<small>${dateBR(r.date, {day:'2-digit', month:'2-digit'})}</small></span><b>${esc(markTxt(r))}</b></div>`).join('')}</div>${all.length > 5 ? `<button type="button" class="moreb" data-act="rec-all">${state.recAll ? 'Mostrar menos' : 'Ver todas as marcas (' + all.length + ')'}</button>` : ''}</section>`;
}
function alertFor(s){
  const plan = plannedPerWeek(s); if (!plan) return null;
  if (!s.logs.length) return {lvl:'info', t:'Ainda não fez o primeiro treino'};
  const last = new Date(s.logs.reduce((m, l) => l.date > m ? l.date : m, s.logs[0].date));
  const t0 = new Date(); t0.setHours(0, 0, 0, 0); const l0 = new Date(last); l0.setHours(0, 0, 0, 0);
  const days = Math.round((t0 - l0) / 864e5);
  if (days >= 7) return {lvl:'high', days, t:`Sem treinar há ${days} dias`};
  if (days >= 4) return {lvl:'mid', days, t:`Sem treinar há ${days} dias`};
  const n14 = trainedDays(s).filter(d => d >= new Date(Date.now() - 14 * 864e5)).length;
  if (n14 < plan) return {lvl:'mid', t:`Só ${n14} ${n14 === 1 ? 'treino' : 'treinos'} nos últimos 14 dias (plano: ${plan * 2})`};
  return null;
}
function nudgeMsg(s){
  const a = alertFor(s) || {}, first = s.name.split(' ')[0];
  if (!s.logs.length) return `Oi, ${first}! Sua ficha já está no app. Bora fazer o primeiro treino? Qualquer dúvida, me chama!`;
  if (a.days) return `Oi, ${first}! Tudo certo? Vi que faz ${a.days} dias desde seu último treino e senti sua falta. Aconteceu alguma coisa? Se a rotina apertou, me conta que eu ajusto o treino pra caber no seu tempo. Bora voltar com tudo! 💪`;
  return `Oi, ${first}! Tudo certo? Notei que os treinos diminuíram nas últimas semanas. Se algo estiver atrapalhando, me conta que a gente ajusta a ficha. Bora retomar o ritmo! 💪`;
}
function attentionHTML(){
  if (!db.students.length) return '';
  const list = db.students.map(s => ({s, a: alertFor(s)})).filter(x => x.a).sort((x, y) => ({high:0, mid:1, info:2}[x.a.lvl] - {high:0, mid:1, info:2}[y.a.lvl]));
  if (!list.length) return `<section class="attn okk"><b>Todos os alunos em dia</b><span>Ninguém está há 4 dias ou mais sem treinar.</span></section>`;
  return `<section class="attn"><div class="attn-h"><b>Precisam de atenção</b><span class="cnt">${list.length}</span></div>
    ${list.map(({s, a}) => `<div class="attn-row ${a.lvl}"><i class="lv"></i><div class="who"><b>${esc(s.name)}</b><span>${esc(a.t)}</span></div>
      <div class="acts"><button type="button" class="icon" data-act="nudge" data-v="${s.id}">Copiar mensagem</button><button type="button" class="icon" data-act="p-track" data-v="${s.id}">Ver aluno</button></div></div>`).join('')}
    <p class="hint">Alerta quando o aluno fica 4 dias ou mais sem treinar, ou faz menos da metade do planejado nas últimas 2 semanas.</p></section>`;
}
function nextProto(p){ p = String(p || 'Protocolo 0'); const m = p.match(/(\d+)\s*$/); return m ? p.replace(/(\d+)\s*$/, String(+m[1] + 1)) : p + ' 2'; }
function touchStart(){ db.draftMeta = db.draftMeta || {}; const k = draftKey(); if (!db.draftMeta[k]) db.draftMeta[k] = Date.now(); db.draftEdit = db.draftEdit || {}; db.draftEdit[k] = Date.now(); }
function sessVol(l){
  let sets = 0, vol = 0;
  (l.entries || []).forEach(e => (e.sets || []).forEach(x => { if (!x.done) return; sets++; if ((x.type || 'trab') !== 'trab') return; (x.parts || []).forEach((p, pi) => { if ((e.meas && e.meas[pi] === 'tempo') || plE(e, pi)) return; const kg = numKg(p.kg), r = parseInt(p.reps) || 0; vol += partVol(p, kg, r); }); }));
  return {sets, vol: Math.round(vol)};
}
function doneData(st){
  const l = st.logs.find(x => x.id === state.done.logId); if (!l) return null;
  const s = sessVol(l);
  return {l, sets: s.sets, vol: s.vol, up: volUp(st, l, s.vol)};
}
/* quanto o volume load subiu em relação à última vez que o aluno fez ESTE treino (mesmo dia da ficha, mesmo protocolo).
   Só devolve número quando subiu pelo menos 1%; se manteve ou caiu, devolve 0 e nada aparece. */
function volUp(st, l, vol){
  if (!vol) return 0;
  const prev = (st.logs || []).filter(x => !x.cardioOnly && x.id !== l.id && x.date < l.date && (l.day ? x.day === l.day : !!l.title && x.title === l.title) && (!l.protocol || !x.protocol || x.protocol === l.protocol))
    .sort((a, b) => a.date < b.date ? 1 : -1)[0];
  // se da última vez o treino ficou pela metade (bem menos séries), a comparação não é justa: não mostra
  if (!prev) return 0; const ps = sessVol(prev), pv = ps.vol, ns = sessVol(l).sets; if (!pv || ps.sets < ns * .8) return 0;
  const pct = Math.round((vol - pv) / pv * 100); return pct >= 1 ? pct : 0;
}
function doneView(st){
  const dd = doneData(st); if (!dd){ state.done = null; return studentView(); }
  const l = dd.l;
  const byLib = {}; (prHistory(st).prs[l.id] || []).forEach(p => { if (beats(p, byLib[p.libId])) byLib[p.libId] = p; });
  const prs = Object.values(byLib);
  const ach0 = (state.done.newAch || []).map(id => ACH.find(a => a.id === id)).filter(Boolean), topTr = {};
  ach0.forEach(a => { if (a.tr && (!topTr[a.tr] || a.lvl > topTr[a.tr].lvl)) topTr[a.tr] = a; });
  const ach = ach0.filter(a => !a.tr || topTr[a.tr] === a);
  const f = freqStats(st);
  STK_STYLES = ['center', 'left', 'manchete', 'selo', 'destaque'];
  return `<main class="wrap">
    <section class="card stkcard">
      <div><p class="eyebrow">Treino concluído</p><h2 class="stk-h">Mandou bem, ${esc(st.name.split(' ')[0])}!</h2>
        ${dd.up ? `<p class="volup">${ICON_TREND}<span><b>Parabéns! Você evoluiu ${dd.up}% em volume</b> em relação ao último treino ${esc(l.title || 'deste dia')}.</span></p>` : ''}
        <p class="small muted">${f.week}º treino da semana${f.streak ? ' · ' + f.streak + (f.streak === 1 ? ' semana' : ' semanas') + ' de sequência' : ''}${l.dur ? ' · ' + durTxt(l.dur) + ' de treino' : ''}</p></div>
      <div class="stk-car" id="stk-car" role="group" aria-label="Modelos da imagem. Arraste para o lado para trocar.">
        ${STK_STYLES.map(k => `<div class="stk-prev stk-slide"><img id="stk-img-${k}" alt="Imagem do treino, modelo ${STK_NAMES[k]}" hidden><p class="small stk-wait">Gerando imagem…</p><span class="stk-name">${STK_NAMES[k]}</span></div>`).join('')}
      </div>
      <div class="stk-dots">${STK_STYLES.map((k, i) => `<button type="button" data-act="stk-go" data-v="${i}" aria-label="Modelo ${STK_NAMES[k]}" aria-pressed="${i === 0}"></button>`).join('')}</div>
      <p class="small muted">Imagem PNG com fundo transparente: no Instagram, coloque por cima da sua foto no story ou no post.</p>
      <button class="btn block" type="button" data-act="save-sticker" id="save-stk" disabled>Salvar imagem</button>
    </section>
    ${prs.length ? `<section class="card"><div class="sechd"><p class="eyebrow">${prs.length === 1 ? 'Recorde do dia' : prs.length + ' recordes do dia'}</p></div><div class="reclist">${prs.map(p => `<div class="rec">${ICON_TROPHY}<span class="nm">${esc(lib(p.libId).name)}</span><b>${esc(markTxt(p))}</b></div>`).join('')}</div></section>` : ''}
    ${ach.length ? `<section class="card"><div class="sechd"><p class="eyebrow">${ach.length === 1 ? 'Medalha nova' : 'Medalhas novas'}</p></div><div class="achgrid">${ach.map(a => `<div class="ach on">${medal(a, true)}<b>${esc(a.n)}</b><span>${esc(a.d)}</span><small class="achtier t-${a.t}">${a.tr && a.lvl ? 'Subiu para ' : ''}${ACHT[a.t]}</small></div>`).join('')}</div></section>` : ''}
    <button class="btn block ghost" type="button" data-act="done-close">Voltar ao app</button>
  </main>`;
}
const ICON_TREND = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>';
const LOGO_CH = 'img/logo-guepardo.webp';
const LOGO_CI = 'img/logo-circulo.webp';
/* ---------- novos modelos da imagem de fim de treino (adesivos brancos, fundo transparente) ---------- */
const STF = 'Montserrat, "Inter Tight", Inter, Arial, sans-serif', STB = 'Montserrat, Inter, Arial, sans-serif', STRED = '#FF4B3A';
const UPP = s => String(s || '').toLocaleUpperCase('pt-BR');
const kgTxt = v => Math.round(v || 0).toLocaleString('pt-BR');
const durU = s => { if (!s || s < 60) return '—'; const m = Math.round(s / 60); return m < 60 ? m + ' MIN' : Math.floor(m / 60) + 'H' + String(m % 60).padStart(2, '0'); };
const imgOf = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
async function stkFonts(){ try { await Promise.all(['900 100px Montserrat', '800 100px Montserrat', '700 40px Montserrat', '600 40px Montserrat', '500 30px "IBM Plex Mono"', '600 30px "IBM Plex Mono"', 'italic 700 90px "Playfair Display"'].map(f => document.fonts.load(f))); } catch(e){} }
function stkShadow(ctx){ ctx.shadowColor = 'rgba(0,0,0,0.42)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 3; }
// texto "condensado": a mesma Inter Tight, estreitada na horizontal, para o visual de pôster esportivo
function cW(ctx, t, px, o = {}){ let {w = 900, sx = .84, sp = 0, fam = STF} = o; sx = Math.min(1, sx + .12); ctx.save(); ctx.font = `${w} ${px}px ${fam}`; const tw = ctx.measureText(t).width + sp * Math.max(0, [...t].length - 1); ctx.restore(); return tw * sx; }
function cT(ctx, t, x, y, px, o = {}){
  let {w = 900, sx = .84, sp = 0, fam = STF, al = 'left'} = o; const tw = cW(ctx, t, px, o); sx = Math.min(1, sx + .12);
  const x0 = al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x;
  ctx.save(); ctx.font = `${w} ${px}px ${fam}`; ctx.textAlign = 'left'; ctx.translate(x0, y); ctx.scale(sx, 1);
  if (!sp) ctx.fillText(t, 0, 0); else { let cx = 0; for (const ch of t){ ctx.fillText(ch, cx, 0); cx += ctx.measureText(ch).width + sp; } }
  ctx.restore(); return tw;
}
function fitPx(ctx, t, max, px, min, o){ while (px > min && cW(ctx, t, px, o) > max) px -= 2; return px; }
// quebra um título em até 2 linhas para caber na largura
function titleLines(ctx, t, max, px, min, o){
  const one = fitPx(ctx, t, max, px, min, o); if (cW(ctx, t, one, o) <= max && one >= min + 10) return {lines: [t], px: one};
  const ws = t.split(/\s+/); let best = null;
  for (let i = 1; i < ws.length; i++){ const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(cW(ctx, a, px, o), cW(ctx, b, px, o)); if (!best || m < best.m) best = {a, b, m}; }
  if (!best) return {lines: [t], px: one};
  let p = px; while (p > min && Math.max(cW(ctx, best.a, p, o), cW(ctx, best.b, p, o)) > max) p -= 2;
  return {lines: [best.a, best.b], px: p};
}
function trof(ctx, x, yBase, px){ const ic = Math.round(px * 1.15); ctx.save(); if (typeof drawTrophy === 'function') drawTrophy(ctx, x, yBase - ic * .86, ic); ctx.restore(); return ic; }
function sq(ctx, x, y, s, col){ ctx.save(); ctx.fillStyle = col; ctx.fillRect(x, y, s, s); ctx.restore(); }
/* margem transparente garantida: limpa a sombra quase invisível e recorta com folga,
   para o Instagram reconhecer a imagem como figurinha sem fundo */
function stkTrim(c){
  const w = c.width, h = c.height, ctx = c.getContext('2d'), d = ctx.getImageData(0, 0, w, h), px = d.data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = (y * w + x) * 4 + 3;
    if (px[i] <= 3){ px[i] = 0; continue; } if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return c;
  ctx.putImageData(d, 0, 0);
  const P = 48, cw = x1 - x0 + 1, ch = y1 - y0 + 1, o = document.createElement('canvas');
  o.width = cw + P * 2; o.height = ch + P * 2; o.getContext('2d').drawImage(c, x0, y0, cw, ch, P, P, cw, ch);
  return o;
}
const blobOf = c => new Promise(res => stkTrim(c).toBlob(res, 'image/png'));

function stkData(st, dd){
  const l = dd.l, logs = st.logs.filter(x => !x.cardioOnly).slice().sort((a, b) => a.date < b.date ? -1 : 1);
  let idx = logs.findIndex(x => x.id === l.id); if (idx < 0) idx = logs.length - 1;
  const prev = logs.slice(0, idx).reverse().find(x => (l.day && x.day === l.day) || (l.title && x.title === l.title));
  const prc = x => typeof prReal === 'function' ? (prReal(st).bySess[x.id] || 0) : new Set((prHistory(st).prs[x.id] || []).map(p => p.libId)).size;
  const ps = x => { const s = logStats(x); return {vol: s.vol, sets: s.sets, dur: x.dur || 0, prs: prc(x), date: new Date(x.date)}; };
  const f = freqStats(st);
  return {up: dd.up || 0, title: l.title || 'Treino', date: new Date(l.date), n: idx + 1, now: Object.assign(ps(l), {vol: dd.vol, sets: dd.sets}), prev: prev ? ps(prev) : null,
    eff: l.effort ? effTxt(l.effort) : '', nEx: (l.entries || []).length, streak: f.streak, hist: logs.slice(Math.max(0, idx - 7), idx + 1).map(x => logStats(x).vol), pr: topPR(st, l)};
}

// 1. PLACAR: números grandes em caixas, empilhados (ref. Pro Day)
// 2. MANCHETE: título enorme e dados em colunas (ref. Run For You)
async function stkManchete(D){
  const W = 1080, PAD = 64, c = document.createElement('canvas'), ctx = c.getContext('2d'), ch = await imgOf(LOGO_CH);
  const TO = {sx: .82}, name = UPP(D.title);
  // nome sempre numa linha só: a letra diminui até caber
  const px = fitPx(ctx, name, W - PAD * 2, 170, 30, TO);
  const yB = 34 + px * .96, yLine = yB + 34, yCols = yLine + 72, yVal = yCols + 88;
  // recorde numa linha embaixo de tudo
  const pr = D.now.prs && D.pr, RL = {w: 700, fam: STB, sx: 1, sp: 4}, RV = {w: 800, fam: STB, sx: 1, sp: 1};
  const rVal = pr ? UPP(D.pr.name) + ' · ' + UPP(D.pr.val) : '';
  const rw = (lab, p) => p * 1.15 + 12 + cW(ctx, lab, p, RL) + 22 + cW(ctx, rVal, p, RV);
  let rLab = 'RECORDE BATIDO', rp = 26;
  if (pr){ while (rp > 20 && rw(rLab, rp) > W - PAD * 2) rp--; if (rw(rLab, rp) > W - PAD * 2){ rLab = 'RECORDE'; rp = 26; while (rp > 14 && rw(rLab, rp) > W - PAD * 2) rp--; } }
  const upL = 'VS. ÚLTIMO TREINO', upV = D.up ? '+' + D.up + '% NO VOLUME' : '', yUp = yVal + 70;
  const yRec = (D.up ? yUp : yVal) + 70;
  c.width = W; c.height = (pr ? yRec : D.up ? yUp : yVal) + 40;
  ctx.fillStyle = '#fff'; stkShadow(ctx);
  cT(ctx, name, W / 2, yB, px, Object.assign({al: 'center'}, TO));
  ctx.save(); ctx.globalAlpha = .7; ctx.fillRect(PAD, yLine, W - PAD * 2, 3); ctx.restore();
  const cols = [['VOLUME LOAD', kgTxt(D.now.vol) + ' kg'], ['SÉRIES', String(D.now.sets)]];
  if (D.now.dur >= 60) cols.push(['TEMPO', durU(D.now.dur).toLowerCase()]);
  const wt = [1.45, .8, 1, 1].slice(0, cols.length).concat([1]), sw = wt.reduce((a, b) => a + b, 0), U = (W - PAD * 2) / sw;
  const cw = U * .92, LB = {w: 700, fam: STB, sx: 1, sp: 4};
  let ww = 0, h2 = 0; if (ch){ ww = Math.min(cw, 104 * ch.width / ch.height); h2 = ww * ch.height / ch.width; }
  const vps = cols.map(([l, v], i) => fitPx(ctx, v, wt[i] * U - 24, 76, 40, {sx: .82}));
  let x = PAD; cols.forEach(([l, v], i) => { let xx = x, al = 'left';
    if (cols.length === 2 && i === 1){ const e0 = PAD + Math.max(cW(ctx, cols[0][1], vps[0], {sx: .82}), cW(ctx, cols[0][0], 22, LB)), s1 = W - PAD - ww; xx = (e0 + s1) / 2; al = 'center'; }
    ctx.save(); ctx.globalAlpha = .85; cT(ctx, l, xx, yCols, 22, Object.assign({al}, LB)); ctx.restore();
    cT(ctx, v, xx, yVal, vps[i], {sx: .82, al}); x += wt[i] * U; });
  if (ch) ctx.drawImage(ch, W - PAD - ww, yCols - 22 + (yVal - yCols + 22 - h2) / 2 + 4, ww, h2);
  if (D.up){ const ic = upArrow(ctx, PAD - 2, yUp + 2, 26), xl = PAD + ic + 10;
    ctx.save(); ctx.globalAlpha = .85; const lw = cT(ctx, upL, xl, yUp, 26, RL); ctx.restore();
    cT(ctx, upV, xl + lw + 22, yUp, 26, RV); }
  if (pr){ const ic = trof(ctx, PAD - 2, yRec + 2, rp), xl = PAD + ic + 10;
    ctx.save(); ctx.globalAlpha = .85; const lw = cT(ctx, rLab, xl, yRec, rp, RL); ctx.restore();
    cT(ctx, rVal, xl + lw + 22, yRec, rp, RV); }
  return blobOf(c);
}
// seta de subida (mesmo tamanho do troféu), desenhada no canvas
function upArrow(ctx, x, yBase, px){ const s = Math.round(px * 1.15), y = yBase - s * .86; ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M3 17l6-6 4 4 8-8')); ctx.stroke(new Path2D('M15 7h6v6')); ctx.restore(); return s; }
// 3. COMPARATIVO: último treino x hoje (ref. tabela do capacete)
// 4. SELO: frase, logo circular e o número do treino (ref. "Your body will thank you")
async function stkSelo(D){
  // três blocos com a mesma altura: texto à esquerda, logo no meio, séries e recorde à direita
  const W = 1080, X0 = 56, XR = W - 56, LW = 330, RW = 290, M = 50, c = document.createElement('canvas'), ctx = c.getContext('2d'), ci = await imgOf(LOGO_CI);
  const CAP = .72, TO = {sx: .8}, LP = 20, LAB = {w: 700, fam: STB, sx: 1, sp: 4};
  const nm = UPP(D.title), ws = nm.split(/\s+/);
  // nome em até 3 linhas: escolhe a divisão que deixa a letra maior sem estourar a altura
  const splits = (n, k) => { if (k === 1) return [[n.join(' ')]]; const out = []; for (let i = 1; i <= n.length - k + 1; i++) splits(n.slice(i), k - 1).forEach(r => out.push([n.slice(0, i).join(' ')].concat(r))); return out; };
  let T = null;
  for (let k = 1; k <= Math.min(3, ws.length); k++) splits(ws, k).forEach(ls => { const p = Math.min(...ls.map(l => fitPx(ctx, l, LW, 80, 24, TO)));
    if (ls.some(l => cW(ctx, l, p, TO) > LW)) return; const need = ls.length * p * CAP + (ls.length - 1) * p * .32;
    if (need > 190) return; if (!T || p > T.px + 4) T = {lines: ls, px: p}; });
  if (!T) T = {lines: [nm], px: fitPx(ctx, nm, LW, 80, 14, TO)};
  const vol = kgTxt(D.now.vol) + ' KG', upT = D.up ? '+' + D.up + '%' : '', upW = p => upT ? cW(ctx, upT, Math.round(p * .6), {sx: .8}) + Math.round(p * .6 * 1.15) + 22 : 0;
  let vp = 64; while (vp > 34 && cW(ctx, vol, vp, {sx: .8}) + upW(vp) > LW) vp -= 2;
  const lg = T.px * .32, hTitle = T.lines.length * T.px * CAP + (T.lines.length - 1) * lg;
  const leftNeed = hTitle + 34 + vp * CAP + 14 + LP * CAP;
  const pr = D.now.prs && D.pr, EX = {w: 800, fam: STB, sx: 1, sp: 1};
  const exN = pr ? UPP(D.pr.name) : '', exV = pr ? UPP(D.pr.val) : '';
  const ep = pr ? fitPx(ctx, exN, RW, 26, 15, EX) : 0, xp = pr ? fitPx(ctx, exV, RW, 46, 28, {sx: .8}) : 0;
  const recH = pr ? LP * CAP + 12 + ep * CAP + 12 + xp * CAP : 0;
  const Hb = Math.max(250, leftNeed), H = Hb + M * 2, y0 = M;
  c.width = W; c.height = H; ctx.fillStyle = '#fff'; stkShadow(ctx);
  // esquerda: nome no topo, volume na base
  T.lines.forEach((ln, i) => cT(ctx, ln, X0, y0 + T.px * CAP + i * (T.px * CAP + lg), T.px, TO));
  ctx.save(); ctx.globalAlpha = .85; const vlw = cT(ctx, 'VOLUME LOAD', X0, y0 + Hb, LP, LAB); ctx.restore();
  const vw2 = cT(ctx, vol, X0, y0 + Hb - LP * CAP - 14, vp, {sx: .8});
  if (upT){ const up = Math.round(vp * .6), yb = y0 + Hb - LP * CAP - 14, ic = upArrow(ctx, X0 + vw2 + 14, yb + 2, up); cT(ctx, upT, X0 + vw2 + 14 + ic + 6, yb, up, {sx: .8}); }
  // meio: logo com a altura do bloco
  const L = Math.min(Hb, 300), lw = ci ? L * ci.width / ci.height : L, mid = ((X0 + LW) + (XR - RW)) / 2;
  if (ci) ctx.drawImage(ci, mid - lw / 2, y0 + (Hb - L) / 2, lw, L);
  // direita: séries no topo, recorde na base
  const n = String(D.now.sets), room = Hb - (LP * CAP + 14) - (pr ? recH + 30 : 0);
  const np = Math.min(room / CAP, 150, fitPx(ctx, n, RW, 150, 60, {sx: .8}));
  const blockH = LP * CAP + 14 + np * CAP + (pr ? 30 + recH : 0), yr = y0 + (Hb - blockH) / 2;
  const xn = pr ? XR : (mid + lw / 2 + XR) / 2, aln = pr ? 'right' : 'center';
  cT(ctx, 'SÉRIES', xn, yr + LP * CAP, LP, Object.assign({al: aln}, LAB));
  cT(ctx, n, xn, yr + LP * CAP + 14 + np * CAP, np, {al: aln, sx: .8});
  if (pr){ let y = yr + LP * CAP + 14 + np * CAP + 30 + LP * CAP;
    const lt = 'RECORDE BATIDO', lw2 = cW(ctx, lt, LP, LAB);
    trof(ctx, XR - lw2 - LP * 1.15 - 10, y + 2, LP); ctx.save(); ctx.globalAlpha = .85; cT(ctx, lt, XR, y, LP, Object.assign({al: 'right'}, LAB)); ctx.restore();
    y += 12 + ep * CAP; cT(ctx, exN, XR, y, ep, Object.assign({al: 'right'}, EX));
    y += 12 + xp * CAP; cT(ctx, exV, XR, y, xp, {al: 'right', sx: .8}); }
  return blobOf(c);
}

async function stkDestaque(D){
  // números em cima, nome grande no meio, recorde embaixo e o logo redondo
  const W = 1080, c = document.createElement('canvas'), ctx = c.getContext('2d'), lo = await imgOf(LOGO_CI);
  const TO = {sx: .86}, TP = {w: 700, fam: STB, sx: 1, sp: 2}, name = D.title;
  const px = fitPx(ctx, name, 940, 190, 40, TO), nw = cW(ctx, name, px, TO);
  const bw = Math.max(nw, 660), x0 = (W - bw) / 2, x1 = x0 + bw;
  const top = [kgTxt(D.now.vol) + ' KG', D.now.sets + ' SÉRIES'].concat(D.now.dur >= 60 ? [durU(D.now.dur)] : []);
  const tpx = Math.min(...top.map(s => fitPx(ctx, s, bw / top.length - 20, 30, 18, TP)));
  const hasPr = D.now.prs && D.pr, prV = hasPr ? `${UPP(D.pr.name)} · ${UPP(D.pr.val)}` : '';
  let sub = hasPr ? `RECORDE BATIDO · ${prV}` : 'TREINO CONCLUÍDO', spx = fitPx(ctx, sub, bw - (hasPr ? 40 : 0), 28, 16, TP);
  if (hasPr && spx < 22){ sub = `RECORDE · ${prV}`; spx = fitPx(ctx, sub, bw - 40, 28, 16, TP); }
  const yTop = 40 + tpx * .72, yName = yTop + 40 + px * .74, ySub = yName + px * .22 + 22 + spx * .72;
  const upS = D.up ? `+${D.up}% DE VOLUME VS. ÚLTIMO TREINO` : '', upx = D.up ? Math.min(spx, fitPx(ctx, upS, bw - 40, 28, 16, TP)) : 0, yUp = ySub + 22 + upx * .72 + 8;
  const LWd = 190, LH = lo ? LWd * lo.height / lo.width : 0, yLogo = (D.up ? yUp : ySub) + 40;
  c.width = W; c.height = yLogo + LH + 36;
  ctx.fillStyle = '#fff'; stkShadow(ctx);
  top.forEach((s, i) => { const al = top.length === 1 ? 'center' : i === 0 ? 'left' : i === top.length - 1 ? 'right' : 'center';
    cT(ctx, s, al === 'left' ? x0 : al === 'right' ? x1 : W / 2, yTop, tpx, Object.assign({al}, TP)); });
  cT(ctx, name, W / 2, yName, px, Object.assign({al: 'center'}, TO));
  if (hasPr){ const sw = cW(ctx, sub, spx, TP), ic = Math.round(spx * 1.15), x = W / 2 - (ic + 10 + sw) / 2;
    trof(ctx, x, ySub + 2, spx); cT(ctx, sub, x + ic + 10, ySub, spx, TP); }
  else cT(ctx, sub, W / 2, ySub, spx, Object.assign({al: 'center'}, TP));
  if (D.up){ const sw = cW(ctx, upS, upx, TP), ic = Math.round(upx * 1.15), x = W / 2 - (ic + 10 + sw) / 2; upArrow(ctx, x, yUp + 2, upx); cT(ctx, upS, x + ic + 10, yUp, upx, TP); }
  if (lo) ctx.drawImage(lo, (W - LWd) / 2, yLogo, LWd, LH);
  return blobOf(c);
}
// 5. AURA: a "rota" do volume nos últimos treinos e os dados em grade (ref. Share Aura)
async function makeSticker2(kind, D){
  await stkFonts();
  return kind === 'manchete' ? stkManchete(D) : kind === 'selo' ? stkSelo(D) : stkDestaque(D);
}

/* ---------- artes do cardio para o Instagram (PNG transparente, tudo branco, mesmo padrão dos adesivos do treino) ---------- */
const CDSTK = {logId: null, items: {}, i: 0};
const CDSTK_NAMES = {rota: 'Trajeto', lista: 'Lista', coluna: 'Coluna', parciais: 'Parciais', pilulas: 'Pílulas', ticket: 'Nota fiscal', lateral: 'Lateral', manchete: 'Manchete', selo: 'Selo', destaque: 'Destaque'};
function cdStkData(l){
  const c = l.cardio || {}, pk = cdPaceOK(c.mod) || c.fmt === 'longo' && !cdIsBike(c.mod), hasD = c.dist >= 50, segs = cdSegs(l).filter(s => s.length > 1);
  const d = new Date(l.date);
  return {hiit: cdHiitTxt(c.hiit), mod: c.mod || 'Cardio', dist: c.dist || 0, dur: c.dur || 0, hasD, pk, segs, iso: l.date, kmT: c.kmT || [],
    km: hasD ? cdKm(c.dist) : '', time: cdClock(c.dur || 0),
    rate: c.vel && !pk ? String(c.vel).replace('.', ',') : hasD && c.dur ? (pk ? cdPace(c.dur, c.dist) : cdVel(c.dur, c.dist)) : '', rateU: pk ? '/KM' : 'KM/H', rateL: pk ? 'PACE' : 'VELOCIDADE',
    date: String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'),
    vel: c.vel ? String(c.vel).replace('.', ',') : '', inc: c.inc ? String(c.inc).replace('.', ',') : ''};
}
const cdStkKinds = l => { const D = cdStkData(l), r = D.segs.length > 0; return [r && 'rota', 'lista', 'coluna', D.kmT.length && 'parciais', 'pilulas', 'ticket', r && 'lateral', 'manchete', 'selo', 'destaque'].filter(Boolean); };
// traçado do percurso em branco, encaixado numa caixa
function cdStkRoute(ctx, segs, x, y, w, h, lw){
  const all = segs.flat(), z = 18, P = s => s.map(p => cdMerc(p, z)), Q = segs.map(P), F = Q.flat();
  const xs = F.map(q => q[0]), ys = F.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), bw = Math.max(1, Math.max(...xs) - x0), bh = Math.max(1, Math.max(...ys) - y0);
  const s = Math.min(w / bw, h / bh), ox = x + (w - bw * s) / 2, oy = y + (h - bh * s) / 2, T = q => [ox + (q[0] - x0) * s, oy + (q[1] - y0) * s];
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  Q.forEach(seg => { ctx.beginPath(); seg.forEach((q, i) => { const [a, b] = T(q); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); });
  const a = T(Q[0][0]), b = T(Q[Q.length - 1][Q[Q.length - 1].length - 1]);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b[0], b[1], lw * 1.25, 0, 7); ctx.fill();
  ctx.lineWidth = lw * .55; ctx.beginPath(); ctx.arc(a[0], a[1], lw * 1.05, 0, 7); ctx.stroke();
  ctx.restore(); return {top: oy, bottom: oy + bh * s};
}
const cdLab = {w: 700, fam: STB, sx: 1, sp: 4}, cdVal = {sx: .82};
async function cdStkRota(D){
  const W = 1080, c = document.createElement('canvas'), ctx = c.getContext('2d'), ci = await imgOf(LOGO_CI);
  const RH = 560, yR = 40, yKm = yR + RH + 60 + 190, yCol = yKm + 90, yVal = yCol + 80, yLogo = yVal + 60, LH = 150;
  c.width = W; c.height = yLogo + LH + 30; ctx.fillStyle = '#fff'; stkShadow(ctx);
  cdStkRoute(ctx, D.segs, 160, yR, W - 320, RH, 12);
  const big = D.hasD ? D.km : D.time, bp = fitPx(ctx, big, 760, 220, 120, cdVal), bw = cW(ctx, big, bp, cdVal), up = Math.round(bp * .32), uw = D.hasD ? cW(ctx, 'KM', up, {w: 800, sx: .9}) + 18 : 0, x0 = (W - bw - uw) / 2;
  cT(ctx, big, x0, yKm, bp, cdVal); if (D.hasD) cT(ctx, 'KM', x0 + bw + 18, yKm, up, {w: 800, sx: .9});
  const cols = [['TEMPO', D.time]].concat(D.rate ? [[D.rateL, D.rate + (D.pk ? '' : '')]] : []).concat([['DATA', D.date]]), cw = 260, sx0 = W / 2 - cw * cols.length / 2;
  cols.forEach(([l, v], i) => { const x = sx0 + cw * i + cw / 2; ctx.save(); ctx.globalAlpha = .85; cT(ctx, l, x, yCol, 22, Object.assign({al: 'center'}, cdLab)); ctx.restore(); cT(ctx, v + (l === D.rateL && D.pk ? '' : ''), x, yVal, fitPx(ctx, v, cw - 30, 64, 36, cdVal), Object.assign({al: 'center'}, cdVal)); });
  if (ci){ const lw = LH * ci.width / ci.height; ctx.drawImage(ci, (W - lw) / 2, yLogo, lw, LH); }
  return blobOf(c);
}
async function cdStkManchete(D){
  const W = 1080, PAD = 64, c = document.createElement('canvas'), ctx = c.getContext('2d'), ch = await imgOf(LOGO_CH), TO = {sx: .82}, name = UPP(D.mod);
  const px = fitPx(ctx, name, W - PAD * 2, 170, 30, TO), yB = 34 + px * .96, yLine = yB + 34, yCols = yLine + 72, yVal = yCols + 88;
  c.width = W; c.height = yVal + 40; ctx.fillStyle = '#fff'; stkShadow(ctx);
  cT(ctx, name, W / 2, yB, px, Object.assign({al: 'center'}, TO));
  ctx.save(); ctx.globalAlpha = .7; ctx.fillRect(PAD, yLine, W - PAD * 2, 3); ctx.restore();
  const cols = (D.hasD ? [['DISTÂNCIA', D.km + ' km']] : []).concat([['TEMPO', D.time]]).concat(D.rate ? [[D.rateL, D.rate + (D.pk ? '/km' : ' km/h')]] : D.vel ? [['VELOCIDADE', D.vel + ' km/h']] : []);
  const U = (W - PAD * 2) / (cols.length + 1); let ww = 0, h2 = 0; if (ch){ ww = Math.min(U * .92, 104 * ch.width / ch.height); h2 = ww * ch.height / ch.width; }
  cols.forEach(([l, v], i) => { const x = PAD + i * U; ctx.save(); ctx.globalAlpha = .85; cT(ctx, l, x, yCols, 22, cdLab); ctx.restore(); cT(ctx, v, x, yVal, fitPx(ctx, v, U - 24, 76, 36, cdVal), cdVal); });
  if (ch) ctx.drawImage(ch, W - PAD - ww, yCols - 22 + (yVal - yCols + 22 - h2) / 2 + 4, ww, h2);
  return blobOf(c);
}
async function cdStkSelo(D){
  const W = 1080, X0 = 56, XR = W - 56, LW = 330, RW = 290, M = 50, c = document.createElement('canvas'), ctx = c.getContext('2d'), ci = await imgOf(LOGO_CI), CAP = .72, LP = 20;
  const big = D.hasD ? D.km : D.time, bp = fitPx(ctx, big, LW, 150, 70, cdVal), Hb = 250, H = Hb + M * 2, y0 = M;
  c.width = W; c.height = H; ctx.fillStyle = '#fff'; stkShadow(ctx);
  ctx.save(); ctx.globalAlpha = .85; cT(ctx, UPP(D.mod), X0, y0 + LP * CAP, LP, cdLab); ctx.restore();
  cT(ctx, big, X0, y0 + LP * CAP + 18 + bp * CAP, bp, cdVal);
  ctx.save(); ctx.globalAlpha = .85; cT(ctx, D.hasD ? 'QUILÔMETROS' : 'TEMPO', X0, y0 + Hb, LP, cdLab); ctx.restore();
  const L = Hb, lw = ci ? L * ci.width / ci.height : L, mid = ((X0 + LW) + (XR - RW)) / 2; if (ci) ctx.drawImage(ci, mid - lw / 2, y0, lw, L);
  const rows = (D.hasD ? [['TEMPO', D.time]] : []).concat(D.rate ? [[D.rateL, D.rate + (D.pk ? ' /km' : ' km/h')]] : D.vel ? [['VELOCIDADE', D.vel + ' km/h']] : []).concat(D.inc ? [['INCLINAÇÃO', D.inc + '%']] : []).slice(0, 2);
  const slot = Hb / Math.max(rows.length, 1);
  rows.forEach(([l, v], i) => { const yy = y0 + slot * i + (slot - (LP * CAP + 14 + 64 * CAP)) / 2; ctx.save(); ctx.globalAlpha = .85; cT(ctx, l, XR, yy + LP * CAP, LP, Object.assign({al: 'right'}, cdLab)); ctx.restore(); cT(ctx, v, XR, yy + LP * CAP + 14 + 64 * CAP, fitPx(ctx, v, RW, 64, 36, cdVal), Object.assign({al: 'right'}, cdVal)); });
  return blobOf(c);
}
async function cdStkDestaque(D){
  const W = 1080, c = document.createElement('canvas'), ctx = c.getContext('2d'), lo = await imgOf(LOGO_CI), TO = {sx: .86}, TP = {w: 700, fam: STB, sx: 1, sp: 2};
  const big = D.hasD ? D.km + ' km' : D.time, px = fitPx(ctx, big, 940, 220, 60, TO), nw = cW(ctx, big, px, TO), bw = Math.max(nw, 660), x0 = (W - bw) / 2, x1 = x0 + bw;
  const top = [D.date].concat(D.hasD ? [D.time] : []).concat(D.rate ? [D.rate + (D.pk ? ' /KM' : ' KM/H')] : []);
  const tpx = Math.min(...top.map(s => fitPx(ctx, s, bw / top.length - 20, 30, 18, TP))), sub = UPP(D.mod) + (D.inc ? ' · ' + D.inc + '% DE INCLINAÇÃO' : ''), spx = fitPx(ctx, sub, bw, 28, 16, TP);
  const yTop = 40 + tpx * .72, yName = yTop + 40 + px * .74, ySub = yName + px * .12 + 26 + spx * .72, LWd = 190, LH = lo ? LWd * lo.height / lo.width : 0, yLogo = ySub + 40;
  c.width = W; c.height = yLogo + LH + 36; ctx.fillStyle = '#fff'; stkShadow(ctx);
  top.forEach((s, i) => { const al = top.length === 1 ? 'center' : i === 0 ? 'left' : i === top.length - 1 ? 'right' : 'center'; cT(ctx, s, al === 'left' ? x0 : al === 'right' ? x1 : W / 2, yTop, tpx, Object.assign({al}, TP)); });
  cT(ctx, big, W / 2, yName, px, Object.assign({al: 'center'}, TO));
  cT(ctx, sub, W / 2, ySub, spx, Object.assign({al: 'center'}, TP));
  if (lo) ctx.drawImage(lo, (W - LWd) / 2, yLogo, LWd, LH);
  return blobOf(c);
}

/* ---------- artes do cardio, modelos inspirados nos novos do Strava (vermelho da marca no lugar do laranja) ---------- */
const CDR = '#FF3B30';
const cdTmin = s => { s = Math.round(s || 0); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? h + ' h ' + String(m).padStart(2, '0') + ' min' : m + ' min' + (x ? ' ' + x + ' s' : ''); };
function cdRows(D){
  const r = []; if (D.hasD) r.push(['Distância', D.km + ' km']);
  if (D.rate) r.push(D.pk ? ['Ritmo', D.rate + ' /km'] : ['Velocidade', D.rate + ' km/h']);
  r.push(['Tempo', cdTmin(D.dur)]); if (D.hiit) r.push(['Tiros', D.hiit]);
  if (D.vel && !D.rate) r.push(['Velocidade', D.vel + ' km/h']); if (D.inc) r.push(['Inclinação', D.inc + '%']);
  return r;
}
function cdTint(img, col){ const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
// assinatura pequena da marca: guepardo + JAU TRAINING
async function cdBrand(ctx, x, y, h, al){
  const ch = await imgOf(LOGO_CH), tp = Math.round(h * .62), tw = cW(ctx, 'JAU TRAINING', tp, {sx: .86}), iw = ch ? h * 1.9 : 0, gap = ch ? h * .3 : 0, tot = iw + gap + tw;
  const x0 = al === 'center' ? x - tot / 2 : al === 'right' ? x - tot : x;
  if (ch) ctx.drawImage(ch, x0, y - h * .12, iw, iw * ch.height / ch.width);
  cT(ctx, 'JAU TRAINING', x0 + iw + gap, y + h * .78, tp, {sx: .86}); return tot;
}
function cdRouteRed(ctx, segs, x, y, w, h, lw){ ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 10; const r = cdStkRouteCol(ctx, segs, x, y, w, h, lw, CDR); ctx.restore(); return r; }
function cdStkRouteCol(ctx, segs, x, y, w, h, lw, col){
  const z = 18, Q = segs.map(s => s.map(p => cdMerc(p, z))), F = Q.flat(), xs = F.map(q => q[0]), ys = F.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), bw = Math.max(1, Math.max(...xs) - x0), bh = Math.max(1, Math.max(...ys) - y0);
  const s = Math.min(w / bw, h / bh), ox = x + (w - bw * s) / 2, oy = y + (h - bh * s) / 2, T = q => [ox + (q[0] - x0) * s, oy + (q[1] - y0) * s];
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  Q.forEach(seg => { ctx.beginPath(); seg.forEach((q, i) => { const [a, b] = T(q); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); });
  return {top: oy, bottom: oy + bh * s, left: ox, right: ox + bw * s};
}
const cdL = {w: 600, fam: STB, sx: 1}, cdV = {w: 700, fam: STB, sx: 1};
async function cdStkLista(D){
  const W = 1080, X0 = 150, X1 = W - 150, c = document.createElement('canvas'), ctx = c.getContext('2d'), rows = cdRows(D), RP = 36, RH = 54, route = D.segs.length;
  const lo = await imgOf(LOGO), LW = 230, LH = lo ? LW * lo.height / lo.width : 0;
  const yR = 40, RHt = route ? 760 : 0, yB = yR + RHt + (route ? 60 : 0), yRows = yB + LH + 40;
  c.width = W; c.height = yRows + rows.length * RH + 30; ctx.fillStyle = '#fff';
  if (route) cdRouteRed(ctx, D.segs, X0, yR, X1 - X0, RHt, 12);
  ctx.save(); stkShadow(ctx); ctx.fillStyle = '#fff'; if (lo) ctx.drawImage(lo, X0, yB, LW, LH);
  rows.forEach(([l, v], i) => { const y = yRows + i * RH + RP * .75, lw = cT(ctx, l, X0, y, RP, cdL), vw = cW(ctx, v, RP, cdV); cT(ctx, v, X1, y, RP, Object.assign({al: 'right'}, cdV));
    ctx.save(); ctx.globalAlpha = .75; for (let x = X0 + lw + 16; x < X1 - vw - 14; x += 13){ ctx.beginPath(); ctx.arc(x, y - RP * .18, 2.6, 0, 7); ctx.fill(); } ctx.restore(); });
  ctx.restore(); return blobOf(c);
}
async function cdStkColuna(D){
  const W = 1080, c = document.createElement('canvas'), ctx = c.getContext('2d'), rows = cdRows(D).slice(0, 4), lo = await imgOf(LOGO_CI), route = D.segs.length;
  const LH = 150, yRows = 40 + LH + 50, PH = 200, yRt = yRows + rows.length * PH + 10, RHt = route ? 520 : 0;
  c.width = W; c.height = yRt + RHt + 40; ctx.fillStyle = '#fff';
  ctx.save(); stkShadow(ctx); if (lo){ const lw = LH * lo.width / lo.height; ctx.drawImage(lo, (W - lw) / 2, 40, lw, LH); }
  rows.forEach(([l, v], i) => { const y = yRows + i * PH; cT(ctx, l, W / 2, y + 40, 40, Object.assign({al: 'center'}, cdV)); cT(ctx, v, W / 2, y + 40 + 112, fitPx(ctx, v, 900, 110, 60, {sx: .86}), {al: 'center', sx: .86}); });
  ctx.restore(); if (route) cdRouteRed(ctx, D.segs, 240, yRt, W - 480, RHt, 13);
  return blobOf(c);
}
async function cdStkParciais(D){
  const W = 1080, c = document.createElement('canvas'), ctx = c.getContext('2d'), ch = await imgOf(LOGO_CH);
  const sp = D.kmT.map((t, i, a) => [String(i + 1), t - (i ? a[i - 1] : 0), 1000]); const rest = D.dist - D.kmT.length * 1000;
  if (rest > 80) sp.push([(rest / 1000).toLocaleString('pt-BR', {maximumFractionDigits: 1}), D.dur - (D.kmT.length ? D.kmT[D.kmT.length - 1] : 0), rest]);
  const pace = sp.map(([, s, d]) => s / d * 1000), best = Math.min(...pace), worst = Math.max(...pace);
  const X0 = 120, X1 = W - 120, BX = 260, BX1 = X1 - 150, yT = 90, yS = yT + 70, RH = 62, yL = yS + sp.length * RH + 50;
  c.width = W; c.height = yL + 150; ctx.fillStyle = '#fff';
  ctx.save(); stkShadow(ctx); cT(ctx, 'Parciais por km', X0, yT, 58, {w: 800, sx: .9}); ctx.restore();
  sp.forEach(([k, s, d], i) => { const y = yS + i * RH, p = pace[i], f = worst > best ? .28 + .72 * (worst - p) / (worst - best) : 1, bl = (BX1 - BX) * f;
    ctx.save(); stkShadow(ctx); cT(ctx, k, X0, y + 30, 32, cdV); cT(ctx, cdClock(p), X1, y + 30, 32, Object.assign({al: 'right'}, cdV)); ctx.restore();
    ctx.save(); ctx.fillStyle = CDR; const r = 15; ctx.beginPath(); ctx.moveTo(BX + r, y + 4); ctx.arcTo(BX + bl, y + 4, BX + bl, y + 34, r); ctx.arcTo(BX + bl, y + 34, BX, y + 34, r); ctx.arcTo(BX, y + 34, BX, y + 4, r); ctx.arcTo(BX, y + 4, BX + bl, y + 4, r); ctx.fill(); ctx.restore(); });
  ctx.save(); stkShadow(ctx); if (ch){ const lw = 230, lh = lw * ch.height / ch.width; ctx.drawImage(ch, (W - lw) / 2, yL, lw, lh); } ctx.restore();
  return blobOf(c);
}
async function cdStkPilulas(D){
  const W = 1080, c = document.createElement('canvas'), ctx = c.getContext('2d'), ch = await imgOf(LOGO_CH), PX = 30, PH = 82, PF = {w: 700, fam: STB, sx: .86, sp: 1};
  const dt = new Date(D.iso), mes = dt.toLocaleDateString('pt-BR', {month: 'short'}).replace('.', '');
  const rows = [[{logo: 1}, {t: UPP(dt.getDate() + ' ' + mes + ' ' + dt.getFullYear())}, {t: UPP(D.mod)}]];
  const st = cdRows(D).map(([l, v]) => ({t: UPP(l + ' ' + v)})); for (let i = 0; i < st.length; i += 2) rows.push(st.slice(i, i + 2));
  const pw = p => p.logo ? PH * 2.2 : cW(ctx, p.t, 32, PF) + PX * 2, gap = 12, y0 = 30;
  c.width = W; c.height = y0 + rows.length * (PH + gap) + 20; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; stkShadow(ctx);
  rows.forEach((row, r) => { const tot = row.reduce((a, p) => a + pw(p), 0) + gap * (row.length - 1); let x = (W - tot) / 2; const y = y0 + r * (PH + gap);
    row.forEach(p => { const w = pw(p), rr = PH / 2; ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + PH, rr); ctx.arcTo(x + w, y + PH, x, y + PH, rr); ctx.arcTo(x, y + PH, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); ctx.stroke();
      if (p.logo && ch){ const iw = w - 40, ih = iw * ch.height / ch.width; ctx.drawImage(ch, x + 20, y + (PH - ih) / 2, iw, ih); } else cT(ctx, p.t, x + w / 2, y + PH / 2 + 12, 32, Object.assign({al: 'center'}, PF)); x += w + gap; }); });
  return blobOf(c);
}
// nota fiscal do treino: logo, itens como numa compra, total grande, código de barras e o rasgadinho embaixo
async function cdStkTicket(D){
  const W = 1080, c = document.createElement('canvas'), ctx = c.getContext('2d'), lo = await imgOf(LOGO), dt = new Date(D.iso);
  const MO = {w: 500, fam: '"IBM Plex Mono", ui-monospace, Menlo, monospace', sx: 1}, MB = Object.assign({}, MO, {w: 600}), MP = 30;
  const BW = 760, bx = (W - BW) / 2, IX = bx + 56, IX1 = bx + BW - 56, IW = IX1 - IX, Z = 26;
  const p2 = n => String(n).padStart(2, '0'), dataTxt = p2(dt.getDate()) + '/' + p2(dt.getMonth() + 1) + '/' + dt.getFullYear(), hora = p2(dt.getHours()) + ':' + p2(dt.getMinutes());
  const itens = [[UPP(D.mod), D.hasD ? D.km + ' KM' : cdClock(D.dur)]].concat(D.hasD ? [['TEMPO', cdClock(D.dur)]] : [])
    .concat(D.rate ? [[D.pk ? 'RITMO MÉDIO' : 'VELOC. MÉDIA', D.rate + (D.pk ? '/KM' : ' KM/H')]] : D.vel ? [['VELOCIDADE', D.vel + ' KM/H']] : []).concat(D.inc ? [['INCLINAÇÃO', D.inc + '%']] : [])
    .concat(D.kmT.map((t, i, a) => ['  KM ' + (i + 1), cdClock(t - (i ? a[i - 1] : 0))]).slice(0, 10));
  const LH = lo ? Math.min(250, 340 * lo.height / lo.width) : 0, LWd = lo ? LH * lo.width / lo.height : 0, RH = 46;
  let y = 40 + 50; const yLogo = y; y += LH + 46; const yD1 = y; y += 60; const yHead = y; y += 34; const yIt = y + 36; y = yIt + itens.length * RH; const yD2 = y + 14;
  const big = D.hasD ? D.km + ' km' : cdTmin(D.dur), bp = fitPx(ctx, big, IW, 170, 80, {sx: .86}), yTot = yD2 + 64, yBig = yTot + 30 + bp * .76, yD3 = yBig + 58, yDt = yD3 + 58, yBar = yDt + 36, BH = 120, yFt = yBar + BH + 52, BOT = yFt + 40;
  c.width = W; c.height = BOT + Z + 40; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; stkShadow(ctx);
  // contorno do cupom com o rasgadinho embaixo
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, BOT); ctx.lineTo(bx, 40); ctx.lineTo(bx + BW, 40); ctx.lineTo(bx + BW, BOT); const n = 16, zw = BW / n; for (let i = n - 1; i >= 0; i--){ ctx.lineTo(bx + i * zw + zw / 2, BOT + Z); ctx.lineTo(bx + i * zw, BOT); } ctx.stroke();
  const dash = yy => { ctx.save(); ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(IX, yy); ctx.lineTo(IX1, yy); ctx.stroke(); ctx.restore(); };
  const row = (l, r, yy, o) => { cT(ctx, l, IX, yy, MP, o || MO); cT(ctx, r, IX1, yy, MP, Object.assign({al: 'right'}, o || MO)); };
  if (lo) ctx.drawImage(lo, (W - LWd) / 2, yLogo, LWd, LH);
  dash(yD1);
  row('CUPOM Nº ' + dt.getFullYear() + '/' + p2(dt.getMonth() + 1) + p2(dt.getDate()), 'VALOR', yHead);
  itens.forEach(([l, v], i) => { const yy = yIt + i * RH, lw = cW(ctx, l, MP, MO), vw = cW(ctx, v, MP, MB); cT(ctx, l, IX, yy, MP, MO); cT(ctx, v, IX1, yy, MP, Object.assign({al: 'right'}, MB));
    ctx.save(); ctx.globalAlpha = .7; for (let x = IX + lw + 14; x < IX1 - vw - 12; x += 16) ctx.fillRect(x, yy - 6, 6, 3); ctx.restore(); });
  dash(yD2);
  row('TOTAL', 'PAGO', yTot);
  cT(ctx, big, IX, yBig, bp, {sx: .86});
  dash(yD3);
  row('DATA ' + dataTxt, 'HORA ' + hora, yDt);
  // código de barras (o desenho muda a cada treino)
  ctx.save(); ctx.shadowColor = 'transparent'; let s = 0; for (const ch of String(D.iso) + D.dist + D.dur) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  let x = IX; while (x < IX1 - 4){ s = (s * 1103515245 + 12345) >>> 0; const w = 3 + (s >>> 16) % 9; if (x + w > IX1) break; ctx.fillRect(x, yBar, w, BH); s = (s * 1103515245 + 12345) >>> 0; x += w + 4 + (s >>> 16) % 8; } ctx.restore();
  row('JAU TRAINING', 'VOLTE SEMPRE', yFt);
  return blobOf(c);
}
async function cdStkLateral(D){
  const W = 1080, H = 1500, c = document.createElement('canvas'), ctx = c.getContext('2d'), rows = cdRows(D).concat([['Data', D.date]]);
  c.width = W; c.height = H; ctx.fillStyle = '#fff';
  const ci = await imgOf(LOGO_CI); ctx.save(); stkShadow(ctx); if (ci){ const lh = 190, lw = lh * ci.width / ci.height; ctx.drawImage(ci, 110, 40, lw, lh); } ctx.restore();
  cdRouteRed(ctx, D.segs, 120, 280, 640, 980, 13);
  const groups = []; for (let i = 0; i < rows.length; i += 2) groups.push(rows.slice(i, i + 2));
  const gh = (H - 260 - 120) / Math.max(3, groups.length);
  ctx.save(); stkShadow(ctx);
  groups.forEach((g, i) => { const yb = H - 120 - i * gh; g.forEach(([l, v], j) => { ctx.save(); ctx.translate(900 + j * 58, yb); ctx.rotate(-Math.PI / 2); const lw = cT(ctx, l, 0, 0, 34, cdL); cT(ctx, v, lw + 22, 0, 34, cdV); ctx.restore(); }); });
  ctx.restore(); return blobOf(c);
}
async function cdStkMake(kind, D){ await stkFonts(); const f = {rota: cdStkRota, lista: cdStkLista, coluna: cdStkColuna, parciais: cdStkParciais, pilulas: cdStkPilulas, ticket: cdStkTicket, lateral: cdStkLateral, manchete: cdStkManchete, selo: cdStkSelo}[kind] || cdStkDestaque; return f(D); }
function cdStkHTML(l){
  const ks = cdStkKinds(l);
  return `<div class="cdstk"><p class="eyebrow">Para postar</p><div class="stk-car" id="cdstk-car" role="group" aria-label="Modelos da imagem. Arraste para o lado para trocar.">
      ${ks.map(k => `<div class="stk-prev stk-slide"><img id="cdstk-img-${k}" alt="Imagem do cardio, modelo ${CDSTK_NAMES[k]}" hidden><p class="small stk-wait">Gerando imagem…</p><span class="stk-name">${CDSTK_NAMES[k]}</span></div>`).join('')}</div>
    <div class="stk-dots" id="cdstk-dots">${ks.map((k, i) => `<button type="button" data-act="cdstk-go" data-v="${i}" aria-label="Modelo ${CDSTK_NAMES[k]}" aria-pressed="${i === 0}"></button>`).join('')}</div>
    <p class="small muted">PNG com fundo transparente: no Instagram, coloque por cima da sua foto (figurinha de galeria no story).</p>
    <button class="btn block" type="button" data-act="cdstk-save" id="cdstk-save" disabled>Salvar imagem</button></div>`;
}
async function cdStkRender(){
  const st = stu(), l = st && CDV.saved && st.logs.find(x => x.id === CDV.saved); if (!l || !document.getElementById('cdstk-car')) return;
  if (CDSTK.logId !== l.id){ CDSTK.logId = l.id; CDSTK.items = {}; CDSTK.i = 0; }
  const D = cdStkData(l), ks = cdStkKinds(l), d = new Date(l.date), stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  try {
    for (const k of ks){
      if (!CDSTK.items[k]){ const blob = await cdStkMake(k, D); if (!blob) continue; CDSTK.items[k] = {blob, url: URL.createObjectURL(blob), name: `cardio-jau-training-${stamp}-${k}.png`}; }
      const im = document.getElementById('cdstk-img-' + k); if (!im) return; im.src = CDSTK.items[k].url; im.hidden = false; const w = im.nextElementSibling; if (w) w.hidden = true;
    }
    cdStkPick();
  } catch(e){ document.querySelectorAll('#cdstk-car .stk-wait').forEach(w => w.textContent = 'Não consegui gerar a imagem neste aparelho.'); }
}
function cdStkPick(){
  const car = document.getElementById('cdstk-car'), st = stu(), l = st && CDV.saved && st.logs.find(x => x.id === CDV.saved); if (!car || !l) return;
  const ks = cdStkKinds(l), i = Math.max(0, Math.min(ks.length - 1, Math.round(car.scrollLeft / Math.max(1, car.clientWidth)))); CDSTK.i = i;
  document.querySelectorAll('#cdstk-dots button').forEach((el, k) => el.setAttribute('aria-pressed', String(k === i)));
  const b = document.getElementById('cdstk-save'); if (b) b.disabled = !CDSTK.items[ks[i]];
}
document.addEventListener('scroll', e => { if (e.target && e.target.id === 'cdstk-car') cdStkPick(); }, true);
async function cdStkSave(){
  const st = stu(), l = st && st.logs.find(x => x.id === CDV.saved); if (!l) return; const it = CDSTK.items[cdStkKinds(l)[CDSTK.i]]; if (!it) return;
  try { const file = new File([it.blob], it.name, {type: 'image/png'});
    if (navigator.canShare && navigator.canShare({files: [file]}) && matchMedia('(pointer:coarse)').matches){ await navigator.share({files: [file]}); return; } } catch(e){ if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = it.url; a.download = it.name; document.body.appendChild(a); a.click(); a.remove(); toast('Imagem salva.');
}

/* imagem PNG transparente para compartilhar */
let STICKER = null, STKCACHE = null;
function wrapLines(ctx, text, max){
  const words = String(text).split(/\s+/), lines = []; let cur = '';
  words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > max && cur){ lines.push(cur); cur = w; } else cur = t; });
  if (cur) lines.push(cur); return lines;
}
function spacedText(ctx, text, cx, y, sp){
  const chars = [...text], ws = chars.map(ch => ctx.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (chars.length - 1);
  let x = cx - tot / 2; const al = ctx.textAlign; ctx.textAlign = 'left';
  chars.forEach((ch, i) => { ctx.fillText(ch, x, y); x += ws[i] + sp; }); ctx.textAlign = al;
}
function topPR(st, l){
  const list = prHistory(st).prs[l.id] || []; if (!list.length) return null;
  const prev = {};
  st.logs.filter(x => x.date < l.date).forEach(x => x.entries.forEach(e => e.items.forEach((lid, pi) => bestSets(e, pi).forEach(c => { if (beats(c, prev[lid])) prev[lid] = c; }))));
  let top = null, topScore = -Infinity;
  list.forEach(p => {
    const b = prev[p.libId]; let sc = 0;
    if (b && p.kg && b.kg) sc = (p.kg - b.kg) / b.kg + (p.kg === b.kg ? 0.001 * (p.reps - b.reps) : 0);
    else if (b) sc = (p.reps - b.reps) / Math.max(b.reps, 1);
    if (sc > topScore){ topScore = sc; top = p; }
  });
  if (!top) return null;
  return {name: lib(top.libId).name, val: top.kg ? ldV(top.kg, top.pl) : top.reps + (top.t ? ' s' : ' reps')};
}
function drawTrophy(ctx, x, y, s){
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24);
  ctx.fillStyle = '#F2C14E'; ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.fill(new Path2D('M7 3h10v4.5a5 5 0 0 1-10 0z'));
  ctx.stroke(new Path2D('M7 5H4.5v1.2a3.3 3.3 0 0 0 3.1 3.3M17 5h2.5v1.2a3.3 3.3 0 0 1-3.1 3.3'));
  ctx.fillRect(11, 12, 2, 4.2); ctx.fill(new Path2D('M8.5 16.5h7a1 1 0 0 1 1 1v2.5h-9v-2.5a1 1 0 0 1 1-1z'));
  ctx.restore();
}
function fitOneLine(ctx, text, max){
  if (ctx.measureText(text).width <= max) return text;
  let t = text; while (t.length > 1 && ctx.measureText(t + '…').width > max) t = t.slice(0, -1);
  return t.trimEnd() + '…';
}
async function makeSticker(title, vol, sets, pr, align, up){
  const LEFT = align === 'left';
  const serif = '"Inter Tight", Inter, "Helvetica Neue", Arial, sans-serif', sans = 'Inter, "Helvetica Neue", Arial, sans-serif';
  try { await Promise.all(['800 120px "Inter Tight"', '800 100px Inter', '700 60px Inter', '500 40px Inter'].map(f => document.fonts.load(f))); } catch(e){}
  const logo = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = LOGO_HI; });
  const W = 1080, PAD = 64, MAX = W - PAD * 2, c = document.createElement('canvas'), ctx = c.getContext('2d');
  const logoW = 400, logoH = Math.round(logoW * logo.height / logo.width);
  let fs = 124; ctx.font = `800 ${fs}px ${serif}`;
  while (ctx.measureText(title).width > MAX && fs > 56){ fs -= 4; ctx.font = `800 ${fs}px ${serif}`; }
  const tTxt = fitOneLine(ctx, title, MAX);
  let pfs = 62, pTxt = '';
  if (pr){
    const full = pr.name + ' · ' + pr.val;
    ctx.font = `700 ${pfs}px ${sans}`;
    while (ctx.measureText(full).width + pfs * 1.3 > MAX && pfs > 38){ pfs -= 2; ctx.font = `700 ${pfs}px ${sans}`; }
    pTxt = ctx.measureText(full).width + pfs * 1.3 <= MAX ? full : fitOneLine(ctx, pr.name, MAX - pfs * 1.3 - ctx.measureText(' · ' + pr.val).width) + ' · ' + pr.val;
  }
  const yLogo = PAD, ySL = yLogo + logoH + 84, ySN = ySL + 110, yTL = ySN + 104, yT = yTL + Math.round(fs * 0.92) + 10;
  const yPL = yT + 96, yP = yPL + Math.round(pfs * 1.05) + 14;
  const H = (pr ? yP : yT) + PAD;
  c.width = W; c.height = H;
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 3;
  ctx.drawImage(logo, LEFT ? PAD : (W - logoW) / 2, yLogo, logoW, logoH);
  const volTxt = vol.toLocaleString('pt-BR'), setTxt = String(sets), setLbl = sets === 1 ? 'Série' : 'Séries', upTxt = up ? '+' + up + '%' : '', upLbl = 'vs. último treino';
  // com a 3ª coluna, os números diminuem até as três caberem na largura
  let NP = 112, UP = 48, LP = 40, GAP = 110, wNum, wSet, wUnit, wLbl, wSetLbl, wUp = 0, wUpLbl = 0;
  const meas = () => { ctx.font = `800 ${NP}px ${sans}`; wNum = ctx.measureText(volTxt).width; wSet = ctx.measureText(setTxt).width; wUp = upTxt ? ctx.measureText(upTxt).width : 0;
    ctx.font = `700 ${UP}px ${sans}`; wUnit = ctx.measureText('kg').width; ctx.font = `500 ${LP}px ${sans}`; wLbl = ctx.measureText('Volume load').width; wSetLbl = ctx.measureText(setLbl).width; wUpLbl = upTxt ? ctx.measureText(upLbl).width : 0; };
  meas();
  const cW1 = () => Math.max(wNum + 12 + wUnit, wLbl), cW2 = () => Math.max(wSet, wSetLbl), cW3 = () => Math.max(wUp, wUpLbl);
  if (upTxt){ GAP = 70; while (NP > 70 && cW1() + cW2() + cW3() + GAP * 2 > MAX){ NP -= 4; UP = Math.round(NP * .43); LP = Math.max(30, Math.round(NP * .36)); meas(); } }
  const wVol = wNum + 12 + wUnit;
  let xVolLbl, xVol, xSetLbl, xSet, xUpLbl = 0, xUp = 0;
  if (LEFT){ const x2 = PAD + cW1() + GAP; xVolLbl = PAD; xVol = PAD; xSetLbl = x2; xSet = x2; if (upTxt){ const x3 = x2 + cW2() + GAP; xUpLbl = x3; xUp = x3; } }
  else if (upTxt){ const free = MAX - cW1() - cW2() - cW3(), g = free / 2, c1 = PAD + cW1() / 2, c2 = PAD + cW1() + g + cW2() / 2, c3 = W - PAD - cW3() / 2;
    xVolLbl = c1 - wLbl / 2; xVol = c1 - wVol / 2; xSetLbl = c2 - wSetLbl / 2; xSet = c2 - wSet / 2; xUpLbl = c3 - wUpLbl / 2; xUp = c3 - wUp / 2; }
  else { const cx1 = W * 0.31, cx2 = W * 0.69; xVolLbl = cx1 - wLbl / 2; xVol = cx1 - wVol / 2; xSetLbl = cx2 - wSetLbl / 2; xSet = cx2 - wSet / 2; }
  ctx.textAlign = 'left';
  ctx.font = `500 ${LP}px ${sans}`; ctx.fillText('Volume load', xVolLbl, ySL); ctx.fillText(setLbl, xSetLbl, ySL); if (upTxt) ctx.fillText(upLbl, xUpLbl, ySL);
  ctx.font = `800 ${NP}px ${sans}`; ctx.fillText(volTxt, xVol, ySN); ctx.fillText(setTxt, xSet, ySN); if (upTxt) ctx.fillText(upTxt, xUp, ySN);
  ctx.font = `700 ${UP}px ${sans}`; ctx.fillText('kg', xVol + wNum + 12, ySN);
  ctx.textAlign = LEFT ? 'left' : 'center'; const tx = LEFT ? PAD : W / 2;
  ctx.font = `500 40px ${sans}`; ctx.fillText('Treino concluído', tx, yTL);
  ctx.font = `800 ${fs}px ${serif}`; ctx.fillText(tTxt, tx, yT);
  if (pr){
    ctx.font = `500 40px ${sans}`; ctx.fillText('Recorde batido', tx, yPL);
    ctx.font = `700 ${pfs}px ${sans}`;
    const ic = Math.round(pfs * 1.02), gap = pfs * 0.28, wTxt = ctx.measureText(pTxt).width, x0 = LEFT ? PAD - 4 : (W - (ic + gap + wTxt)) / 2;
    drawTrophy(ctx, x0, yP - ic * 0.86, ic);
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.fillText(pTxt, x0 + ic + gap, yP);
  }
  const blob = await new Promise(res => stkTrim(c).toBlob(res, 'image/png'));
  return blob;
}
let STK_STYLES = ['center', 'left', 'manchete', 'selo', 'destaque'];
const STK_NAMES = {center: 'Centralizado', left: 'À esquerda', manchete: 'Manchete', selo: 'Selo', destaque: 'Destaque'};
async function renderSticker(){
  const st = stu(); if (!st || !state.done) return; const dd = doneData(st); if (!dd) return;
  STKCACHE = STKCACHE || {};
  const d = new Date(dd.l.date), stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const car = document.getElementById('stk-car');
  const si = STK_STYLES.indexOf(state.stkStyle); if (car && si > 0) car.scrollLeft = si * car.clientWidth;
  try {
    for (const sty of STK_STYLES){
      const ck = dd.l.id + '|' + sty;
      if (!STKCACHE[ck]){
        const blob = sty === 'center' || sty === 'left' ? await makeSticker(dd.l.title || 'Treino', dd.vol, dd.sets, topPR(st, dd.l), sty, dd.up) : await makeSticker2(sty, stkData(st, dd));
        if (!blob) continue;
        STKCACHE[ck] = {logId: dd.l.id, key: ck, blob, url: URL.createObjectURL(blob), name: `treino-jau-training-${stamp}-${sty === 'left' ? 'esquerda' : sty === 'center' ? 'centro' : sty}.png`};
      }
      const im = document.getElementById('stk-img-' + sty); if (!im) return;
      im.src = STKCACHE[ck].url; im.hidden = false;
      const w = im.nextElementSibling; if (w) w.hidden = true;
    }
    stkPick();
  } catch(e){ document.querySelectorAll('.stk-wait').forEach(w => w.textContent = 'Não consegui gerar a imagem neste aparelho.'); }
}
function stkPick(){
  const car = document.getElementById('stk-car'), st = stu(); if (!car || !st || !state.done) return;
  const dd = doneData(st); if (!dd) return;
  const i = Math.max(0, Math.min(STK_STYLES.length - 1, Math.round(car.scrollLeft / Math.max(1, car.clientWidth))));
  state.stkStyle = STK_STYLES[i];
  STICKER = (STKCACHE || {})[dd.l.id + '|' + STK_STYLES[i]] || null;
  document.querySelectorAll('.stk-dots button').forEach((el, k) => el.setAttribute('aria-pressed', String(k === i)));
  const b = document.getElementById('save-stk'); if (b) b.disabled = !STICKER;
}
document.addEventListener('scroll', e => { if (e.target && e.target.id === 'stk-car') stkPick(); }, true);
async function saveSticker(){
  if (!STICKER) return;
  try {
    const file = new File([STICKER.blob], STICKER.name, {type: 'image/png'});
    if (navigator.canShare && navigator.canShare({files: [file]}) && matchMedia('(pointer:coarse)').matches){ await navigator.share({files: [file]}); return; }
  } catch(e){ if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = STICKER.url; a.download = STICKER.name; document.body.appendChild(a); a.click(); a.remove();
  toast('Imagem salva.');
}

/* ---------- cardio: registro manual, cronômetro e gravação ao vivo (GPS) ----------
   Cada cardio vira um registro próprio no histórico (cardioOnly + cardio{}), separado da musculação:
   não entra na frequência, na sequência nem nas conquistas, e tem números próprios.
   A gravação ao vivo usa o GPS do celular com o app aberto (a tela fica ligada sozinha);
   tudo fica salvo no aparelho a cada ponto, então funciona sem internet e volta se o app recarregar. */
// gravação ao vivo (GPS) e cronômetro ficam desligados por enquanto: o aluno só registra o cardio depois de fazer
const CD_LIVE = false;
const CDV = {open: false, step: 'pick', extra: false, f: {}, err: '', saved: null, dim: false};
const CD_GPS_MODS = ['Corrida', 'Caminhada', 'Bicicleta'];
const CD_MAXV = {Corrida: 9, Caminhada: 4.5, Bicicleta: 22};          // m/s: acima disso o ponto é erro de GPS
const CDL_KEY = 'jau-cardio-live-v1';
let CDL = null, cdlTimer = null, cdlWake = null;
const cdIsEsteira = m => /esteira/i.test(m || '');
const cdIsBike = m => /bike|bicicleta|spinning/i.test(m || '');
const cdPaceOK = m => !cdIsBike(m) && !cdIsEsteira(m) && !/remo|escada|el[ií]ptico|corda|hiit|nata/i.test(m || '');
const cdClock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const cdPace = (sec, m) => m > 30 ? cdClock(sec / (m / 1000)) : '–:––';          // min/km
const cdKm = m => (m / 1000).toLocaleString('pt-BR', {minimumFractionDigits: Math.round(m) % 1000 ? 2 : 0, maximumFractionDigits: 2});
const cdVel = (sec, m) => sec > 0 && m > 0 ? (m / sec * 3.6).toLocaleString('pt-BR', {maximumFractionDigits: 1}) : '0';
function cdHav(a, b){ const R = 6371000, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dg = (b[1] - a[1]) * r, s = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); }
// trajeto compacto: simplifica (Douglas-Peucker ~4 m) e codifica no formato polyline
function cdSimplify(p, tol){
  if (p.length < 3) return p.slice(); const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]];
  const xy = q => [q[1] * 111320 * Math.cos(p[0][0] * Math.PI / 180), q[0] * 110540];
  while (st.length){ const [a, b] = st.pop(), A = xy(p[a]), B = xy(p[b]); let mx = 0, ix = -1;
    for (let i = a + 1; i < b; i++){ const P = xy(p[i]), dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / L)) : 0, d = Math.hypot(P[0] - A[0] - t * dx, P[1] - A[1] - t * dy); if (d > mx){ mx = d; ix = i; } }
    if (mx > tol && ix > 0){ keep[ix] = 1; st.push([a, ix], [ix, b]); } }
  return p.filter((_, i) => keep[i]);
}
function cdEnc(pts){ let s = '', la = 0, lo = 0; const e = v => { v = v < 0 ? ~(v << 1) : v << 1; let o = ''; while (v >= 0x20){ o += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5; } return o + String.fromCharCode(v + 63); };
  pts.forEach(p => { const a = Math.round(p[0] * 1e5), b = Math.round(p[1] * 1e5); s += e(a - la) + e(b - lo); la = a; lo = b; }); return s; }
function cdDec(s){ const out = []; let i = 0, la = 0, lo = 0; const d = () => { let r = 0, sh = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 0x1f) << sh; sh += 5; } while (b >= 0x20 && i < s.length + 1); return r & 1 ? ~(r >> 1) : r >> 1; };
  while (i < (s || '').length){ la += d(); lo += d(); out.push([la / 1e5, lo / 1e5]); } return out; }
// mapa estático: azulejos do OpenStreetMap (com internet) + o trajeto desenhado por cima (sempre)
function cdMerc(p, z){ const n = 256 * 2 ** z, s = Math.sin(p[0] * Math.PI / 180); return [(p[1] + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n]; }
function cdMap(segs, w, h, opt){
  const all = segs.flat(), live = !!(opt && opt.live); if (all.length < (live ? 1 : 2)) return `<div class="cdmap empty" style="aspect-ratio:${w}/${h}"><span>${live ? 'Procurando o sinal do GPS…' : 'Sem trajeto registrado'}</span></div>`;
  const pad = 22, pt = (opt && opt.pt) || 0, pb = (opt && opt.pb) || 0, vh = h - pt - pb; let z = 17, A, B;
  for (; z >= 3; z--){ const P = all.map(p => cdMerc(p, z)), xs = P.map(q => q[0]), ys = P.map(q => q[1]); A = [Math.min(...xs), Math.min(...ys)]; B = [Math.max(...xs), Math.max(...ys)]; if (B[0] - A[0] <= w - 2 * pad && B[1] - A[1] <= vh - 2 * pad) break; }
  let cx = (A[0] + B[0]) / 2, cy = (A[1] + B[1]) / 2;
  if (opt && opt.follow && z < 15){ z = 15; const q = cdMerc(all[all.length - 1], z); cx = q[0]; cy = q[1]; }   // percurso longo: o mapa acompanha a posição atual
  const ox = cx - w / 2, oy = cy - (pt + vh / 2);
  const path = segs.filter(s => s.length > 1).map(s => 'M' + s.map(p => { const q = cdMerc(p, z); return (q[0] - ox).toFixed(1) + ' ' + (q[1] - oy).toFixed(1); }).join('L')).join('');
  const f = cdMerc(all[0], z), l = cdMerc(all[all.length - 1], z);
  let tiles = '';
  if (navigator.onLine !== false && !(opt && opt.noTiles)){ const n = 2 ** z;
    for (let tx = Math.floor(ox / 256); tx <= Math.floor((ox + w) / 256); tx++) for (let ty = Math.floor(oy / 256); ty <= Math.floor((oy + h) / 256); ty++){
      if (ty < 0 || ty >= n) continue; const x = ((tx % n) + n) % n;
      tiles += `<image href="https://tile.openstreetmap.org/${z}/${x}/${ty}.png" x="${(tx * 256 - ox).toFixed(0)}" y="${(ty * 256 - oy).toFixed(0)}" width="256" height="256"/>`; } }
  const dark = document.documentElement.dataset.theme !== 'light', fid = 'cdk' + Math.random().toString(36).slice(2, 7);
  return `<div class="cdmap ${tiles ? 'tiles' : ''} ${opt && opt.full ? 'full' : ''}" style="aspect-ratio:${w}/${h}"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${tiles ? `${dark ? `<filter id="${fid}"><feColorMatrix type="saturate" values=".25"/><feColorMatrix values="-.82 0 0 0 .9 0 -.82 0 0 .86 0 0 -.82 0 .86 0 0 0 1 0"/></filter>` : ''}<g ${dark ? `filter="url(#${fid})"` : ''} opacity="${dark ? '.9' : '1'}">${tiles}</g>` : ''}
    <path d="${path}" class="cdrt-s"/><path d="${path}" class="cdrt"/><circle cx="${(f[0] - ox).toFixed(1)}" cy="${(f[1] - oy).toFixed(1)}" r="6" class="cdp0"/><circle cx="${(l[0] - ox).toFixed(1)}" cy="${(l[1] - oy).toFixed(1)}" r="${opt && opt.live ? 8 : 6}" class="cdp1 ${opt && opt.live ? 'live' : ''}"/></svg>
    ${tiles ? '<span class="cdattr">© OpenStreetMap</span>' : ''}</div>`;
}
// azulejo do mapa que não carregou (sem internet): some, e fica só o trajeto
document.addEventListener('error', e => { const x = e.target; if (x && x.tagName && x.tagName.toLowerCase() === 'image' && x.closest && x.closest('.cdmap')) x.remove(); }, true);
const cdSegs = l => (l.cardio && l.cardio.route ? String(l.cardio.route).split(' ').map(cdDec) : []);
// texto curto de um cardio registrado
function cdLine(c){
  if (!c) return 'Cardio';
  const bits = [c.dist ? cdKm(c.dist) + ' km' : '', c.dur ? cdClock(c.dur) : ''];
  if (c.dist && c.dur && !c.vel) bits.push(cdPaceOK(c.mod) ? 'pace ' + cdPace(c.dur, c.dist) + '/km' : cdVel(c.dur, c.dist) + ' km/h');
  if (c.vel) bits.push(String(c.vel).replace('.', ',') + ' km/h'); if (c.inc) bits.push('inclinação ' + String(c.inc).replace('.', ',') + '%');
  if (c.hiit) bits.push(cdHiitTxt(c.hiit)); else if (c.fmt === 'hiit') bits.push('intervalado'); if (c.fmt === 'longo') bits.unshift('longo');
  return [c.mod || 'Cardio'].concat(bits.filter(Boolean)).join(' · ');
}
const cdHow = {gps: 'Gravado com GPS', timer: 'Cronômetro do app', manual: 'Registrado manualmente'};
function cdPresTxt(c){ return [c.mod || 'Cardio', c.dur, c.int ? 'intensidade ' + c.int.toLowerCase() : '', WHEN[c.when] && c.when !== 'livre' ? WHEN[c.when].toLowerCase() : ''].filter(Boolean).join(' · '); }
function cardioDetail(l, big){
  const c = l.cardio || {}, segs = cdSegs(l);
  const st = [['Tempo', c.dur ? cdClock(c.dur) : '—']]; if (c.dist || c.fmt !== 'hiit') st.push(['Distância', c.dist ? cdKm(c.dist) + ' km' : '—']);
  if (c.hiit) st.push(['Tiros', cdHiitTxt(c.hiit)]); else if (c.fmt === 'hiit') st.push(['Formato', 'Intervalado']);
  if (c.dist && c.dur && !c.vel) st.push(cdPaceOK(c.mod) || c.fmt === 'longo' && !cdIsBike(c.mod) ? ['Pace médio', cdPace(c.dur, c.dist) + '/km'] : ['Velocidade média', cdVel(c.dur, c.dist) + ' km/h']);
  if (c.vel) st.push(['Velocidade', String(c.vel).replace('.', ',') + ' km/h']); if (c.inc) st.push(['Inclinação', String(c.inc).replace('.', ',') + '%']);
  const kms = (c.kmT || []).map((t, i, a) => [i + 1, t - (i ? a[i - 1] : 0)]);
  return `<div class="cddet">${segs.length ? cdMap(segs, big ? 640 : 520, big ? 420 : 300) : ''}
    <p class="cdhow">${ICON_HEART}<b>${esc(c.mod || 'Cardio')}</b><span>${esc(cdHow[c.how] || '')}</span></p>
    <div class="cdstats">${st.map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>
    ${kms.length ? `<div class="cdkms"><p class="eyebrow">Tempo a cada km</p><ol>${kms.map(([n, t]) => `<li><span>Km ${n}</span><b>${cdClock(t)}</b></li>`).join('')}</ol></div>` : ''}
    ${c.pres ? `<p class="cdpres"><span>Prescrito</span>${esc(c.pres)}</p>` : c.extra ? '<p class="cdpres"><span>Cardio extra</span>Feito por conta própria, fora da ficha.</p>' : ''}</div>`;
}
// ----- sessão ao vivo (GPS ou cronômetro) -----
function cdlSave(){ try { if (CDL) localStorage.setItem(CDL_KEY, JSON.stringify(Object.assign({}, CDL, {watch: null}))); else localStorage.removeItem(CDL_KEY); } catch(e){} }
function cdlLoad(){ if (CDL) return CDL; try { const o = JSON.parse(localStorage.getItem(CDL_KEY) || 'null'); if (o && o.t0 && Date.now() - o.t0 < 12 * 3600e3){ CDL = o; return CDL; } } catch(e){} return null; }
const cdlEl = () => { const c = CDL; if (!c) return 0; return Math.max(0, (Date.now() - c.t0 - c.pz - (c.pauseAt ? Date.now() - c.pauseAt : 0)) / 1000); };
function cdlKmPace(){ const c = CDL; if (!c) return null; const n = c.kmT.length, d = c.dist - n * 1000, s = cdlEl() - (n ? c.kmT[n - 1] : 0); return d > 40 && s > 0 ? s / d * 1000 : null; }
function cdlNowPace(){ const c = CDL, s = c && c.segs[c.segs.length - 1]; if (!s || s.length < 2 || c.pauseAt) return null;
  const t1 = s[s.length - 1][2]; let d = 0, i = s.length - 1; while (i > 0 && t1 - s[i - 1][2] <= 30000){ d += cdHav(s[i - 1], s[i]); i--; }
  const dt = (t1 - s[i][2]) / 1000; return dt >= 8 && d > 15 ? dt / d * 1000 : null; }
async function cdlWakeOn(){ try { if ('wakeLock' in navigator && !cdlWake) { cdlWake = await navigator.wakeLock.request('screen'); cdlWake.addEventListener('release', () => { cdlWake = null; }); } } catch(e){ cdlWake = null; } }
function cdlWakeOff(){ try { if (cdlWake) cdlWake.release(); } catch(e){} cdlWake = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && CDL && !CDL.pauseAt) { cdlWakeOn(); cdlUI(); } });
function cdlGpsOn(){
  if (!CDL || CDL.mode !== 'gps' || CDL.watch != null) return;
  if (!navigator.geolocation){ CDL.gerr = 'Este aparelho não liberou o GPS para o app.'; cdlUI(); return; }
  CDL.watch = navigator.geolocation.watchPosition(cdlPos, e => { if (!CDL) return; CDL.gerr = e && e.code === 1 ? 'O GPS está bloqueado para o app. Libere a localização nos ajustes do celular e toque em Retomar.' : 'Procurando o sinal do GPS…'; cdlUI(); }, {enableHighAccuracy: true, maximumAge: 0, timeout: 20000});
}
function cdlGpsOff(){ try { if (CDL && CDL.watch != null) navigator.geolocation.clearWatch(CDL.watch); } catch(e){} if (CDL) CDL.watch = null; }
function cdlPos(p){
  const c = CDL; if (!c) return; const k = p.coords; c.acc = Math.round(k.accuracy); c.fix = Date.now(); c.gerr = '';
  if (c.pauseAt || k.accuracy > 40){ cdlUI(); return; }
  const pt = [+k.latitude.toFixed(6), +k.longitude.toFixed(6), Date.now()];
  let s = c.segs[c.segs.length - 1]; if (!s || c.brk){ s = []; c.segs.push(s); c.brk = false; }
  const L = s[s.length - 1];
  if (L){ const d = cdHav(L, pt), dt = (pt[2] - L[2]) / 1000; if (d < 4 || (dt > 0 && dt < 60 && d / dt > (CD_MAXV[c.mod] || 9))){ cdlUI(); return; }
    c.dist += d; while (c.dist >= (c.kmT.length + 1) * 1000){ c.kmT.push(Math.round(cdlEl())); c.kmNew = Date.now(); restBeep(); } }
  s.push(pt); cdlSave(); cdlUI();
}
function cdlStart(mode, mod){
  audioUnlock();
  CDL = {mode, mod, sid: state.sid, day: state.day, extra: CDV.extra, pres: CDV.f.pres || '', t0: Date.now(), pz: 0, pauseAt: 0, segs: [], dist: 0, kmT: [], brk: false, watch: null};
  cdlSave(); cdlWakeOn(); cdlGpsOn(); CDV.step = 'live'; CDV.dim = false; render(); cdlLoop();
}
function cdlLoop(){ clearInterval(cdlTimer); cdlTimer = setInterval(() => { if (!CDL){ clearInterval(cdlTimer); return; } cdlUI(); }, 1000); }
function cdlPause(){ if (!CDL || CDL.pauseAt) return; CDL.pauseAt = Date.now(); CDL.brk = true; cdlSave(); cdlWakeOff(); render(); }
function cdlResume(){ if (!CDL || !CDL.pauseAt) return; CDL.pz += Date.now() - CDL.pauseAt; CDL.pauseAt = 0; CDL.brk = true; cdlSave(); cdlWakeOn(); if (CDL.mode === 'gps'){ cdlGpsOff(); cdlGpsOn(); } render(); }
function cdlFinish(){
  if (!CDL) return; const c = CDL, dur = Math.round(cdlEl()); cdlGpsOff(); cdlWakeOff(); clearInterval(cdlTimer);
  const segs = c.segs.filter(s => s.length > 1).map(s => cdSimplify(s, 4)), tot = segs.reduce((a, s) => a + s.length, 0);
  const keep = tot > 900 ? segs.map(s => cdSimplify(s, 4 * tot / 900)) : segs;
  CDV.step = 'form'; CDV.dim = false; CDV.extra = c.extra;
  CDV.f = {how: c.mode, mod: c.mod, durM: String(Math.max(1, Math.round(dur / 60))), dur, dist: c.mode === 'gps' ? Math.round(c.dist) : 0, distKm: c.mode === 'gps' && c.dist > 50 ? (c.dist / 1000).toFixed(2).replace('.', ',') : '',
    kmT: c.mode === 'gps' ? c.kmT.slice() : [], route: keep.length ? keep.map(cdEnc).join(' ') : '', pres: c.pres, day: c.day, eff: 0, msg: '', vel: '', inc: '', date: isoToday()};
  CDL = null; cdlSave(); render(); window.scrollTo(0, 0);
}
function cdlDiscard(){ cdlGpsOff(); cdlWakeOff(); clearInterval(cdlTimer); CDL = null; cdlSave(); CDV.open = false; CDV.step = 'pick'; render(); }
// atualiza só os números da tela ao vivo (sem redesenhar a página toda)
function cdlUI(){
  const c = CDL; if (!c || !CDV.open || CDV.step !== 'live') return; const q = id => document.getElementById(id); if (!q('cdl-t')) return;
  const el = cdlEl(), kp = cdlKmPace() || cdlNowPace(), pk = cdPaceOK(c.mod); q('cdl-t').textContent = cdClock(el);
  if (q('cdl-d')) q('cdl-d').textContent = cdKm(c.dist);
  if (q('cdl-p')) q('cdl-p').textContent = c.pauseAt ? '–:––' : pk ? (kp ? cdClock(kp) : '–:––') : (kp ? (3600 / kp).toLocaleString('pt-BR', {maximumFractionDigits: 1}) : '0');
  if (q('cdl-a')) q('cdl-a').textContent = pk ? cdPace(el, c.dist) : cdVel(el, c.dist);
  if (q('cdl-s')){ const ok = c.fix && Date.now() - c.fix < 15000; q('cdl-s').className = 'cdsig ' + (c.gerr && !ok ? 'bad' : ok ? (c.acc <= 15 ? 'good' : 'mid') : 'wait'); q('cdl-s').textContent = c.gerr && !ok ? c.gerr : ok ? (c.acc <= 15 ? 'GPS' : 'GPS fraco') : 'Procurando GPS…'; }
  const kl = q('cdl-k'); if (kl && (Date.now() - (+kl.dataset.at || 0) > 2500 || +kl.dataset.n !== c.kmT.length)){ kl.dataset.n = c.kmT.length; kl.dataset.at = Date.now(); kl.innerHTML = cdlSplits(c); }
  const kb = q('cdl-kb'), n = c.kmT.length; if (kb){ const fresh = c.kmNew && Date.now() - c.kmNew < 8000; kb.hidden = !fresh; if (fresh && n) kb.innerHTML = '<span>Km ' + n + '</span><b>' + cdClock(c.kmT[n - 1] - (n > 1 ? c.kmT[n - 2] : 0)) + '</b>'; }
  const mp = q('cdl-m'); if (mp && c.mode === 'gps' && (!mp.dataset.at || Date.now() - +mp.dataset.at > 4000)){ mp.dataset.at = Date.now(); mp.innerHTML = cdlMapHTML(c); }
}
const cdlKms = c => c.kmT.length ? `<ol>${c.kmT.map((t, i, a) => `<li><span>Km ${i + 1}</span><b>${cdClock(t - (i ? a[i - 1] : 0))}</b></li>`).reverse().join('')}</ol>` : '<p class="small muted">Cada km fechado aparece aqui.</p>';
// ----- telas -----
const CDI = {
  min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  exp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.6-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5.5" y="5.5" width="13" height="13" rx="2.2"/></svg>'
};
const cdlMapHTML = c => cdMap(c.segs.map(s => s.map(p => [p[0], p[1]])), Math.round(innerWidth), Math.round(innerHeight), {live: true, full: true, follow: true, pt: 70, pb: Math.round(innerHeight * .44)});
function cdlSplits(c){
  const rows = c.kmT.map((t, i, a) => [i + 1, t - (i ? a[i - 1] : 0), false]);
  const n = c.kmT.length, part = c.dist - n * 1000; if (part > 30) rows.push([n + 1, cdlEl() - (n ? c.kmT[n - 1] : 0), true, part]);
  if (!rows.length) return '<p class="cdf-none">As parciais aparecem a cada km fechado.</p>';
  const best = Math.min(...rows.filter(r => !r[2]).map(r => r[1]));
  return `<ol>${rows.slice().reverse().map(([k, s, cur, d]) => `<li class="${cur ? 'cur' : s === best && n > 1 ? 'best' : ''}"><span>Km ${k}${cur ? ' <i>em andamento · ' + cdKm(d).replace(/^0,/, '0,') + '</i>' : ''}</span><b>${cdClock(s)}</b></li>`).join('')}</ol>`;
}
function cdLiveView(c){
  const gps = c.mode === 'gps', pz = !!c.pauseAt, pk = cdPaceOK(c.mod), el = cdlEl(), view = gps ? (CDV.view || 'stats') : 'stats';
  if (CDV.dim) return `<div class="cddim" data-act="cdl-undim" role="button" aria-label="Toque para voltar à tela normal"><div class="cddim-in"><span class="cddl">${pz ? 'Pausado' : esc(c.mod)}</span><b id="cdl-t" class="cddt">${cdClock(el)}</b>
      ${gps ? `<div class="cddg"><div><b id="cdl-d">${cdKm(c.dist)}</b><span>km</span></div><div><b id="cdl-p">–:––</b><span>${pk ? 'ritmo do km' : 'km/h'}</span></div></div>` : ''}<p class="cddk" id="cdl-kb" hidden></p><p class="cddh">Modo corrida · toque para voltar</p></div></div>`;
  const pLbl = pk ? 'Ritmo do km (/km)' : 'Velocidade (km/h)';
  const bar = `<div class="cdf-bar">${pz ? `<button type="button" class="cdf-b go" data-act="cdl-resume">${CDI.play}<span>Retomar</span></button><button type="button" class="cdf-b end" data-act="cdl-finish">${CDI.stop}<span>Finalizar</span></button>`
      : `<button type="button" class="cdf-b go" data-act="cdl-pause">${CDI.pause}<span>Pausar</span></button>${gps ? `<button type="button" class="cdf-b alt" data-act="cdl-view" data-v="${view === 'map' ? 'stats' : 'map'}">${view === 'map' ? CDI.exp : CDI.map}<span>${view === 'map' ? 'Números' : 'Mapa'}</span></button>` : `<button type="button" class="cdf-b alt" data-act="cdl-dim">${CDI.moon}<span>Tela escura</span></button>`}`}</div>
      ${pz ? '<button type="button" class="cdf-disc" data-act="cdl-discard">Descartar gravação</button>' : ''}`;
  const gpsPill = gps ? `<span id="cdl-s" class="cdsig wait">GPS</span>` : '';
  const head = `<div class="cdf-top"><button type="button" class="cdf-ic" data-act="cdv-close" aria-label="Minimizar (a gravação continua)">${CDI.min}</button>${gpsPill}<button type="button" class="cdf-ic" data-act="cdl-dim" aria-label="Modo corrida: tela escura">${CDI.moon}</button></div>`;
  const toast = '<div class="cdf-toast" id="cdl-kb" hidden></div>';
  if (view === 'map') return `<div class="cdfull mapv ${pz ? 'paused' : ''}"><div class="cdf-map" id="cdl-m">${cdlMapHTML(c)}</div>${head}${toast}
    <div class="cdf-panel"><div class="cdf-ph"><b>${pz ? 'Pausado' : esc(c.mod)}</b><button type="button" class="cdf-ic sm" data-act="cdl-view" data-v="stats" aria-label="Ver números grandes">${CDI.exp}</button></div>
      <div class="cdf-3"><div><b id="cdl-t">${cdClock(el)}</b><span>Tempo</span></div><div><b id="cdl-p">–:––</b><span>${pLbl}</span></div><div><b id="cdl-d">${cdKm(c.dist)}</b><span>Distância (km)</span></div></div></div>
    ${bar}</div>`;
  return `<div class="cdfull statv ${pz ? 'paused' : ''} ${gps ? '' : 'timer'}">${head}${toast}
    <div class="cdf-main"><p class="cdf-mod">${pz ? 'Pausado' : esc(c.mod)}</p><b class="cdf-time" id="cdl-t">${cdClock(el)}</b>
      ${gps ? `<div class="cdf-big"><b id="cdl-p">–:––</b><span>${pLbl}</span></div><div class="cdf-big"><b id="cdl-d">${cdKm(c.dist)}</b><span>Distância (km)</span></div>
      <div class="cdf-avg"><span>${pk ? 'Ritmo médio' : 'Velocidade média'}</span><b><i id="cdl-a">${pk ? cdPace(el, c.dist) : cdVel(el, c.dist)}</i>${pk ? ' /km' : ' km/h'}</b></div>
      <div class="cdf-spl"><p>Parciais</p><div id="cdl-k" data-n="-1">${cdlSplits(c)}</div></div>` : '<p class="cdf-tip">Cronômetro rodando. No fim, toque em Finalizar e coloque a distância, se souber.</p>'}</div>
    ${bar}</div>`;
}
function cdOpen(extra){
  const st = stu(), d = st && st.days[state.day], cs = extra ? [] : cardioList(d || {});
  if (CD_LIVE) cdlLoad(); CDV.open = true; CDV.err = ''; CDV.errK = ''; CDV.saved = null; CDV.extra = !!extra || !cs.length; CDV.dim = false;
  CDV.step = CD_LIVE && CDL ? 'live' : CD_LIVE ? 'pick' : 'form'; CDV.f = {pres: cs.length ? cs.map(cdPresTxt).join(' + ') : '', mod: cs[0] && cs[0].mod ? cs[0].mod : '', presDur: cs[0] && /\d/.test(cs[0].dur || '') ? (String(cs[0].dur).match(/\d+/) || [''])[0] : ''};
  if (!CD_LIVE) Object.assign(CDV.f, {fmt: cdFmtOf(cs[0] || {}), hr: '', hon: '', hoff: '', how: 'manual', mod: CDV.f.mod || 'Esteira', durM: '', distKm: '', vel: '', inc: '', eff: 0, msg: '', when: 'hoje', date: isoToday(), day: state.day});
  if (CD_LIVE && CDL){ if (CDL.mode === 'gps' && !CDL.pauseAt) cdlGpsOn(); if (!CDL.pauseAt) cdlWakeOn(); cdlLoop(); }
  render(); window.scrollTo(0, 0);
}
function cardioView(st){
  const d = st.days[state.day] || {}, cs = CDV.extra ? [] : cardioList(d);
  const top = (t, back) => `<div class="cdtop"><button type="button" class="linkbtn" data-act="${back || 'cdv-close'}">← ${back ? 'Voltar' : 'Sair'}</button><span class="muted small">${t}</span></div>`;
  const presHTML = cs.length ? `<section class="cardio cdpresc"><div class="cdh">${ICON_HEART}<b>Prescrito pelo personal</b></div>${cs.map(c => `<div class="cdi"><p class="cdm"><b>${esc(c.mod || 'Cardio')}</b>${c.dur ? `<span class="cdd">${esc(c.dur)}</span>` : ''}${cdFmtChip(c)}${WHEN[c.when] ? `<span class="cdw">${WHEN[c.when]}</span>` : ''}</p>${c.int ? `<p class="cdx"><span>Intensidade:</span> ${esc(c.int)}</p>` : ''}${c.obs ? `<p class="cdx">${esc(c.obs)}</p>` : ''}</div>`).join('')}</section>` : '';
  if (CDV.step === 'live' && CDL) return cdLiveView(CDL);
  if (CDV.step === 'form'){
    const f = CDV.f, mods = CD_MODS.concat(CD_GPS_MODS.filter(m => !CD_MODS.includes(m)), ['Outro']), fromLive = f.how === 'gps' || f.how === 'timer';
    return `<section class="card cdform">${top(fromLive ? 'Quase lá' : CDV.extra ? 'Cardio extra' : 'Cardio do dia', fromLive || !CD_LIVE ? '' : 'cdv-pick')}
      <p class="eyebrow">${fromLive ? 'Cardio finalizado' : CDV.extra ? 'Registrar cardio' : esc(d.title || 'Cardio do dia')}</p><h2 class="serif">${fromLive ? 'Como foi?' : 'Como foi o seu cardio?'}</h2>
      ${fromLive ? '' : presHTML}
      ${f.how === 'gps' && f.route ? cardioDetail({cardio: {mod: f.mod, how: 'gps', dur: f.dur, dist: f.dist, kmT: f.kmT, route: f.route}}) : ''}
      <label class="cdf">Modalidade<select data-cdf="mod">${mods.map(m => `<option ${m === f.mod ? 'selected' : ''}>${esc(m)}</option>`).join('')}${f.mod && !mods.includes(f.mod) ? `<option selected>${esc(f.mod)}</option>` : ''}</select></label>
      ${f.mod === 'Outro' ? `<label class="cdf"><span>Qual?</span><input data-cdf="modx" value="${esc(f.modx || '')}" placeholder="Ex.: Transport, trilha, aula de bike"></label>` : ''}
      ${fromLive ? '' : `<fieldset class="cdf cdwhen"><legend>Formato</legend><div class="cdseg">${Object.keys(CD_FMT).map(k => `<button type="button" data-act="cdf-fmt" data-v="${k}" aria-pressed="${(f.fmt || 'cont') === k}">${k === 'hiit' ? 'Intervalado' : CD_FMT_CURTO[k]}</button>`).join('')}</div></fieldset>`}
      ${f.how === 'gps' ? '' : f.fmt === 'longo' ? `<div class="cdfrow"><label class="cdf ${CDV.err && CDV.errK === 'dist' ? 'miss' : ''}"><span>Distância (km)</span><input inputmode="decimal" data-cdf="distKm" value="${esc(f.distKm || '')}" placeholder="Ex.: 15"></label><label class="cdf ${CDV.err && CDV.errK === 'dur' ? 'miss' : ''}"><span>Tempo total</span><input inputmode="text" data-cdf="durM" value="${esc(f.durM || '')}" placeholder="Ex.: 2:45"></label></div>
        <p class="cdauto" id="cdf-pace" ${cdPaceHint(f) ? '' : 'hidden'}>${esc(cdPaceHint(f))}</p><p class="cdauto cdtip">Tempo em horas e minutos, como 2:45. Ou só os minutos, como 165.</p>`
      : f.fmt === 'hiit' ? `<div class="cdfrow cd3"><label class="cdf"><span>Tiros</span><input inputmode="numeric" data-cdf="hr" value="${esc(f.hr || '')}" placeholder="Ex.: 10"></label><label class="cdf"><span>Forte (seg)</span><input inputmode="numeric" data-cdf="hon" value="${esc(f.hon || '')}" placeholder="Ex.: 30"></label><label class="cdf"><span>Leve (seg)</span><input inputmode="numeric" data-cdf="hoff" value="${esc(f.hoff || '')}" placeholder="Ex.: 90"></label></div>
        <label class="cdf ${CDV.err && CDV.errK === 'dur' ? 'miss' : ''}"><span>Duração total (min)</span><input inputmode="numeric" data-cdf="durM" value="${esc(f.durM || '')}" placeholder="${esc(cdHiitMin(f) || (f.presDur ? f.presDur + ' (prescrito)' : 'Ex.: 20'))}"></label>
        <p class="cdauto" id="cdf-hiit" ${cdHiitMin(f) && !f.durM ? '' : 'hidden'}>${cdHiitMin(f) ? '≈ ' + cdHiitMin(f) + ' min pelos tiros. Se deixar em branco, o app usa essa conta (some o aquecimento, se fez).' : ''}</p>`
      : `<div class="cdfrow"><label class="cdf ${CDV.err && CDV.errK === 'dur' ? 'miss' : ''}"><span>Duração (min)</span><input inputmode="numeric" data-cdf="durM" value="${esc(f.durM || '')}" placeholder="${f.presDur ? esc(f.presDur) + ' (prescrito)' : 'Ex.: 30'}"></label><label class="cdf"><span>Distância (km) <small>· opcional</small></span><input inputmode="decimal" data-cdf="distKm" value="${esc(f.distKm || '')}" placeholder="${esc(cdAutoKm(f) || 'Ex.: 3,5')}"></label></div>
        ${cdIsEsteira(f.mod) ? '' : `<p class="cdauto" id="cdf-pace" ${cdPaceHint(f) ? '' : 'hidden'}>${esc(cdPaceHint(f))}</p>`}`}
      ${cdIsEsteira(f.mod) && (f.fmt || 'cont') === 'cont' ? `<div class="cdfrow"><label class="cdf"><span>Velocidade (km/h)</span><input inputmode="decimal" data-cdf="vel" value="${esc(f.vel || '')}" placeholder="Ex.: 6,5"></label><label class="cdf"><span>Inclinação (%)</span><input inputmode="decimal" data-cdf="inc" value="${esc(f.inc || '')}" placeholder="Ex.: 8"></label></div>
        <p class="cdauto" id="cdf-auto" ${cdAutoKm(f) && !f.distKm ? '' : 'hidden'}>${cdAutoKm(f) ? '≈ ' + esc(cdAutoKm(f)) + ' km pela velocidade e o tempo. Se deixar a distância em branco, o app usa essa conta.' : ''}</p>` : ''}
      ${fromLive ? '' : `<fieldset class="cdf cdwhen"><legend>Quando</legend><div class="cdseg">${[['hoje', 'Hoje'], ['ontem', 'Ontem'], ['outro', 'Outro dia']].map(([k, l]) => `<button type="button" data-act="cdf-when" data-v="${k}" aria-pressed="${(f.when || 'hoje') === k}">${l}</button>`).join('')}</div>${f.when === 'outro' ? `<input type="date" data-cdf="date" value="${esc(f.date || isoToday())}" max="${isoToday()}" aria-label="Data do cardio">` : ''}</fieldset>`}
      <fieldset class="cdf cdeff"><legend>Esforço</legend><div>${EFF.map(([n, tx, s, e, c]) => `<button type="button" data-act="cdf-eff" data-v="${n}" aria-pressed="${+f.eff === n}" style="--ec:${c}"><span aria-hidden="true">${e}</span><small>${tx}</small></button>`).join('')}</div></fieldset>
      <label class="cdf"><span>Recado para o personal <small>· opcional</small></span><textarea rows="2" data-cdf="msg" placeholder="Como se sentiu, se mudou o tempo, o aparelho ou a intensidade...">${esc(f.msg || '')}</textarea></label>
      ${CDV.err ? `<p class="pqerr">${esc(CDV.err)}</p>` : ''}
      <button type="button" class="btn block" data-act="cdf-save">Salvar cardio</button>${fromLive ? '<button type="button" class="linkbtn cddisc" data-act="cdf-discard">Descartar</button>' : ''}</section>`;
  }
  if (CDV.step === 'done' && CDV.saved){
    const l = st.logs.find(x => x.id === CDV.saved);
    return `<section class="card cddone">${top('Cardio salvo')}<span class="anok">${ICON_CHECK}</span><p class="eyebrow">Cardio registrado</p><h2 class="serif">Mandou bem!</h2>
      ${l ? cardioDetail(l) : ''}<p class="small muted">Fica no seu histórico e chega para o personal${navigator.onLine === false ? ' assim que a internet voltar' : ''}.</p>${l ? cdStkHTML(l) : ''}<button type="button" class="btn block ghost" data-act="cdv-close">Fechar</button></section>`;
  }
  const gpsOk = !!navigator.geolocation, pm = (cs[0] && cs[0].mod) || '', indoor = !!cs.length && !/corrida|caminhada|bicicleta|pedal|rua|trilha/i.test(pm) || /esteira|bike|spinning|escada|el[ií]ptico|remo/i.test(pm);
  const oGps = `<div class="cdopt gps"><span class="cdoi">${ICON_PLAY}</span><div><b>Gravar ao vivo com GPS</b><small>Na rua: distância, pace e trajeto.</small>
        <div class="cdmods">${CD_GPS_MODS.map(m => `<button type="button" class="btn sm ${m === 'Corrida' ? '' : 'ghost'}" data-act="cdl-gps" data-v="${m}" ${gpsOk ? '' : 'disabled'}>${m}</button>`).join('')}</div></div></div>`;
  const oTim = `<button type="button" class="cdopt" data-act="cdl-timer"><span class="cdoi">⏱</span><div><b>Cronômetro</b><small>Conta o tempo enquanto você faz.</small></div><span class="cdgo2">›</span></button>`;
  const oMan = `<button type="button" class="cdopt ${indoor ? 'main' : ''}" data-act="cdv-manual"><span class="cdoi">✎</span><div><b>Registrar manualmente</b><small>Já fez? Anote tempo, distância e intensidade.</small></div><span class="cdgo2">›</span></button>`;
  return `<section class="card cdpick">${top(CDV.extra ? 'Cardio extra' : 'Cardio de hoje')}
    <p class="eyebrow">${CDV.extra ? 'Registrar cardio' : esc(d.title || 'Cardio')}</p><h2 class="serif">${CDV.extra ? 'Fez um cardio?' : 'Hora do cardio'}</h2>${presHTML}
    <div class="cdopts">${indoor ? oMan + oTim + oGps : oGps + oTim + oMan}</div></section>`;
}
function cdAutoKm(f){ if (!cdIsEsteira(f.mod)) return ''; const n = v => { const x = parseFloat(String(v || '').replace(',', '.')); return isFinite(x) && x > 0 ? x : 0; }, v = n(f.vel), m = n(f.durM); return v && m ? (v * m / 60).toLocaleString('pt-BR', {minimumFractionDigits: 1, maximumFractionDigits: 2}) : ''; }
const cdNum = v => { const x = parseFloat(String(v || '').replace(',', '.')); return isFinite(x) && x > 0 ? x : 0; };
function cdPaceHint(f){
  const s = cdParseDur(f.durM), m = cdNum(f.distKm) * 1000; if (!s || m < 50 || cdIsEsteira(f.mod)) return '';
  return cdPaceOK(f.mod) || f.fmt === 'longo' && !cdIsBike(f.mod) ? '≈ pace médio de ' + cdPace(s, m) + ' por km' + (s >= 3600 ? ' (' + cdTmin(s) + ')' : '') : '≈ ' + cdVel(s, m) + ' km/h de média';
}
function cdHiitMin(f){ const r = cdNum(f.hr), a = cdNum(f.hon), b = cdNum(f.hoff); return r && (a || b) ? String(Math.round(r * (a + b) / 60)) : ''; }
function cdAutoUI(){ const f = CDV.f, k = cdAutoKm(f), el = document.getElementById('cdf-auto'), di = document.querySelector('[data-cdf=distKm]');
  const pe = document.getElementById('cdf-pace'); if (pe){ const h = cdPaceHint(f); pe.hidden = !h; pe.textContent = h; }
  const he = document.getElementById('cdf-hiit'), hm = cdHiitMin(f), du = f.fmt === 'hiit' && document.querySelector('[data-cdf=durM]');
  if (he){ he.hidden = !hm || !!f.durM; he.textContent = hm ? '≈ ' + hm + ' min pelos tiros. Se deixar em branco, o app usa essa conta (some o aquecimento, se fez).' : ''; } if (du && hm) du.placeholder = hm;
  if (el){ el.hidden = !k || !!f.distKm; el.textContent = k ? '≈ ' + k + ' km pela velocidade e o tempo. Se deixar a distância em branco, o app usa essa conta.' : ''; }
  if (di) di.placeholder = k || 'Ex.: 3,5'; }
function cdSave(st){
  const f = CDV.f, num = v => { const n = parseFloat(String(v || '').replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; };
  const fmt = f.fmt || 'cont';
  if (fmt === 'longo' && !num(f.distKm) && f.how === 'manual'){ CDV.err = 'Coloque a distância em km.'; CDV.errK = 'dist'; render(); const i = document.querySelector('[data-cdf=distKm]'); if (i){ i.scrollIntoView({block: 'center'}); i.focus(); } return; }
  const dur = f.how === 'gps' ? f.dur : f.how === 'timer' && !f.durEdited ? f.dur : cdParseDur(f.durM) || (fmt === 'hiit' ? +cdHiitMin(f) * 60 : 0);
  if (!dur || dur < 60){ CDV.err = fmt === 'longo' ? 'Coloque o tempo total, como 2:45.' : 'Coloque a duração em minutos.'; CDV.errK = 'dur'; render(); const i = document.querySelector('[data-cdf=durM]'); if (i){ i.scrollIntoView({block: 'center'}); i.focus(); } return; }
  if (dur > 8 * 3600){ CDV.err = 'A duração parece alta demais. Confira os minutos.'; render(); return; }
  const dist = f.how === 'gps' ? f.dist : fmt === 'hiit' ? 0 : Math.round((num(f.distKm) || (fmt === 'cont' ? num(String(cdAutoKm(f)).replace(/\./g, '')) : 0)) * 1000);
  const wk = f.how === 'manual' ? (f.when || 'hoje') : 'hoje', past = wk === 'ontem' || (wk === 'outro' && f.date && f.date !== isoToday());
  const when = wk === 'ontem' ? new Date(Date.now() - 864e5) : past ? new Date(f.date + 'T12:00:00') : new Date();
  const dayK = past ? ['dom','seg','ter','qua','qui','sex','sab'][when.getDay()] : (f.day || state.day);
  const c = {mod: (f.mod === 'Outro' ? (f.modx || '').trim().slice(0, 40) : f.mod) || 'Cardio', how: f.how || 'manual', dur, dist};
  if (f.kmT && f.kmT.length) c.kmT = f.kmT; if (f.route) c.route = f.route; if (f.pres && !CDV.extra) c.pres = f.pres; else c.extra = 1;
  if (fmt !== 'cont') c.fmt = fmt;
  if (fmt === 'cont' && cdIsEsteira(c.mod)){ if (num(f.vel)) c.vel = num(f.vel); if (num(f.inc)) c.inc = num(f.inc); }
  if (fmt === 'hiit' && num(f.hr)){ c.hiit = {r: Math.round(num(f.hr))}; if (num(f.hon)) c.hiit.on = Math.round(num(f.hon)); if (num(f.hoff)) c.hiit.off = Math.round(num(f.hoff)); }
  const l = {id: uid(), date: when.toISOString(), day: dayK, title: c.mod, protocol: st.protocol, entries: [], cardioOnly: 1, cardio: c};
  if (+f.eff) l.effort = +f.eff; if ((f.msg || '').trim()) l.cardioCmt = f.msg.trim().slice(0, 1000);
  st.logs = st.logs || []; st.logs.push(l); if (!st.last || l.date > st.last) st.last = l.date; save();
  CDV.step = 'done'; CDV.saved = l.id; CDV.err = ''; render(); window.scrollTo(0, 0);
}
// cartão do cardio na aba Treino (prescrição + botão) e o aviso de gravação em andamento
function cdTodayLogs(st){ const t = dayKeyOf(new Date()); return (st.logs || []).filter(l => l.cardioOnly && l.cardio && dayKeyOf(l.date) === t); }
function cdLiveBanner(){
  if (!CD_LIVE) return '';
  const c = cdlLoad(); if (!c || CDV.open || c.sid !== state.sid) return '';
  return `<button type="button" class="cdbanner" data-act="cd-open" data-v="live"><span class="cdbd"></span><span><b>${c.pauseAt ? 'Cardio pausado' : 'Cardio em andamento'}</b><small>${esc(c.mod)} · ${cdClock(cdlEl())}${c.mode === 'gps' ? ' · ' + cdKm(c.dist) + ' km' : ''}</small></span><span class="cdbgo">Abrir</span></button>`;
}
function cardioExtraHTML(){ return `<button type="button" class="cdextra" data-act="cd-open" data-v="extra">${ICON_HEART}<span><b>Fez um cardio por fora?</b><small>Registre uma corrida, caminhada ou bike que não estava na ficha.</small></span></button>`; }
// seção de cardio na Evolução
function cardioEvo(st){
  const ls = (st.logs || []).filter(l => l.cardioOnly && l.cardio).sort((a, b) => a.date < b.date ? 1 : -1);
  const head = `<div class="sechd"><p class="eyebrow">Cardio</p></div>`;
  if (!ls.length) return '';
  const m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0); const mes = ls.filter(l => new Date(l.date) >= m0);
  const tot = a => ({n: a.length, min: Math.round(a.reduce((s, l) => s + (l.cardio.dur || 0), 0) / 60), km: a.reduce((s, l) => s + (l.cardio.dist || 0), 0)});
  const t = tot(mes), ws = weekStart(new Date()), wk = Array.from({length: 8}, (_, i) => { const a = new Date(+ws - (7 - i) * 7 * DAY_MS), b = new Date(+a + 7 * DAY_MS); return Math.round(ls.filter(l => { const d = new Date(l.date); return d >= a && d < b; }).reduce((s, l) => s + (l.cardio.dur || 0), 0) / 60); });
  const mx = Math.max(30, ...wk), all = state.cdAll;
  return `<section class="card cdevo">${head}
    <div class="cdstats"><div><span>Sessões no mês</span><b>${t.n}</b></div><div><span>Minutos no mês</span><b>${t.min}</b></div><div><span>Km no mês</span><b>${t.km ? cdKm(t.km) : '0'}</b></div></div>
    <p class="cdwkl">Minutos por semana · últimas 8 semanas</p><div class="cdwk" role="img" aria-label="Minutos de cardio por semana">${wk.map((v, i) => `<span style="--h:${Math.round(v / mx * 100)}%" class="${i === 7 ? 'now' : ''}"><i>${v || ''}</i></span>`).join('')}</div>
    <div class="cdlist">${ls.slice(0, all ? 60 : 4).map(l => `<button type="button" class="cdrow" data-act="cd-log" data-v="${l.id}" aria-expanded="${state.cdLog === l.id}"><span class="lsd"><b>${esc(dateBR(l.date, {weekday: 'short'}).replace('.', ''))}</b><small>${esc(dateBR(l.date, {day: '2-digit', month: '2-digit'}))}</small></span><span class="lst"><b>${esc(l.cardio.mod)}</b><small>${esc(cdLine(l.cardio).split(' · ').slice(1).join(' · ') || cdHow[l.cardio.how] || '')}</small></span>${l.cardio.route ? `<span class="cdmini">${cdMini(l)}</span>` : ''}<span class="lsch" aria-hidden="true">›</span></button>${state.cdLog === l.id ? `<div class="cdopen">${cardioDetail(l)}${l.effort ? `<p class="effline">Esforço: ${effChip(l.effort)}</p>` : ''}${l.cardioCmt ? `<div class="cmt cardiocmt"><b>Recado</b>${esc(l.cardioCmt)}</div>` : ''}${isP() ? '' : `<button type="button" class="btn sm ghost" data-act="cd-art" data-v="${l.id}">Criar arte para postar</button><button type="button" class="linkbtn cddisc" data-act="cd-del" data-v="${l.id}">Apagar este cardio</button>`}</div>` : ''}`).join('')}</div>
    ${ls.length > 4 ? `<button type="button" class="linkbtn" data-act="cd-all">${all ? 'Ver menos' : 'Ver todos os ' + ls.length}</button>` : ''}</section>`;
}
// miniatura do trajeto (sem mapa de fundo), para listas e feed
function cdMini(l){ const segs = cdSegs(l); if (!segs.flat().length) return ''; return cdMap(segs, 120, 80, {noTiles: true}).replace('class="cdmap ', 'class="cdmap mini '); }

/* ---------- cardio por dia ---------- */
const ICON_HEART = '<svg class="ic" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6 12h3l1.5-2.5 2.5 5 1.5-2.5H18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// formatos de cardio (como os métodos da musculação)
const CD_FMT = {cont: 'Contínuo', hiit: 'Intervalado (HIIT)', longo: 'Longo (por distância)'};
const CD_FMT_CURTO = {cont: 'Contínuo', hiit: 'HIIT', longo: 'Longo'};
const cdFmtOf = c => c && CD_FMT[c.fmt] ? c.fmt : /hiit|tiro|interval/i.test((c && c.mod) || '') ? 'hiit' : 'cont';
// aceita "45", "45 min", "1:20", "1h20", "2h"
function cdParseDur(v){
  const s = String(v || '').trim().toLowerCase().replace(',', '.'); if (!s) return 0;
  let m = s.match(/^(\d+)\s*(?:h|:)\s*(\d{1,2})?\s*(?:min|m)?$/); if (m) return (+m[1] * 60 + (+m[2] || 0)) * 60;
  m = s.match(/^(\d+(?:\.\d+)?)\s*(?:min|m)?$/); return m ? Math.round(+m[1] * 60) : 0;
}
const cdHiitTxt = h => h && h.r ? h.r + ' × ' + [h.on ? h.on + 's forte' : '', h.off ? h.off + 's leve' : ''].filter(Boolean).join(' / ') : '';
const WHEN = {antes: 'Antes do treino', depois: 'Depois do treino', separado: 'Em outro horário', livre: 'Quando preferir'};
// modalidade = o aparelho/atividade; contínuo, HIIT ou longo é o Formato (combina com qualquer modalidade)
const CD_MODS = ['Esteira', 'Esteira inclinada', 'Caminhada', 'Corrida', 'Bicicleta', 'Bike de spinning', 'Bike horizontal', 'Air bike', 'Elíptico', 'Escada', 'Remo', 'Natação', 'Pular corda'];
const cardioList = d => ((d && d.cardio) || []).filter(c => c.mod || c.dur || c.obs || c.int);
const cardioTxt = c => [c.mod || 'Cardio', c.dur, c.when && c.when !== 'livre' ? (WHEN[c.when] || '').toLowerCase() : ''].filter(Boolean).join(' · ');
const cdFmtChip = c => cdFmtOf(c) !== 'cont' ? `<span class="cdw cdfmt">${CD_FMT_CURTO[cdFmtOf(c)]}</span>` : '';
function cardioCard(d, mode){
  const cs = cardioList(d); if (!cs.length) return '';
  const st = stu(), done = st ? cdTodayLogs(st).filter(l => l.day === state.day && !l.cardio.extra) : [], old = !done.length && cardioToday(d);
  return `<section class="cardio" aria-label="Cardio de hoje"><div class="cdh">${ICON_HEART}<b>Cardio de hoje</b>${done.length || old ? `<span class="cdok">${ICON_CHECK}Feito hoje</span>` : ''}</div>
    ${cs.map(c => `<div class="cdi"><p class="cdm"><b>${esc(c.mod || 'Cardio')}</b>${c.dur ? `<span class="cdd">${esc(c.dur)}</span>` : ''}${cdFmtChip(c)}${WHEN[c.when] ? `<span class="cdw">${WHEN[c.when]}</span>` : ''}</p>
      ${c.int ? `<p class="cdx"><span>Intensidade:</span> ${esc(c.int)}</p>` : ''}${c.obs ? `<p class="cdx">${esc(c.obs)}</p>` : ''}</div>`).join('')}
    ${done.map(l => `<p class="cddoneln">${ICON_CHECK}<span>${esc(cdLine(l.cardio))}</span></p>`).join('')}
    <button type="button" class="btn block ${mode === 'solo' && !done.length ? '' : 'ghost'} cdgo" data-act="cd-open">${done.length ? 'Registrar outro cardio' : 'Registrar cardio do dia'}</button>
    ${!done.length ? '<p class="cdhint">Depois de fazer, registre aqui o tempo, a distância e como foi. Fica no seu histórico e chega para o personal.</p>' : ''}</section>`;
}
function cardioToday(d){
  const st = stu(); if (!st) return null; const t = dayKeyOf(new Date());
  return (st.logs || []).slice().reverse().find(l => l.cardioOnly && l.day === state.day && dayKeyOf(l.date) === t) || null;
}
function cardioSum(d){
  const cs = cardioList(d); if (!cs.length) return '';
  return `<div class="sumcardio">${ICON_HEART}<span><b>Cardio:</b> ${cs.map(c => esc(cardioTxt(c)) + (c.int ? ' (' + esc(c.int) + ')' : '')).join(' · ')}</span></div>`;
}
function cardioEditor(d){
  const cs = d.cardio || [];
  return `<section class="cardioed"><div class="sechd" style="margin-bottom:0"><p class="eyebrow">${ICON_HEART}Cardio do dia</p><span class="hint">O aluno vê antes do 1º exercício, sem precisar marcar como feito.</span></div>
    ${cs.map((c, i) => `<div class="form cdrow">
      <div class="grid4 cdgrid">
        <label>Modalidade<input id="cd-mod-${i}" list="cd-mods" data-cd="mod" data-i="${i}" value="${esc(c.mod)}" placeholder="Ex.: Esteira inclinada"></label>
        <label>Formato<select id="cd-fmt-${i}" data-cd="fmt" data-i="${i}">${Object.entries(CD_FMT).map(([k, l]) => `<option value="${k}" ${cdFmtOf(c) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>${cdFmtOf(c) === 'longo' ? 'Distância' : 'Duração'}<input id="cd-dur-${i}" data-cd="dur" data-i="${i}" value="${esc(c.dur)}" placeholder="${cdFmtOf(c) === 'longo' ? 'Ex.: 15 km' : cdFmtOf(c) === 'hiit' ? 'Ex.: 10 tiros de 30s / 90s' : 'Ex.: 20 min'}"></label>
        <label>Intensidade<input id="cd-int-${i}" data-cd="int" data-i="${i}" value="${esc(c.int)}" placeholder="Ex.: moderada, FC 130–140"></label>
        <label>Quando<select id="cd-when-${i}" data-cd="when" data-i="${i}">${Object.entries(WHEN).map(([k, l]) => `<option value="${k}" ${c.when === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      <label>Observação<input id="cd-obs-${i}" data-cd="obs" data-i="${i}" value="${esc(c.obs)}" placeholder="Ex.: inclinação 8%, velocidade 5,5 km/h"></label>
      <div class="tools"><button type="button" class="icon danger" data-act="cd-del" data-i="${i}">Remover cardio</button></div>
    </div>`).join('')}
    <div class="tools"><button type="button" class="icon" data-act="cd-add">${ICON_PLUS}${cs.length ? 'Outro cardio neste dia' : 'Adicionar cardio neste dia'}</button></div>
    <datalist id="cd-mods">${CD_MODS.map(m => `<option value="${m}"></option>`).join('')}</datalist>
  </section>`;
}

/* ---------- primeiro acesso do aluno ---------- */
function onboardHTML(st){
  if (state.mode !== 'aluno' || state.done || (db.onboarded && db.onboarded[st.id])) return '';
  const k = state.obStep;
  const steps = [
    {t: 'Marque cada série', p: 'Preencha a carga e as repetições e toque no ✓. Se for repetir o treino anterior, toque direto no ✓: os valores da última vez entram sozinhos.',
     m: `<div class="obmock"><div class="set done"><span class="sn">${dot('trab')}1</span><div class="parts"><div class="part"><span class="target">10 a 12</span><span class="fld"><input value="40" readonly tabindex="-1" aria-hidden="true"><span>kg</span></span><span class="fld"><input value="12" readonly tabindex="-1" aria-hidden="true"><span>reps</span></span></div></div><span class="chk">${ICON_CHECK}</span></div></div>`},
    {t: 'O descanso é automático', p: 'Ao marcar a série, o cronômetro de descanso começa sozinho na parte de baixo da tela. Precisa de mais um pouco? Toque em +15s.',
     m: `<div class="obmock obtimer"><div class="obbar"><i></i></div><div class="obt"><span><small>DESCANSO</small><b>1:24</b></span><span class="obbtn">+15s</span></div></div>`},
    {t: 'Exercício alternativo, dor ou dúvida?', p: 'Quando o personal cadastrar uma alternativa, aparece um botão para trocar o exercício na hora. Sentiu incômodo ou ficou com dúvida? Escreva na observação do exercício: ela chega direto pro personal.',
     m: `<div class="obmock"><span class="swapbtn">${ICON_SWAP}Trocar por exercício alternativo: Afundo com halteres</span></div>`}
  ];
  const sp = steps[k];
  return `<div class="obov" role="dialog" aria-modal="true" aria-label="Como usar o app"><div class="obcard">
    <p class="eyebrow">Bem-vindo(a) ao app · ${k + 1} de ${steps.length}</p><h2 class="obh">${sp.t}</h2>${sp.m}<p class="obp">${sp.p}</p>
    <div class="obnav"><button type="button" class="linkbtn" data-act="ob-skip">Pular</button><span class="obdots">${steps.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</span>
      <button type="button" class="btn sm" data-act="${k < steps.length - 1 ? 'ob-next' : 'ob-skip'}">${k < steps.length - 1 ? 'Próximo' : 'Começar treino'}</button></div>
  </div></div>`;
}

/* ---------- feed de atividade (personal) ---------- */
function allLogs(){ const out = []; db.students.forEach(st => st.logs.forEach(l => out.push({st, l}))); return out.sort((a, b) => a.l.date < b.l.date ? 1 : -1); }
const isSeen = l => !!(db.seen && db.seen[l.id]);
function unreadCount(){ return allLogs().filter(x => !isSeen(x.l)).length; }
function whenTxt(iso){
  const d = new Date(iso), t0 = new Date(); t0.setHours(0, 0, 0, 0); const d0 = new Date(d); d0.setHours(0, 0, 0, 0);
  const days = Math.round((t0 - d0) / 864e5), hm = d.toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'});
  return days === 0 ? 'hoje, ' + hm : days === 1 ? 'ontem, ' + hm : dateBR(iso);
}
function logStats(l){
  let sets = 0, vol = 0;
  l.entries.forEach(e => e.sets.forEach(x => { if (!x.done) return; sets++; if ((x.type || 'trab') !== 'trab') return; x.parts.forEach((p, pi) => { if ((e.meas && e.meas[pi] === 'tempo') || plE(e, pi)) return; const kg = numKg(p.kg), r = parseInt(p.reps) || 0; vol += partVol(p, kg, r); }); }));
  return {sets, vol: Math.round(vol)};
}
function feedView(){
  const f = state.feedF, items = allLogs().filter(x => f === 'obs' ? (x.l.entries.some(e => e.comment) || !!x.l.cardioCmt || !!x.l.effortMsg) : f === 'naolidos' ? !isSeen(x.l) : true);
  const groups = []; items.forEach(x => { let g = groups.find(y => y.st === x.st); if (!g){ g = {st: x.st, logs: []}; groups.push(g); } g.logs.push(x.l); });
  const shown = groups.slice(0, Math.max(8, Math.round(state.feedN / 2))), un = unreadCount(), PER = 3;
  return `<main class="wrap">
    <div class="sectionhead"><div><p class="eyebrow">Painel do personal</p><h2>Atividade dos alunos</h2></div><span class="muted small">${un ? un + (un === 1 ? ' treino não lido' : ' treinos não lidos') : 'Tudo lido'}</span></div>
    <div class="seg" role="group" aria-label="Filtro"><button type="button" data-act="feedf" data-v="todos" aria-pressed="${f === 'todos'}">Todos</button><button type="button" data-act="feedf" data-v="naolidos" aria-pressed="${f === 'naolidos'}">Não lidos${un ? ' (' + un + ')' : ''}</button><button type="button" data-act="feedf" data-v="obs" aria-pressed="${f === 'obs'}">Com observação</button></div>
    ${un ? '<div class="row" style="justify-content:flex-end"><button type="button" class="linkbtn" data-act="feed-allread">Marcar tudo como lido</button></div>' : ''}
    <div class="frows">${shown.length ? shown.map(({st, logs}) => { const nu = logs.filter(l => !isSeen(l)).length, all = st.logs.length;
      return `<section class="frow" aria-label="Treinos de ${esc(st.name)}"><div class="frowh"><span class="fav" aria-hidden="true">${esc(st.name.trim().charAt(0).toUpperCase())}</span><div class="frowt"><b>${esc(st.name)}</b><span>Último treino ${esc(whenTxt(logs[0].date))} · ${all} ${all === 1 ? 'treino' : 'treinos'} no total</span></div>${nu ? `<span class="fnu">${nu} ${nu === 1 ? 'não lido' : 'não lidos'}</span><button type="button" class="linkbtn" data-act="feed-seen-st" data-v="${st.id}">Marcar como lidos</button>` : ''}<button type="button" class="btn sm quiet" data-act="feed-st" data-v="${st.id}">Ver todos</button></div>
        <div class="fscroll">${logs.slice(0, PER).map(l => feedItem(st, l, true)).join('')}<button type="button" class="fmoretile" data-act="feed-st" data-v="${st.id}"><b>Ver todos</b><span>${all} ${all === 1 ? 'treino' : 'treinos'} de ${esc(st.name.split(' ')[0])}</span></button></div></section>`; }).join('') : `<div class="empty">${f === 'naolidos' ? 'Nenhum treino novo. Tudo em dia!' : f === 'obs' ? 'Nenhum treino com observação.' : 'Os treinos que os alunos finalizarem aparecem aqui.'}</div>`}</div>
    ${groups.length > shown.length ? `<button class="btn block quiet" type="button" data-act="feed-more">Ver mais alunos (${groups.length - shown.length})</button>` : ''}
  </main>`;
}
const ICON_NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
function feedItem(st, l, inRow){
  const seen = isSeen(l), sx = logStats(l), prMap = prHistory(st).prs[l.id] || [], byLib = {};
  prMap.forEach(p => { if (beats(p, byLib[p.libId])) byLib[p.libId] = p; });
  const prs = Object.values(byLib), cmts = l.entries.filter(e => e.comment);
  const notes = [].concat(l.effortMsg ? [['Recado do treino', l.effortMsg]] : [], l.cardioCmt ? [['Cardio', l.cardioCmt]] : [], cmts.map(e => [e.items.map(i => lib(i).name).join(' + '), e.comment]));
  const more = (n, one, many) => n > 0 ? `<span class="fmore">+${n} ${n === 1 ? one : many}</span>` : '';
  return `<article class="fitem ${seen ? '' : 'unread'}">
    <div class="fhead">${inRow ? '' : `<span class="fav" aria-hidden="true">${esc(st.name.trim().charAt(0).toUpperCase())}</span>`}
      <div class="fwho">${inRow ? `<b>${esc(whenTxt(l.date))}</b><span>${l.protocol ? esc(l.protocol) : 'Treino'}${l.sample ? ' · exemplo' : ''}</span>` : `<b>${esc(st.name)}</b><span>${esc(whenTxt(l.date))}${l.protocol ? ' · ' + esc(l.protocol) : ''}${l.sample ? ' · exemplo' : ''}</span>`}</div>
      ${notes.length ? `<span class="fcnt" title="Anotações do aluno neste treino">${ICON_NOTE}${notes.length}<span class="fcntl"> ${notes.length === 1 ? 'anotação' : 'anotações'}</span></span>` : ''}${seen ? '' : '<span class="fdot" title="Não lido"></span>'}</div>
    <p class="ftitle"><b>${esc(l.title || 'Treino')}</b>${l.dur ? ' · ' + durTxt(l.dur) : ''}${l.effort ? ' · esforço ' + effTxt(l.effort).toLowerCase() : ''}${l.cardioOnly ? ' · cardio' : ` · ${sx.sets} ${sx.sets === 1 ? 'série' : 'séries'}${sx.vol ? ' · ' + sx.vol.toLocaleString('pt-BR') + ' kg' : ''}`}${l.auto ? ' · finalizado automaticamente' : ''}</p>
    ${l.cardio ? `<div class="fcd">${l.cardio.route ? cdMini(l) : ''}<p><b>${esc(cdLine(l.cardio))}</b><small>${esc(l.cardio.pres ? 'Prescrito: ' + l.cardio.pres : l.cardio.extra ? 'Cardio extra, fora da ficha' : '')}${l.cardio.pres || l.cardio.extra ? ' · ' : ''}${esc(cdHow[l.cardio.how] || '')}</small></p></div>` : ''}
    ${progPills(l)}<div class="fprs">${prs.length ? `<span class="mpill gold" title="${esc(prs.map(p => lib(p.libId).name + ': ' + markTxt(p)).join(' · '))}">${ICON_TROPHY}<span class="fpt">${esc(lib(prs[0].libId).name)}: ${esc(markTxt(prs[0]))}</span></span>${more(prs.length - 1, 'recorde', 'recordes')}` : '<span class="fnone">Sem recorde neste treino</span>'}</div>
    <div class="fnote">${notes.length ? `<div class="cmt"><b>${esc(notes[0][0])}</b><span class="fclamp">${esc(notes[0][1])}</span></div>${more(notes.length - 1, 'observação', 'observações')}` : '<span class="fnone">Sem observações</span>'}</div>
    <div class="row factions"><button type="button" class="btn sm quiet" data-act="feed-open" data-v="${st.id}" data-log="${l.id}">Ver treino completo</button><button type="button" class="linkbtn" data-act="feed-seen" data-v="${l.id}">${seen ? 'Marcar como não lido' : 'Marcar como lido'}</button></div>
  </article>`;
}

/* ---------- copiar treino ---------- */
function cloneDay(d){ return {title: d.title, cardio: JSON.parse(JSON.stringify(d.cardio || [])), mob: (d.mob || []).map(m => Object.assign({}, m, {id: uid()})), ex: d.ex.map(e => Object.assign(JSON.parse(JSON.stringify(e)), {id: uid()}))}; }
function cloneDays(days){ const o = {}; DAYS.forEach(x => o[x.k] = cloneDay(days[x.k] || {title:'', ex:[]})); return o; }
function copyPanel(s){
  const c = state.copy; if (!c) return '';
  const tgt = db.students.find(x => x.id === c.sid);
  const dName = isSeq(s) ? slotFull(s, state.editDay) : slotFull(s, state.editDay).toLowerCase(), src = s.days[state.editDay];
  let warn = '', ok = !!tgt;
  if (c.mode === 'day'){
    if (!c.day) ok = false;
    else if (tgt){ const td = tgt.days[c.day], same = tgt.id === s.id && c.day === state.editDay;
      if (same){ ok = false; warn = 'Escolha um dia diferente do atual.'; }
      else warn = td && td.ex.length ? `O ${isSeq(tgt) ? slotFull(tgt, c.day) : 'treino de ' + slotFull(tgt, c.day).toLowerCase()} de ${tgt.name.split(' ')[0]} (${td.title || 'sem nome'}, ${td.ex.length} exercícios) será substituído.` : (td && td.title ? `${slotFull(tgt, c.day)} (${td.title}) não tem exercícios e passa a ter este treino.` : 'Esse dia está vazio, nada será substituído.'); }
  } else if (tgt) warn = `A ficha atual de ${tgt.name.split(' ')[0]} será substituída pela de ${s.name.split(' ')[0]}. O histórico de cargas dela continua salvo.`;
  const opts = db.students.filter(x => c.mode === 'day' || x.id !== s.id).map(x => `<option value="${x.id}" ${x.id === c.sid ? 'selected' : ''}>${esc(x.name)}${x.id === s.id ? ' (este aluno)' : ''}</option>`).join('');
  return `<div class="copyp">
    <b>${c.mode === 'day' ? `Copiar ${isSeq(s) ? 'o ' + dName : 'o treino de ' + dName} (${esc(src.title || 'sem nome')}) para:` : `Copiar a ficha inteira de ${esc(s.name)} para:`}</b>
    <label class="cpl">Aluno<select id="cp-st" data-change="cpst">${c.mode === 'all' ? '<option value="">Escolha o aluno</option>' : ''}${opts}</select></label>
    ${c.mode === 'day' ? `<div class="cpl">Dia<nav class="week">${DAYS.map(x => `<button type="button" data-act="cp-day" data-v="${x.k}" aria-pressed="${x.k === c.day}" ${tgt && tgt.id === s.id && x.k === state.editDay ? 'disabled' : ''}><span class="d">${slotShort(tgt || s, x.k)}</span><span class="t">${esc(shortTitle(tgt && tgt.days[x.k] && tgt.days[x.k].title))}</span></button>`).join('')}</nav></div>` : ''}
    ${warn ? `<p class="cpw">${esc(warn)}</p>` : ''}
    <div class="row"><button class="btn sm" type="button" data-act="copy-do" ${ok ? '' : 'disabled'}>Copiar</button><button class="btn sm quiet" type="button" data-act="copy-cancel">Cancelar</button></div>
  </div>`;
}

/* ---------- volume semanal (só personal) ---------- */
function weekVolume(s){
  const dir = {}, ind = {};
  Object.values(s.days).forEach(d => d.ex.forEach(ex => { const n = (ex.series || []).filter(x => x.type === 'trab').length;
    ex.items.forEach(id => { const l = lib(id); l.primary.forEach(m => dir[m] = (dir[m] || 0) + n); l.secondary.forEach(m => ind[m] = (ind[m] || 0) + n); }); }));
  return {dir, ind};
}
function volumeCard(s){
  const {dir, ind} = weekVolume(s);
  const rows = MUSCLES.map(([k, n]) => ({n, d: dir[k] || 0})).filter(r => r.d).sort((a, b) => b.d - a.d);
  const none = MUSCLES.filter(([k]) => !dir[k] && !MINOR_M.has(k)).map(([, n]) => n);
  const max = Math.max(1, ...rows.map(r => r.d));
  const top3 = rows.slice(0, 3).map(r => `${r.n} ${r.d}`).join(' · ');
  return `<details class="card volc" id="volc" ${state.volOpen ? 'open' : ''}><summary><span class="vsum"><b>Volume semanal por músculo</b><small>${esc(top3 || 'Sem séries de trabalho ainda')}</small></span></summary>
    <div class="vbars">${rows.map(r => `<div class="vrow"><span class="vn">${r.n}</span><span class="vb"><i style="width:${(r.d / max * 100).toFixed(1)}%"></i></span><span class="vv"><b>${r.d}</b> <small>séries</small></span></div>`).join('')}</div>
    ${none.length ? `<p class="small muted">Sem volume: ${esc(none.join(', '))}</p>` : ''}
    <p class="hint">Conta só os músculos principais (agonistas) de cada exercício, nas séries de trabalho da semana. Aquecimento e preparatória não contam. Só você vê este quadro.</p></details>`;
}


/* ---------- ficha em PDF (modelo da planilha) ---------- */
let pdfLibP = null;
function loadPdfLib(){
  if (pdfLibP) return pdfLibP;
  const add = src => new Promise((res, rej) => { const el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(el); });
  pdfLibP = add('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js').then(() => add('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js')).then(() => { if (!window.jspdf || !window.jspdf.jsPDF) throw new Error('jspdf'); return window.jspdf.jsPDF; })
    .catch(e => { pdfLibP = null; throw e; });
  return pdfLibP;
}
async function pdfFonts(){
  const get = async (f) => { const r = await fetch('fonts/pdf/inter-' + f + '.ttf'); if (!r.ok) throw new Error('font ' + f); const b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  return Promise.all([['400-normal','Inter','normal'],['400-italic','Inter','italic'],['700-normal','Inter','bold'],['800-normal','InterX','normal']].map(async ([f, fam, sty]) => ['i-' + f + '.ttf', fam, sty, await get(f)]));
}
function pdfImg(src){
  return new Promise((res, rej) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); res({url: c.toDataURL('image/png'), w: c.width, h: c.height}); }; im.onerror = rej; im.src = src; });
}
const PDF_RED = [184, 18, 26], PDF_GRAY = [243, 238, 237], PDF_INK = [26, 18, 19];
function pdfReps(ex, k){
  const groups = [];
  (ex.series || []).forEach(s => { const ps = String(s.reps || '').split(/\s*\+\s*/); const r = ps[k] || ps[0] || '';
    const g = groups[groups.length - 1], mm = !!(s.m && tecOfMeth(ex.method)); if (g && g.type === s.type && g.r === r && g.m === mm) g.n++; else groups.push({type: s.type, n: 1, r, m: mm}); });
  return groups.map(g => `${g.n}x ${tgtFmt(g.r, measOf(ex, k)) || '—'}${g.m ? (tecOfMeth(ex.method) === 'drop' ? ' + ' + tecN(ex) + (tecN(ex) > 1 ? ' drops' : ' drop') : ' em ' + tecN(ex) + ' blocos') : ''}${g.type === 'aq' ? ' (aquec.)' : g.type === 'prep' ? ' (prep.)' : ''}`).join('\n');
}
function pdfRows(d){
  const L = k => String.fromCharCode(65 + k);
  return d.ex.map(ex => {
    const conj = ex.items.length > 1, pre = k => conj ? L(k) + ') ' : '';
    const names = ex.items.map((id, k) => pre(k) + lib(id).name.toUpperCase() + (ex.alt && ex.alt[k] ? '\n(ou ' + lib(ex.alt[k]).name + ')' : '')).join('\n');
    const work = (ex.series || []).filter(s => s.type !== 'aq').length, aq = countType(ex, 'aq');
    const reps = ex.items.map((_, k) => (conj ? L(k) + ': ' : '') + pdfReps(ex, k)).join('\n');
    const how = ex.items.map((id, k) => { const t = (lib(id).instructions || '').trim(); return t ? pre(k) + t : ''; }).filter(Boolean).join('\n');
    return [names, ex.method && ex.method !== 'normal' ? meth(ex.method).name : '—', work + 'x' + (aq ? '\n+ ' + aq + ' aquec.' : ''), reps, ex.rest || '—', how || '—', (ex.notes || '').trim() || '—'];
  });
}
function pdfSlots(st){ return isSeq(st) ? seqSlots(st) : DAYS.map(x => x.k); }
function pdfFileName(st){ return ('Ficha - ' + st.name + (st.protocol ? ' - ' + st.protocol : '')).replace(/[\\/:*?"<>|]+/g, '').trim() + '.pdf'; }
async function fichaPDF(st){
  const [jsPDF] = await Promise.all([loadPdfLib()]);
  const [fonts, logo, chee] = await Promise.all([pdfFonts(), pdfImg(typeof LOGO_HI !== 'undefined' ? LOGO_HI : LOGO), pdfImg(CHEETAH)]);
  const doc = new jsPDF({orientation: 'landscape', unit: 'mm', format: 'a4', compress: true});
  fonts.forEach(([file, fam, sty, b64]) => { doc.addFileToVFS(file, b64); doc.addFont(file, fam, sty); });
  const [NBG, NB38, NB30] = await Promise.all([pdfNoirBg(297, 210), pdfNoirBg(297, 38, true), pdfNoirBg(297, 30, true)]);
  const W = 297, H = 210, M = 12, CREF = 'CREF RJ-056749';
  const font = (sty, size, color) => { doc.setFont(sty === 'x' ? 'InterX' : 'Inter', sty === 'x' ? 'normal' : sty); doc.setFontSize(size); doc.setTextColor(...(color || PDF_INK)); };
  const header = (big, small) => {
    doc.addImage(NB38, 'JPEG', 0, 0, W, 38);
    font('bold', 7, [255, 255, 255]); doc.text(CREF, M, 9);
    const cw = 46, ch = cw * chee.h / chee.w; doc.addImage(chee.url, 'PNG', W - M - cw, 19 - ch / 2, cw, ch);
    font('x', 18, [255, 255, 255]); doc.text(big, W / 2, 17, {align: 'center'});
    if (small){ font('italic', 13, [255, 255, 255]); doc.text(small, W / 2, 27, {align: 'center', maxWidth: W - 2 * (M + 56)}); }
  };
  const foot = () => { doc.setFillColor(...PDF_RED); doc.rect(0, H - 3, W, 3, 'F'); };
  // 1. capa
  doc.addImage(NBG, 'JPEG', 0, 0, W, H);
  const lw = 120, lh = lw * logo.h / logo.w; doc.addImage(logo.url, 'PNG', (W - lw) / 2, 30, lw, lh);
  font('bold', 10, [255, 255, 255]); doc.setCharSpace(1.2); doc.text((st.protocol || 'Protocolo de treino').toUpperCase(), W / 2, 30 + lh + 16, {align: 'center'}); doc.setCharSpace(0);
  font('italic', 20, [255, 255, 255]); doc.text(st.name, W / 2, 30 + lh + 27, {align: 'center'});
  font('bold', 7, [255, 255, 255]); doc.text('Protocolo de treino fiscalizado e supervisionado pelo profissional Marcelo Júnior, ' + CREF, W / 2, H - 14, {align: 'center'});
  // 2. divisão semanal
  const ks = pdfSlots(st), lab = k => slotFull(st, k);
  doc.addPage(); header('SUA DIVISÃO DE TREINOS', st.name);
  doc.autoTable({startY: 46, margin: {left: M, right: M}, theme: 'grid',
    head: [ks.map(k => lab(k).toUpperCase())], body: [ks.map(k => { const d = st.days[k]; return d && d.ex.length ? (d.title || 'Treino') : d && cardioList(d).length ? (d.title || 'Cardio') : 'Descanso'; })],
    styles: {font: 'Inter', fontStyle: 'italic', fontSize: 10, halign: 'center', valign: 'middle', textColor: PDF_INK, fillColor: PDF_GRAY, lineColor: [255, 255, 255], lineWidth: 0.8, minCellHeight: 42, cellPadding: 3},
    headStyles: {font: 'Inter', fontStyle: 'bold', fontSize: 9, fillColor: PDF_RED, textColor: [255, 255, 255], minCellHeight: 14},
    columnStyles: Object.fromEntries(ks.map((_, i) => [i, {cellWidth: (W - 2 * M) / ks.length}]))});
  let y = doc.lastAutoTable.finalY + 8;
  const cds = ks.map(k => [k, cardioList(st.days[k] || {ex: []})]).filter(([, l]) => l.length);
  if (cds.length){
    doc.autoTable({startY: y, margin: {left: 40, right: 40}, theme: 'grid',
      head: [['ORIENTAÇÕES DE CARDIO']], body: cds.map(([k, l]) => [lab(k) + ': ' + l.map(c => [c.mod || 'Cardio', c.dur, c.int ? 'intensidade ' + c.int : '', WHEN[c.when] ? WHEN[c.when].toLowerCase() : '', c.obs].filter(Boolean).join(' · ')).join(' | ')]),
      styles: {font: 'Inter', fontStyle: 'italic', fontSize: 9, halign: 'center', textColor: PDF_INK, fillColor: PDF_GRAY, lineColor: [255, 255, 255], lineWidth: 0.6, cellPadding: 3.2},
      headStyles: {fontStyle: 'bold', fontSize: 10, fillColor: PDF_RED, textColor: [255, 255, 255]}});
    y = doc.lastAutoTable.finalY + 8;
  }
  if (st.focus){ font('bold', 12, PDF_RED); doc.text('Neste protocolo nosso foco será:', W / 2, y + 4, {align: 'center'}); font('normal', 10); doc.text(doc.splitTextToSize(st.focus, W - 2 * 50), W / 2, y + 11, {align: 'center'}); }
  foot();
  // 3. uma página por dia
  ks.forEach(k => {
    const d = st.days[k]; if (!d) return; const cs = cardioList(d), mob = (d.mob || []).filter(m => m && m.lib);
    if (!d.ex.length && !cs.length) return;
    doc.addPage(); const big = lab(k).toUpperCase(), sub = d.title || '';
    header(big, sub); let yy = 44;
    const tbl = (opt) => doc.autoTable(Object.assign({margin: {left: M, right: M, top: 44, bottom: 10}, theme: 'grid', rowPageBreak: 'avoid',
      styles: {font: 'Inter', fontSize: 8.2, textColor: PDF_INK, fillColor: PDF_GRAY, lineColor: [255, 255, 255], lineWidth: 0.6, cellPadding: 2.6, valign: 'middle', overflow: 'linebreak'},
      headStyles: {fontStyle: 'bold', fontSize: 8.6, fillColor: PDF_RED, textColor: [255, 255, 255], halign: 'center', valign: 'middle', minCellHeight: 10},
      didDrawPage: dd => { if (dd.pageNumber > 1 && doc.internal.getCurrentPageInfo().pageNumber !== pg){ header(big, sub + ' (continuação)'); foot(); } }}, opt));
    const pg = doc.internal.getCurrentPageInfo().pageNumber;
    if (d.ex.length){
      tbl({startY: yy, head: [['EXERCÍCIO', 'MÉTODO', 'SÉRIES', 'REPETIÇÕES', 'INTERVALO', 'COMO FAZER', 'OBSERVAÇÕES']], body: pdfRows(d),
        columnStyles: {0: {cellWidth: 46, fontStyle: 'bold'}, 1: {cellWidth: 25, halign: 'center'}, 2: {cellWidth: 17, halign: 'center'}, 3: {cellWidth: 31, halign: 'center'}, 4: {cellWidth: 24, halign: 'center'}, 5: {cellWidth: 72}, 6: {cellWidth: 58}}});
      yy = doc.lastAutoTable.finalY + 6;
    }
    if (mob.length){
      tbl({startY: yy, head: [['MOBILIDADE', 'SÉRIES', 'REPETIÇÕES', 'COMO FAZER']], body: mob.map(m => { const l = lib(m.lib); return [l.name.toUpperCase(), m.sets ? m.sets + 'x' : '—', m.reps ? m.reps + (m.meas === 'tempo' ? ' s' : '') : '—', (l.instructions || '').trim() || '—']; }),
        columnStyles: {0: {cellWidth: 67, fontStyle: 'bold'}, 1: {cellWidth: 21, halign: 'center'}, 2: {cellWidth: 31, halign: 'center'}, 3: {cellWidth: 154}}});
      yy = doc.lastAutoTable.finalY + 6;
    }
    if (cs.length){
      tbl({startY: yy, head: [['CARDIO', 'TEMPO', 'INTENSIDADE', 'QUANDO', 'OBSERVAÇÕES']], body: cs.map(c => [(c.mod || 'Cardio').toUpperCase(), c.dur || '—', c.int || '—', WHEN[c.when] || '—', c.obs || '—']),
        columnStyles: {0: {cellWidth: 67, fontStyle: 'bold'}, 1: {cellWidth: 31, halign: 'center'}, 2: {cellWidth: 46, halign: 'center'}, 3: {cellWidth: 42, halign: 'center'}, 4: {cellWidth: 87}}});
    }
    foot();
  });
  // rodapé com páginas
  const n = doc.getNumberOfPages();
  for (let i = 2; i <= n; i++){ doc.setPage(i); font('normal', 6.5, [120, 110, 110]); doc.text(`Jau Training · ${st.name}${st.protocol ? ' · ' + st.protocol : ''}`, M, H - 5.5); doc.text(`${i} de ${n}`, W - M, H - 5.5, {align: 'right'}); }
  return doc;
}
async function fichaPDFGo(id, btn){
  const st = db.students.find(x => x.id === id); if (!st) return;
  const t0 = btn ? btn.textContent : ''; if (btn){ btn.disabled = true; btn.textContent = 'Gerando PDF...'; }
  try {
    const doc = await fichaPDF(st), name = pdfFileName(st), blob = doc.output('blob');
    const file = typeof File === 'function' ? new File([blob], name, {type: 'application/pdf'}) : null;
    const mobile = matchMedia('(pointer: coarse)').matches;
    let cdl = null; try { cdl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch(_){ cdl = null; }
    if (cdl){ try { await cdl.save({filename: name, data: blob}); toast('PDF da ficha pronto'); } catch (e){ if (!e || e.code !== 'declined') toast('Não deu para salvar o PDF por aqui.'); } return; }
    if (mobile && file && navigator.canShare && navigator.canShare({files: [file]})){
      try { await navigator.share({files: [file], title: name}); } catch (e){ if (e && e.name !== 'AbortError') doc.save(name); }
    } else doc.save(name);
    toast('PDF da ficha pronto');
  } catch (e){ console.error(e); toast('Não consegui gerar o PDF. Verifique a internet e tente de novo.'); }
  finally { if (btn && btn.isConnected){ btn.disabled = false; btn.textContent = t0; } }
}


/* ---------- notificações do personal (Web Push + número no ícone) ---------- */
const NOTIF = {sub: null, checked: false, checking: false, key: null, busy: false, lastBadge: -1};
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = () => !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
function notifState(){
  if (!sb) return 'nosupport';
  if (!pushOk()) return isIOS() && !standalone() ? 'ios-browser' : 'nosupport';
  if (Notification.permission === 'denied') return 'denied';
  if (!NOTIF.checked) return 'checking';
  return NOTIF.sub && Notification.permission === 'granted' ? 'on' : 'off';
}

// chamada direta à função (a ação 'key' não precisa do login; 'test' usa o login do personal)
async function fnCall(body, asUser){
  const cfg = window.JAU_CONFIG || {};
  try {
    let tok = cfg.supabaseKey;
    if (asUser){ const s = await sb.auth.getSession(); tok = s && s.data && s.data.session ? s.data.session.access_token : tok; }
    const r = await fetch(String(cfg.supabaseUrl || '').replace(/\/$/, '') + '/functions/v1/notificar-treino', {method: 'POST', headers: {'Content-Type': 'application/json', apikey: cfg.supabaseKey, Authorization: 'Bearer ' + tok}, body: JSON.stringify(body)});
    let data = null; try { data = await r.json(); } catch(_){}
    return {status: r.status, data};
  } catch(e){
    if (sb && sb.functions){ const r = await sb.functions.invoke('notificar-treino', {body}); return {status: r && r.error ? 500 : 200, data: r && r.data}; }
    throw e;
  }
}
async function pushKey(){
  if (NOTIF.key) return NOTIF.key;
  const r = await fnCall({action: 'key'}, false);
  if (r.status === 404) throw new Error('a função notificar-treino não foi encontrada no Supabase');
  if (r.status === 401) throw new Error('a função recusou o acesso (401). Desligue "Verify JWT" nas configurações da função');
  if (!r.data || !r.data.key) throw new Error('a função respondeu ' + r.status + (r.data && r.data.error ? ' (' + r.data.error + ')' : ''));
  NOTIF.key = r.data.key; return NOTIF.key;
}
async function notifCheck(){
  if (!pushOk() || !sb) { NOTIF.checked = true; return; }
  try { const reg = await navigator.serviceWorker.ready; NOTIF.sub = await reg.pushManager.getSubscription(); } catch(e){ NOTIF.sub = null; }
  NOTIF.checked = true;
  if (!NOTIF.key && isP()) pushKey().catch(() => {});
}
function notifHTML(){
  if (!isP()) return '';
  const s = notifState();
  if (s === 'nosupport') return '';
  if (!NOTIF.checked && !NOTIF.checking){ NOTIF.checking = true; notifCheck().then(() => render()); }
  const why = 'Avisa neste aparelho quando um aluno concluir um treino, com o nome e o treino. O ícone do app mostra quantas atividades chegaram desde a última vez que você abriu a aba Atividade.';
  const body = s === 'ios-browser' ? `<p class="small muted">No iPhone, as notificações funcionam no app instalado: toque em Compartilhar → <b>Adicionar à Tela de Início</b> e abra o Jau Training por lá.</p>`
    : s === 'denied' ? `<p class="small muted">As notificações estão bloqueadas para este app. Libere em <b>Ajustes → Notificações → Jau Training</b> (no computador, nas permissões do site) e volte aqui.</p>`
    : s === 'on' ? `<p class="nfok">${ICON_CHECK}Ativadas neste aparelho</p><div class="row"><button type="button" class="btn sm ghost" data-act="push-test" ${NOTIF.busy ? 'disabled' : ''}>Enviar notificação de teste</button><button type="button" class="linkbtn" data-act="push-off" ${NOTIF.busy ? 'disabled' : ''}>Desativar neste aparelho</button></div>`
    : `<button type="button" class="btn block" data-act="push-on" ${NOTIF.busy || s === 'checking' ? 'disabled' : ''}>${ICON_BELL}${NOTIF.busy ? 'Ativando...' : 'Ativar notificações'}</button>`;
  return `<section class="card nfcard"><p class="eyebrow">Notificações de treino</p><p class="small">${why}</p>${body}${NOTIF.err ? `<p class="small nferr" role="alert">${esc(NOTIF.err)}</p>` : ''}</section>`;
}
function b64ToBytes(s){ const t = s.replace(/-/g, '+').replace(/_/g, '/'), p = t + '='.repeat((4 - t.length % 4) % 4), r = atob(p), o = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
async function pushOn(){
  if (NOTIF.busy) return; NOTIF.busy = true; render();
  let stage = 'permissão'; NOTIF.err = '';
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted'){ toast(perm === 'denied' ? 'Notificações bloqueadas. Dá para liberar nos ajustes do aparelho.' : 'Tudo bem, dá para ativar depois.'); return; }
    stage = 'chave do servidor'; const key = await pushKey();
    stage = 'inscrição no aparelho'; const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: b64ToBytes(key)});
    stage = 'salvar no banco'; const j = sub.toJSON();
    const {error} = await sb.from('push_subs').upsert({endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 180)});
    if (error) throw error;
    NOTIF.sub = sub; NOTIF.lastBadge = -1; syncBadge();
    toast('Notificações ativadas neste aparelho');
  } catch(e){ console.error(e); NOTIF.err = `Não ativou na etapa "${stage}": ${(e && (e.message || e.name)) || e}`; toast('Não consegui ativar. O motivo aparece no card.'); }
  finally { NOTIF.busy = false; render(); }
}
async function pushOff(){
  if (NOTIF.busy) return; NOTIF.busy = true; render();
  try {
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    if (sub){ await sb.from('push_subs').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); }
    NOTIF.sub = null; if ('clearAppBadge' in navigator) navigator.clearAppBadge().catch(() => {}); NOTIF.lastBadge = -1;
    toast('Notificações desativadas neste aparelho');
  } catch(e){ toast('Não consegui desativar agora. Tente de novo.'); }
  finally { NOTIF.busy = false; render(); }
}
async function pushTest(){
  if (NOTIF.busy) return; NOTIF.busy = true; render();
  NOTIF.err = '';
  try { const r = await fnCall({action: 'test'}, true); const n = r.data ? r.data.sent : 0;
    if (r.status === 401) NOTIF.err = 'A função recusou o acesso (401). Desligue "Verify JWT" nas configurações da função notificar-treino.';
    else if (r.status === 403) NOTIF.err = 'A função não reconheceu esta conta como personal.';
    else if (r.status >= 300) NOTIF.err = 'A função respondeu ' + r.status + (r.data && r.data.error ? ' (' + r.data.error + ')' : '') + '.';
    toast(n ? 'Enviada! Deve chegar em alguns segundos.' : NOTIF.err ? 'O teste não saiu. O motivo aparece no card.' : 'Nenhum aparelho recebeu. Desative e ative de novo.'); }
  catch(e){ NOTIF.err = 'Teste não enviado: ' + ((e && e.message) || e); toast('Não consegui enviar o teste agora.'); }
  finally { NOTIF.busy = false; render(); }
}
// Número no ícone = treinos que chegaram depois da última vez que você abriu a aba Atividade.
function badgeCount(){ const fo = db.settings && db.settings.feedOpened; return fo ? allLogs().filter(x => x.l.date > fo).length : unreadCount(); }
function syncBadge(){
  if (!sb || !isP() || state.mode !== 'personal') return;
  if (state.psec === 'feed' && document.visibilityState === 'visible' && badgeCount() > 0){ db.settings = Object.assign({}, db.settings, {feedOpened: new Date().toISOString()}); save(); }
  if (!('setAppBadge' in navigator) || !('Notification' in window) || Notification.permission !== 'granted') return;
  const n = badgeCount(); if (n === NOTIF.lastBadge) return; NOTIF.lastBadge = n;
  (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
}
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', ev => {
  const m = ev.data || {};
  if (m.type === 'jau-go' && m.go === 'feed' && isP()){ state.mode = 'personal'; state.psec = 'feed'; render(); refresh(true); }
  else if (m.type === 'jau-push' && isP()) refresh(true);
});
(() => { try { const q = new URLSearchParams(location.search); if (q.get('go') === 'feed'){ state.psec = 'feed'; history.replaceState(null, '', location.pathname); } } catch(e){} })();


/* ---------- avaliações: anamnese e fotos (só o personal lê) ---------- */
const ASM = {list: [], loaded: false, loading: false, at: 0, mine: null, mineLoading: false, urls: {}, urlLoading: false, tried: {}};
const ANF = {open: false, kind: 'anamnese', step: 0, ans: {}, photos: {}, busy: false, prog: '', err: '', sent: null, manual: null, edit: null, pasteMsg: ''};
const asmCloud = () => typeof sb !== 'undefined' && !!sb && typeof AUTH !== 'undefined';
function asmSeed(){ if (!asmCloud() && !db.assessments){ db.assessments = [{id: 'asm-exemplo', user_id: null, email: 'paula.teixeira@exemplo.com', student_id: null, kind: 'anamnese', seen_at: null, created_at: new Date(Date.now() - 864e5).toISOString(), photos: [],
  data: {form: 'anamnese-v1', answers: {nome: 'Paula Teixeira', nasc: '1994-03-12', altura: '1,64 m', peso: '61 kg', trabalho: 'Analista administrativa, das 9h às 18h, de segunda a sexta.', dia: 'Sentado(a) o dia inteiro', esforco: 'Pouco esforço', ja: 'Sim', exp: 'Treinei por 1 ano na pandemia e parei há 8 meses. Evoluí bem de glúteos, mas sentia o joelho no agachamento.', obj: 'Hipertrofia de glúteos e pernas, perder um pouco da barriga.', enfase: 'Glúteos e postura. Tenho os ombros um pouco para frente.', tempo: '1 hora', dias: '4 dias: seg, ter, qui e sex', gosto: 'Gosto de elevação pélvica e stiff. Detesto afundo.', outra: 'Caminhada no fim de semana.', pato: 'Não', cir: 'Não', dor: 'Dor leve no joelho direito no agachamento profundo.', ergo: 'Não', med: 'Não', agua: 'Uns 1,5 litro', alcool: 'Sim, com pouca frequência', fuma: 'Não', dieta: 'Não sigo dieta. Faço 3 refeições e belisco à tarde.', academia: 'Academia do bairro'}}}]; } }
const ANAM_V = 'anamnese-v1';
const isPx = () => typeof isP === 'function' ? isP() : state.mode !== 'aluno';
const NEG = /^\s*(n(ã|a)o|nenhum(a)?|nunca|nada|n)\s*\.?\s*$/i;
const ANAM_STEPS = [
  {t: 'Sobre você', q: [
    {k: 'nome', l: 'Seu nome completo', type: 'text', req: 1, ac: 'name'},
    {k: 'nasc', l: 'Sua data de nascimento', type: 'date', req: 1},
    {k: 'altura', l: 'Qual a sua altura?', type: 'text', req: 1, ph: 'Ex.: 1,68 m', im: 'decimal'},
    {k: 'peso', l: 'Qual o seu peso atual?', type: 'text', req: 1, ph: 'Ex.: 64 kg', im: 'decimal'}]},
  {t: 'Sua rotina', q: [
    {k: 'trabalho', l: 'Com o que você trabalha? Qual a carga horária e quantas vezes na semana?', type: 'area', req: 1},
    {k: 'dia', l: 'Como você passa o seu dia?', type: 'choice', req: 1, o: ['Sentado(a) o dia inteiro', 'De pé o dia inteiro', 'Parte do dia sentado(a), parte do dia em pé']},
    {k: 'esforco', l: 'Como considera o esforço físico do seu trabalho?', type: 'choice', req: 1, o: ['Pouco esforço', 'Esforço médio', 'Alto esforço', 'Esforço exaustivo']}]},
  {t: 'Seu treino', q: [
    {k: 'ja', l: 'Você já pratica ou praticou musculação antes?', type: 'choice', req: 1, o: ['Sim', 'Não']},
    {k: 'exp', l: 'Me conte como foi a sua experiência', h: 'Quanto tempo, se está parado(a), como foi a sua evolução etc.', type: 'area', show: a => a.ja === 'Sim'},
    {k: 'obj', l: 'Qual o seu objetivo com a consultoria?', type: 'area', req: 1},
    {k: 'enfase', l: 'Existe algo que queira dar ênfase? Ou algum incômodo físico ou estético?', type: 'area', req: 1},
    {k: 'tempo', l: 'Quanto tempo tem disponível para treinar?', type: 'choice', req: 1, o: ['Menos de 1 hora', '1 hora', '2 horas', 'Mais de 2 horas']},
    {k: 'dias', l: 'Quantos e quais dias você tem disponíveis para treinar musculação?', type: 'text', req: 1, ph: 'Ex.: 4 dias, seg, ter, qui e sex'},
    {k: 'gosto', l: 'Tem algum exercício que você gosta ou tem vontade de fazer? E algum que você detesta?', type: 'area', req: 1},
    {k: 'outra', l: 'Pratica algum outro exercício ou atividade?', h: 'Se sim, qual e com que frequência.', type: 'area', req: 1, no: 1}]},
  {t: 'Sua saúde', q: [
    {k: 'pato', l: 'Tem alguma patologia diagnosticada em você ou na família?', h: 'Se sim, qual.', type: 'area', req: 1, no: 1, health: 1},
    {k: 'cir', l: 'Já fez algum procedimento cirúrgico, recente ou antigo?', h: 'Se sim, qual.', type: 'area', req: 1, no: 1, health: 1},
    {k: 'dor', l: 'Sente alguma dor, desconforto ou incômodo em qualquer região?', h: 'Por exemplo no peito, nas articulações, lesões, falta de ar ou coração acelerado. Conte quando acontece e em quais exercícios.', type: 'area', req: 1, no: 1, health: 1},
    {k: 'ergo', l: 'Já utilizou ergogênicos?', h: 'Ex.: esteroides, estimulantes ou diuréticos. Se sim, quais e como foi ou está sendo.', type: 'area', req: 1, no: 1, health: 1},
    {k: 'med', l: 'Faz uso de medicação controlada?', h: 'Se sim, quais.', type: 'area', req: 1, no: 1, health: 1}]},
  {t: 'Seus hábitos', q: [
    {k: 'agua', l: 'Sabe quanto de água você bebe por dia?', type: 'text', req: 1, ph: 'Ex.: uns 2 litros'},
    {k: 'alcool', l: 'Consome álcool?', type: 'choice', req: 1, o: ['Sim, com frequência', 'Sim, com pouca frequência', 'Não']},
    {k: 'fuma', l: 'É fumante?', type: 'choice', req: 1, o: ['Sim', 'Não']},
    {k: 'dieta', l: 'Faz acompanhamento alimentar ou segue alguma dieta?', h: 'Se sim, conte como é: quantas refeições, calorias, restrições.', type: 'area', req: 1, no: 1},
    {k: 'academia', l: 'Em qual academia pretende treinar?', h: 'Se puder, coloque o Instagram dela.', type: 'text', req: 1}]},
  {t: 'Fotos', photos: 1},
  {t: 'Revisar', review: 1}
];
const FOTO_STEPS = [{t: 'Fotos', photos: 1, q: [{k: 'peso', l: 'Seu peso hoje', type: 'text', ph: 'Ex.: 63,5 kg', im: 'decimal'}, {k: 'obs', l: 'Quer contar algo para o personal?', type: 'area', ph: 'Como estão os treinos, a alimentação, o sono...'}]}, {t: 'Revisar', review: 1}];
const POSES = [['frente', 'Frente'], ['ladoe', 'Lado esquerdo'], ['ladod', 'Lado direito'], ['costas', 'Costas']];
// fotos antigas tinham só um "lado": quando existir, aparece também
const posesFor = arr => arr.some(a => ((a && a.photos) || []).some(p => p.pose === 'lado')) ? [POSES[0], ['lado', 'Lado'], ...POSES.slice(1)] : POSES;
const FOTO_STEPS_P = [{t: 'Fotos', photos: 1, q: [{k: 'data', l: 'Data das fotos', type: 'date', h: 'O dia em que as fotos foram tiradas. Elas entram na comparação por essa data.'}, {k: 'peso', l: 'Peso na data', type: 'text', ph: 'Ex.: 63,5 kg', im: 'decimal'}, {k: 'obs', l: 'Observação', type: 'area', ph: 'Ex.: avaliação inicial, fotos enviadas pelo WhatsApp'}]}, {t: 'Revisar', review: 1}];
const anfSteps = () => ANF.kind === 'fotos' ? (ANF.manual ? FOTO_STEPS_P : FOTO_STEPS) : ANF.edit ? ANAM_STEPS.filter(x => !x.photos) : ANAM_STEPS;
function asmAll(){ asmSeed(); return asmCloud() ? ASM.list : (db.assessments || []); }
function asmMatch(a, s){ return a.student_id === s.id || (!a.student_id && a.email && s.email && a.email.toLowerCase() === String(s.email).toLowerCase()); }
function asmFor(s){ return asmAll().filter(a => asmMatch(a, s)).sort((a, b) => a.created_at < b.created_at ? -1 : 1); }
function asmOrphans(){ return asmAll().filter(a => a.kind === 'anamnese' && !db.students.some(s => asmMatch(a, s))).sort((a, b) => a.created_at < b.created_at ? 1 : -1); }
function asmMine(){
  if (asmCloud()) return ASM.mine || [];
  asmSeed(); const st = stu(); return st ? (db.assessments || []).filter(a => a.student_id === st.id) : [];
}
function needAnam(st){ if (st && st.anam === 'ok') return false; if (asmCloud() && ASM.mine === null) return false; return !asmMine().some(a => a.kind === 'anamnese'); }
// nova anamnese pedida pelo personal (ex.: virada do ano): vale até o aluno enviar uma anamnese depois do pedido
function needAnamRe(st){ if (!st || !st.askAnam) return false; if (asmCloud() && ASM.mine === null) return false; return !asmMine().some(a => a.kind === 'anamnese' && a.created_at > st.askAnam); }
const anamLaterKey = st => 'jau-anam-depois:' + st.askAnam + ':' + st.id;
function needPhotos(st){ if (!st || !st.askPhotos) return false; if (asmCloud() && ASM.mine === null) return false; return !asmMine().some(a => a.kind === 'fotos' && a.created_at > st.askPhotos); }
// busca as avaliações; se falhar (sem internet ou tabela ainda não criada), espera antes de tentar de novo
async function asmLoad(){
  if (!asmCloud() || ASM.loading) return false; ASM.loading = true; let changed = false;
  try { const {data, error} = await sb.from('assessments').select('id,user_id,email,student_id,kind,data,photos,seen_at,created_at').order('created_at');
    if (!error && data){ changed = !ASM.loaded || JSON.stringify(data) !== JSON.stringify(ASM.list); ASM.list = data; asmAutoLink(); }
    else changed = !ASM.loaded; }
  catch(e){ changed = !ASM.loaded; }
  finally { ASM.loading = false; ASM.loaded = true; ASM.at = Date.now(); }
  return changed;
}
async function asmMineLoad(){
  if (!asmCloud() || ASM.mineLoading) return; ASM.mineLoading = true;
  try { const {data, error} = await sb.rpc('my_assessments'); ASM.mine = !error && Array.isArray(data) ? data : (ASM.mine || []); } catch(e){ ASM.mine = ASM.mine || []; }
  finally { ASM.mineLoading = false; }
}
function asmTick(){
  if (!asmCloud() || !AUTH.user) return;
  if (isPx()){ if (AUTH.screen === 'app' && !ASM.loading && (!ASM.loaded || Date.now() - ASM.at > 120000)) asmLoad().then(ch => { if (ch) render(); }); }
  else if (ASM.mine === null && !ASM.mineLoading) asmMineLoad().then(() => render());
}
// marca a anamnese no aluno e liga a avaliação à ficha (só o personal)
function asmAutoLink(){
  if (!isPx()) return; let ch = false;
  db.students.forEach(s => { const as = asmFor(s); if (as.some(a => a.kind === 'anamnese') && s.anam !== 'ok'){ s.anam = 'ok'; ch = true; }
    as.filter(a => !a.student_id).forEach(a => { a.student_id = s.id; if (asmCloud()) sb.from('assessments').update({student_id: s.id}).eq('id', a.id).then(() => {}); }); });
  if (ch) save();
}
function asmSeen(list){
  const un = list.filter(a => !a.seen_at); if (!un.length) return;
  const t = new Date().toISOString(); un.forEach(a => a.seen_at = t);
  if (asmCloud()) un.forEach(a => sb.from('assessments').update({seen_at: t}).eq('id', a.id).then(() => {})); else save();
}
async function asmUrls(paths){
  if (!asmCloud()) return; const need = paths.filter(p => p && !ASM.urls[p] && !ASM.tried[p]); if (!need.length || ASM.urlLoading) return;
  ASM.urlLoading = true; need.forEach(p => ASM.tried[p] = 1); let got = 0;
  try { const {data} = await sb.storage.from('avaliacoes').createSignedUrls(need, 3600); (data || []).forEach(x => { if (x && x.signedUrl){ ASM.urls[x.path] = x.signedUrl; got++; } }); }
  catch(e){} finally { ASM.urlLoading = false; if (got) render(); }
}
const phSrc = p => p.url || ASM.urls[p.path] || '';
const ansTxt = (q, v) => q.type === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.split('-').reverse().join('/') : v;
// foto menor antes de enviar (celular manda 3 a 8 MB; aqui vira ~200 KB)
async function shrink(file, max, q){
  let bmp = null;
  try { bmp = await createImageBitmap(file, {imageOrientation: 'from-image'}); } catch(e){
    bmp = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(file); }); }
  const w = bmp.width, h = bmp.height, r = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * r); c.height = Math.round(h * r);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', q));
  return {blob, url: c.toDataURL('image/jpeg', q)};
}
function age(nasc){ const d = new Date(nasc + 'T12:00:00'); if (isNaN(d)) return null; const n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--; return a > 0 && a < 120 ? a : null; }
const numOf = v => { const m = String(v || '').replace(',', '.').match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
function imc(alt, peso){ let a = numOf(alt), p = numOf(peso); if (!a || !p) return null; if (a > 3) a = a / 100; const v = p / (a * a); return v > 10 && v < 70 ? v.toFixed(1).replace('.', ',') : null; }
const ANF_KEY = 'jau-anf';
function anfSave(){ if (ANF.manual) return; try { localStorage.setItem(ANF_KEY, JSON.stringify({kind: ANF.kind, ans: ANF.ans, step: ANF.step})); } catch(e){} }
function anfOpen(kind){
  ANF.open = true; ANF.kind = kind; ANF.step = 0; ANF.ans = {}; ANF.photos = {}; ANF.err = ''; ANF.sent = null;
  try { const o = JSON.parse(localStorage.getItem(ANF_KEY) || 'null'); if (o && o.kind === kind){ ANF.ans = o.ans || {}; ANF.step = Math.min(o.step || 0, anfSteps().length - 1); } } catch(e){}
  const st = stu ? stu() : null;
  if (kind === 'anamnese' && !ANF.ans.nome) ANF.ans.nome = (st && !isPx() && st.name) || (typeof AUTH !== 'undefined' && AUTH.profile && AUTH.profile.name) || (st && st.name) || '';
  render(); window.scrollTo(0, 0);
}
function anfClose(){ ANF.open = false; ANF.manual = null; ANF.edit = null; ANF.pasteMsg = ''; render(); window.scrollTo(0, 0); }
// personal preenche (ou corrige) a anamnese de um aluno, por exemplo para passar as respostas do Google Forms
function anfManual(sid, editId){
  const st = db.students.find(x => x.id === sid); if (!st) return;
  const a = editId ? asmAll().find(x => x.id === editId) : null;
  Object.assign(ANF, {open: true, kind: 'anamnese', step: 0, photos: {}, err: '', sent: null, busy: false, manual: sid, edit: a ? a.id : null, pasteMsg: ''});
  ANF.ans = a ? Object.assign({}, a.data && a.data.answers || {}) : {nome: st.name};
  render(); window.scrollTo(0, 0);
}
const nrm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
// palavras que identificam cada coluna da planilha do Forms (na ordem de prioridade)
const FORMS_KEYS = [['_ts', ['carimbo', 'timestamp']], ['_email', ['email']], ['nome', ['nomecompleto', 'seunome']], ['nasc', ['nascimento']], ['altura', ['altura']], ['peso', ['peso']],
  ['esforco', ['esforcofisico']], ['trabalho', ['trabalha']], ['dia', ['passaoseudia', 'comovocepassa']], ['exp', ['sejapraticou', 'comofoisuaexperiencia', 'experiencia']], ['ja', ['japratica', 'praticouantes']],
  ['obj', ['objetivo']], ['enfase', ['enfase']], ['tempo', ['quantotempo', 'tempotemdisponivel']], ['dias', ['dias']], ['gosto', ['detesta', 'gostaoutem']], ['outra', ['outroexercicio', 'outraatividade']],
  ['pato', ['patologia']], ['cir', ['cirurgic']], ['dor', ['dor', 'desconforto']], ['ergo', ['ergogenic']], ['med', ['medicacao']], ['agua', ['agua']], ['alcool', ['alcool']], ['fuma', ['fumante']],
  ['dieta', ['dieta', 'alimentar']], ['academia', ['academia']]];
const FORMS_COLS = ['_ts', 'nome', '_email', 'nasc', 'altura', 'peso', 'trabalho', 'dia', 'esforco', 'ja', 'exp', 'obj', 'enfase', 'tempo', 'dias', 'gosto', 'outra', 'pato', 'cir', 'dor', 'ergo', 'med', 'agua', 'alcool', 'fuma', 'dieta', 'academia'];
function tsvRows(txt){
  const rows = [[]]; let cell = '', q = false; txt = String(txt || '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < txt.length; i++){ const c = txt[i];
    if (q){ if (c === '"'){ if (txt[i + 1] === '"'){ cell += '"'; i++; } else q = false; } else cell += c; continue; }
    if (c === '"' && cell === '') { q = true; continue; }
    if (c === '\t'){ rows[rows.length - 1].push(cell); cell = ''; continue; }
    if (c === '\n'){ rows[rows.length - 1].push(cell); cell = ''; rows.push([]); continue; }
    cell += c; }
  rows[rows.length - 1].push(cell);
  return rows.filter(r => r.some(c => c.trim()));
}
function bestOpt(q, v){
  const n = nrm(v); let best = null, sc = 0;
  q.o.forEach(o => { const m = nrm(o); let k = 0; while (k < m.length && k < n.length && m[k] === n[k]) k++; if (m === n) k = 999; if (k > sc){ sc = k; best = o; } });
  return sc >= 3 ? best : v;
}
function anfPaste(txt){
  const rows = tsvRows(txt); if (!rows.length) return 0;
  let head = null, row = rows[rows.length - 1];
  if (rows.length >= 2 && rows[0].some(c => /carimbo|timestamp|nome completo/i.test(c))) head = rows[0], row = rows[1];
  const Q = {}; ALLQ().forEach(q => Q[q.k] = q);
  let keys;
  if (head){ const used = new Set(); keys = head.map(h => { const n = nrm(h); const hit = FORMS_KEYS.find(([k, ws]) => !used.has(k) && ws.some(w => n.includes(w))); if (!hit) return null; used.add(hit[0]); return hit[0]; }); }
  else keys = row.length >= FORMS_COLS.length || /^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(row[0] || '') ? FORMS_COLS : FORMS_COLS.slice(1);
  let n = 0;
  row.forEach((v, i) => { const k = keys[i]; v = String(v || '').trim(); if (!k || !v) return;
    if (k === '_email'){ ANF.pasteEmail = v.toLowerCase(); return; } if (k === '_ts' || !Q[k]) return;
    if (Q[k].type === 'date'){ const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) v = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
    if (Q[k].type === 'choice') v = bestOpt(Q[k], v);
    ANF.ans[k] = v; n++; });
  return n;
}
/* ---------- anamnese: importar o PDF da resposta do Google Forms ---------- */
async function anfPdfPairs(file){
  const lib = await loadPdfJs();
  const doc = await lib.getDocument({data: new Uint8Array(await file.arrayBuffer())}).promise;
  const out = []; let cur = null, qx = null, prevQ = false;
  for (let pn = 1; pn <= doc.numPages; pn++){
    const page = await doc.getPage(pn), vp = page.getViewport({scale: 2});
    const cv = document.createElement('canvas'); cv.width = Math.ceil(vp.width); cv.height = Math.ceil(vp.height);
    const ctx = cv.getContext('2d', {willReadFrequently: true});
    await page.render({canvasContext: ctx, viewport: vp}).promise;
    const tc = await page.getTextContent(), rows = [];
    tc.items.forEach(it => {
      if (!it.str) return;
      const t = it.transform, x = t[4], y = t[5], size = Math.hypot(t[2], t[3]) || Math.abs(t[3]);
      let font = ''; try { const f = page.commonObjs.get(it.fontName); font = (f && (f.name || '')) || ''; } catch(e){}
      let r = rows.find(r => Math.abs(r.y - y) < 2.5);
      if (!r){ r = {y, x, size: 0, bold: false, parts: []}; rows.push(r); }
      r.parts.push({x, w: it.width || 0, s: it.str, size, bold: /bold/i.test(font)}); r.x = Math.min(r.x, x);
    });
    rows.sort((a, b) => b.y - a.y);
    const red = (px, py) => { const p = vp.convertToViewportPoint(px, py); const d = ctx.getImageData(Math.round(p[0]), Math.round(p[1]), 1, 1).data; return d[0] > 130 && d[0] - d[1] > 60 && d[0] - d[2] > 60; };
    for (const r of rows){
      r.parts.sort((a, b) => a.x - b.x);
      const p0 = r.parts.find(p => p.s.trim()); if (!p0) continue; r.size = p0.size; r.bold = p0.bold;
      let txt = '', end = null;
      r.parts.forEach(p => { if (end !== null && p.x - end > r.size * 0.15 && !/\s$/.test(txt) && !/^\s/.test(p.s)) txt += ' '; txt += p.s; end = p.x + p.w; });
      txt = txt.replace(/\s+/g, ' ').trim();
      if (!txt || r.size < 10.5 || r.size >= 20 || /^Formulários$|não foi criado nem aprovado pelo Google/i.test(txt)) continue;
      const isQ = r.size >= 12.3;
      if (isQ){
        if (prevQ && cur) cur.q += ' ' + txt; else { cur = {q: txt, a: [], opts: []}; out.push(cur); qx = r.x; }
        prevQ = true; continue;
      }
      prevQ = false; if (!cur) continue;
      if (r.x > qx + 12){
        const cx = r.x - 18, cy = r.y + r.size * 0.4, k = 4.5;
        const on = [[0, 0], [k, k], [-k, k], [k, -k], [-k, -k], [k, 0], [-k, 0], [0, k], [0, -k]].some(([dx, dy]) => red(cx + dx, cy + dy));
        cur.opts.push({t: txt, on});
      } else cur.a.push(txt);
    }
  }
  return out.map(p => {
    let a = p.opts.length ? p.opts.filter(o => o.on).map(o => o.t).join(', ') : p.a.join(' ');
    if (/^\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{4}$/.test(a)) a = a.replace(/\s+/g, '');
    return [p.q.replace(/\s*\*\s*$/, '').trim(), a.trim()];
  });
}
async function anfPdf(file){
  if (!file) return;
  ANF.pasteMsg = 'Lendo o PDF…'; render();
  try {
    const pairs = await anfPdfPairs(file);
    const cell = v => '"' + String(v).replace(/"/g, '""') + '"';
    const tsv = ['Carimbo de data/hora', ...pairs.map(p => p[0])].map(cell).join('\t') + '\n' + ['', ...pairs.map(p => p[1])].map(cell).join('\t');
    const n = pairs.length ? anfPaste(tsv) : 0;
    ANF.pasteMsg = n ? n + ' respostas preenchidas a partir do PDF. Confira etapa por etapa e salve na revisão.' : 'Não reconheci as respostas neste PDF. Use o PDF da resposta do aluno baixado do Forms, ou cole a linha da planilha.';
  } catch(e){ ANF.pasteMsg = 'Não consegui abrir este PDF. Confira a internet e tente de novo, ou cole a linha da planilha.'; }
  render();
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'anf-pdf') anfPdf(e.target.files && e.target.files[0]); });
const anfVisible = q => !q.show || q.show(ANF.ans);
function anfMissing(step){
  if (ANF.manual) return [];
  const s = anfSteps()[step]; if (!s.q) return [];
  return s.q.filter(q => q.req && anfVisible(q) && !String(ANF.ans[q.k] || '').trim());
}
function anfField(q){
  const v = ANF.ans[q.k] || '', id = 'anf-' + q.k, miss = ANF.err && q.req && anfVisible(q) && !String(v).trim();
  const lab = `<span class="anq">${esc(q.l)}${q.req ? '' : ' <span class="opt">(opcional)</span>'}</span>${q.h ? `<span class="hint">${esc(q.h)}</span>` : ''}`;
  if (q.type === 'choice') return `<fieldset class="anf ${miss ? 'miss' : ''}"><legend>${lab}</legend><div class="anopts">${q.o.map(o => `<button type="button" class="anopt" data-act="anf-pick" data-k="${q.k}" data-v="${esc(o)}" aria-pressed="${v === o}">${esc(o)}</button>`).join('')}</div></fieldset>`;
  const ctl = q.type === 'area' ? `<textarea id="${id}" data-anf="${q.k}" rows="3" placeholder="${esc(q.ph || '')}">${esc(v)}</textarea>`
    : `<input id="${id}" data-anf="${q.k}" type="${q.type === 'date' ? 'date' : 'text'}" ${q.im ? `inputmode="${q.im}"` : ''} ${q.ac ? `autocomplete="${q.ac}"` : 'autocomplete="off"'} placeholder="${esc(q.ph || '')}" value="${esc(v)}">`;
  return `<label class="anf ${miss ? 'miss' : ''}" for="${id}">${lab}${ctl}${q.no ? `<button type="button" class="anno" data-act="anf-no" data-k="${q.k}" aria-pressed="${NEG.test(v)}">Não</button>` : ''}</label>`;
}
function anfPhotos(){
  const tips = ANF.kind === 'fotos' || ANF.manual ? '' : `<p class="small muted">Se preferir, pode enviar depois. O seu personal também pode pedir as fotos pelo app.</p>`;
  return `${ANF.manual ? '' : `<div class="antips"><b>Como tirar as fotos</b><ul><li>Corpo inteiro, da cabeça aos pés</li><li>Lugar bem iluminado, de preferência com luz de frente</li><li>Roupa de treino ou de banho, braços relaxados</li><li>Mesma distância e mesmo lugar nas próximas avaliações</li></ul></div>`}
    <div class="anph">${POSES.map(([k, l]) => { const p = ANF.photos[k]; return `<label class="phslot ${p ? 'has' : ''}" for="anp-${k}">${p ? `<img src="${p.url}" alt="Foto de ${l.toLowerCase()}">` : `<span class="phic">${ICON_CAM}</span>`}<b>${l}</b><span class="small">${p ? 'Toque para trocar' : 'Toque para escolher'}</span><input id="anp-${k}" type="file" accept="image/*" data-anp="${k}"></label>`; }).join('')}</div>
    <p class="small muted anpriv">${ICON_LOCK}${ANF.manual ? 'Só você vê estas fotos. O aluno não recebe nada.' : 'As fotos ficam guardadas só para o seu personal. Nem outros alunos nem o próprio app mostram elas para mais ninguém.'}</p>${tips}`;
}
function anfReview(){
  const steps = anfSteps().filter(s => s.q && !s.photos);
  const ph = POSES.filter(([k]) => ANF.photos[k]);
  const rows = (ANF.kind === 'fotos' ? anfSteps()[0].q : []).concat(...steps.map(s => s.q)).filter(anfVisible);
  return `${ANF.kind === 'fotos' ? '' : steps.map((s, i) => `<section class="anrev"><div class="anrevh"><b>${esc(s.t)}</b><button type="button" class="linkbtn" data-act="anf-go" data-v="${anfSteps().indexOf(s)}">Editar</button></div><dl>${s.q.filter(anfVisible).map(q => `<dt>${esc(q.l)}</dt><dd>${esc(ansTxt(q, ANF.ans[q.k] || '') || '—')}</dd>`).join('')}</dl></section>`).join('')}
    ${ANF.kind === 'fotos' ? `<section class="anrev"><dl>${rows.map(q => `<dt>${esc(q.l)}</dt><dd>${esc(q.type === 'date' && ANF.ans[q.k] ? ANF.ans[q.k].split('-').reverse().join('/') : ANF.ans[q.k] || '—')}</dd>`).join('')}</dl></section>` : ''}
    <section class="anrev"><div class="anrevh"><b>Fotos</b><button type="button" class="linkbtn" data-act="anf-go" data-v="${anfSteps().findIndex(s => s.photos)}">${ph.length ? 'Trocar' : 'Adicionar'}</button></div>${ph.length ? `<div class="anrevph">${ph.map(([k, l]) => `<figure><img src="${ANF.photos[k].url}" alt=""><figcaption>${l}</figcaption></figure>`).join('')}</div>` : '<p class="small muted">Nenhuma foto. Você pode enviar depois.</p>'}</section>
    ${!ANF.manual && asmCloud() && AUTH.user ? `<p class="small muted">Enviando como <b>${esc(AUTH.user.email)}</b>.</p>` : ''}`;
}
function anamForm(){
  const steps = anfSteps(), s = steps[ANF.step], last = ANF.step === steps.length - 1;
  const mst = ANF.manual ? db.students.find(x => x.id === ANF.manual) : null;
  if (ANF.sent && mst) return `<section class="card anfcard anfdone"><span class="anok">${ICON_CHECK}</span><p class="eyebrow">${ANF.kind === 'fotos' ? 'Fotos salvas' : 'Anamnese salva'}</p><h2 class="serif">${esc(mst.name)}</h2><p>${ANF.kind === 'fotos' ? 'As fotos já aparecem no perfil e na aba Anamnese, junto com as outras para comparar.' : 'As respostas já aparecem no perfil, na aba Anamnese e no painel de apoio.'}</p><button class="btn block" type="button" data-act="anf-close">Voltar</button></section>`;
  if (ANF.sent) return `<section class="card anfcard anfdone"><span class="anok">${ICON_CHECK}</span><p class="eyebrow">${ANF.kind === 'fotos' ? 'Fotos enviadas' : 'Anamnese enviada'}</p><h2 class="serif">Tudo certo!</h2>
    <p>${ANF.kind === 'fotos' ? 'O seu personal já recebeu as fotos e vai usar na sua avaliação.' : 'O seu personal já recebeu as suas respostas e vai usar para montar o seu treino.'}</p><button class="btn block" type="button" data-act="anf-close">Voltar ao app</button></section>`;
  const pct = Math.round(100 * (ANF.step + 1) / steps.length);
  const intro = mst && ANF.kind === 'fotos' ? (ANF.step === 0 ? `<div class="anintro"><p><b>Adicionando fotos de ${esc(mst.name)}.</b> Escolha pelo menos uma foto e a data em que foram tiradas.</p></div>` : '') : mst ? (ANF.step === 0 ? `<div class="anintro"><p><b>${ANF.edit ? 'Corrigindo' : 'Preenchendo'} a anamnese de ${esc(mst.name)}.</b> Nenhuma pergunta é obrigatória aqui. O aluno não recebe nada.</p>${ANF.edit ? '' : `<details class="anpaste" ${ANF.pasteMsg ? 'open' : ''}><summary>Importar do Google Forms (PDF ou planilha)</summary><div class="anpdf"><label class="btn sm">Escolher o PDF da resposta<input type="file" id="anf-pdf" accept="application/pdf,.pdf" hidden></label><span class="small muted">O PDF com a resposta do aluno, baixado do Forms.</span></div><p class="small muted">Ou, pela planilha: na planilha de respostas do Forms, selecione a linha do aluno (de preferência junto com a linha de títulos), copie e cole aqui. Confira tudo na revisão antes de salvar.</p><textarea id="anf-paste" rows="3" placeholder="Cole aqui a linha copiada da planilha"></textarea><button type="button" class="btn sm" data-act="anf-paste">Preencher com o que colei</button>${ANF.pasteMsg ? `<p class="small">${esc(ANF.pasteMsg)}</p>` : ''}</details>`}</div>` : '') : ANF.step === 0 && ANF.kind === 'anamnese' ? `<div class="anintro"><p><b>Vamos dar o primeiro passo para esse novo movimento!</b> Saber da sua rotina e das suas particularidades me ajuda a montar o treino certo para você. Responda de forma bem completa e específica.</p><p class="small muted">Supervisionado por Marcelo Júnior · CREF RJ-056749. As respostas ficam guardadas só para o seu personal.</p></div>` : '';
  const body = s.review ? anfReview() : (s.photos ? (s.q ? s.q.map(anfField).join('') : '') + anfPhotos() : s.q.filter(anfVisible).map(anfField).join(''));
  return `<section class="card anfcard" aria-labelledby="anf-h">
    <div class="anftop"><button type="button" class="linkbtn" data-act="${ANF.step ? 'anf-back' : 'anf-close'}">← ${ANF.step ? 'Voltar' : 'Sair'}</button><span class="small muted">Etapa ${ANF.step + 1} de ${steps.length}</span></div>
    <div class="anbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso"><span style="width:${pct}%"></span></div>
    <p class="eyebrow">${ANF.kind === 'fotos' ? (mst ? 'Fotos de ' + esc(mst.name.split(' ')[0]) + ' · adicionadas por você' : 'Fotos de avaliação') : mst ? 'Anamnese de ' + esc(mst.name.split(' ')[0]) + ' · preenchida por você' : 'Anamnese'}</p><h2 class="serif" id="anf-h">${esc(s.t)}</h2>
    ${intro}${body}
    ${ANF.err ? `<p class="anerr" role="alert">${esc(ANF.err)}</p>` : ''}
    <div class="anfnav">${last ? `<button class="btn block" type="button" data-act="anf-send" ${ANF.busy ? 'disabled' : ''}>${ANF.busy ? esc(ANF.prog || 'Enviando...') : (mst ? (ANF.edit ? 'Salvar alterações' : ANF.kind === 'fotos' ? 'Salvar fotos na ficha' : 'Salvar anamnese na ficha') : ANF.kind === 'fotos' ? 'Enviar fotos para o personal' : 'Enviar anamnese para o personal')}</button>`
      : `<button class="btn block" type="button" data-act="anf-next">${s.photos && !POSES.some(([k]) => ANF.photos[k]) && ANF.kind !== 'fotos' ? 'Continuar sem fotos' : 'Continuar'}</button>`}</div>
  </section>`;
}
// convite no app do aluno
function asmPrompt(st){
  if (ANF.open) return '';
  if (needAnam(st)) return `<section class="card asmcta"><span class="asmic">${ICON_CLIP}</span><div><p class="eyebrow">Primeiro passo</p><h3>Preencha a sua anamnese</h3><p class="small muted">São perguntas sobre a sua rotina, saúde e objetivo. Leva uns 10 minutos e o personal monta o treino a partir delas.</p></div><button class="btn" type="button" data-act="anf-open" data-v="anamnese">Preencher agora</button></section>`;
  if (needPhotos(st)) return `<section class="card asmcta"><span class="asmic">${ICON_CAM}</span><div><p class="eyebrow">Pedido do personal</p><h3>Envie novas fotos de avaliação</h3><p class="small muted">Frente, lado esquerdo, lado direito e costas, para comparar com as anteriores.</p></div><button class="btn" type="button" data-act="anf-open" data-v="fotos">Enviar fotos</button></section>`;
  return '';
}
// mensagem do convite de nova anamnese (o personal edita em Ajustes > Nova anamnese)
const ANAM_MSG_PAD = 'Quero deixar os seus treinos de 2027 ainda mais certeiros. Com as suas respostas, eu traço os novos objetivos e metas do seu planejamento e reorganizo o treino para o momento em que você está hoje: um objetivo novo, uma gestação, uma lesão ou uma mudança na rotina.';
const anamMsg = () => (db.settings && typeof db.settings.anamMsg === 'string' && db.settings.anamMsg.trim()) || ANAM_MSG_PAD;
function anamReCard(st){
  if (ANF.open || isP() || !st || needAnam(st) || !needAnamRe(st) || pqLS(anamLaterKey(st)) === isoToday()) return '';
  return `<section class="card asmcta anamre"><span class="asmic">${ICON_CLIP}</span><div><p class="eyebrow">Pedido do personal</p><h3>Atualize a sua anamnese</h3><p class="anammsg">${esc(anamMsg())}</p><p class="small muted">Leva uns 10 minutos, e as fotos são opcionais.</p></div><div class="pqacts"><button class="btn" type="button" data-act="anf-open" data-v="anamnese">Responder agora</button><button type="button" class="linkbtn" data-act="anam-later">Depois</button></div></section>`;
}
// perfil do aluno: enviar fotos de avaliação quando quiser (ou quando o personal pedir pelo WhatsApp)
function photoSendHTML(){
  const last = (ASM.mine || []).filter(a => a.kind === 'fotos').map(a => a.created_at).sort().pop();
  return `<section class="card phsend"><span class="asmic">${ICON_CAM}</span><div><p class="eyebrow">Fotos de avaliação</p><h3>Enviar fotos</h3><p class="small muted">Frente, lados e costas, para o personal acompanhar a sua evolução.${last ? ' Últimas fotos enviadas em ' + esc(dateBR(last, {day: '2-digit', month: '2-digit', year: 'numeric'})) + '.' : ''}</p></div><button class="btn" type="button" data-act="anf-open" data-v="fotos">Enviar fotos</button></section>`;
}
function waitingAnam(){
  if (!asmCloud()) return '';
  if (ASM.mine === null) return '';
  const a = (ASM.mine || []).find(x => x.kind === 'anamnese');
  if (a) return `<div class="asmsent">${ICON_CHECK}<span>Anamnese enviada em ${esc(dateBR(a.created_at))}. O seu personal já está com as respostas.</span></div>`;
  return `<div class="asmwait"><p><b>Enquanto isso, preencha a sua anamnese.</b> Com ela o personal já começa a montar o seu treino.</p><button class="btn block" type="button" data-act="anf-open" data-v="anamnese">Preencher anamnese</button></div>`;
}
async function anfSend(){
  if (ANF.busy) return;
  const missAll = anfSteps().map((_, i) => anfMissing(i).length ? i : -1).filter(i => i > -1);
  if (missAll.length){ ANF.step = missAll[0]; ANF.err = 'Faltou responder algumas perguntas desta etapa.'; render(); return; }
  if (ANF.kind === 'fotos' && !POSES.some(([k]) => ANF.photos[k])){ ANF.step = 0; ANF.err = 'Escolha pelo menos uma foto.'; render(); return; }
  ANF.busy = true; ANF.err = ''; render();
  const id = uid(), data = {form: ANF.kind === 'fotos' ? 'fotos-v1' : ANAM_V, answers: Object.assign({}, ANF.ans)};
  if (data.answers.ja !== 'Sim') delete data.answers.exp;
  const ph = POSES.filter(([k]) => ANF.photos[k]);
  try {
    if (ANF.manual){
      const st = db.students.find(x => x.id === ANF.manual); if (!st) throw new Error('aluno');
      const now = new Date().toISOString();
      if (ANF.edit){
        const a = asmAll().find(x => x.id === ANF.edit); const nd = Object.assign({}, a.data || {}, {answers: data.answers, editedAt: now});
        if (asmCloud()){ const {error} = await sb.from('assessments').update({data: nd}).eq('id', a.id); if (error) throw error; }
        a.data = nd; if (!asmCloud()) save();
      } else {
        data.manual = true; const photos = [], kind = ANF.kind === 'fotos' ? 'fotos' : 'anamnese';
        const when = kind === 'fotos' && /^\d{4}-\d{2}-\d{2}$/.test(ANF.ans.data || '') ? new Date(ANF.ans.data + 'T12:00:00').toISOString() : now;
        if (asmCloud()){
          const u = AUTH.user;
          for (let i = 0; i < ph.length; i++){ const [k] = ph[i]; ANF.prog = `Enviando foto ${i + 1} de ${ph.length}...`; render();
            const path = `${u.id}/${id}/${k}.jpg`; const {error} = await sb.storage.from('avaliacoes').upload(path, ANF.photos[k].blob, {contentType: 'image/jpeg', upsert: false}); if (error) throw error; photos.push({pose: k, path}); }
          const row = {id, user_id: u.id, email: String(st.email || ANF.pasteEmail || '').toLowerCase(), student_id: st.id, kind, data, photos, seen_at: now, created_at: when};
          const {error} = await sb.from('assessments').insert(row); if (error) throw error;
          ASM.list.push(Object.assign({created_at: when}, row));
        } else {
          db.assessments = db.assessments || [];
          db.assessments.push({id, user_id: null, email: st.email || '', student_id: st.id, kind, data, photos: ph.map(([k]) => ({pose: k, url: ANF.photos[k].url})), seen_at: now, created_at: when});
        }
      }
      if (ANF.kind !== 'fotos' && st.anam !== 'ok'){ st.anam = 'ok'; } save();
      ANF.sent = true; ANF.photos = {}; ANF.pasteEmail = '';
    } else if (asmCloud()){
      if (isPx()) throw new Error('personal');
      const u = AUTH.user, photos = [];
      for (let i = 0; i < ph.length; i++){
        const [k] = ph[i]; ANF.prog = `Enviando foto ${i + 1} de ${ph.length}...`; render();
        const path = `${u.id}/${id}/${k}.jpg`;
        const {error} = await sb.storage.from('avaliacoes').upload(path, ANF.photos[k].blob, {contentType: 'image/jpeg', upsert: false});
        if (error) throw error; photos.push({pose: k, path});
      }
      ANF.prog = 'Salvando respostas...'; render();
      const {error} = await sb.from('assessments').insert({id, user_id: u.id, email: String(u.email || '').toLowerCase(), kind: ANF.kind, data, photos});
      if (error) throw error;
      ASM.mine = (ASM.mine || []).concat({id, kind: ANF.kind, created_at: new Date().toISOString()});
    } else {
      const st = stu();
      db.assessments = db.assessments || [];
      db.assessments.push({id, user_id: null, email: st && st.email || '', student_id: st ? st.id : null, kind: ANF.kind, data, photos: ph.map(([k]) => ({pose: k, url: ANF.photos[k].url})), seen_at: null, created_at: new Date().toISOString()});
      if (st && ANF.kind === 'anamnese') st.anam = 'ok';
      save();
    }
    if (!ANF.manual){ try { localStorage.removeItem(ANF_KEY); } catch(e){}
    ANF.sent = true; ANF.photos = {}; }
  } catch(e){
    console.error(e);
    ANF.err = e && e.message === 'personal' ? 'Esta tela é para o aluno preencher. Abra com a conta dele para testar o envio.' : 'Não consegui enviar agora. Confira a internet e toque em enviar de novo. Suas respostas continuam aqui.';
  } finally { ANF.busy = false; ANF.prog = ''; render(); window.scrollTo(0, 0); }
}
// ---------- visão do personal ----------
const ALLQ = () => ANAM_STEPS.filter(s => s.q).flatMap(s => s.q);
function asmSummary(a){
  const x = a.data && a.data.answers || {}, ag = age(x.nasc), bmi = imc(x.altura, x.peso);
  return [ag ? ag + ' anos' : '', x.altura || '', x.peso || '', bmi ? 'IMC ' + bmi : ''].filter(Boolean);
}
function asmAnswersHTML(a){
  const x = a.data && a.data.answers || {};
  return ANAM_STEPS.filter(s => s.q).map(s => `<section class="asmsec"><p class="eyebrow">${esc(s.t)}</p><dl>${s.q.filter(q => x[q.k] !== undefined && x[q.k] !== '').map(q => { const v = String(x[q.k]); const warn = q.health && !NEG.test(v);
    return `<div class="asmq ${warn ? 'warn' : ''}"><dt>${esc(q.l)}</dt><dd>${warn ? '<span class="asmwarn">Atenção</span>' : ''}${esc(ansTxt(q, v))}</dd></div>`; }).join('')}</dl></section>`).join('');
}
function asmPhotosHTML(list){
  const withPh = list.filter(a => (a.photos || []).length);
  if (!withPh.length) return `<p class="small muted">Nenhuma foto enviada ainda.</p>`;
  asmUrls(withPh.flatMap(a => a.photos.map(p => p.path)).filter(Boolean));
  return `<div class="asmph" role="region" aria-label="Fotos por data" tabindex="0"><div class="asmphg" style="grid-template-columns:auto repeat(${withPh.length},minmax(104px,150px))">
    <span></span>${withPh.map(a => `<b class="small">${esc(dateBR(a.created_at))}${a.data && a.data.answers && a.data.answers.peso ? `<small>${esc(a.data.answers.peso)}</small>` : ''}</b>`).join('')}
    ${posesFor(withPh).map(([k, l]) => `<span class="phl">${l}</span>${withPh.map(a => { const p = (a.photos || []).find(x => x.pose === k), src = p && phSrc(p);
      return p ? (src ? `<button type="button" class="phbtn" data-act="ph-zoom" data-src="${esc(src)}" aria-label="Ampliar ${l.toLowerCase()} de ${esc(dateBR(a.created_at))}"><img src="${esc(src)}" alt="" loading="lazy"></button>` : `<span class="phload">${ASM.tried[p.path] && !ASM.urlLoading ? 'Indisponível' : 'Carregando'}</span>`) : '<span class="phnone">—</span>'; }).join('')}`).join('')}
  </div></div>`;
}
function asmView(s, compact){
  const list = asmFor(s), an = list.filter(a => a.kind === 'anamnese'), last = an[an.length - 1];
  if (!compact) asmSeen(list);
  const pend = s.askPhotos && !list.some(a => a.kind === 'fotos' && a.created_at > s.askPhotos);
  const pendA = s.askAnam && !list.some(a => a.kind === 'anamnese' && a.created_at > s.askAnam);
  const mailA = pendA && s.anamMail && s.anamMail.at > s.askAnam ? `<span class="chip">E-mail em ${esc(dateBR(s.anamMail.at))}</span>` : '';
  const askA = pendA ? `<span class="chip">Anamnese pedida em ${esc(dateBR(s.askAnam))}</span>${mailA}<button type="button" class="linkbtn" data-act="anam-remind-one" data-v="${s.id}">${mailA ? 'Reenviar e-mail' : 'Avisar por e-mail'}</button><button type="button" class="linkbtn" data-act="ask-anam-off" data-v="${s.id}">Cancelar pedido</button>` : `<button type="button" class="btn sm ghost" data-act="ask-anam" data-v="${s.id}">${ICON_CLIP}Pedir nova anamnese</button>`;
  const ask = `<div class="row asmacts">${askA}${pend ? `<span class="chip">Fotos pedidas em ${esc(dateBR(s.askPhotos))}</span><button type="button" class="linkbtn" data-act="ask-photos-off" data-v="${s.id}">Cancelar pedido</button>` : `<button type="button" class="btn sm ghost" data-act="ask-photos" data-v="${s.id}">${ICON_CAM}Pedir novas fotos</button>`}<button type="button" class="btn sm ghost" data-act="anf-fotos-p" data-v="${s.id}">${ICON_CAM}Adicionar fotos</button></div>`;
  if (asmCloud() && !ASM.loaded) return `<div class="empty">Carregando a anamnese...</div>`;
  const head = last ? `<div class="asmhead"><div><p class="eyebrow">Anamnese de ${esc(dateBR(last.created_at))}</p><h3>${esc((last.data.answers || {}).nome || s.name)}</h3><div class="asmchips">${asmSummary(last).map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>
      ${(last.data.answers || {}).obj ? `<p class="asmobj"><span class="eyebrow">Objetivo</span>${esc(last.data.answers.obj)}</p>` : ''}${last.data.manual ? '<p class="small muted">Preenchida por você.</p>' : ''}</div><button type="button" class="btn sm ghost" data-act="anf-edit" data-v="${last.id}" data-s="${s.id}">Editar respostas</button></div>` : `<div class="empty">${s.anam === 'ok' ? 'A anamnese deste aluno foi marcada como respondida fora do app (Google Forms).' : `${esc(s.name.split(' ')[0])} ainda não preencheu a anamnese. Ela aparece no app ${s.email ? 'dele(a)' : 'quando você cadastrar o e-mail de acesso'}.`}<button type="button" class="btn sm" data-act="anf-manual" data-v="${s.id}" style="margin-top:10px">Preencher anamnese manualmente</button></div>`;
  return `<div class="asmview ${compact ? 'compact' : ''}">${head}${ask}
    <section class="asmsec"><p class="eyebrow">Fotos de avaliação</p>${asmPhotosHTML(list)}</section>
    ${last ? (compact ? `<details class="asmmore"><summary>Ver todas as respostas</summary>${asmAnswersHTML(last)}</details>` : asmAnswersHTML(last)) : ''}
    ${an.length > 1 ? `<p class="small muted">${an.length} anamneses enviadas. Mostrando a mais recente.</p>` : ''}</div>`;
}
function asmNewHTML(){
  const or = asmOrphans(); if (!or.length) return '';
  return `<section class="card asmnew"><div class="asmnewh"><p class="eyebrow">Novas anamneses</p><span class="abadge new">${or.length}</span></div><p class="small muted">Pessoas que criaram a conta no app e responderam a anamnese, mas ainda não têm ficha.</p>
    ${or.map(a => { const x = a.data.answers || {}; const open = state.asmOpen === a.id; return `<article class="asmlead"><div class="asmleadh"><div><b>${esc(x.nome || a.email || 'Sem nome')}</b><span class="small muted">${esc(a.email || '')} · ${esc(dateBR(a.created_at))}</span>${x.obj ? `<span class="small">Objetivo: ${esc(x.obj.length > 90 ? x.obj.slice(0, 90) + '…' : x.obj)}</span>` : ''}</div>
      <div class="row"><button type="button" class="btn sm" data-act="asm-create" data-v="${a.id}">Criar ficha</button><button type="button" class="btn sm ghost" data-act="asm-toggle" data-v="${a.id}" aria-expanded="${open}">${open ? 'Fechar' : 'Ver respostas'}</button></div></div>
      ${open ? `<div class="asmview">${(a.photos || []).length ? `<section class="asmsec"><p class="eyebrow">Fotos</p>${asmPhotosHTML([a])}</section>` : ''}${asmAnswersHTML(a)}</div>` : ''}</article>`; }).join('')}</section>`;
}
function asmChip(s){ const un = asmFor(s).filter(a => !a.seen_at); if (!un.length) return ''; return `<span class="abadge new">${un.some(a => a.kind === 'anamnese') ? 'Anamnese nova' : 'Fotos novas'}</span>`; }
function phZoom(src){ const o = document.createElement('div'); o.className = 'phov'; o.innerHTML = `<img src="${esc(src)}" alt="Foto ampliada"><button type="button" class="phx" aria-label="Fechar">✕</button>`; o.addEventListener('click', () => o.remove()); document.body.appendChild(o); }


/* ---------- painel de apoio (editor da ficha) ---------- */
function apSources(s){
  const out = []; const real = s.__real || s;
  if (state.edNext && real.next) out.push({key: 'cur:' + s.id, grp: 'Deste aluno', label: 'Ficha atual (em uso)', days: real.days, st: s});
  (s.protos || []).slice().reverse().forEach((p, i) => out.push({key: 'p:' + s.id + ':' + ((s.protos.length - 1) - i), grp: 'Deste aluno', label: `${p.name} (guardado ${ddmm(p.to)})`, days: p.days, st: s}));
  db.students.filter(x => x.id !== s.id).sort((a, b) => a.name.localeCompare(b.name, 'pt')).forEach(x => {
    out.push({key: 's:' + x.id, grp: 'Outros alunos', label: `${x.name} · ${x.protocol || 'ficha atual'}`, days: x.days, st: x});
    (x.protos || []).slice().reverse().forEach((p, i) => out.push({key: 'p:' + x.id + ':' + ((x.protos.length - 1) - i), grp: 'Outros alunos', label: `${x.name} · ${p.name} (antigo)`, days: p.days, st: x}));
  });
  return out;
}
function apSrc(s){
  const all = apSources(s); if (!all.length) return {all, cur: null};
  let cur = all.find(o => o.key === state.apoioSrc);
  if (!cur){ cur = all[0]; state.apoioSrc = cur.key; }
  return {all, cur};
}
function apSum(ex){
  const ser = ex.series || [], work = ser.filter(x => x.type !== 'aq'), aq = ser.length - work.length;
  const t = work.find(x => x.type === 'trab') || work[0] || {};
  return [work.length ? `${work.length}x ${String(t.reps || '').split(/\s*\+\s*/)[0] || '—'}` : '', aq ? `+${aq} aquec.` : '', ex.method && ex.method !== 'normal' ? meth(ex.method).name : '', ex.rest || ''].filter(Boolean).join(' · ');
}
function apTreinos(s){
  const {all, cur} = apSrc(s), tgt = s.days[state.editDay], tl = slotShort(s, state.editDay);
  if (!cur) return `<p class="small muted">Ainda não há outros alunos nem protocolos antigos guardados. Quando você iniciar o próximo protocolo, a ficha atual fica guardada aqui.</p>`;
  const grps = [...new Set(all.map(o => o.grp))];
  const has = new Set(tgt.ex.map(e => e.items.join('+')));
  const days = DAYS.map(x => x.k).filter(k => cur.days[k] && (cur.days[k].ex || []).length);
  return `<label class="aplab">Ver<select id="ap-src" data-apsrc="1">${grps.map(g => `<optgroup label="${esc(g)}">${all.filter(o => o.grp === g).map(o => `<option value="${esc(o.key)}" ${o.key === cur.key ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <p class="aptgt">Os exercícios vão para <b>${esc(slotFull(s, state.editDay))}${tgt.title ? ' · ' + esc(tgt.title) : ''}</b>. Para mandar para outro dia, troque o dia na semana da ficha.</p>
    ${days.length ? days.map(k => { const d = cur.days[k];
      return `<section class="apday"><div class="apdayh"><div><span class="apd">${esc(slotShort(cur.st, k))}</span><b>${esc(d.title || 'Treino')}</b></div><button type="button" class="btn sm ghost" data-act="ap-day" data-v="${k}">Copiar dia → ${esc(tl)}</button></div>
        <ul class="apex">${d.ex.map((ex, i) => { const nm = ex.items.map((id, j) => (ex.items.length > 1 ? String.fromCharCode(65 + j) + ') ' : '') + lib(id).name).join(' + '), dup = has.has(ex.items.join('+'));
          return `<li><div class="apexi"><b>${esc(nm)}</b><span class="small muted">${esc(apSum(ex))}</span>${ex.notes ? `<span class="small apnote">${esc(ex.notes.length > 110 ? ex.notes.slice(0, 110) + '…' : ex.notes)}</span>` : ''}</div>
            ${dup ? `<span class="chip apin">Já está em ${esc(tl)}</span>` : `<button type="button" class="btn sm aptraz" data-act="ap-ex" data-v="${k}:${i}">Trazer → ${esc(tl)}</button>`}</li>`; }).join('')}</ul></section>`; }).join('')
      : `<p class="small muted">Esta ficha ainda não tem exercícios.</p>`}`;
}
function apCargas(s){
  const d = s.days[state.editDay], ids = [...new Set(d.ex.flatMap(e => e.items))];
  if (!ids.length) return `<p class="small muted">Adicione exercícios ao dia para ver as últimas cargas de ${esc(s.name.split(' ')[0])} em cada um.</p>`;
  const best = prHistory(s).best;
  const last = id => { for (let i = s.logs.length - 1; i >= 0; i--){ const l = s.logs[i]; for (const e of l.entries){ const pi = e.items.indexOf(id); if (pi > -1){ const w = workKg({entry: e, pi}); if (w.length) return {l, w, pl: plE(e, pi)}; } } } return null; };
  return `<ul class="apload">${ids.map(id => { const r = last(id), b = best[id];
    return `<li><b>${esc(lib(id).name)}</b>${r ? `<span>Último (${esc(ddmm(r.l.date))}): <b>${wTxt(r.w, r.pl)}</b></span>` : '<span class="muted">Ainda sem registro de carga</span>'}${b ? `<span class="small muted">Recorde: ${ldV(b.kg, b.pl)}${b.reps ? ' × ' + b.reps : ''}</span>` : ''}</li>`; }).join('')}</ul>
    <button type="button" class="linkbtn" data-act="p-track" data-v="${s.id}">Ver todas as cargas</button>`;
}
function apoioHTML(s){
  const tab = state.apoioTab || 'treinos';
  const open = state.apoioOpen !== undefined ? state.apoioOpen : matchMedia('(min-width:1100px)').matches;
  const un = typeof asmFor === 'function' ? asmFor(s).filter(a => !a.seen_at).length : 0;
  const tabs = [['treinos', 'Treinos'], ['cargas', 'Cargas'], ['anam', 'Anamnese'], ['fb', 'Feedback']];
  return `<details class="card apoio" ${open ? 'open' : ''}><summary data-act="apoio-tog"><span class="vsum"><b>Painel de apoio</b><small>Treinos antigos, outros alunos, cargas, anamnese e feedbacks</small></span></summary>
    <div class="aptabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-act="ap-tab" data-v="${k}" aria-selected="${tab === k}">${l}${k === 'anam' && un ? ' <span class="apdot" aria-label="novo"></span>' : ''}</button>`).join('')}</div>
    <div class="apbody">${tab === 'cargas' ? apCargas(s) : tab === 'anam' ? (typeof asmView === 'function' ? asmView(s, true) : '') : tab === 'fb' ? fbTab(s) : apTreinos(s)}</div></details>`;
}


/* ---------- perfil do aluno (resumo para o personal) ---------- */
function profPeso(s, x){
  const f = asmFor(s).filter(a => a.kind === 'fotos' && a.data && a.data.answers && a.data.answers.peso), l = f[f.length - 1];
  return l ? {v: l.data.answers.peso, d: l.created_at} : (x.peso ? {v: x.peso, d: null} : null);
}
// ficha do aluno para LER no perfil (sem abrir a edição); "Editar ficha" abre a edição no mesmo dia
function profView(embed){
  const s = stu(); if (!s) return '';
  if (embed){ const h = profView(); const i = h.indexOf('<div class="pfgrid">'), j = h.lastIndexOf('</main>'); return i < 0 ? '' : `<section class="pfemb"><p class="eyebrow pfembh">Anamnese e perfil</p>${h.slice(i, j)}</section>`; }
  const all = asmFor(s), an = all.filter(a => a.kind === 'anamnese'), last = an[an.length - 1], x = last ? (last.data.answers || {}) : {};
  asmSeen(all);
  const ag = age(x.nasc), peso = profPeso(s, x), bmi = imc(x.altura, peso ? peso.v : x.peso);
  const f = freqStats(s), lastLog = s.logs[s.logs.length - 1];
  const kv = (l, v, sub) => v ? `<div class="pfkv"><small>${l}</small><b>${esc(v)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>` : '';
  const num = (l, v, sub) => `<div class="pfnum"><small>${l}</small><b>${v ? esc(v) : '—'}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
  const unit = (v, u) => { const t = String(v || '').trim(); return t && /^[\d.,]+$/.test(t) ? t + ' ' + u : t; };
  const Q = k => ALLQ().find(q => q.k === k);
  const health = ['pato', 'cir', 'dor', 'ergo', 'med'].map(Q).filter(q => x[q.k] && !NEG.test(String(x[q.k])));
  const ph = all.filter(a => (a.photos || []).length), lp = ph[ph.length - 1];
  if (lp) asmUrls(lp.photos.map(p => p.path).filter(Boolean));
  const nasc = x.nasc ? ansTxt({type: 'date'}, x.nasc) : '';
  const fb = (s.fbLog || [])[ (s.fbLog || []).length - 1 ];
  const noAnam = !last ? `<section class="card pfcard pfwide"><p class="eyebrow">Anamnese</p><p>${s.anam === 'ok' ? 'Marcada como respondida no Google Forms, mas as respostas ainda não estão no app.' : 'Ainda não há anamnese de ' + esc(s.name.split(' ')[0]) + '.'} Você pode passar as respostas para cá: dá para colar a linha da planilha do Forms.</p><button type="button" class="btn sm" data-act="anf-manual" data-v="${s.id}">Preencher anamnese manualmente</button></section>` : '';
  return `<main class="wrap pfv">
    <button class="back" type="button" data-act="p-back">← Alunos</button>
    <section class="pfhead"><div class="pfid"><p class="eyebrow">${esc(s.protocol || 'Sem protocolo')}${s.plan ? ' · ' + planLbl(s) : ''}</p><h2 class="serif">${esc(s.name)}</h2>
      <div class="pfchips">${dueChip(s)}${nextChip(s)}${asmChip(s)}${anamOk(s) ? '' : '<span class="abadge anam">Anamnese pendente</span>'}${ag ? `<span class="chip">${ag} anos</span>` : ''}</div></div>
      <div class="pfacts"><button class="btn sm" type="button" data-act="p-edit" data-v="${s.id}">Editar ficha</button><button class="btn sm quiet" type="button" data-act="p-track" data-v="${s.id}">Acompanhar</button><button class="btn sm ghost" type="button" data-act="p-anam" data-v="${s.id}">Anamnese completa</button><button class="btn sm ghost" type="button" data-act="p-open" data-v="${s.id}">Ver como aluno</button></div></section>
    <div class="pfgrid">
      ${noAnam}
      ${last ? `<section class="card pfcard"><p class="eyebrow">Dados</p><div class="pfnums">${num('Idade', ag ? ag + ' anos' : '', nasc)}${num('Altura', unit(x.altura, 'm'))}${num('Peso', unit(peso && peso.v, 'kg'), peso && peso.d ? 'em ' + ddmm(peso.d) : 'na anamnese')}${num('IMC', bmi)}</div><div class="pfkvs">${kv('Treina', x.dias)}${kv('Tempo por treino', x.tempo)}${kv('Academia', x.academia)}</div></section>
      <section class="card pfcard"><p class="eyebrow">Objetivo</p><p class="pfbig">${esc(x.obj || s.focus || '—')}</p>${x.enfase || x.gosto ? `<div class="pfkvs">${kv('Ênfase', x.enfase)}${kv('Gosta / não gosta', x.gosto)}</div>` : ''}</section>
      <section class="card pfcard ${health.length ? 'pfwarn' : ''}"><p class="eyebrow">Saúde</p>${health.length ? health.map(q => `<div class="pfh"><span class="asmwarn">Atenção</span><b>${esc(q.l)}</b><p>${esc(x[q.k])}</p></div>`).join('') : '<p class="small muted">Nada relatado na anamnese (patologias, cirurgias, dores, ergogênicos e medicação).</p>'}</section>
      <section class="card pfcard"><p class="eyebrow">Rotina e hábitos</p><div class="pfkvs">${kv('Trabalho', x.trabalho)}${kv('No dia a dia', x.dia)}${kv('Esforço no trabalho', x.esforco)}${kv('Outras atividades', x.outra)}${kv('Água', x.agua)}${kv('Álcool', x.alcool)}${kv('Fumante', x.fuma)}${kv('Alimentação', x.dieta)}</div></section>` : ''}
      <section class="card pfcard"><p class="eyebrow">Treinos</p><div class="pfkvs">${kv('Nesta semana', f.week + ' de ' + f.plan)}${kv('No mês', String(f.month))}${kv('Sequência', f.streak + (f.streak === 1 ? ' semana' : ' semanas'))}${kv('Último treino', lastLog ? dateBR(lastLog.date) : 'Nenhum ainda')}${kv('Total registrado', s.logs.length + (s.logs.length === 1 ? ' treino' : ' treinos'))}${fb ? kv('Último feedback', ddmm(fb.d)) : ''}</div></section>
      <section class="card pfcard"><div class="pfcardh"><p class="eyebrow">Fotos de avaliação</p>${lp ? `<span class="small muted">${esc(dateBR(lp.created_at))}</span>` : ''}</div>
        ${lp ? `<div class="pfph" style="grid-template-columns:repeat(${posesFor([lp]).length},minmax(0,1fr))">${posesFor([lp]).map(([k, l]) => { const p = lp.photos.find(z => z.pose === k), src = p && phSrc(p); return p ? (src ? `<button type="button" class="phbtn" data-act="ph-zoom" data-src="${esc(src)}" aria-label="Ampliar ${l.toLowerCase()}"><img src="${esc(src)}" alt=""></button>` : '<span class="phload">Carregando</span>') : '<span class="phnone">—</span>'; }).join('')}</div>` : '<p class="small muted">Nenhuma foto ainda.</p>'}
        <div class="pfphacts"><button type="button" class="linkbtn" data-act="${lp ? 'p-anam' : 'ask-photos'}" data-v="${s.id}">${lp ? 'Ver e comparar todas' : 'Pedir fotos ao aluno'}</button><button type="button" class="linkbtn" data-act="anf-fotos-p" data-v="${s.id}">Adicionar fotos</button></div></section>
      <section class="card pfcard pfwide"><label class="privn">Anotações privadas <span class="hint">Só você vê.</span><textarea id="p-priv" data-sf="privNotes" rows="3" placeholder="Lesões, preferências, horários, combinados...">${esc(s.privNotes || '')}</textarea></label></section>
    </div>
  </main>`;
}
// painel lateral do editor: recolher e abrir (lembra a escolha)
function apCol(){ if (state.apCol === undefined){ try { state.apCol = localStorage.getItem('jau-apcol') === '1'; } catch(e){ state.apCol = false; } } return state.apCol; }


/* ---------- próxima ficha agendada ---------- */
const localISO = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const brISO = iso => iso ? String(iso).split('-').reverse().join('/') : '';
const addDaysISO = n => { const d = new Date(); d.setDate(d.getDate() + n); return localISO(d); };
function nextDue(s){ return !!(s && s.next && s.next.start && s.next.start <= localISO()); }
function applyNext(s){
  const n = s.next; if (!n) return;
  s.protos = s.protos || [];
  const name = s.protocol || 'Protocolo anterior';
  if (!s.protos.some(p => p.name === name && p.to === n.start)) s.protos.push({name, to: n.start, days: JSON.parse(JSON.stringify(s.days))});
  s.days = n.days; if (n.name) s.protocol = n.name; s.protoStart = n.start; delete s.next;
  if (state.editBase && state.editBase.sid === s.id) state.editBase = {sid: s.id, name: s.protocol, days: JSON.parse(JSON.stringify(s.days))};
  if (typeof dataVer !== 'undefined') dataVer++;
}
// troca automática no dia: o personal grava a troca; no app do aluno ela só vale na tela (o aluno não grava fichas)
function nextTick(){
  const cloudStu = typeof sb !== 'undefined' && !!sb && typeof isP === 'function' && !isP();
  let ch = false;
  (db.students || []).forEach(s => { if (nextDue(s)){ if (state.sid === s.id) state.edNext = false; applyNext(s); ch = true; } });
  if (ch && !cloudStu) save();
  return ch;
}
const NPX = new WeakMap();
function nextProxy(s){
  const c = NPX.get(s); if (c && c.n === s.next) return c.px;
  const px = new Proxy(s, {get(t, k){ if (k === 'days') return t.next.days; if (k === 'protocol') return t.next.name; if (k === '__real') return t; return t[k]; },
    set(t, k, v){ if (k === 'days') t.next.days = v; else if (k === 'protocol') t.next.name = v; else t[k] = v; return true; }});
  NPX.set(s, {px, n: s.next}); return px;
}
function nextChip(s){ return s.next && s.next.start ? `<span class="chip nxchip" title="Próxima ficha agendada">${ICON_CAL}Nova ficha ${esc(brISO(s.next.start).slice(0, 5))}</span>` : ''; }
function nextBar(s){
  const r = s.__real || s, on = !!(state.edNext && r.next);
  const seg = `<div class="nxseg" role="group" aria-label="Qual ficha editar">
    <button type="button" data-act="nx-mode" data-v="cur" aria-pressed="${!on}"><b>Ficha atual</b><small>${esc(r.protocol || 'Em uso pelo aluno')}</small></button>
    ${r.next ? `<button type="button" data-act="nx-mode" data-v="next" aria-pressed="${on}"><b>Próxima ficha</b><small>Entra em ${esc(brISO(r.next.start))}</small></button>`
      : `<button type="button" class="nxnew" data-act="nx-new">${ICON_CAL}<span><b>Agendar próxima ficha</b><small>Troca sozinha na data que você escolher</small></span></button>`}</div>`;
  if (!on) return seg;
  return seg + `<section class="card nxcard" aria-label="Próxima ficha">
    <p class="nxwarn">${ICON_CAL}<span>Você está editando a <b>próxima ficha</b>. ${esc(r.name.split(' ')[0])} continua com a atual até a data de início.</span></p>
    <div class="nxgrid"><label>Nome do protocolo<input id="nx-name" data-nx="name" value="${esc(r.next.name || '')}" autocomplete="off"></label>
      <label>Começa em<input id="nx-start" type="date" data-nx="start" min="${addDaysISO(1)}" value="${esc(r.next.start || '')}"></label></div>
    <p class="small muted">No dia ${esc(brISO(r.next.start))}, “${esc(r.protocol || 'a ficha atual')}” fica guardada nos protocolos anteriores (dá para comparar na aba Volume) e esta entra no lugar.</p>
    <div class="row nxacts"><button type="button" class="btn sm ghost" data-act="nx-now">Ativar agora</button><button type="button" class="linkbtn" data-act="nx-del">Cancelar agendamento</button></div></section>`;
}
// ficha nova: avisa na primeira vez de cada dia de treino, até o aluno fazer todos os dias da ficha nova
function isNewDay(st, k){
  if (!st || !st.protoStart || !k || !st.days || !st.days[k] || !(st.days[k].ex || []).length) return false;
  const dd = Math.floor((Date.now() - new Date(st.protoStart + 'T12:00:00')) / 864e5); if (dd < 0 || dd > 35) return false;
  return !(st.logs || []).some(l => l.day === k && !l.cardioOnly && localISO(new Date(l.date)) >= st.protoStart);
}
function newProtoMsg(st, k){
  if (!isNewDay(st, k)) return '';
  const d = st.days[k], home = state.stab === 'inicio';
  return `<section class="card npmsg"><span class="asmic">${ICON_CAL}</span><div><p class="eyebrow">${home ? 'Hoje tem treino novo' : 'Treino novo'}</p><h3>${esc(d.title || 'Treino')}</h3><p class="small muted">É a primeira vez deste treino na ficha nova${st.protocol ? ' (' + esc(st.protocol) + ')' : ''}. Confira os exercícios, as cargas de referência e os vídeos antes de começar.</p></div></section>`;
}

/* ---------- importar ficha em PDF ---------- */
let impFile = null, impCtl = null, pdfjsP = null;
function loadPdfJs(){
  if (pdfjsP) return pdfjsP;
  const base = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  const add = src => new Promise((res, rej) => { const el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(el); });
  pdfjsP = add(base + 'pdf.worker.min.js').then(() => add(base + 'pdf.min.js')).then(() => { if (!window.pdfjsLib) throw new Error('pdfjs'); return window.pdfjsLib; })
    .catch(e => { pdfjsP = null; throw e; });
  return pdfjsP;
}
async function pdfText(file){
  const lib = await loadPdfJs();
  const doc = await lib.getDocument({data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, disableFontFace: true}).promise;
  const pages = [];
  for (let p = 1; p <= doc.numPages; p++){
    const tc = await (await doc.getPage(p)).getTextContent();
    const rows = [];
    tc.items.forEach(it => { if (!it.str || !it.str.trim()) return; const x = it.transform[4], y = it.transform[5];
      let r = rows.find(r => Math.abs(r.y - y) < 3); if (!r){ r = {y, items: []}; rows.push(r); } r.items.push({x, w: it.width || 0, s: it.str}); });
    rows.sort((a, b) => b.y - a.y);
    const lines = rows.map(r => { r.items.sort((a, b) => a.x - b.x); let line = '', end = null;
      r.items.forEach(i => { if (end !== null){ const gap = i.x - end; line += gap > 18 ? '  |  ' : (gap > 1.5 ? ' ' : ''); } line += i.s; end = i.x + i.w; });
      return line.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    pages.push(`--- Página ${p} ---\n` + lines.join('\n'));
  }
  return pages.join('\n\n');
}
/* Leitura de ficha em PDF sem IA: usa a posição dos textos nas tabelas do modelo da Jau Training.
   pages = [{items: [{s, x, y, w}]}]  (x, y = canto esquerdo e topo do texto, y crescendo para baixo) */
const FP_DAYS = {segunda: 'seg', terca: 'ter', quarta: 'qua', quinta: 'qui', sexta: 'sex', sabado: 'sab', domingo: 'dom'};
const FP_KEEP = new Set(['rdl', 'vtom', 'w', 'y', 't', 'ii', 'iii', 'mmii', 'mmss', 'abs', 'trx', 'hiit']);
function fpNorm(t){ return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
function fpCase(t){
  const s = String(t || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const out = s.split(' ').map(w => FP_KEEP.has(fpNorm(w)) ? w.toUpperCase() : w).join(' ');
  return out.charAt(0).toUpperCase() + out.slice(1);
}
const fpCx = i => i.x + i.w / 2;
function fpLineStr(items){ // junta os pedaços da mesma linha: sem espaço quando estão colados (o Canva separa letras às vezes)
  let out = '', end = null;
  items.slice().sort((a, b) => a.x - b.x).forEach(i => { const t = i.s; if (end !== null){ const gap = i.x - end; out += gap > 2.5 ? ' ' : ''; } out += t; end = i.x + i.w; });
  return out.replace(/\s+/g, ' ').trim();
}
function fpLines(items){ // agrupa em linhas (mesma altura)
  const rows = [];
  items.slice().sort((a, b) => a.y - b.y || a.x - b.x).forEach(i => { const r = rows.find(r => Math.abs(r.y - i.y) < 4); if (r) r.items.push(i); else rows.push({y: i.y, items: [i]}); });
  return rows.map(r => ({y: r.y, items: r.items.sort((a, b) => a.x - b.x), s: fpLineStr(r.items)}));
}
const fpJoin = items => fpLines(items).map(l => l.s).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
function fpHeaders(items, names){
  const H = {};
  items.forEach(i => { const n = fpNorm(i.s); names.forEach(k => { if (n === k) (H[k] = H[k] || []).push(i); }); });
  return H;
}
function fpCleanTime(t){ // "20 seg a 30 seg" -> "20 a 30"
  return t.replace(/\b(seg|segundos?|s)\b\.?/gi, '').replace(/\s+/g, ' ').replace(/\s+a\s*$/, '').trim();
}
const FP_ISTIME = t => /\bseg|segundo|\d\s*s\b|\bmin\b/i.test(t);
function fpMethod(t, nItems, methods){
  const n = fpNorm(t).replace(/\s+/g, ' ');
  if (!n || n === '*' || n === '-') return nItems > 1 ? 'conjugado' : 'normal';
  if (/conjug|bi-?set|tri-?set/.test(n)) return 'conjugado';
  if (/pre-?ativ/.test(n)) return nItems > 1 ? 'conjugado' : 'normal';
  if (/drop/.test(n)) return 'dropset';
  if (/rest/.test(n)) return 'restpause';
  if (/cluster/.test(n)) return 'cluster';
  if (/piram/.test(n)) return 'piramide';
  if (/isometr/.test(n)) return 'isometria';
  const m = (methods || []).find(m => fpNorm(m.name) === n || fpNorm(m.id) === n);
  return m ? m.id : (nItems > 1 ? 'conjugado' : 'normal');
}
function fpRows(items, anchors){ // cada bloco de texto de uma coluna vai para a linha da tabela (âncora = coluna SÉRIES) mais perto
  const rows = anchors.map(a => ({a, items: []}));
  const byCol = {};
  items.forEach(i => { if (!anchors.includes(i)) (byCol[i.c] = byCol[i.c] || []).push(i); });
  Object.values(byCol).forEach(list => {
    const lines = fpLines(list), blocks = [];
    lines.forEach(l => { const b = blocks[blocks.length - 1]; if (b && l.y - b.last < 34) { b.lines.push(l); b.last = l.y; } else blocks.push({lines: [l], last: l.y}); });
    blocks.forEach(b => { const cy = (b.lines[0].y + b.last) / 2; let best = null, bd = 1e9;
      rows.forEach(r => { const d = Math.abs(r.a.y - cy); if (d < bd){ bd = d; best = r; } });
      if (best && bd < 200) b.lines.forEach(l => best.items.push(...l.items)); });
  });
  return rows;
}
function fpWorkout(page, H){
  const h = k => H[k][0], hx = k => fpCx(h(k));
  const top = h('exercicio').y + 8, items = page.items.filter(i => i.y > top);
  const intC = hx('intervalo');
  const cols = ['metodo', 'series', 'repeticoes', 'intervalo'];
  const col = i => { if (H.observacoes && i.x >= intC + 40) return 'obs';
    let b = null, bd = 1e9; ['exercicio', ...cols].forEach(c => { const d = Math.abs(fpCx(i) - hx(c)); if (d < bd){ bd = d; b = c; } }); return b === 'exercicio' ? 'nome' : b; };
  const tagged = items.map(i => Object.assign({}, i, {c: col(i)}));
  const anchors = tagged.filter(i => i.c === 'series' && /^\d+\s*x/i.test(i.s.trim()));
  return fpRows(tagged, anchors).map(r => {
    const by = c => r.items.filter(i => i.c === c);
    const nome = fpJoin(by('nome'));
    const repLines = fpLines(by('repeticoes')).map(l => l.s);
    return {nome, metodo: fpJoin(by('metodo')), series: r.a.s.trim(), reps: repLines, intervalo: fpJoin(by('intervalo')), obs: fpJoin(by('obs'))};
  }).filter(r => r.nome);
}
function fpMobTables(page, H){
  const exs = (H.exercicio || []).slice().sort((a, b) => a.x - b.x);
  return exs.map((eh, ti) => {
    const left = eh.x - 150, right = ti + 1 < exs.length ? exs[ti + 1].x - 150 : 1e9;
    const inT = i => i.x >= left && i.x < right;
    const ser = (H.series || []).find(s => inT(s) && Math.abs(s.y - eh.y) < 6), rep = (H.reps || H.repeticoes || []).find(s => inT(s) && Math.abs(s.y - eh.y) < 6);
    if (!ser || !rep) return null;
    const label = page.items.filter(i => inT(i) && i.y < eh.y - 4 && i.y > eh.y - 140 && /[a-z]/i.test(i.s)).sort((a, b) => b.y - a.y)[0];
    const items = page.items.filter(i => inT(i) && i.y > eh.y + 8).map(i => Object.assign({}, i, {c: i.x < ser.x - 10 ? 'nome' : (Math.abs(fpCx(i) - fpCx(ser)) < Math.abs(fpCx(i) - fpCx(rep)) ? 'series' : 'reps')}));
    const anchors = items.filter(i => i.c === 'series' && /^\d+\s*x/i.test(i.s.trim()));
    const list = fpRows(items, anchors).map(r => ({nome: fpJoin(r.items.filter(i => i.c === 'nome')), series: r.a.s.trim(), reps: fpJoin(r.items.filter(i => i.c === 'reps'))})).filter(r => r.nome);
    return {label: label ? label.s.trim() : '', list};
  }).filter(t => t && t.list.length);
}
function fpSeriesFromRow(r, nItems){
  const n = Math.max(1, ...(r.series.match(/\d+/g) || ['3']).map(Number));
  let groups = [];
  const lines = r.reps.filter(Boolean);
  if (lines.length && lines.every(l => /^\d+\s*x\s+\S/i.test(l))) groups = lines.map(l => { const m = l.match(/^(\d+)\s*x\s+(.+)$/i); return {n: +m[1], t: m[2]}; });
  else { const t = lines.join(' ').replace(/\s+/g, ' ').trim(); const m = t.match(/^(\d+)\s*x\s+(.+)$/i); groups = [{n: m ? +m[1] : n, t: m ? m[2] : (t || '10 a 12')}]; }
  // medida por exercício (tempo quando a meta tem "seg")
  const meas = Array.from({length: nItems}, (_, k) => groups.some(g => FP_ISTIME((g.t.split(/\s*\+\s*/)[k] || g.t.split(/\s*\+\s*/)[0] || ''))) ? 'tempo' : 'reps');
  const clean = t => t.split(/\s*\+\s*/).map((p, k) => meas[k] === 'tempo' ? fpCleanTime(p) : p.trim()).join(' + ');
  const series = [];
  groups.forEach(g => { for (let i = 0; i < g.n; i++) series.push({tipo: 'trab', reps: clean(g.t)}); });
  return {series, meas};
}
function parseFicha(pages, fileName, methods){
  const out = {aluno: '', protocolo: '', foco: '', cardio: '', organizacao: 'dias', dias: {}};
  Object.values(FP_DAYS).forEach(k => out.dias[k] = {titulo: '', exercicios: [], cardios: [], mob: []});
  const fn = String(fileName || '').replace(/\.pdf$/i, '').replace(/_/g, ' ');
  const pm = fn.match(/protocolo\s*(\d+)/i); if (pm) out.protocolo = 'Protocolo ' + pm[1];
  const nm = fn.split(/\s+-\s+/); if (nm.length > 1) out.aluno = nm.slice(1).join(' - ').trim();
  const schedTitles = {}, mobTables = [];
  let seqIdx = 0;
  pages.forEach(page => {
    const lines = fpLines(page.items);
    // nome do aluno, foco e cardio
    lines.forEach((l, i) => {
      const n = fpNorm(l.s);
      if (/^bem-?vind[ao]/.test(n) && lines[i + 1] && !out._nameFromPdf){ out.aluno = lines[i + 1].s; out._nameFromPdf = true; }
      if (/^neste protocolo nosso foco/.test(n) && !out.foco){ const f = []; for (let j = i + 1; j < lines.length && !/^cref|^orienta/.test(fpNorm(lines[j].s)); j++) f.push(lines[j].s.replace(/;$/, '')); out.foco = f.join('; '); }
      if (/^orientacoes de cardio/.test(n) && !out.cardio){ const f = []; for (let j = i + 1; j < lines.length && !/^neste protocolo|^cref/.test(fpNorm(lines[j].s)); j++) f.push(lines[j].s); out.cardio = f.join(' '); }
    });
    const H = fpHeaders(page.items, ['exercicio', 'metodo', 'series', 'repeticoes', 'intervalo', 'observacoes', 'reps']);
    if (H.exercicio && H.metodo && H.series && H.repeticoes && H.intervalo){
      // página de treino: dia e título ficam acima do cabeçalho
      const hy = H.exercicio[0].y, above = lines.filter(l => l.y < hy - 4 && !/^cref/.test(fpNorm(l.s)));
      let key = null, title = '';
      above.forEach((l, i) => { const n = fpNorm(l.s).replace(/-?\s*feira/, '').trim();
        if (FP_DAYS[n]){ key = FP_DAYS[n]; title = above.slice(i + 1).map(x => x.s).join(' '); }
        const t = n.match(/^treino\s+([a-g])\b/); if (!key && t){ key = Object.values(FP_DAYS)['abcdefg'.indexOf(t[1])]; out.organizacao = 'sequencia'; title = above.slice(i + 1).map(x => x.s).join(' ') || l.s; } });
      if (!key){ key = Object.values(FP_DAYS)[seqIdx] || 'seg'; title = above.map(x => x.s).join(' '); }
      seqIdx++;
      const day = out.dias[key]; if (title) day.titulo = title;
      fpWorkout(page, H).forEach(r => {
        const names = r.nome.replace(/\s*\+\s*/g, ' + ').split(' + ').map(s => s.trim()).filter(Boolean);
        const {series, meas} = fpSeriesFromRow(r, names.length);
        let obs = r.obs;
        const wm = obs.match(/fazer\s+(?:uma|1)\s+s[ée]rie\s+de\s+aquecimento\s+com\s+(\d+)\s*(?:reps?|repeti[çc][õo]es)?\.?/i);
        if (wm){ series.unshift({tipo: 'aq', reps: wm[1]}); obs = obs.replace(wm[0], '').trim(); }
        day.exercicios.push({itens: names.map((n, k) => ({nome: fpCase(n), medida: meas[k]})), metodo: /drop\s+na\s+[úu]ltima/i.test(r.obs) && names.length === 1 ? 'dropset' : fpMethod(r.metodo, names.length, methods), metodoTxt: r.metodo,
          series, intervalo: r.intervalo.replace(/\s+/g, ' '), obs: obs.replace(/\s+/g, ' ').trim(), dropUltima: /drop\s+na\s+[úu]ltima/i.test(r.obs)});
      });
    } else if (H.exercicio && H.series && (H.reps || H.repeticoes) && !H.metodo){
      fpMobTables(page, H).forEach(t => mobTables.push(t));
    } else {
      // quadro da semana: dia em cima, treino embaixo
      const heads = page.items.filter(i => { const n = fpNorm(i.s).replace(/-$/, ''); return FP_DAYS[n]; });
      heads.forEach(hd => { const k = FP_DAYS[fpNorm(hd.s).replace(/-$/, '')];
        const below = page.items.filter(i => i !== hd && i.y > hd.y + 40 && i.y < hd.y + 320 && Math.abs(fpCx(i) - fpCx(hd)) < 90 && !/^feira$/i.test(i.s.trim()) && !FP_DAYS[fpNorm(i.s).replace(/-$/, '')]);
        const t = fpJoin(below); if (t && !/^(neste|orienta)/i.test(fpNorm(t))) schedTitles[k] = t; });
    }
  });
  Object.keys(schedTitles).forEach(k => { if (!out.dias[k].titulo) out.dias[k].titulo = schedTitles[k]; });
  // mobilidade: tabela "INFERIORES" vai para os dias de inferiores, "SUPERIORES" para os de superiores
  const INF = /inferior|glute|gluteo|posterior|perna|quadr|mmii/, SUP = /superior|costa|ombro|peit|bicep|tricep|braco|dorsal|mmss/;
  mobTables.forEach(t => {
    const lab = fpNorm(t.label), dk = FP_DAYS[lab.replace(/-?\s*feira/, '').trim()];
    const targets = Object.keys(out.dias).filter(k => { const d = out.dias[k]; if (!d.exercicios.length) return false;
      if (dk) return k === dk; const tt = fpNorm(d.titulo);
      if (INF.test(lab)) return INF.test(tt) && !(SUP.test(tt) && !INF.test(tt)); if (SUP.test(lab)) return SUP.test(tt); return true; });
    targets.forEach(k => t.list.forEach(m => {
      const reps = m.reps.replace(/\s+/g, ' ').trim(), tempo = FP_ISTIME(reps) && /^\d+(\s*a\s*\d+)?\s*(seg|s)\.?$/i.test(reps);
      out.dias[k].mob.push({nome: fpCase(m.nome), series: (m.series.match(/\d+/) || ['1'])[0], reps: tempo ? fpCleanTime(reps) : reps, medida: tempo ? 'tempo' : 'reps'}); }));
  });
  delete out._nameFromPdf;
  return out;
}

const STOP = new Set(['com', 'de', 'da', 'do', 'das', 'dos', 'na', 'no', 'em', 'e', 'a', 'o', 'para', 'p']);
const toks = n => new Set(norm(n).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(t => t && !STOP.has(t)));
function fuzzyLib(name){
  const a = toks(name); let best = null, bs = 0;
  db.library.forEach(l => { const b = toks(l.name); let inter = 0; a.forEach(t => { if (b.has(t)) inter++; }); const sc = inter / (a.size + b.size - inter || 1); if (sc > bs){ bs = sc; best = l.id; } });
  return bs >= 0.75 ? best : null;
}
const str = v => typeof v === 'string' ? v.trim() : (v == null ? '' : String(v));
function normalizeImport(raw){
  raw = raw && typeof raw === 'object' ? raw : {};
  const out = {aluno: str(raw.aluno), protocolo: str(raw.protocolo), foco: str(raw.foco), cardio: str(raw.cardio), org: raw.organizacao === 'sequencia' ? 'seq' : 'fixo', dias: {}};
  DAYS.forEach(x => { const d = (raw.dias || {})[x.k] || {};
    out.dias[x.k] = {titulo: str(d.titulo), exercicios: (Array.isArray(d.exercicios) ? d.exercicios : []).map(ex => {
      ex = ex || {};
      const itens = (Array.isArray(ex.itens) ? ex.itens : []).filter(i => i && str(i.nome)).map(i => {
        const lid = db.library.some(l => l.id === i.lib) ? i.lib : null, mus = i.musculos || {};
        return {nome: str(i.nome), meas: i.medida === 'tempo' ? 'tempo' : 'reps', choice: lid || libMatch(i.nome, 'musc') || '__new',
          prim: (Array.isArray(mus.principais) ? mus.principais : []).filter(k => MNAME[k]), sec: (Array.isArray(mus.auxiliares) ? mus.auxiliares : []).filter(k => MNAME[k])}; });
      if (!itens.length) return null;
      let series = (Array.isArray(ex.series) ? ex.series : []).map(sr => ({type: ['aq', 'prep', 'trab'].includes(sr && sr.tipo) ? sr.tipo : 'trab', reps: str(sr && sr.reps) || '10 a 12'}));
      if (!series.length) series = [1, 2, 3].map(() => ({type: 'trab', reps: '10 a 12'}));
      let metodo = db.methods.some(m => m.id === ex.metodo) ? ex.metodo : 'normal';
      if (itens.length > 1 && metodo === 'normal') metodo = 'conjugado';
      return {itens, metodo, series, intervalo: str(ex.intervalo) || '1:30 a 2:00', obs: str(ex.obs), drop: !!ex.dropUltima};
    }).filter(Boolean), cardios: (Array.isArray(d.cardios) ? d.cardios : []).map(c => ({mod: str(c && c.modalidade), dur: str(c && c.duracao), int: str(c && c.intensidade), when: ['antes', 'depois', 'separado', 'livre'].includes(c && c.quando) ? c.quando : 'livre', obs: str(c && c.obs)})).filter(c => c.mod || c.dur || c.obs), mob: (Array.isArray(d.mob) ? d.mob : []).filter(m => m && str(m.nome)).map(m => ({nome: str(m.nome), sets: str(m.series) || '1', reps: str(m.reps), meas: m.medida === 'tempo' ? 'tempo' : 'reps', choice: libMatch(m.nome, 'mob') || '__new'}))}; });
  return out;
}
async function pdfPages(file){
  const lib = await loadPdfJs();
  const doc = await lib.getDocument({data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, disableFontFace: true}).promise;
  const pages = [];
  for (let p = 1; p <= doc.numPages; p++){
    const pg = await doc.getPage(p), vp = pg.getViewport({scale: 1}), tc = await pg.getTextContent();
    pages.push({items: tc.items.filter(i => i.str && i.str.trim()).map(i => ({s: i.str, x: i.transform[4], y: vp.height - i.transform[5], w: i.width || 0}))});
  }
  return pages;
}
function libMatch(name, cat){
  const n = norm(name), pool = db.library.filter(l => !cat || catOf(l) === cat || catOf(l) === 'elas');
  const ex = pool.find(l => norm(l.name) === n) || db.library.find(l => norm(l.name) === n); if (ex) return ex.id;
  const a = toks(name); let best = null, bs = 0;
  pool.forEach(l => { const b = toks(l.name); let inter = 0; a.forEach(t => { if (b.has(t)) inter++; }); const sc = inter / (a.size + b.size - inter || 1); if (sc > bs){ bs = sc; best = l.id; } });
  return bs >= 0.75 ? best : (cat === 'mob' ? null : fuzzyLib(name));
}
async function runImport(){
  const im = state.imp; if (!im || !impFile) return;
  im.fileName = impFile.name; im.stage = 'reading'; render(); top();
  let pages = null;
  try { pages = await pdfPages(impFile); }
  catch(e){ im.stage = 'error'; im.err = navigator.onLine === false ? 'Sem internet. O leitor de PDF precisa de conexão na primeira vez.' : 'Não consegui abrir esse arquivo. Confira se é o PDF da ficha e tente de novo.'; render(); return; }
  if (state.imp !== im) return;
  const chars = pages.reduce((a, p) => a + p.items.reduce((b, i) => b + i.s.trim().length, 0), 0);
  if (chars < 60){ im.stage = 'error'; im.err = 'Esse PDF parece ser uma imagem (foto ou escaneado), sem texto para ler. Exporte a ficha do Canva como PDF normal e tente de novo.'; render(); return; }
  let raw = null;
  try { raw = parseFicha(pages, impFile.name, db.methods); } catch(e){ console.error('import', e); raw = null; }
  im.data = normalizeImport(raw);
  const n = DAYS.reduce((a, x) => a + im.data.dias[x.k].exercicios.length, 0);
  if (!n){ im.stage = 'error'; im.err = 'Não reconheci as tabelas de treino nesse PDF. A leitura funciona com o modelo de ficha da Jau Training (colunas Exercício, Método, Séries, Repetições, Intervalo e Observações).'; render(); return; }
  im.useObs = true; im.stage = 'review'; render(); top();
}
function seriesSummary(ex){
  const g = []; ex.series.forEach(x => { const last = g[g.length - 1]; if (last && last.type === x.type && last.r === x.reps) last.n++; else g.push({type: x.type, n: 1, r: x.reps}); });
  return g.map(x => `<span class="rg">${dot(x.type)}${x.n}× ${esc(x.r)}</span>`).join('');
}
function importView(){
  const im = state.imp, L = k => String.fromCharCode(65 + k);
  const back = '<button class="back" type="button" data-act="imp-cancel">← Voltar</button>';
  const head = '<div class="sectionhead"><div><p class="eyebrow">Importar ficha</p><h2>Do PDF para o app</h2></div></div>';
  if (im.stage === 'pick') return `<main class="wrap v-narrow">${back}${head}
    <p class="note">Envie a ficha em PDF do Canva, no seu modelo de sempre. O app lê o arquivo aqui mesmo, sem IA e sem custo: monta os dias, exercícios, séries, métodos, aquecimento e mobilidade e liga cada exercício à sua biblioteca. Você confere tudo antes de salvar.</p>
    <section class="card form">
      <label>Arquivo PDF<input id="imp-file" type="file" accept="application/pdf,.pdf"></label>
      ${impFile ? `<span class="small muted">Selecionado: ${esc(impFile.name)}</span>` : ''}
      <label>Importar para<select id="imp-target" data-change="imptarget"><option value="new" ${im.target === 'new' ? 'selected' : ''}>Novo aluno (nome vem do PDF)</option>${db.students.map(x => `<option value="${x.id}" ${im.target === x.id ? 'selected' : ''}>${esc(x.name)} (substitui a ficha atual)</option>`).join('')}</select></label>
      <button class="btn" type="button" data-act="imp-go" ${impFile ? '' : 'disabled'}>Ler PDF e montar ficha</button>
    </section></main>`;
  if (im.stage === 'reading' || im.stage === 'thinking') return `<main class="wrap v-narrow">${head}
    <section class="card impwait"><span class="spin" aria-hidden="true"></span><b>Lendo o PDF…</b>
      <p class="small muted">${esc(im.fileName || '')}</p>
      ${im.stage === 'thinking' ? '<button class="btn sm quiet" type="button" data-act="imp-stop">Parar</button>' : ''}</section></main>`;
  if (im.stage === 'error') return `<main class="wrap v-narrow">${back}${head}<section class="card"><b>Não deu certo</b><p class="small" style="margin-top:6px">${esc(im.err)}</p>
    <div class="row" style="margin-top:12px"><button class="btn sm" type="button" data-act="imp-retry">Tentar de novo</button><button class="btn sm quiet" type="button" data-act="imp-cancel">Voltar</button></div></section></main>`;
  const d = im.data, tgt = db.students.find(x => x.id === im.target);
  let nEx = 0, nNew = 0, nDays = 0;
  DAYS.forEach(x => { const ex = d.dias[x.k].exercicios; if (ex.length) nDays++; nEx += ex.length; ex.forEach(e => e.itens.forEach(i => { if (i.choice === '__new') nNew++; })); });
  const libOpts = it => `<option value="__new" ${it.choice === '__new' ? 'selected' : ''}>+ Criar novo: ${esc(it.nome)}</option>` + db.library.slice().sort((a, b) => a.name.localeCompare(b.name, 'pt')).map(l => `<option value="${l.id}" ${it.choice === l.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('');
  return `<main class="wrap v-narrow">${back}
    <div class="sectionhead"><div><p class="eyebrow">Confira antes de salvar</p><h2>Ficha importada</h2></div><span class="muted small">${esc(im.fileName || '')}</span></div>
    <p class="note">Confira principalmente o campo abaixo de cada nome: é o exercício da sua biblioteca ligado ao que está no PDF. Os marcados como "Criar novo" entram na biblioteca; depois é só completar músculos e vídeo por lá. Tudo pode ser editado na ficha depois.</p>
    <label class="impobs"><input type="checkbox" id="imp-useobs" data-impobs="1" ${im.useObs !== false ? 'checked' : ''}> Usar as observações do PDF como observação do personal em cada exercício</label>
    <section class="card form">
      ${tgt ? `<p class="small"><b>Destino:</b> ${esc(tgt.name)}. A ficha atual será substituída; o histórico de cargas continua salvo.</p>` : `<label>Nome do aluno<input id="imp-aluno" data-imp="aluno" value="${esc(d.aluno)}" placeholder="Nome do aluno"></label>`}
      <div class="grid4" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))"><label>Protocolo<input id="imp-proto" data-imp="protocolo" value="${esc(d.protocolo)}"></label><label>Foco<input id="imp-foco" data-imp="foco" value="${esc(d.foco)}"></label></div>
      <label>Orientações de cardio<input id="imp-cardio" data-imp="cardio" value="${esc(d.cardio)}"></label>
    </section>
    <p class="impsum"><b>${nDays}</b> dias com treino · <b>${nEx}</b> exercícios · <b>${nNew}</b> ${nNew === 1 ? 'novo' : 'novos'} na biblioteca</p>
    ${DAYS.map(x => { const day = d.dias[x.k]; return `<section class="card impday">
      <div class="impdh"><span class="chip"><b>${x.l}</b></span><input id="imp-dt-${x.k}" data-impday="${x.k}" value="${esc(day.titulo)}" placeholder="Título do dia (ou vazio)" aria-label="Título de ${x.f}"></div>
      ${(day.mob || []).length ? `<div class="impmob"><p class="eyebrow">Mobilidade · ${day.mob.length}</p>${day.mob.map((m, mi) => `<div class="impit"><span class="pdfn">${esc(m.nome)} <small class="muted">${esc(m.sets)}× ${esc(m.reps)}${m.meas === 'tempo' ? ' s' : ''}</small></span>
          <select id="imp-m-${x.k}-${mi}" data-impmob="${x.k}|${mi}" class="${m.choice === '__new' ? 'isnew' : ''}" aria-label="Mobilidade da biblioteca para ${esc(m.nome)}">${libOpts(m)}</select></div>`).join('')}</div>` : ''}
      ${(day.cardios || []).length ? `<p class="impcd">${ICON_HEART}<span>Cardio: ${esc(day.cardios.map(cardioTxt).join(' · '))}</span></p>` : ''}
      ${day.exercicios.length ? day.exercicios.map((ex, ei) => `<div class="impex"><span class="num">${ei + 1}</span><div class="impb ${ex.itens.length > 1 ? 'conjgrp' : ''}">
          ${ex.itens.map((it, ii) => `<div class="impit"><span class="pdfn">${ex.itens.length > 1 ? `<span class="ab">${L(ii)}</span>` : ''}${esc(it.nome)}</span>
            <select id="imp-l-${x.k}-${ei}-${ii}" data-implib="${x.k}|${ei}|${ii}" class="${it.choice === '__new' ? 'isnew' : ''}" aria-label="Exercício da biblioteca para ${esc(it.nome)}">${libOpts(it)}</select></div>`).join('')}
          <div class="impmeta">${methPill(ex.metodo)}${ex.drop ? '<span class="sx">drop na última série</span>' : ''}<span class="rgs">${seriesSummary(ex)}</span><span class="sx">desc. ${esc(ex.intervalo)}</span></div></div>
        <button class="icon" type="button" data-act="imp-del" data-v="${x.k}|${ei}" aria-label="Remover exercício">✕</button></div>`).join('') : '<p class="small muted">Sem exercícios (descanso ou cardio).</p>'}
    </section>`; }).join('')}
    <div class="row"><button class="btn" type="button" data-act="imp-save">Importar ficha</button><button class="btn quiet" type="button" data-act="imp-cancel">Cancelar</button></div>
  </main>`;
}
function saveImport(){
  const im = state.imp, d = im.data, created = {}; let nNew = 0, nEx = 0;
  const days = {};
  DAYS.forEach(x => { const dd = d.dias[x.k];
    days[x.k] = {title: dd.titulo, cardio: (dd.cardios || []).map(c => Object.assign({}, c)), ex: dd.exercicios.map(ex => { nEx++;
      const items = ex.itens.map(it => {
        if (it.choice !== '__new' && db.library.some(l => l.id === it.choice)) return it.choice;
        const key = norm(it.nome); if (created[key]) return created[key];
        const l = newLibItem(it.nome); l.primary = it.prim.slice(); l.secondary = it.sec.filter(k => !it.prim.includes(k)); nNew++;
        created[key] = l.id; return l.id; });
      const series = ex.series.map(x2 => ({type: x2.type, reps: x2.reps}));
      if (ex.metodo === 'dropset'){ const w = series.map((x2, i) => x2.type === 'trab' ? i : -1).filter(i => i >= 0); if (w.length) series[w[w.length - 1]].m = true; }
      return {id: uid(), items, method: ex.metodo, meas: ex.itens.map(it => it.meas || 'reps'), series, rest: ex.intervalo, notes: im.useObs !== false ? ex.obs : '', alt: [], tecN: ex.metodo === 'dropset' ? 1 : undefined}; }),
      mob: (dd.mob || []).map(m => { let lid = m.choice !== '__new' && db.library.some(l => l.id === m.choice) ? m.choice : null;
        if (!lid){ const key = norm(m.nome); lid = created[key]; if (!lid){ const l = newLibItem(m.nome); l.cat = 'mob'; created[key] = l.id; lid = l.id; nNew++; } }
        return {id: uid(), lib: lid, sets: m.sets, reps: m.reps, meas: m.meas}; })}; });
  let st = db.students.find(x => x.id === im.target);
  if (st){ st.days = days; st.schedule = d.org; if (d.protocolo) st.protocol = d.protocolo; if (d.foco) st.focus = d.foco; if (d.cardio) st.cardio = d.cardio; }
  else { st = {id: uid(), name: d.aluno || 'Aluno importado', protocol: d.protocolo || 'Protocolo 1', focus: d.foco, cardio: d.cardio, privNotes: '', schedule: d.org, days, logs: [], last: null}; db.students.push(st); }
  state.sid = st.id; state.pview = 'edit'; state.editDay = (DAYS.find(x => days[x.k].ex.length) || DAYS[0]).k; state.imp = null; impFile = null; state.copy = null;
  save(); render(); top();
  toast(`Ficha importada: ${nEx} exercícios${nNew ? `, ${nNew} ${nNew === 1 ? 'novo' : 'novos'} na biblioteca` : ''}. Confira e ajuste o que precisar.`);
}

/* ---------- histórico de cargas / referência ---------- */
function refFor(st, libId){
  const logs = st.logs.slice().sort((a, b) => a.date < b.date ? 1 : -1);
  for (const l of logs) for (const e of l.entries){ const pi = e.items.indexOf(libId);
    if (pi > -1 && e.sets.some(x => x.parts[pi] && (x.parts[pi].kg || x.parts[pi].reps))) return {log: l, entry: e, pi}; }
  return null;
}
function typeOrd(ex, si){ const t = stypeOf(ex, si); let n = 0; for (let i = 0; i < si; i++) if (stypeOf(ex, i) === t) n++; return n; }
function refPart(ref, type, ord){
  if (!ref) return null;
  const same = ref.entry.sets.filter(x => (x.type || 'trab') === type);
  const x = same[ord] || same[same.length - 1]; return x ? x.parts[ref.pi] : null;
}
function workKg(ref){ return ref.entry.sets.filter(x => (x.type || 'trab') === 'trab').map(x => x.parts[ref.pi] && partV(ref.entry, ref.pi, x.parts[ref.pi])).filter(Boolean); }
const wTxt = (w, pl) => pl ? w.map(plShortV).join(' · ') + ' placas' : w.map(fmtKg).join(' · ') + ' kg';
function refLine(st, refs, conj){
  const ok = refs.filter(Boolean); if (!ok.length) return '';
  const txt = refs.map((r, k) => { if (!r) return ''; const w = workKg(r);
    const tm = r.entry.meas && r.entry.meas[r.pi] === 'tempo', rr = r.entry.sets.filter(x => (x.type || 'trab') === 'trab').map(x => x.parts[r.pi] && x.parts[r.pi].reps).filter(Boolean);
    if ((tm || nkE(r.entry, r.pi)) && !w.length) return (conj ? String.fromCharCode(65 + k) + ': ' : '') + (rr.length ? rr.join(' · ') + (tm ? ' s' : ' reps') : '—');
    return (conj ? String.fromCharCode(65 + k) + ': ' : '') + (w.length ? wTxt(w, plE(r.entry, r.pi)) : '—'); }).filter(Boolean).join(' | ');
  const r0 = ok[0], other = r0.log.protocol && st.protocol && r0.log.protocol !== st.protocol;
  return `<span class="last ${other ? 'ref' : ''}">${other ? 'Referência' : 'Último treino'}: ${esc(txt)} <small>(${ddmm(r0.log.date)}${other ? ' · ' + esc(r0.log.protocol) : ''})</small></span>`;
}
function editRef(id){
  const st = stu(); if (!st) return ''; const r = refFor(st, id); if (!r) return '<span class="refline none">Nunca fez este exercício</span>';
  const w = workKg(r), reps = r.entry.sets.filter(x => (x.type || 'trab') === 'trab').map(x => x.parts[r.pi] && x.parts[r.pi].reps).filter(Boolean);
  return `<span class="refline">Última vez: ${w.length ? wTxt(w, plE(r.entry, r.pi)) : '—'}${reps.length ? ' × ' + esc(reps[0]) + (r.entry.meas && r.entry.meas[r.pi] === 'tempo' ? ' s' : '') : ''} · ${ddmm(r.log.date)}${r.log.protocol ? ' · ' + esc(r.log.protocol) : ''}</span>`;
}
function pickRef(id){
  if (state.mode !== 'personal') return ''; const st = stu(); if (!st) return ''; const r = refFor(st, id); if (!r) return '';
  const w = workKg(r); return w.length ? ` · já fez: ${esc(ldV(Math.max(...w), plE(r.entry, r.pi)))} em ${ddmm(r.log.date)}` : '';
}
function loadIndex(s){
  const map = new Map();
  s.logs.forEach(l => l.entries.forEach(e => e.items.forEach(id => {
    const r = map.get(id) || {id, n: 0, last: null, protos: new Set()};
    r.n++; if (!r.last || l.date > r.last) r.last = l.date; if (l.protocol) r.protos.add(l.protocol); map.set(id, r); })));
  return map;
}
function loadsView(s){
  const map = loadIndex(s);
  if (!map.size) return `<div class="empty">Quando ${esc(s.name.split(' ')[0])} registrar cargas, o histórico de cada exercício fica salvo aqui, inclusive dos protocolos antigos.</div>`;
  const cur = new Set(); Object.values(s.days).forEach(d => d.ex.forEach(e => e.items.forEach(i => cur.add(i))));
  if (state.loadLib && map.has(state.loadLib)) return loadDetail(s, state.loadLib, cur);
  const best = prHistory(s).best;
  const rows = [...map.values()].sort((a, b) => a.last < b.last ? 1 : -1);
  return `<p class="note">Todo registro de carga fica salvo por exercício, mesmo depois de trocar a ficha. Quando um exercício volta para o treino, a última carga aparece como referência para o aluno e para você.</p>
    <input id="load-q" class="search" placeholder="Buscar exercício" autocomplete="off">
    <div class="loadlist" id="load-list">${rows.map(r => { const b = best[r.id];
      return `<button type="button" class="loadrow" data-act="load-open" data-v="${r.id}" data-name="${esc(norm(lib(r.id).name))}">
        <span class="nm">${esc(lib(r.id).name)}${cur.has(r.id) ? '<span class="curtag">Na ficha</span>' : ''}<small>${r.n} ${r.n === 1 ? 'sessão' : 'sessões'} · último ${ddmm(r.last)} · ${esc([...r.protos].join(', ') || '—')}</small></span>
        <span class="vl">${b ? ldV(b.kg, b.pl) : '—'}<small>recorde</small></span></button>`; }).join('')}</div>`;
}
function loadDetail(s, id, cur){
  const sess = [];
  s.logs.forEach(l => l.entries.forEach(e => { const pi = e.items.indexOf(id); if (pi > -1) sess.push({l, e, pi}); }));
  sess.sort((a, b) => a.l.date < b.l.date ? 1 : -1);
  const b = prHistory(s).best[id], r0 = sess[0], first = sess[sess.length - 1];
  const lastW = r0 ? workKg({entry: r0.e, pi: r0.pi}) : [];
  return `<button class="back" type="button" data-act="load-back">← Todos os exercícios</button>
    <section class="card evo-head">
      <div><p class="eyebrow">Histórico de cargas</p><h3 class="ldh">${esc(lib(id).name)}${cur.has(id) ? '<span class="curtag">Na ficha</span>' : ''}</h3></div>
      <div class="stats">
        <div class="stat"><span>Recorde</span><b>${b ? ldV(b.kg, b.pl) : '—'}</b></div>
        <div class="stat"><span>Última</span><b>${lastW.length ? ldV(Math.max(...lastW), r0 && plE(r0.e, r0.pi)) : '—'}</b></div>
        <div class="stat"><span>Sessões</span><b>${sess.length}</b></div>
      </div>
      <p class="small muted">Primeiro registro em ${dateBR(first.l.date, {day:'2-digit', month:'2-digit', year:'numeric'})}. Bolinhas: ${dot('aq')} aquecimento ${dot('prep')} preparatória ${dot('trab')} trabalho.</p>
      <button type="button" class="icon" data-act="load-chart" data-v="${id}" style="align-self:flex-start">Ver gráfico de evolução</button>
    </section>
    <section class="card"><div class="tablewrap"><table class="ltable"><thead><tr><th>Data</th><th>Protocolo</th><th>Séries (carga × reps)</th></tr></thead><tbody>
      ${sess.map(({l, e, pi}) => `<tr><td>${dateBR(l.date, {day:'2-digit', month:'2-digit', year:'2-digit'})}</td><td>${esc(l.protocol || '—')}</td><td><div class="lsets">${e.sets.map(x => { const p = x.parts[pi] || {}; return `<span>${dot(x.type || 'trab')}${nkE(e, pi) ? '' : (p.kg ? esc(plE(e, pi) ? plTxt(numKg(p.kg) || 0, p.ex) : fmtKg(numKg(p.kg))) : '–') + ' × '}${esc(p.reps || '–')}${e.meas && e.meas[pi] === 'tempo' ? ' s' : nkE(e, pi) ? ' reps' : ''}${esc(extraTxt(p, plE(e, pi) ? 'placas' : 'kg'))}</span>`; }).join('')}</div>${e.comment ? `<div class="cmt" style="margin-top:6px"><b>Observação</b>${esc(e.comment)}</div>` : ''}</td></tr>`).join('')}
    </tbody></table></div></section>`;
}

/* ---------- frequência ---------- */
const DAY_MS = 864e5;
function weekStart(d){ const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }
function dayKeyOf(d){ const x = new Date(d); return x.getFullYear() + '-' + (x.getMonth() + 1) + '-' + x.getDate(); }
function trainedDays(st){ const m = new Map(); st.logs.forEach(l => { if (l.cardioOnly) return; const k = dayKeyOf(l.date); if (!m.has(k)) m.set(k, new Date(l.date)); }); return [...m.values()].sort((a, b) => a - b); }
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const isSeq = st => !!st && st.schedule === 'seq';
const slotIdx = k => DAYS.findIndex(x => x.k === k);
const slotShort = (st, k) => isSeq(st) ? LETTERS[slotIdx(k)] : DAYS[slotIdx(k)].l;
const slotFull = (st, k) => isSeq(st) ? 'Treino ' + LETTERS[slotIdx(k)] : DAYS[slotIdx(k)].f;
function seqSlots(st){ return DAYS.filter(x => { const d = st.days[x.k]; return d && (d.ex.length || cardioList(d).length); }).map(x => x.k); }
function nextSlot(st){
  const sl = seqSlots(st); if (!sl.length) return 'seg';
  const last = st.logs.slice().sort((a, b) => a.date < b.date ? 1 : -1).find(l => sl.includes(l.day));
  return last ? sl[(sl.indexOf(last.day) + 1) % sl.length] : sl[0];
}
function splitChips(st){
  const ks = isSeq(st) ? seqSlots(st) : DAYS.map(x => x.k);
  return `<div class="split">${ks.map(k => `<span class="chip"><b>${slotShort(st, k)}</b>${esc(shortTitle(st.days[k] && st.days[k].title))}</span>`).join('')}</div>`;
}
function plannedPerWeek(st){
  if (isSeq(st)) return Math.max(1, Math.min(7, parseInt(st.perWeek) || seqSlots(st).length || 1));
  return DAYS.filter(d => st.days[d.k] && st.days[d.k].ex.length).length;
}
function freqStats(st){
  const days = trainedDays(st), now = new Date();
  const ws = weekStart(now), ms = new Date(now.getFullYear(), now.getMonth(), 1), t90 = new Date(now - 90 * DAY_MS);
  const since = s => days.filter(d => d >= s).length;
  const inWeek = w => days.filter(d => d >= w && d < new Date(+w + 7 * DAY_MS)).length;
  const plan = plannedPerWeek(st), target = Math.max(1, Math.min(3, plan));
  let w = new Date(ws); if (inWeek(w) < target) w = new Date(+w - 7 * DAY_MS);
  let streak = 0; while (inWeek(w) >= target){ streak++; w = new Date(+w - 7 * DAY_MS); }
  const weeks90 = 90 / 7;
  return {days, week: since(ws), month: since(ms), m3: since(t90), all: days.length, first: days[0], plan, target, streak,
    avg3: since(t90) / weeks90, weekDays: DAYS.map((x, i) => { const d = new Date(+ws + i * DAY_MS); return {l: x.l, date: d, on: days.some(t => dayKeyOf(t) === dayKeyOf(d)), today: dayKeyOf(d) === dayKeyOf(now), future: d > now}; })};
}
function freqMsg(f){
  const n = f.week, p = f.plan, t = n === 1 ? 'treino' : 'treinos';
  if (!p) return {h: 'Sua ficha ainda está sendo montada.', s: 'Assim que o personal liberar, seus treinos aparecem aqui.'};
  if (n === 0) return {h: 'Nenhum treino ainda essa semana.', s: 'Hoje é um ótimo dia pra começar. Bora?'};
  if (n >= p) return {h: `Semana completa: ${n} ${t}!`, s: 'Você fez tudo o que estava planejado. Orgulho demais!'};
  return {h: `Você fez ${n} ${t} essa semana. Continue assim!`, s: `${p - n === 1 ? 'Falta 1 treino' : 'Faltam ' + (p - n) + ' treinos'} para fechar a meta de ${p} na semana.`};
}
function weekStrip(st){
  const f = freqStats(st), m = freqMsg(f);
  return `<button type="button" class="wstrip" data-act="stab" data-v="perfil" aria-label="Ver frequência">
    <span class="wdots">${f.weekDays.map(d => `<span class="wd ${d.on ? 'on' : ''} ${d.today ? 'today' : ''}"><i>${d.on ? ICON_CHECK : ''}</i>${d.l[0]}</span>`).join('')}</span>
    <span class="wmsg"><b>${esc(m.h)}</b><span>${esc(m.s)}</span></span></button>`;
}

function pcover(st){
  const f = freqStats(st), parts = st.name.trim().split(/\s+/), ini = ((parts[0] || '')[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '');
  const p = planState(st), tipo = st.plan ? planLbl(st) : '';
  const desde = f.first ? new Date(f.first).toLocaleDateString('pt-BR', {month: 'short', year: 'numeric'}).replace('.', '').replace(' de ', ' ') : '';
  const ok = !p || p === 'ok' || p === 'breve';
  const sub = [tipo ? 'Plano ' + tipo.toLowerCase() : 'Aluno Jau Training', desde ? 'desde ' + desde : ''].filter(Boolean).join(' · ');
  return `<section class="card pcv"><div class="pcv-top" aria-hidden="true"></div><div class="pcv-body">
    <div class="pcv-row"><div class="pcv-av" aria-hidden="true">${esc(ini.toUpperCase())}</div><button type="button" class="pcv-cta" data-act="stab" data-v="evolucao">Ver evolução</button></div>
    <h2 class="pcv-name">${esc(st.name)}${ok ? '<svg class="pcv-ok" viewBox="0 0 24 24" role="img" aria-label="Aluno ativo"><path fill="#E0262B" d="M12 1.5l2.6 1.9 3.2-.2 1 3.1 2.7 1.8-1 3.1 1 3.1-2.7 1.8-1 3.1-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3.1-2.7-1.8 1-3.1-1-3.1 2.7-1.8 1-3.1 3.2.2z"/><path d="M7.6 12.3l3 3 5.8-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</h2>
    <p class="pcv-sub">${esc(sub)}</p>
    ${st.focus ? `<p class="pcv-bio">${esc(st.focus)}</p>` : ''}
    ${f.all ? `<div class="pcv-stats"><div><b>${f.all}</b>${f.all === 1 ? 'treino' : 'treinos'}</div><div><b>${f.streak}</b>${f.streak === 1 ? 'semana seguida' : 'semanas seguidas'}</div><div><b>${fmtKg(f.avg3)}</b>por semana</div></div>` : '<p class="pcv-new">Começando agora. Seus números aparecem a partir do primeiro treino.</p>'}
  </div></section>`;
}
function profile(st){
  return `    <section class="card pinfo"><p class="eyebrow">Sua ficha</p>${noFicha(st) ? '<h3>Em montagem</h3><p class="muted small">Seu personal está montando a sua ficha. Ela aparece aqui quando ficar pronta.</p>' : `<h3>${esc(st.protocol || '—')}</h3><p class="muted small">Foco: ${esc(st.focus || '—')}</p>`}${st.cardio ? `<p class="small">Cardio: ${esc(st.cardio)}</p>` : ''}
      ${noFicha(st) ? '' : profWeek(st)}${isSeq(st) ? `<p class="small muted">Sequência: faça os treinos na ordem, em qualquer dia. Meta: ${plannedPerWeek(st)} por semana.</p>` : ''}</section>
    ${(() => { const p = planState(st), d = st.planDue ? daysTo(st.planDue) : null;
      const chip = !p ? '' : p === 'ok' ? '<span class="plchip ok">Em dia</span>' : p === 'breve' ? '<span class="plchip breve">Vence em ' + d + (d === 1 ? ' dia' : ' dias') + '</span>' : p === 'hoje' ? '<span class="plchip hoje">Vence hoje</span>' : '<span class="plchip vencido">Vencido há ' + (-d) + (d === -1 ? ' dia' : ' dias') + '</span>';
      const urgent = p === 'hoje' || p === 'vencido' || p === 'breve', tipo = st.plan && typeof planLbl === 'function' ? planLbl(st) : '';
      return `<section class="card plancard"><div class="sechd"><p class="eyebrow">Seu plano</p>${chip}</div>
        <div class="plgrid"><div><span>Plano</span><b>${tipo ? esc(tipo) : 'Não informado'}</b></div><div><span>Renovação</span><b>${st.planDue ? esc(dateBR(st.planDue + 'T12:00', {day: '2-digit', month: '2-digit', year: 'numeric'})) : 'Sem data'}</b></div></div>
        ${p === 'vencido' ? '<p class="small plnote">Seu plano venceu. Renove para continuar recebendo treinos atualizados.</p>' : p === 'hoje' ? '<p class="small plnote">Seu plano vence hoje. Renove para não ficar sem acompanhamento.</p>' : p === 'breve' ? '<p class="small plnote">Falta pouco para a renovação. Já pode garantir o próximo período.</p>' : ''}
        ${waNum() && p ? `<a class="btn block${p === 'ok' ? ' quiet' : ''}" href="${esc(waLink(renMsg(st)))}" target="_blank" rel="noopener">${ICON_CHAT}Renovar pelo WhatsApp</a>` : ''}</section>`; })()}
    ${waNum() ? `<a class="btn block ghost" href="${esc(waLink('Oi! '))}" target="_blank" rel="noopener">${ICON_CHAT}Chamar o personal no WhatsApp</a><p class="small muted" style="text-align:center;margin-top:-12px">${esc(waPretty())}</p>` : ''}
    ${themeHTML()}
    <div class="row" style="justify-content:center"><button type="button" class="linkbtn" data-act="ob-reset">Rever o tutorial</button></div>
`;
}

/* ---------- evolução: calendário por período ---------- */
function heatWeeks(f, W){
  const ws = weekStart(new Date()), start = new Date(+ws - (W - 1) * 7 * DAY_MS), now = new Date(), on = new Set(f.days.map(dayKeyOf));
  let heat = '<span></span>';
  for (let c = 0; c < W; c++){ const d0 = new Date(+start + c * 7 * DAY_MS); let lbl = '';
    for (let i = 0; i < 7; i++){ const d = new Date(+d0 + i * DAY_MS); if (d.getDate() === 1 || c === 0 && i === 0 && new Date(+d0 + 6 * DAY_MS).getDate() < 3 === false && new Date(+d0 + 13 * DAY_MS).getDate() > 14) lbl = d.toLocaleDateString('pt-BR', {month:'short'}).replace('.', ''); }
    heat += `<span class="hm">${lbl}</span>`; }
  DAYS.forEach((x, i) => {
    heat += `<span class="hd">${i % 2 === 0 ? x.l[0] : ''}</span>`;
    for (let c = 0; c < W; c++){ const d = new Date(+start + (c * 7 + i) * DAY_MS);
      const cls = d > now ? 'fut' : on.has(dayKeyOf(d)) ? 'on' : '';
      heat += `<span class="hc ${cls} ${dayKeyOf(d) === dayKeyOf(now) ? 'today' : ''}" title="${dateBR(d)}"></span>`; }
  });
  return `<div class="heat w${W}" style="grid-template-columns:16px repeat(${W},minmax(0,1fr))">${heat}</div>`;
}
function monthCal(f){
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate();
  const on = new Set(f.days.map(dayKeyOf)), lead = (first.getDay() + 6) % 7;
  let out = DAYS.map(x => `<span class="mh">${x.l[0]}</span>`).join('');
  for (let i = 0; i < lead; i++) out += '<span class="md pad"></span>';
  for (let d = 1; d <= n; d++){ const dt = new Date(y, m, d), k = dayKeyOf(dt), fut = dt > now && k !== dayKeyOf(now);
    out += `<span class="md ${fut ? 'fut' : on.has(k) ? 'on' : ''} ${k === dayKeyOf(now) ? 'today' : ''}" title="${dateBR(dt)}">${d}</span>`; }
  return `<div class="mcal">${out}</div>`;
}
function calCard(f, per){
  const now = new Date(), mn = now.toLocaleDateString('pt-BR', {month: 'long'});
  const t = per === 'mes' ? mn.charAt(0).toUpperCase() + mn.slice(1) + ' de ' + now.getFullYear() : per === 'm3' ? 'Últimos 3 meses' : 'Últimos 6 meses';
  if (per === 'mes') return `<section class="card"><p class="eyebrow" style="margin-bottom:10px">${t}</p>${monthCal(f)}
    <div class="legend" style="margin-top:12px"><span><i></i>Treinou</span><span><i class="z"></i>Sem treino</span></div></section>`;
  return `<section class="card"><div class="sechd"><p class="eyebrow">${t}</p><span class="muted small">treinos por semana</span></div>${weekBars(f, per === 'm3' ? 13 : 26)}
    <div class="legend wblg" style="margin-top:12px"><span><i></i>Bateu a meta</span><span><i class="p"></i>Abaixo da meta</span><span><i class="m"></i>Meta: ${f.plan} por semana</span></div></section>`;
}
/* 3 e 6 meses: uma barra por semana, altura = treinos na semana, linha da meta */
function weekBars(f, W){
  const ws = weekStart(new Date()), start = new Date(+ws - (W - 1) * 7 * DAY_MS), cnt = new Map();
  f.days.forEach(d => { const k = dayKeyOf(weekStart(new Date(d))); cnt.set(k, (cnt.get(k) || 0) + 1); });
  const wk = Array.from({length: W}, (_, c) => { const d0 = new Date(+start + c * 7 * DAY_MS); return {d0, n: cnt.get(dayKeyOf(d0)) || 0, cur: c === W - 1}; });
  const plan = Math.max(1, f.plan || 1), top = Math.max(plan, ...wk.map(w => w.n)) + 1;
  const bars = wk.map(w => { const cls = w.n >= plan ? 'full' : w.n > 0 ? 'part' : 'zero';
    return `<span class="wb ${cls} ${w.cur ? 'cur' : ''}" style="--h:${Math.max(3, w.n / top * 100)}%" title="Semana de ${dateBR(w.d0, {day: '2-digit', month: '2-digit'})}: ${w.n} ${w.n === 1 ? 'treino' : 'treinos'}${w.cur ? ' (semana atual)' : ''}">${W <= 13 && w.n ? `<em>${w.n}</em>` : ''}</span>`; }).join('');
  let prevM = -1;
  const lbl = wk.map((w, c) => { const e = new Date(+w.d0 + 6 * DAY_MS), m = e.getMonth(), show = m !== prevM && (c > 0 || e.getDate() <= 10); prevM = m;
    return `<span>${show ? e.toLocaleDateString('pt-BR', {month: 'short'}).replace('.', '') : ''}</span>`; }).join('');
  return `<div class="wbars w${W}" style="--cols:${W}"><div class="wbplot"><span class="wbmeta" style="bottom:${plan / top * 100}%"></span>${bars}</div><div class="wblbl">${lbl}</div></div>`;
}
/* ---------- histórico: cada treino resumido numa linha; toque para abrir ---------- */
function logSum(st, l, prMap){
  const s = logStats(l), nEx = (l.entries || []).length, prs = (prMap[l.id] || []).length;
  return `<button type="button" class="logsum" data-act="log-open" data-v="${l.id}" aria-expanded="false">
    <span class="lsd"><b>${esc(dateBR(l.date, {weekday: 'short'}).replace('.', ''))}</b><small>${esc(dateBR(l.date, {day: '2-digit', month: '2-digit'}))}</small></span>
    <span class="lst"><b>${esc(l.title || 'Treino')}</b><small>${l.cardioOnly ? (l.cardio ? esc(cdLine(l.cardio).split(' · ').slice(1).join(' · ') || 'Cardio') : 'Cardio') : [nEx + (nEx === 1 ? ' exercício' : ' exercícios'), s.sets + ' séries', l.dur ? durTxt(l.dur) : ''].filter(Boolean).join(' · ')}</small></span>
    ${prs ? `<span class="lspr" title="Recordes neste treino">${ICON_TROPHY}${prs}</span>` : ''}${l.effort ? effChip(l.effort) : ''}<span class="lsch" aria-hidden="true">›</span></button>`;
}
function logFull(st, l, prMap){
  return logCard(st, l, prMap, logViewHTML(st, l, prMap).replace('<button type="button" class="icon" data-act="log-edit"', `<button type="button" class="icon" data-act="log-open" data-v="${l.id}">Fechar</button><button type="button" class="icon" data-act="log-edit"`));
}

function progressAll(st){
  const f = freqStats(st), m = freqMsg(f), per = state.fperiod;
  const PER = {mes:['Mês', f.month], m3:['3 meses', f.m3], tudo:['Tudo', f.all]};
  const val = PER[per][1];
  let sub;
  if (per === 'semana') sub = `<div class="pbar" aria-hidden="true">${Array.from({length: Math.max(f.plan, val)}, (_, i) => `<i class="${i < val ? 'on' : ''}"></i>`).join('')}</div><p class="muted small">${val} de ${f.plan} treinos planejados nesta semana</p>`;
  else if (per === 'mes') sub = `<p class="muted small">em ${new Date().toLocaleDateString('pt-BR', {month:'long'})}</p>`;
  else if (per === 'm3') sub = `<p class="muted small">nos últimos 90 dias · média de ${fmtKg(f.avg3)} por semana</p>`;
  else sub = `<p class="muted small">${f.first ? 'desde ' + dateBR(f.first, {day:'2-digit', month:'2-digit', year:'numeric'}) : 'nenhum treino registrado ainda'}</p>`;
  // heatmap: últimas 12 semanas
  const W = 12, ws = weekStart(new Date()), start = new Date(+ws - (W - 1) * 7 * DAY_MS), now = new Date();
  const on = new Set(f.days.map(dayKeyOf));
  let heat = '<span></span>';
  for (let c = 0; c < W; c++){ const d0 = new Date(+start + c * 7 * DAY_MS); let lbl = '';
    for (let i = 0; i < 7; i++){ const d = new Date(+d0 + i * DAY_MS); if (d.getDate() === 1 || c === 0 && i === 0) lbl = d.toLocaleDateString('pt-BR', {month:'short'}).replace('.', ''); }
    heat += `<span class="hm">${lbl}</span>`; }
  DAYS.forEach((x, i) => {
    heat += `<span class="hd">${i % 2 === 0 ? x.l[0] : ''}</span>`;
    for (let c = 0; c < W; c++){ const d = new Date(+start + (c * 7 + i) * DAY_MS);
      const cls = d > now ? 'fut' : on.has(dayKeyOf(d)) ? 'on' : '';
      heat += `<span class="hc ${cls} ${dayKeyOf(d) === dayKeyOf(now) ? 'today' : ''}" title="${dateBR(d)}"></span>`; }
  });
  return `<section class="freq">
      <div class="seg" role="group" aria-label="Período">${Object.entries(PER).map(([k, [l]]) => `<button type="button" data-act="fper" data-v="${k}" aria-pressed="${per === k}">${l}</button>`).join('')}</div>
      <div class="card fbig"><p class="eyebrow">Treinos</p><b class="bignum">${val}</b>${sub}</div>
    </section>
    <div class="stats">
      <div class="stat"><span>Sequência</span><b>${f.streak} ${f.streak === 1 ? 'semana' : 'semanas'}</b></div>
      <div class="stat"><span>Por semana</span><b>${fmtKg(f.avg3)}</b></div>
      <div class="stat"><span>Total</span><b>${f.all}</b></div>
    </div>
    <p class="small muted" style="margin-top:-12px">Sequência: semanas seguidas com ${f.target} ou mais treinos.</p>
    ${calCard(f, per)}
    ${evolution(st)}${recordsSection(st)}${cardioEvo(st)}${achSection(st)}${histSection(st)}
    ${st.logs.some(l => l.sample) ? '<p class="sample">A frequência inclui o histórico de exemplo das últimas 10 semanas.</p>' : ''}`;
}

/* ---------- resumo para foto ---------- */
function repsFor(ex){
  // agrupa séries seguidas de mesmo tipo e mesma meta: [{type, n, r}] por exercício (A, B...)
  return ex.items.map((_, k) => {
    const groups = [];
    (ex.series || []).forEach(s => { const ps = String(s.reps).split(/\s*\+\s*/); const r = ps[k] || ps[0];
      const g = groups[groups.length - 1], mm = !!(s.m && tecOfMeth(ex.method)); if (g && g.type === s.type && g.r === r && g.m === mm) g.n++; else groups.push({type: s.type, n: 1, r, m: mm}); });
    return groups.map(g => `<span class="rg">${dot(g.type)}${g.n}× ${esc(tgtFmt(g.r, measOf(ex, k)))}${g.m ? (tecOfMeth(ex.method) === 'drop' ? ' + ' + tecN(ex) + (tecN(ex) > 1 ? ' drops' : ' drop') : ' em ' + tecN(ex) + ' blocos') : ''}</span>`).join('');
  });
}
const altTxt = (ex, k) => ex.alt && ex.alt[k] ? `<small class="altsum">ou ${esc(lib(ex.alt[k]).name)}</small>` : '';
function summaryCard(st, d, df){
  let total = 0;
  const rows = d.ex.map((ex, i) => {
    total += countType(ex, 'trab') + countType(ex, 'prep');
    const reps = repsFor(ex), conj = ex.items.length > 1, L = k => String.fromCharCode(65 + k);
    const names = conj
      ? `<div class="snm conjgrp">${ex.items.map((id, k) => `<span class="pl"><span class="ab">${L(k)}</span><span class="t">${esc(lib(id).name)}${altTxt(ex, k)}</span><span class="r">${reps[k]}</span></span>`).join('')}</div>`
      : `<div class="snm"><span class="pl"><span class="t">${esc(lib(ex.items[0]).name)}${altTxt(ex, 0)}</span><span class="r">${reps[0]}</span></span></div>`;
    const extra = [ex.method !== 'normal' ? methPill(ex.method) : '', `<span class="sx">desc. ${esc(ex.rest)}</span>`].filter(Boolean).join('');
    return `<li><span class="sn2">${i + 1}</span><div class="sbody">${names}<div class="sext">${extra}</div></div></li>`;
  }).join('');
  return `<section class="sumcard" aria-label="Resumo do treino">
    <div class="sumhead"><img class="cheetah" src="${CHEETAH}" alt="" width="360" height="138"><div><b>${esc(st.name)}</b><span class="sinfo">${esc(st.protocol || '')}${st.protocol ? ' · ' : ''}${df.f}</span></div>
      <h3 class="serif">${esc(d.title)}</h3></div>
    <ol class="sumlist">${rows}</ol>
    <div class="sumfoot"><span>${d.ex.length} exercícios · ${total} séries válidas</span><span class="tleg"><span>${dot('aq')}Aquec.</span><span>${dot('prep')}Prep.</span><span>${dot('trab')}Trabalho</span></span></div>
  </section>`;
}

/* ---------- charts ---------- */
const SC = ['var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)','var(--c6)'];
const numKg = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? null : n; };
function seriesFor(st, libId){
  const out = [];
  st.logs.slice().sort((a, b) => a.date < b.date ? -1 : 1).forEach(l => l.entries.forEach(e => {
    const pi = e.items.indexOf(libId); if (pi < 0) return;
    const work = e.sets.filter(s => (s.type || 'trab') === 'trab'), tm = !!(e.meas && e.meas[pi] === 'tempo') ? 1 : nkE(e, pi) ? 2 : 0;
    const sets = (work.length ? work : e.sets).map(s => { const p = s.parts[pi]; if (!p) return null;
      if (tm){ const sec = parseInt(p.reps) || 0, kg = numKg(p.kg); return sec ? {kg: sec, reps: tm === 1 && kg ? fmtKg(kg) + ' kg' : '', t: 1} : null; }
      const kg = partV(e, pi, p); return kg === null ? null : {kg, reps: p.reps}; });
    const valid = sets.filter(Boolean); if (!valid.length) return;
    out.push({d: l.date, sets, t: tm, pl: !tm && plE(e, pi), best: valid.reduce((a, b) => b.kg > a.kg ? b : a)});
  }));
  const lastT = out.length ? out[out.length - 1].t : false;
  const lastP = out.length ? out[out.length - 1].pl : false;
  const res = out.filter(r => r.t === lastT && !!r.pl === !!lastP); res.unit = lastT === 1 ? 's' : lastT === 2 ? 'reps' : 'kg'; res.pl = !!lastP;
  return res;
}
function planExFor(st, libId){ for (const d of DAYS){ const ex = st.days[d.k].ex.find(e => e.items.includes(libId)); if (ex) return ex; } return null; }
function methPill(id, cls){ return id && id !== 'normal' ? `<span class="mpill ${cls || ''}">${esc(meth(id).name)}</span>` : ''; }
function spark(ser){
  if (ser.length < 2) return '<svg class="spk" aria-hidden="true"></svg>';
  const v = ser.map(p => p.best.kg), lo = Math.min(...v), hi = Math.max(...v), r = hi - lo || 1;
  const pts = ser.map((p, i) => [3 + i * 78 / (ser.length - 1), 22 - (p.best.kg - lo) / r * 18]);
  const last = pts[pts.length - 1];
  return `<svg class="spk" viewBox="0 0 84 26" aria-hidden="true"><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="var(--accent)"/></svg>`;
}
function chartLines(mode, data, unit){
  if (mode === 'max') return [{name: unit === 's' ? 'Maior tempo' : unit === 'reps' ? 'Mais repetições' : 'Maior carga', short:'', color:'var(--accent)', vals: data.map(s => s.best)}];
  const n = Math.min(6, Math.max(...data.map(s => s.sets.length)));
  return Array.from({length: n}, (_, k) => ({name:'Série ' + (k + 1), short:'S' + (k + 1), color: SC[k], vals: data.map(s => s.sets[k] || null)}));
}
function drawChart(el){
  const {mode, data, unit, pl: isPl} = JSON.parse(el.dataset.chart || '{}'), U = unit || 'kg', lbV = v => isPl ? plTxtV(v) : fmtKg(v) + ' ' + U;
  if (mode === 'reps' && data && data.length) return drawReps(el, data, isPl);
  if (!data || !data.length){ el.innerHTML = '<p class="muted small">Nenhuma carga registrada ainda.</p>'; return; }
  const lines = chartLines(mode, data, U);
  const W = Math.max(260, el.clientWidth || 320), H = 220, pl = 40, pr = mode === 'max' ? 18 : 30, pt = 24, pb = 26;
  const all = lines.flatMap(l => l.vals.filter(Boolean).map(p => p.kg));
  const lo = Math.min(...all), hi = Math.max(...all);
  const range = (hi - lo) || Math.max(hi * 0.2, 2);
  const step = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200].find(s => range / s <= 4) || 200;
  let y0 = Math.max(0, Math.floor(lo / step) * step - (lo % step === 0 && lo > 0 ? step : 0));
  let y1 = Math.ceil(hi / step) * step; if (y1 <= hi) y1 += step;
  const n = data.length;
  const x = i => n === 1 ? (pl + W - pr) / 2 : pl + i * (W - pl - pr) / (n - 1);
  const y = v => pt + (1 - (v - y0) / (y1 - y0)) * (H - pt - pb);
  let g = '';
  for (let t = y0; t <= y1 + 1e-9; t += step){
    g += `<line x1="${pl}" x2="${W - pr}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)" stroke-width="1"/><text x="${pl - 8}" y="${y(t) + 4}" text-anchor="end">${fmtKg(t)}</text>`;
  }
  const every = n <= 6 ? 1 : Math.ceil(n / 5);
  data.forEach((p, i) => { if (i % every === 0 || i === n - 1) g += `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${ddmm(p.d)}</text>`; });
  g += `<line class="xh" x1="0" x2="0" y1="${pt - 6}" y2="${H - pb}" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3" visibility="hidden"/>`;
  const ends = [];
  lines.forEach((l, li) => {
    let d = '', pen = false;
    l.vals.forEach((p, i) => { if (!p){ pen = false; return; } d += (pen ? 'L' : 'M') + x(i) + ' ' + y(p.kg) + ' '; pen = true; });
    if (mode === 'max'){ const base = `L${x(n - 1)} ${y(y0)} L${x(0)} ${y(y0)} Z`; g += `<path d="${d}${base}" fill="var(--accent)" opacity=".1"/>`; }
    g += `<path d="${d}" fill="none" stroke="${l.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    l.vals.forEach((p, i) => { if (p) g += `<circle cx="${x(i)}" cy="${y(p.kg)}" r="${mode === 'max' && i === n - 1 ? 5 : 4}" fill="${l.color}" stroke="var(--surface)" stroke-width="2"/>`; });
    for (let i = n - 1; i >= 0; i--) if (l.vals[i]){ ends.push({li, x: x(i), y: y(l.vals[i].kg), v: l.vals[i].kg}); break; }
  });
  if (mode === 'max'){
    const e = ends[0]; g += `<text class="endlbl" x="${e.x}" y="${e.y - 12}" text-anchor="${n > 1 ? 'end' : 'middle'}">${lbV(e.v)}</text>`;
  } else {
    ends.sort((a, b) => a.y - b.y); let prev = -Infinity;
    ends.forEach(e => { const ly = Math.max(e.y + 4, prev + 12); prev = ly; g += `<text class="dlbl" x="${W - pr + 7}" y="${ly}" fill="${lines[e.li].color}">${lines[e.li].short}</text>`; });
  }
  const half = n === 1 ? (W - pl - pr) / 2 : (W - pl - pr) / (n - 1) / 2;
  data.forEach((p, i) => { g += `<rect class="hit" data-i="${i}" x="${x(i) - half}" y="0" width="${half * 2}" height="${H}" fill="transparent"/>`; });
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${U === 's' ? (mode === 'max' ? 'Maior tempo por treino' : 'Tempo de cada série por treino') : (mode === 'max' ? 'Maior carga por treino' : 'Carga de cada série por treino')}">${g}</svg><div class="tip" hidden></div>`;
  const tip = el.querySelector('.tip'), xh = el.querySelector('.xh');
  el.querySelectorAll('.hit').forEach(h => {
    const i = +h.dataset.i;
    const show = () => {
      const rows = lines.map(l => { const p = l.vals[i]; return p ? `<span class="tr"><i style="background:${l.color}"></i>${l.name}: ${U === 's' ? fmtKg(p.kg) + ' s' : lbV(p.kg)}${p.reps ? (U === 's' ? ' com ' : ' × ') + esc(p.reps) : ''}</span>` : ''; }).join('');
      tip.innerHTML = `<b>${ddmm(data[i].d)}</b>${rows}`;
      tip.style.left = Math.min(W - 80, Math.max(80, x(i))) + 'px'; tip.hidden = false;
      xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('visibility', 'visible');
    };
    h.addEventListener('pointerenter', show); h.addEventListener('pointerdown', show);
    h.addEventListener('pointerleave', () => { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); });
  });
}
/* ---------- evolução das repetições ---------- */
const repsTxt = a => a.length === 1 ? String(a[0]) : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
function repSessions(ser){
  return ser.map(s => {
    const v = (s.sets || []).filter(x => x && (parseInt(x.reps) || 0) > 0 && typeof x.kg === 'number');
    if (!v.length) return null;
    const reps = v.map(x => parseInt(x.reps)), total = reps.reduce((a, b) => a + b, 0);
    return {d: s.d, kg: Math.max(...v.map(x => x.kg)), reps, avg: total / v.length, n: v.length, total};
  }).filter(Boolean);
}
// Situação: quantos treinos seguidos sem superar o melhor (mais carga, ou mesma carga com mais repetições)
function repStatus(ser){
  const U = ser.unit || 'kg';
  const pts = U === 'kg' ? repSessions(ser) : ser.map(s => ({d: s.d, kg: s.best.kg, avg: 0, reps: []}));
  if (pts.length < 3) return {k: 'few', n: pts.length};
  let best = null, since = 0, lastUp = null, why = '';
  pts.forEach((p, i) => {
    let up = false, w = '';
    if (!best || p.kg > best.kg){ up = i > 0; w = 'kg'; best = p; }
    else if (p.kg === best.kg && p.avg > best.avg + 1e-9){ up = true; w = 'reps'; best = p; }
    if (i === 0) return;
    if (up){ since = 0; lastUp = p; why = w; } else since++;
  });
  const worse = p => p.kg < best.kg || (p.kg === best.kg && p.avg < best.avg - 0.5);
  const down = since >= 2 && worse(pts[pts.length - 1]) && worse(pts[pts.length - 2]);
  return {k: since === 0 ? 'up' : down ? 'down' : since >= 3 ? 'stuck' : 'flat', since, lastUp, why, best, last: pts[pts.length - 1], U, pl: !!ser.pl};
}
function repStatusHTML(st, ser){
  const r = repStatus(ser); if (r.k === 'few') return '';
  const forP = state.mode !== 'aluno', U = r.U, K = v => ldV(v, r.pl);
  const bestTxt = U === 'kg' ? `${K(r.best.kg)} com ${repsTxt(r.best.reps)} repetições` : `${fmtKg(r.best.kg)} ${U}`;
  let t, sub;
  if (r.k === 'up'){
    t = forP ? 'Progredindo' : 'Você está evoluindo!';
    sub = r.why === 'reps' ? `No último treino: mais repetições com ${K(r.last.kg)} (${repsTxt(r.last.reps)}).` : U === 'kg' ? `No último treino: carga nova, ${K(r.last.kg)} (${repsTxt(r.last.reps)}).` : `No último treino: novo recorde, ${fmtKg(r.last.kg)} ${U}.`;
  } else if (r.k === 'flat'){
    t = forP ? `Estável há ${r.since} ${r.since === 1 ? 'treino' : 'treinos'}` : `${r.since} ${r.since === 1 ? 'treino' : 'treinos'} no mesmo nível`;
    sub = forP ? `O melhor até agora: ${bestTxt}.` : `Seu melhor: ${bestTxt}. No próximo treino, tente 1 repetição a mais em alguma série.`;
  } else {
    t = forP ? `Estagnado há ${r.since} treinos` : `${r.since} treinos no mesmo nível`;
    sub = forP ? `Sem aumentar carga nem repetições desde ${r.lastUp ? ddmm(r.lastUp.d) : 'o início'}. O melhor: ${bestTxt}.` : `Seu melhor: ${bestTxt}. Tente 1 repetição a mais em alguma série e, se estiver difícil, fale com seu personal sobre ajustar a carga.`;
  }
  if (r.k === 'down'){ t = forP ? `Regredindo há ${r.since} treinos` : 'Abaixo do seu melhor'; sub = forP ? `Os 2 últimos treinos ficaram abaixo do melhor (${bestTxt}). Último: ${U === 'kg' ? K(r.last.kg) + ' com ' + repsTxt(r.last.reps) + ' repetições' : fmtKg(r.last.kg) + ' ' + U}.` : `Seu melhor: ${bestTxt}. Os últimos treinos ficaram um pouco abaixo; fale com seu personal sobre sono, alimentação e cansaço.`; }
  return `<div class="repst ${r.k}" role="status"><span class="repic" aria-hidden="true">${r.k === 'up' ? '↗' : r.k === 'flat' ? '→' : r.k === 'down' ? '↘' : '!'}</span><div><b>${t}</b><small>${sub}</small></div></div>`;
}
function repTag(ser){
  const r = repStatus(ser);
  return r.k === 'down' ? `<small class="evst down">Regredindo há ${r.since} treinos</small>` : r.k === 'stuck' ? `<small class="evst stuck">Estagnado há ${r.since} treinos</small>` : r.k === 'flat' ? `<small class="evst flat">Estável há ${r.since}</small>` : r.k === 'up' ? '<small class="evst up">Progredindo</small>' : '';
}
// Um grupo por treino, uma barra por série, com as repetições feitas (números inteiros)
function drawReps(el, data, isPl){ const rl = v => isPl ? plLbl(v) : fmtKg(v) + ' kg';
  const W = Math.max(260, el.clientWidth || 320), max = W < 520 ? 5 : W < 900 ? 8 : 10;
  const rs = repSessions(data).slice(-max);
  if (!rs.length){ el.innerHTML = '<p class="muted small">Ainda não há repetições registradas neste exercício.</p>'; return; }
  const H = 240, pl = 30, pr = 8, pt = 34, pb = 26;
  const hi = Math.max(...rs.flatMap(r => r.reps)), step = hi > 24 ? 10 : hi > 12 ? 5 : 2;
  const y1 = Math.ceil((hi + 1) / step) * step, n = rs.length, slot = (W - pl - pr) / n;
  const nb = Math.max(...rs.map(r => r.reps.length)), gap = 3, gw = Math.min(slot * 0.8, nb * 30), bw = Math.max(6, (gw - gap * (nb - 1)) / nb);
  const y = v => pt + (1 - v / y1) * (H - pt - pb);
  const kgs = [...new Set(rs.map(r => r.kg))].sort((a, b) => a - b);
  const col = kg => { const i = kgs.indexOf(kg), t = kgs.length > 1 ? i / (kgs.length - 1) : 1; return `color-mix(in srgb, var(--accent) ${Math.round(40 + t * 60)}%, var(--sunk))`; };
  let g = '';
  for (let t = 0; t <= y1 + 1e-9; t += step) g += `<line x1="${pl}" x2="${W - pr}" y1="${y(t)}" y2="${y(t)}" stroke="var(--line)" stroke-width="1"/><text x="${pl - 7}" y="${y(t) + 4}" text-anchor="end">${t}</text>`;
  rs.forEach((r, i) => {
    const cx = pl + slot * i + slot / 2, w0 = r.reps.length * bw + gap * (r.reps.length - 1), x0 = cx - w0 / 2, chg = i === 0 || r.kg !== rs[i - 1].kg;
    g += `<g><title>${ddmm(r.d)}: ${isPl ? plTxtV(r.kg) : fmtKg(r.kg) + ' kg'} · ${repsTxt(r.reps)} repetições</title>`;
    r.reps.forEach((v, k) => {
      const bx = x0 + k * (bw + gap), top = y(v), h = y(0) - top;
      g += `<rect x="${bx}" y="${top}" width="${bw}" height="${Math.max(2, h)}" rx="${Math.min(4, bw / 3)}" fill="${col(r.kg)}"/>`;
      g += h > 18 && bw >= 13 ? `<text class="rbv" x="${bx + bw / 2}" y="${top + 13}" text-anchor="middle">${v}</text>` : `<text class="rbo" x="${bx + bw / 2}" y="${top - 4}" text-anchor="middle">${v}</text>`;
    });
    const top = y(Math.max(...r.reps));
    if (chg) g += `<text class="rkg" x="${cx}" y="${Math.max(12, top - (bw >= 13 ? 7 : 18))}" text-anchor="middle">${rl(r.kg)}</text>`;
    g += `</g><text x="${cx}" y="${H - 6}" text-anchor="middle">${ddmm(r.d)}</text>`;
  });
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Repetições de cada série nos últimos treinos">${g}</svg>`;
}
/* ---------- apresentação da evolução (cargas e repetições) ---------- */
const EPK = {down: 'Regredindo', stuck: 'Estagnado', flat: 'Estável', up: 'Evoluindo', few: 'Poucos treinos'};
const EPO = {down: 0, stuck: 1, flat: 2, up: 3, few: 4};
const EPTXT = {up: 'Aumentou a carga ou as repetições no último treino.', flat: '1 ou 2 treinos sem superar o melhor.', stuck: '3 treinos ou mais sem superar o melhor.', down: 'Os 2 últimos treinos ficaram abaixo do melhor.'};
function epStart(st, range){
  if (range === 'all') return '';
  if (range === '8' || range === '12') return addDaysISO(-7 * +range);
  return (st.protoStart || (st.protos && st.protos.length ? st.protos[st.protos.length - 1].to : '') || '').slice(0, 10);
}
function epSer(st, id, start){ const s = seriesFor(st, id), f = s.filter(x => !start || localISO(new Date(x.d)) >= start); f.unit = s.unit; f.pl = s.pl; return f; }
function epRows(st, start){
  const ids = [];
  Object.values(st.days).forEach(d => d.ex.forEach(e => e.items.forEach(i => { if (!ids.includes(i)) ids.push(i); })));
  st.logs.forEach(l => l.entries.forEach(e => e.items.forEach(i => { if (!ids.includes(i)) ids.push(i); })));
  return ids.map(id => { const ser = epSer(st, id, start); if (!ser.length) return null; const r = repStatus(ser), U = ser.unit || 'kg';
    const pts = U === 'kg' ? repSessions(ser) : ser.map(s => ({d: s.d, kg: s.best.kg, reps: []}));
    return {id, name: lib(id).name, ser, U, pl: !!ser.pl, k: r.k, since: r.since || 0, first: pts[0], last: pts[pts.length - 1], best: r.best || pts.reduce((a, b) => b.kg > a.kg || (b.kg === a.kg && (b.avg || 0) > (a.avg || 0)) ? b : a, pts[0]), n: pts.length};
  }).filter(x => x && x.first).sort((a, b) => EPO[a.k] - EPO[b.k] || a.name.localeCompare(b.name, 'pt-BR'));
}
const epMark = (p, U, pl) => !p ? '—' : U === 'kg' ? `${ldV(p.kg, pl)}${p.reps && p.reps.length ? ' · ' + p.reps.join('/') : ''}` : `${fmtKg(p.kg)} ${U}`;
function epModel(st){
  const c = state.evoPres, start = epStart(st, c.range), rows = epRows(st, start).filter(r => c.sel[r.id]);
  const logs = st.logs.filter(l => !l.cardioOnly && (!start || localISO(new Date(l.date)) >= start));
  const d0 = start || (logs.length ? localISO(new Date(logs.map(l => l.date).sort()[0])) : isoToday());
  const weeks = Math.max(1, (new Date(isoToday() + 'T12:00') - new Date(d0 + 'T12:00')) / (7 * 864e5));
  const cnt = {up: 0, flat: 0, stuck: 0, down: 0}; rows.forEach(r => { if (cnt[r.k] !== undefined) cnt[r.k]++; });
  return {st, rows, start: d0, logs: logs.length, perWeek: Math.round(logs.length / weeks * 10) / 10, cnt, plan: (c.plan || '').trim(),
    period: (c.range === 'all' ? 'Desde o início' : c.range === 'proto' ? (st.protocol || 'Este protocolo') : 'Últimas ' + c.range + ' semanas') + ' · ' + dueBR(d0) + ' a ' + dueBR(isoToday())};
}
function epSetupHTML(st){
  const c = state.evoPres, start = epStart(st, c.range), rows = epRows(st, start);
  const plan = new Set(); Object.values(st.days).forEach(d => d.ex.forEach(e => e.items.forEach(i => plan.add(i))));
  if (!c.sel){ c.sel = {}; rows.forEach(r => { if (r.k !== 'few' && plan.has(r.id)) c.sel[r.id] = true; }); }
  const nSel = rows.filter(r => c.sel[r.id]).length, rel = c.kind === 'rel';
  const dks = pdfSlots(st).filter(k => st.days[k] && st.days[k].ex.length), nDays = dks.filter(k => !c.days || c.days[k] !== false).length;
  return `<div class="pshow epset" role="dialog" aria-modal="true" aria-label="Montar a apresentação da evolução"><div class="pres-top"><span class="muted small">${rel ? 'Relatório da evolução' : 'Apresentação da evolução'}</span><button type="button" class="icon" data-act="ep-close">Fechar</button></div>
    <div class="pres-slide"><div class="ps-in epin">
      <p class="eyebrow">${rel ? 'Relatório em PDF' : 'Montar apresentação'}</p><h2 class="serif">Evolução de ${esc(st.name.split(' ')[0])}</h2>
      ${rel ? '<p class="small muted eprelp">Capa com o seu logo, um resumo do período e uma parte para cada treino, com os gráficos e uma explicação de cada exercício (o que subiu, o que ficou igual e o que caiu). Fundo branco, para ler bem no celular.</p>' : ''}
      <p class="eplab">Período</p>
      <div class="seg epseg" role="group" aria-label="Período">${[['proto', 'Este protocolo'], ['8', '8 semanas'], ['12', '12 semanas'], ['all', 'Tudo']].map(([v, l]) => `<button type="button" data-act="ep-range" data-v="${v}" aria-pressed="${c.range === v}">${l}</button>`).join('')}</div>
      ${rel && dks.length > 1 ? `<div class="ephd"><p class="eplab">Treinos (${nDays} de ${dks.length})</p><span>${nDays < dks.length ? '<button type="button" class="linkbtn" data-act="ep-dayall">Todos</button>' : ''}</span></div>
      <div class="epdays" role="group" aria-label="Treinos do relatório">${dks.map(k => { const on = !c.days || c.days[k] !== false, nm = slotFull(st, k), ab = /^treino\s+/i.test(nm) ? nm.replace(/^treino\s+/i, '').slice(0, 3) : nm.slice(0, 3), n = st.days[k].ex.length;
        return `<button type="button" class="epday" data-act="ep-day" data-v="${k}" aria-pressed="${on}"><span class="epdab" aria-hidden="true">${esc(ab.toUpperCase())}</span><span class="epdnm"><b>${esc(st.days[k].title || nm)}</b><small>${esc(nm)} · ${n} ${n === 1 ? 'exercício' : 'exercícios'}</small></span><span class="epdck" aria-hidden="true"></span></button>`; }).join('')}</div>` : ''}
      <div class="ephd"><p class="eplab">Exercícios (${nSel} de ${rows.length})</p><span><button type="button" class="linkbtn" data-act="ep-selall">Todos</button><button type="button" class="linkbtn" data-act="ep-selatt">Só os que precisam de atenção</button><button type="button" class="linkbtn" data-act="ep-selnone">Nenhum</button></span></div>
      ${rows.length ? `<div class="eplist">${rows.map(r => `<label class="eprow"><input type="checkbox" data-epsel="${r.id}" ${c.sel[r.id] ? 'checked' : ''}><span class="epnm">${esc(r.name)}<small>${r.n} ${r.n === 1 ? 'treino' : 'treinos'} · ${esc(epMark(r.last, r.U, r.pl))}${plan.has(r.id) ? '' : ' · fora da ficha atual'}</small></span><span class="epk ${r.k}">${EPK[r.k]}${r.k === 'stuck' || r.k === 'down' || r.k === 'flat' ? ' · ' + r.since : ''}</span></label>`).join('')}</div>` : '<p class="muted">Nenhum treino registrado neste período.</p>'}
      <label class="epplan"><span class="eplab">${rel ? 'Próximos passos <small>(opcional, vira a última página)</small>' : 'Como vamos contornar <small>(opcional, vira o último slide)</small>'}</span><textarea id="ep-plan" data-epplan="1" rows="4" placeholder="Ex.: no supino, vamos trabalhar com 2 repetições a menos e subir a carga; no agachamento, entra uma semana de deload.">${esc(c.plan || '')}</textarea></label>
    </div></div>
    <div class="pres-nav epnav"><button type="button" class="btn quiet" data-act="ep-close">Cancelar</button><span class="epgo">${rel ? `<button type="button" class="btn" data-act="rel-pdf" ${nSel && (nDays || !dks.length) ? '' : 'disabled'}>Gerar relatório PDF</button>` : `<button type="button" class="btn ghost" data-act="ep-pdf" ${nSel ? '' : 'disabled'}>Baixar PDF</button><button type="button" class="btn" data-act="ep-show" ${nSel ? '' : 'disabled'}>Apresentar</button>`}</span></div></div>`;
}
function epSlides(m){
  const st = m.st, sl = [];
  const chip = k => `<span class="epk ${k}">${EPK[k]}</span>`;
  sl.push(`<div class="ps-cover"><img src="${LOGO}" alt="Jau Training" class="ps-logo"><p class="eyebrow">Sua evolução</p><h1 class="serif">${esc(st.name)}</h1><p class="ps-name">${esc(m.period)}</p></div>`);
  sl.push(`<p class="eyebrow">Resumo do período</p><h2 class="serif">Como você está indo</h2>
    <div class="epnums"><div><b>${m.logs}</b><span>treinos feitos</span></div><div><b>${String(m.perWeek).replace('.', ',')}</b><span>treinos por semana, em média</span></div></div>
    <div class="epcnt">${['up', 'flat', 'stuck', 'down'].map(k => `<div class="${k}"><b>${m.cnt[k]}</b>${chip(k)}<small>${EPTXT[k]}</small></div>`).join('')}</div>`);
  for (let i = 0; i < m.rows.length; i += 8){
    const part = m.rows.slice(i, i + 8);
    sl.push(`<p class="eyebrow">Visão geral${m.rows.length > 8 ? ' · ' + (i / 8 + 1) + ' de ' + Math.ceil(m.rows.length / 8) : ''}</p><h2 class="serif">Exercício por exercício</h2>
      <div class="eptab"><div class="eptr eph"><span>Exercício</span><span>Início</span><span>Melhor</span><span>Último treino</span><span>Situação</span></div>
      ${part.map(r => `<div class="eptr"><b>${esc(r.name)}</b><span>${esc(epMark(r.first, r.U, r.pl))}</span><span>${esc(epMark(r.best, r.U, r.pl))}</span><span>${esc(epMark(r.last, r.U, r.pl))}</span>${chip(r.k)}</div>`).join('')}</div>`);
  }
  m.rows.forEach(r => {
    const two = r.U === 'kg';
    sl.push(`<div class="epexh"><p class="eyebrow">${esc(EPK[r.k])}${r.k !== 'up' && r.k !== 'few' ? ' · ' + r.since + (r.since === 1 ? ' treino' : ' treinos') + ' sem superar' : ''}</p>${chip(r.k)}</div><h2 class="serif">${esc(r.name)}</h2>
      <div class="epch ${two ? 'two' : ''}"><div><p class="eplab">${r.U === 's' ? 'Tempo' : r.U === 'reps' ? 'Repetições' : 'Carga'} em cada treino</p><div class="chart" data-chart='${esc(JSON.stringify({mode: 'max', data: r.ser, unit: r.U}))}'></div></div>
      ${two ? `<div><p class="eplab">Repetições de cada série</p><div class="chart" data-chart='${esc(JSON.stringify({mode: 'reps', data: r.ser, unit: r.U}))}'></div></div>` : ''}</div>
      <div class="epst"><div><span>Início · ${esc(ddmm(r.first.d))}</span><b>${esc(epMark(r.first, r.U, r.pl))}</b></div><div><span>Melhor · ${esc(ddmm(r.best.d))}</span><b>${esc(epMark(r.best, r.U, r.pl))}</b></div><div><span>Último · ${esc(ddmm(r.last.d))}</span><b>${esc(epMark(r.last, r.U, r.pl))}</b></div></div>`);
  });
  if (m.plan) sl.push(`<p class="eyebrow">Próximos passos</p><h2 class="serif">Como vamos seguir</h2><div class="epplantxt">${esc(m.plan).split(/\n+/).map(p => `<p>${p}</p>`).join('')}</div>`);
  return sl;
}
function epHTML(){
  const c = state.evoPres; if (!c) return '';
  const st = db.students.find(s => s.id === c.sid); if (!st){ state.evoPres = null; return ''; }
  if (c.step !== 'show') return epSetupHTML(st);
  const sl = epSlides(epModel(st)), i = Math.min(c.i || 0, sl.length - 1); c.i = i;
  return `<div class="pshow epshow" role="dialog" aria-modal="true" aria-label="Apresentação da evolução"><div class="pres-top"><span class="muted small">${i + 1} de ${sl.length}</span><span><button type="button" class="icon" data-act="ep-pdf">Baixar PDF</button> <button type="button" class="icon" data-act="ep-back">Editar</button> <button type="button" class="icon" data-act="ep-close">Fechar</button></span></div>
    <div class="pres-slide"><div class="ps-in">${sl[i]}</div></div>
    <div class="pres-nav"><button type="button" class="btn quiet" data-act="ep-go" data-v="${i - 1}" ${i ? '' : 'disabled'}>← Anterior</button><div class="pres-dots">${sl.map((_, k) => `<button type="button" data-act="ep-go" data-v="${k}" aria-label="Slide ${k + 1}" aria-pressed="${k === i}"></button>`).join('')}</div><button type="button" class="btn" data-act="ep-go" data-v="${i + 1}" ${i < sl.length - 1 ? '' : 'disabled'}>Próximo →</button></div></div>`;
}
document.addEventListener('keydown', e => { const c = state.evoPres; if (!c || c.step !== 'show') return; if (e.key === 'Escape'){ state.evoPres = null; render(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ c.i = Math.max(0, (c.i || 0) + (e.key === 'ArrowRight' ? 1 : -1)); render(); } });
document.addEventListener('change', e => { const t = e.target, c = state.evoPres; if (!c || !t || !t.dataset || !t.dataset.epsel) return; c.sel[t.dataset.epsel] = t.checked; render(); });
document.addEventListener('input', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.cdf || !CDV.open) return; CDV.f[t.dataset.cdf] = t.value; if (t.dataset.cdf === 'durM') CDV.f.durEdited = true; if (['durM', 'vel', 'distKm', 'hr', 'hon', 'hoff'].includes(t.dataset.cdf)) cdAutoUI(); });
document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.cdf || !CDV.open) return; CDV.f[t.dataset.cdf] = t.value; if (t.dataset.cdf === 'mod') render(); });
document.addEventListener('input', e => { const t = e.target, c = state.evoPres; if (!c || !t || !t.dataset || !t.dataset.epplan) return; c.plan = t.value; });

// ----- PDF da evolução -----
async function epPDF(m){
  const jsPDF = await loadPdfLib();
  const [fonts, logo, chee] = await Promise.all([pdfFonts(), pdfImg(typeof LOGO_HI !== 'undefined' ? LOGO_HI : LOGO), pdfImg(CHEETAH)]);
  const doc = new jsPDF({orientation: 'landscape', unit: 'mm', format: 'a4', compress: true});
  fonts.forEach(([file, fam, sty, b64]) => { doc.addFileToVFS(file, b64); doc.addFont(file, fam, sty); });
  const [NBG, NB38, NB30] = await Promise.all([pdfNoirBg(297, 210), pdfNoirBg(297, 38, true), pdfNoirBg(297, 30, true)]);
  const W = 297, H = 210, M = 14, st = m.st;
  const KC = {up: [23, 116, 74], flat: [110, 100, 100], stuck: [168, 106, 0], down: [190, 20, 20], few: [140, 130, 130]};
  const font = (sty, size, color) => { doc.setFont(sty === 'x' ? 'InterX' : 'Inter', sty === 'x' ? 'normal' : sty); doc.setFontSize(size); doc.setTextColor(...(color || PDF_INK)); };
  const header = (big, small) => {
    doc.addImage(NB30, 'JPEG', 0, 0, W, 30);
    const cw = 38, ch = cw * chee.h / chee.w; doc.addImage(chee.url, 'PNG', W - M - cw, 15 - ch / 2, cw, ch);
    font('x', 17, [255, 255, 255]); doc.text(big, M, 15);
    if (small){ font('italic', 10, [255, 255, 255]); doc.text(small, M, 23); }
    doc.setFillColor(...PDF_RED); doc.rect(0, H - 3, W, 3, 'F');
  };
  const pill = (k, x, y) => { const t = EPK[k]; font('bold', 8, [255, 255, 255]); const w = doc.getTextWidth(t) + 8; doc.setFillColor(...KC[k]); doc.roundedRect(x, y - 4.6, w, 6.6, 3.3, 3.3, 'F'); doc.text(t, x + 4, y); return w; };
  // capa
  doc.addImage(NBG, 'JPEG', 0, 0, W, H);
  const lw = 110, lh = lw * logo.h / logo.w; doc.addImage(logo.url, 'PNG', (W - lw) / 2, 26, lw, lh);
  font('bold', 10, [255, 255, 255]); doc.setCharSpace(1.2); doc.text('SUA EVOLUÇÃO', W / 2, 26 + lh + 16, {align: 'center'}); doc.setCharSpace(0);
  font('italic', 22, [255, 255, 255]); doc.text(st.name, W / 2, 26 + lh + 28, {align: 'center'});
  font('normal', 10, [255, 255, 255]); doc.text(m.period, W / 2, 26 + lh + 37, {align: 'center'});
  // resumo
  doc.addPage(); header('RESUMO DO PERÍODO', m.period);
  const box = (x, y, w, h, big, lab, col) => { doc.setFillColor(...PDF_GRAY); doc.roundedRect(x, y, w, h, 3, 3, 'F'); font('x', 26, col || PDF_RED); doc.text(String(big), x + 8, y + 17); font('normal', 9, PDF_INK); doc.text(lab, x + 8, y + 25, {maxWidth: w - 14}); };
  box(M, 42, 128, 32, m.logs, 'treinos feitos no período'); box(M + 136, 42, 128, 32, String(m.perWeek).replace('.', ','), 'treinos por semana, em média');
  ['up', 'flat', 'stuck', 'down'].forEach((k, i) => { const x = M + i * 68, y = 86; doc.setFillColor(...PDF_GRAY); doc.roundedRect(x, y, 62, 58, 3, 3, 'F'); font('x', 30, KC[k]); doc.text(String(m.cnt[k]), x + 7, y + 20); pill(k, x + 7, y + 31); font('normal', 8.5, PDF_INK); doc.text(EPTXT[k], x + 7, y + 41, {maxWidth: 50}); });
  // visão geral
  doc.addPage(); header('EXERCÍCIO POR EXERCÍCIO', st.name);
  doc.autoTable({startY: 38, margin: {left: M, right: M, top: 38}, theme: 'grid', rowPageBreak: 'avoid',
    head: [['EXERCÍCIO', 'INÍCIO', 'MELHOR', 'ÚLTIMO TREINO', 'SITUAÇÃO']],
    body: m.rows.map(r => [r.name, epMark(r.first, r.U, r.pl) + '\n' + ddmm(r.first.d), epMark(r.best, r.U, r.pl) + '\n' + ddmm(r.best.d), epMark(r.last, r.U, r.pl) + '\n' + ddmm(r.last.d), EPK[r.k] + (r.k !== 'up' && r.k !== 'few' ? '\n' + r.since + (r.since === 1 ? ' treino' : ' treinos') + ' sem superar' : '')]),
    styles: {font: 'Inter', fontSize: 9, textColor: PDF_INK, fillColor: [248, 246, 246], lineColor: [255, 255, 255], lineWidth: 0.6, cellPadding: 2.6, valign: 'middle'},
    headStyles: {fontStyle: 'bold', fontSize: 8.5, fillColor: PDF_RED, textColor: [255, 255, 255]},
    columnStyles: {0: {fontStyle: 'bold', cellWidth: 82}, 4: {fontStyle: 'bold', cellWidth: 46}},
    didParseCell: d => { if (d.section === 'body' && d.column.index === 4){ d.cell.styles.textColor = KC[m.rows[d.row.index].k]; } },
    didDrawPage: () => header('EXERCÍCIO POR EXERCÍCIO', st.name)});
  // um exercício por página
  const shade = (kgs, kg) => { const t = kgs.length > 1 ? kgs.indexOf(kg) / (kgs.length - 1) : 1; return [Math.round(240 - t * (240 - PDF_RED[0])), Math.round(160 - t * 160), Math.round(160 - t * 160)]; };
  const axisY = (x, y, w, h, y0, y1, step, fmt) => { font('normal', 7, [120, 110, 110]); doc.setDrawColor(225, 220, 220); doc.setLineWidth(0.2); for (let v = y0; v <= y1 + 1e-9; v += step){ const yy = y + h - (v - y0) / (y1 - y0) * h; doc.line(x, yy, x + w, yy); doc.text(fmt(v), x - 2, yy + 1.2, {align: 'right'}); } };
  const loadChart = (r, x, y, w, h) => {
    const pts = (r.U === 'kg' ? repSessions(r.ser) : r.ser.map(s => ({d: s.d, kg: s.best.kg}))).slice(-12); if (!pts.length) return;
    const lo = Math.min(...pts.map(p => p.kg)), hi = Math.max(...pts.map(p => p.kg)), range = (hi - lo) || Math.max(hi * 0.2, 2);
    const step = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100].find(s => range / s <= 4) || 100;
    const y0 = Math.max(0, Math.floor(lo / step) * step - step), y1 = Math.ceil(hi / step) * step + step;
    axisY(x, y, w, h, y0, y1, step, v => fmtKg(v));
    const px = i => x + (pts.length === 1 ? w / 2 : 6 + i * (w - 12) / (pts.length - 1)), py = v => y + h - (v - y0) / (y1 - y0) * h;
    doc.setDrawColor(...PDF_RED); doc.setLineWidth(0.8);
    pts.forEach((p, i) => { if (i) doc.line(px(i - 1), py(pts[i - 1].kg), px(i), py(p.kg)); });
    pts.forEach((p, i) => { doc.setFillColor(...PDF_RED); doc.circle(px(i), py(p.kg), 1.2, 'F'); font('bold', 7, PDF_INK); doc.text(r.pl ? plShortV(p.kg) : fmtKg(p.kg), px(i), py(p.kg) - 2.6, {align: 'center'}); font('normal', 6.5, [120, 110, 110]); doc.text(ddmm(p.d), px(i), y + h + 5, {align: 'center'}); });
  };
  const repsChart = (r, x, y, w, h) => {
    const rs = repSessions(r.ser).slice(-8); if (!rs.length) return;
    const hi = Math.max(...rs.flatMap(p => p.reps)), step = hi > 24 ? 10 : hi > 12 ? 5 : 2, y1 = Math.ceil((hi + 1) / step) * step;
    axisY(x, y, w, h, 0, y1, step, v => String(v));
    const kgs = [...new Set(rs.map(p => p.kg))].sort((a, b) => a - b), slot = w / rs.length, nb = Math.max(...rs.map(p => p.reps.length)), gap = 0.8;
    const bw = Math.min(7, (slot * 0.8 - gap * (nb - 1)) / nb);
    rs.forEach((p, i) => {
      const cx = x + slot * i + slot / 2, w0 = p.reps.length * bw + gap * (p.reps.length - 1), x0 = cx - w0 / 2;
      p.reps.forEach((v, k) => { const bh = v / y1 * h, bx = x0 + k * (bw + gap); doc.setFillColor(...shade(kgs, p.kg)); doc.roundedRect(bx, y + h - bh, bw, bh, 0.8, 0.8, 'F'); font('bold', 6.5, PDF_INK); doc.text(String(v), bx + bw / 2, y + h - bh - 1.2, {align: 'center'}); });
      if (i === 0 || p.kg !== rs[i - 1].kg){ font('bold', 7, PDF_RED); doc.text(r.pl ? plLbl(p.kg) : fmtKg(p.kg) + ' kg', cx, y + h - Math.max(...p.reps) / y1 * h - 5, {align: 'center'}); }
      font('normal', 6.5, [120, 110, 110]); doc.text(ddmm(p.d), cx, y + h + 5, {align: 'center'});
    });
  };
  m.rows.forEach(r => {
    doc.addPage(); header(r.name.toUpperCase(), st.name);
    let px = M; px += pill(r.k, px, 42) + 4;
    font('normal', 9, PDF_INK); doc.text(r.k === 'up' ? EPTXT.up : r.k === 'few' ? 'Ainda são poucos treinos para avaliar.' : r.since + (r.since === 1 ? ' treino' : ' treinos') + ' sem superar o melhor.', px, 42);
    const two = r.U === 'kg', cw = two ? (W - 2 * M - 14) / 2 : W - 2 * M - 8;
    font('bold', 8, [120, 110, 110]); doc.text((r.U === 's' ? 'TEMPO' : r.U === 'reps' ? 'REPETIÇÕES' : 'CARGA') + ' EM CADA TREINO', M, 54);
    loadChart(r, M + 8, 60, cw - 8, 82);
    if (two){ font('bold', 8, [120, 110, 110]); doc.text('REPETIÇÕES DE CADA SÉRIE', M + cw + 14, 54); repsChart(r, M + cw + 22, 60, cw - 8, 82); }
    [['INÍCIO', r.first], ['MELHOR', r.best], ['ÚLTIMO TREINO', r.last]].forEach(([l, p], i) => { const x = M + i * 91, y = 158; doc.setFillColor(...PDF_GRAY); doc.roundedRect(x, y, 85, 30, 3, 3, 'F'); font('bold', 7.5, [120, 110, 110]); doc.text(l + ' · ' + ddmm(p.d), x + 6, y + 9); font('x', 13, PDF_INK); doc.text(epMark(p, r.U, r.pl), x + 6, y + 20, {maxWidth: 76}); });
  });
  if (m.plan){ doc.addPage(); header('PRÓXIMOS PASSOS', st.name); font('normal', 12, PDF_INK); doc.text(doc.splitTextToSize(m.plan, W - 2 * M), M, 46); }
  return doc;
}
async function epPDFGo(btn){
  const c = state.evoPres, st = c && db.students.find(s => s.id === c.sid); if (!st) return;
  const t0 = btn ? btn.textContent : ''; if (btn){ btn.disabled = true; btn.textContent = 'Gerando PDF...'; }
  try {
    const doc = await epPDF(epModel(st)), name = ('Evolução - ' + st.name + ' - ' + isoToday().split('-').reverse().join('-')).replace(/[\\/:*?"<>|]+/g, '').trim() + '.pdf', blob = doc.output('blob');
    const file = typeof File === 'function' ? new File([blob], name, {type: 'application/pdf'}) : null, mobile = matchMedia('(pointer: coarse)').matches;
    let cdl = null; try { cdl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch(_){ cdl = null; }
    if (cdl){ try { await cdl.save({filename: name, data: blob}); toast('PDF da evolução pronto'); } catch (e){ if (!e || e.code !== 'declined') toast('Não deu para salvar o PDF por aqui.'); } return; }
    if (mobile && file && navigator.canShare && navigator.canShare({files: [file]})){ try { await navigator.share({files: [file], title: name}); } catch (e){ if (e && e.name !== 'AbortError') doc.save(name); } }
    else doc.save(name);
    toast('PDF da evolução pronto');
  } catch (e){ console.error(e); toast('Não consegui gerar o PDF. Verifique a internet e tente de novo.'); }
  finally { if (btn && btn.isConnected){ btn.disabled = false; btn.textContent = t0; } }
}
/* ---------- relatório de evolução em PDF (retrato, fundo branco, para mandar no WhatsApp) ----------
   Capa na identidade do app; dentro, páginas brancas: resumo com gráficos, uma seção por treino
   (volume do treino + cada exercício com gráfico e explicação) e, se houver, os próximos passos. */
const RL_C = {up: [23, 128, 74], flat: [96, 104, 112], stuck: [176, 110, 0], down: [190, 20, 28], few: [140, 130, 130]};
const rlNum = n => Math.round(n).toLocaleString('pt-BR');
const rlVol = v => v >= 10000 ? (v / 1000).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + ' t' : rlNum(v) + ' kg';
const rlPct = (a, b) => a ? Math.round((b - a) / a * 100) : 0;
const rlSign = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toLocaleString('pt-BR', {maximumFractionDigits: 1});
// séries de um exercício só nos treinos de um dia da ficha (a evolução "naquele treino")
function rlSer(st, id, start, k){
  const s = epSer(st, id, start); if (!k) return s;
  const ds = new Set(st.logs.filter(l => l.day === k).map(l => l.date));
  const f = s.filter(x => ds.has(x.d)); f.unit = s.unit; f.pl = s.pl;
  return f.length ? f : s;
}
function rlRow(st, id, start, k){
  const ser = rlSer(st, id, start, k); if (!ser.length) return null;
  const U = ser.unit || 'kg', r = repStatus(ser);
  const pts = U === 'kg' ? repSessions(ser) : ser.map(s => ({d: s.d, kg: s.best.kg, reps: [], total: 0}));
  if (!pts.length) return null;
  const best = r.best || pts.reduce((a, b) => b.kg > a.kg || (b.kg === a.kg && (b.avg || 0) > (a.avg || 0)) ? b : a, pts[0]);
  return {id, name: lib(id).name, ser, U, pl: !!ser.pl, k: r.k, since: r.since || 0, pts, first: pts[0], last: pts[pts.length - 1], best, n: pts.length};
}
// melhorou desde o início? (mais carga, ou a mesma carga com mais repetições)
const rlBetter = r => r.n >= 2 && (r.last.kg > r.first.kg || (r.U === 'kg' && r.last.kg === r.first.kg && r.last.total > r.first.total));
// o texto de cada exercício, falando com o aluno
function rlTxt(r){
  const f = r.first, l = r.last, b = r.best, U = r.U, V = v => U === 'kg' ? ldV(v, r.pl) : fmtKg(v) + (U === 's' ? ' s' : ' repetições');
  const set = p => U === 'kg' && p.reps && p.reps.length ? `${V(p.kg)} (${p.reps.join('/')})` : V(p.kg);
  if (r.n === 1) return `Só 1 treino registrado no período: ${set(l)}. Ainda é cedo para avaliar.`;
  let a;
  if (l.kg !== f.kg) a = `Você começou com ${set(f)} em ${ddmm(f.d)} e no último treino fez ${set(l)}.`;
  else if (U === 'kg' && l.total !== f.total) a = `Mesma carga do início, ${V(l.kg)}, com ${Math.abs(l.total - f.total)} ${Math.abs(l.total - f.total) === 1 ? 'repetição' : 'repetições'} ${l.total > f.total ? 'a mais' : 'a menos'} no total (de ${f.reps.join('/')} para ${l.reps.join('/')}).`;
  else a = `Você está com a mesma marca do início: ${set(l)}.`;
  const bt = b && (b.kg !== l.kg || (U === 'kg' && b.total !== l.total)) ? ` Seu melhor registro foi ${set(b)}, em ${ddmm(b.d)}.` : '';
  const z = r.k === 'up' ? ' O último treino foi o seu melhor registro neste exercício.'
    : r.k === 'flat' ? ` ${r.since === 1 ? 'No último treino você não superou' : 'Nos ' + r.since + ' últimos treinos você não superou'} essa marca, uma oscilação comum de um treino para outro.`
    : r.k === 'stuck' ? ` Há ${r.since} treinos sem superar essa marca. Estabilizações assim fazem parte do processo e indicam que é hora de rever o estímulo: carga, faixa de repetições ou execução.`
    : r.k === 'down' ? ' Nos 2 últimos treinos o desempenho ficou abaixo do seu melhor. Oscilações assim costumam ter relação com sono, recuperação, estresse ou carga de treino; vale conversarmos para entender a causa e ajustar.' : '';
  return a + bt + z;
}
// a variação que aparece em destaque no cartão
function rlBadge(r){
  const f = r.first, l = r.last;
  if (r.n < 2) return {t: '—', c: RL_C.few, s: ''};
  if (l.kg !== f.kg){ const d = l.kg - f.kg, c = d > 0 ? RL_C.up : RL_C.down;
    if (r.U === 'kg' && !r.pl) return {t: rlSign(d) + ' kg', c, s: rlSign(rlPct(f.kg, l.kg)) + '% desde o início'};
    if (r.U === 'kg') return {t: d > 0 ? 'Subiu' : 'Caiu', c, s: 'carga desde o início'};
    return {t: rlSign(d) + (r.U === 's' ? ' s' : ' reps'), c, s: rlSign(rlPct(f.kg, l.kg)) + '% desde o início'}; }
  if (r.U === 'kg' && l.total !== f.total){ const d = l.total - f.total; return {t: rlSign(d) + ' reps', c: d > 0 ? RL_C.up : RL_C.down, s: 'mesma carga, no total das séries'}; }
  return {t: '=', c: RL_C.flat, s: 'igual ao início'};
}
function rlModel(st){
  const c = state.evoPres, start = epStart(st, c.range);
  const logs = st.logs.filter(l => !l.cardioOnly && (!start || localISO(new Date(l.date)) >= start)).sort((a, b) => a.date < b.date ? -1 : 1);
  const d0 = start || (logs.length ? localISO(new Date(logs[0].date)) : isoToday());
  const weeks = Math.max(1, (new Date(isoToday() + 'T12:00') - new Date(d0 + 'T12:00')) / (7 * 864e5));
  const vols = logs.map(l => sessVol(l)), sets = vols.reduce((a, v) => a + v.sets, 0), vol = vols.reduce((a, v) => a + v.vol, 0);
  const sel = id => c.sel && c.sel[id];
  const used = new Set(), secs = [];
  pdfSlots(st).filter(k => !c.days || c.days[k] !== false).forEach(k => {
    const d = st.days[k]; if (!d || !d.ex.length) return;
    const ids = []; d.ex.forEach(e => e.items.forEach(i => { if (sel(i) && !ids.includes(i)) ids.push(i); }));
    const rows = ids.map(i => rlRow(st, i, start, k)).filter(Boolean); if (!rows.length) return;
    rows.forEach(r => used.add(r.id));
    const dl = logs.filter(l => l.day === k), dv = dl.map(l => ({d: l.date, v: sessVol(l).vol})).filter(x => x.v > 0);
    secs.push({k, lab: slotFull(st, k), title: d.title || 'Treino', rows, n: dl.length, last: dl.length ? dl[dl.length - 1].date : '', vols: dv});
  });
  const allDays = !c.days || pdfSlots(st).every(k => c.days[k] !== false);
  if (allDays){ const rest = epRows(st, start).filter(r => sel(r.id) && !used.has(r.id)).map(r => rlRow(st, r.id, start, '')).filter(Boolean);
    if (rest.length) secs.push({k: '', lab: 'Outros exercícios', title: 'Fora da ficha atual', rows: rest, n: 0, last: '', vols: []}); }
  const rows = secs.flatMap(s => s.rows), cnt = {up: 0, flat: 0, stuck: 0, down: 0, few: 0}; rows.forEach(r => cnt[r.k]++);
  // treinos por semana (semanas começando na segunda), até 16 semanas
  const wk = d => { const x = new Date(localISO(new Date(d)) + 'T12:00'); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return localISO(x); };
  const wmap = {}; logs.forEach(l => { const w = wk(l.date); wmap[w] = (wmap[w] || 0) + 1; });
  const wl = []; for (let w = wk(d0 + 'T12:00'); w <= isoToday(); ){ wl.push({d: w, v: wmap[w] || 0}); const x = new Date(w + 'T12:00'); x.setDate(x.getDate() + 7); w = localISO(x); }
  const gain = r => r.n < 2 ? -1e9 : r.U === 'kg' && r.last.kg === r.first.kg ? (r.last.total - r.first.total) / Math.max(1, r.first.total) * 100 : rlPct(r.first.kg, r.last.kg);
  const tops = rows.filter(r => r.n >= 2 && gain(r) > 0).sort((a, b) => gain(b) - gain(a)).slice(0, 4);
  const att = rows.filter(r => r.k === 'down' || r.k === 'stuck').sort((a, b) => EPO[a.k] - EPO[b.k] || b.since - a.since).slice(0, 4);
  return {st, secs, rows, cnt, attN: cnt.down + cnt.stuck, start: d0, logs: logs.length, perWeek: Math.round(logs.length / weeks * 10) / 10, sets, vol, weeks: wl.slice(-16), tops, att, plan: (c.plan || '').trim(),
    period: (c.range === 'all' ? 'Desde o início' : c.range === 'proto' ? (st.protocol || 'Este protocolo') : 'Últimas ' + c.range + ' semanas') + ' · ' + dueBR(d0) + ' a ' + dueBR(isoToday())};
}
function rlResumo(m){
  const nm = m.st.name.split(' ')[0], R = m.rows.length, bt = m.rows.filter(rlBetter).length;
  let t = `${nm}, no período você fez ${m.logs} ${m.logs === 1 ? 'treino' : 'treinos'}, uma média de ${String(m.perWeek).replace('.', ',')} por semana.`;
  if (R && bt) t += ` ${bt === R ? (R === 1 ? 'No exercício deste relatório' : `Em todos os ${R} exercícios deste relatório`) : `Em ${bt} dos ${R} exercícios deste relatório`}, a carga ou as repetições estão acima do ponto de partida.`;
  if (m.tops.length) t += ` O maior avanço foi em ${m.tops[0].name.toLowerCase()}.`;
  if (m.cnt.up) t += ` Em ${m.cnt.up} ${m.cnt.up === 1 ? 'exercício' : 'exercícios'}, o último treino foi o seu melhor registro.`;
  if (m.attN) t += ' Em parte dos exercícios o desempenho estabilizou ou oscilou nas últimas sessões. Eles estão sinalizados nas páginas de cada treino e são a base para os ajustes do próximo protocolo.';
  return t;
}
async function relPDF(m){
  const jsPDF = await loadPdfLib();
  const [fonts, logo, preto] = await Promise.all([pdfFonts(), pdfImg(typeof LOGO_HI !== 'undefined' ? LOGO_HI : LOGO), pdfImg('img/logo-preto.webp')]);
  const doc = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4', compress: true});
  fonts.forEach(([file, fam, sty, b64]) => { doc.addFileToVFS(file, b64); doc.addFont(file, fam, sty); });
  const NBG = await pdfNoirBg(210, 297);
  const W = 210, H = 297, M = 14, CW = W - 2 * M, st = m.st, GR = [112, 104, 104], LN = [232, 226, 225], SOFT = [248, 245, 244];
  const font = (sty, size, color) => { doc.setFont(sty === 'x' ? 'InterX' : 'Inter', sty === 'x' ? 'normal' : sty); doc.setFontSize(size); doc.setTextColor(...(color || PDF_INK)); };
  // texto com espaço entre as letras: o jsPDF não conta esse espaço ao centralizar, então a conta é feita aqui
  const spaced = (txt, x, y, cs, align) => { doc.setCharSpace(0); const w = doc.getTextWidth(txt) + cs * (txt.length - 1); const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; doc.setCharSpace(cs); doc.text(txt, x0, y); doc.setCharSpace(0); };
  const wrap = (txt, x, y, w, size, color, sty, lh) => { font(sty || 'normal', size, color); const ls = doc.splitTextToSize(txt, w); doc.text(ls, x, y, {lineHeightFactor: lh || 1.4}); return y + ls.length * size * 0.3528 * (lh || 1.4); };
  const page = (title) => {
    doc.addPage();
    const lw = 26, lh = lw * preto.h / preto.w; doc.addImage(preto.url, 'PNG', M, 9, lw, lh);
    font('bold', 7.5, GR); spaced('RELATÓRIO DE EVOLUÇÃO', W - M, 14, 0.8, 'right');
    font('normal', 9, PDF_INK); doc.text(st.name + (title ? ' · ' + title : ''), W - M, 19.5, {align: 'right', maxWidth: 120});
    doc.setDrawColor(...PDF_RED); doc.setLineWidth(0.6); doc.line(M, 9 + lh + 3, W - M, 9 + lh + 3);
    doc.setFillColor(...PDF_RED); doc.rect(0, H - 2.5, W, 2.5, 'F');
    return 9 + lh + 12;
  };
  const pill = (k, x, y, right) => { const t = EPK[k]; font('bold', 7.5, [255, 255, 255]); const w = doc.getTextWidth(t) + 7; const x0 = right ? x - w : x; doc.setFillColor(...RL_C[k]); doc.roundedRect(x0, y - 4.3, w, 6.2, 3.1, 3.1, 'F'); doc.text(t, x0 + 3.5, y); return w; };
  const niceStep = (range, n) => [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 50000].find(s => range / s <= n) || 100000;
  const gridY = (x, y, w, h, y0, y1, step, fmt) => { font('normal', 6.5, GR); doc.setDrawColor(...LN); doc.setLineWidth(0.2);
    for (let v = y0; v <= y1 + 1e-9; v += step){ const yy = y + h - (v - y0) / (y1 - y0) * h; doc.line(x, yy, x + w, yy); doc.text(fmt(v), x - 1.8, yy + 1.1, {align: 'right'}); } };
  // gráfico de linha (carga, tempo, repetições), com o valor em cada ponto
  const lineChart = (pts, x, y, w, h, lbl, color, int) => {
    pts = pts.slice(-12); if (!pts.length) return;
    const lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v)), raw = niceStep((hi - lo) || Math.max(hi * 0.2, 2), h < 24 ? 2.5 : 4), step = int ? (raw === 2.5 ? 5 : Math.max(1, raw)) : raw;
    const y0 = Math.max(0, Math.floor(lo / step) * step - step), y1 = Math.ceil(hi / step) * step + step;
    gridY(x, y, w, h, y0, y1, step, v => fmtKg(v));
    const px = i => x + (pts.length === 1 ? w / 2 : 5 + i * (w - 10) / (pts.length - 1)), py = v => y + h - (v - y0) / (y1 - y0) * h;
    doc.setDrawColor(...color); doc.setLineWidth(0.7); pts.forEach((p, i) => { if (i) doc.line(px(i - 1), py(pts[i - 1].v), px(i), py(p.v)); });
    const every = pts.length > 8 ? 2 : 1;
    pts.forEach((p, i) => { doc.setFillColor(...color); doc.circle(px(i), py(p.v), i === pts.length - 1 ? 1.4 : 1, 'F');
      if (i % every === 0 || i === pts.length - 1){ font('bold', 6.5, PDF_INK); doc.text(lbl(p), px(i), py(p.v) - 2.4, {align: 'center'}); }
      font('normal', 6, GR); if (i % every === 0 || i === pts.length - 1) doc.text(ddmm(p.d), px(i), y + h + 4, {align: 'center'}); });
  };
  // gráfico de barras (volume de cada treino, treinos por semana)
  const barChart = (pts, x, y, w, h, lbl, xl, color) => {
    if (!pts.length) return; const hi = Math.max(1, ...pts.map(p => p.v)), step = niceStep(hi, 4), y1 = Math.ceil(hi / step) * step || step;
    gridY(x, y, w, h, 0, y1, step, lbl); const slot = w / pts.length, bw = Math.min(12, slot * 0.62);
    pts.forEach((p, i) => { const cx = x + slot * i + slot / 2, bh = p.v / y1 * h, last = i === pts.length - 1;
      doc.setFillColor(...(last ? color : color.map(c => Math.round(c + (255 - c) * 0.45)))); if (bh > 0.3) doc.roundedRect(cx - bw / 2, y + h - bh, bw, bh, 0.8, 0.8, 'F');
      if (pts.length <= 12 || last || i % 2 === 0){ font('bold', 6, PDF_INK); if (p.v) doc.text(lbl(p.v), cx, y + h - bh - 1.4, {align: 'center'}); font('normal', 6, GR); doc.text(xl(p), cx, y + h + 4, {align: 'center'}); } });
  };
  const secTitle = (t, y, x) => { font('bold', 8, PDF_RED); doc.setCharSpace(0.9); doc.text(t.toUpperCase(), x || M, y); doc.setCharSpace(0); return y + 5; };

  // 1. capa
  doc.addImage(NBG, 'JPEG', 0, 0, W, H);
  const lw = 112, lh = lw * logo.h / logo.w; doc.addImage(logo.url, 'PNG', (W - lw) / 2, 52, lw, lh);
  let y = 52 + lh + 26;
  font('bold', 10, [255, 255, 255]); spaced('RELATÓRIO DE EVOLUÇÃO', W / 2, y, 2, 'center');
  doc.setDrawColor(...PDF_RED); doc.setLineWidth(0.8); doc.line(W / 2 - 14, y + 5, W / 2 + 14, y + 5);
  font('italic', 26, [255, 255, 255]); doc.text(doc.splitTextToSize(st.name, CW), W / 2, y + 19, {align: 'center'});
  font('normal', 11, [235, 225, 225]); doc.text(m.period, W / 2, y + 30, {align: 'center'});
  if (m.secs.length && m.secs.length <= 6){ font('normal', 9, [210, 195, 195]); doc.text(m.secs.filter(s => s.k).map(s => s.lab + ': ' + s.title).join('  ·  '), W / 2, y + 39, {align: 'center', maxWidth: CW}); }
  font('bold', 7.5, [255, 255, 255]); doc.text('Jau Training', W / 2, H - 22, {align: 'center'});
  font('normal', 7.5, [210, 195, 195]); doc.text('Gerado em ' + dueBR(isoToday()), W / 2, H - 16, {align: 'center'});

  // 2. resumo
  y = page('Resumo');
  font('x', 20, PDF_INK); doc.text('Como foi o período', M, y + 2); font('normal', 9.5, GR); doc.text(m.period, M, y + 8);
  y = wrap(rlResumo(m), M, y + 17, CW, 10.5, PDF_INK) + 4;
  const tiles = [[m.logs, 'treinos feitos'], [String(m.perWeek).replace('.', ','), 'treinos por semana'], [rlNum(m.sets), 'séries feitas'], [m.vol ? rlVol(m.vol) : '—', 'levantados no total']];
  const tw = (CW - 9) / 4; tiles.forEach(([v, l], i) => { const x = M + i * (tw + 3); doc.setFillColor(...SOFT); doc.roundedRect(x, y, tw, 24, 2.5, 2.5, 'F'); font('x', 17, PDF_RED); doc.text(String(v), x + 5, y + 11); font('normal', 8, PDF_INK); doc.text(l, x + 5, y + 18); });
  y += 33;
  if (m.rows.length){
    y = secTitle('Situação dos exercícios', y);
    const ks = ['up', 'flat', 'stuck', 'down', 'few'].filter(k => m.cnt[k]); let x = M; const tot = m.rows.length;
    ks.forEach(k => { const w = CW * m.cnt[k] / tot; doc.setFillColor(...RL_C[k]); doc.rect(x, y, w, 7, 'F'); if (w > 7){ font('bold', 8, [255, 255, 255]); doc.text(String(m.cnt[k]), x + w / 2, y + 4.9, {align: 'center'}); } x += w; });
    y += 12; x = M;
    ks.forEach(k => { doc.setFillColor(...RL_C[k]); doc.circle(x + 1.5, y - 1.2, 1.5, 'F'); font('normal', 8.5, PDF_INK); const t = `${EPK[k]} (${m.cnt[k]})`; doc.text(t, x + 4.5, y); x += doc.getTextWidth(t) + 11; });
    y += 5; font('normal', 7.5, GR);
    doc.text('Evoluindo: o último treino foi o melhor registro · Estável: 1 ou 2 treinos sem superar o melhor · Estagnado: 3 treinos ou mais sem superar o melhor · Regredindo: os 2 últimos treinos abaixo do melhor', M, y, {maxWidth: CW}); y += 11;
  }
  if (m.weeks.length > 1){
    y = secTitle('Treinos por semana', y);
    barChart(m.weeks, M + 7, y + 2, CW - 7, 34, v => String(Math.round(v)), p => ddmm(p.d), PDF_RED); y += 47;
  }
  const colW = (CW - 8) / 2, yL = y;
  const list = (title, rows, x, color, fn, more) => { let yy = secTitle(title, yL, x); if (!rows.length){ font('normal', 9, GR); doc.text('Nada por aqui.', x, yy + 2); return yy + 8; }
    rows.forEach(r => { doc.setFillColor(...(typeof color === 'function' ? color(r) : color)); doc.rect(x, yy - 1, 1, 10, 'F'); font('bold', 9.5, PDF_INK); doc.text(doc.splitTextToSize(r.name, colW - 5)[0], x + 4, yy + 2.5); font('normal', 8.5, GR); doc.text(fn(r), x + 4, yy + 7.3, {maxWidth: colW - 5}); yy += 14; }); if (more){ font('italic', 8.5, GR); doc.text(more, x + 4, yy + 1); yy += 6; } return yy; };
  const mk = p => p.reps && p.reps.length ? ' (' + p.reps.join('/') + ')' : '';
  const delta = r => { const b = rlBadge(r), a = epMark(r.first, r.U, r.pl).split(' · ')[0], z = epMark(r.last, r.U, r.pl).split(' · ')[0];
    return r.first.kg === r.last.kg && r.U === 'kg' ? `${z}: de ${r.first.reps.join('/')} para ${r.last.reps.join('/')} · ${b.t}` : `de ${a} para ${z}${mk(r.last)} · ${b.t}`; };
  doc.x0 = M; const yA = list('Maiores avanços', m.tops, M, RL_C.up, delta);
  const yB = list('Onde vamos ajustar', m.att, M + colW + 8, r => RL_C[r.k], r => `${r.k === 'down' ? 'Regredindo há ' + r.since + ' treinos' : 'Sem superar o melhor há ' + r.since + ' treinos'} · melhor: ${epMark(r.best, r.U, r.pl).split(' · ')[0]}${mk(r.best)}`, m.attN > m.att.length ? 'Os outros estão nas páginas de cada treino.' : '');
  y = Math.max(yA, yB);

  // 3. uma seção por treino
  const CH = 66;
  const card = (r, y0) => {
    const b = rlBadge(r), x = M;
    doc.setDrawColor(...LN); doc.setLineWidth(0.3); doc.setFillColor(255, 255, 255); doc.roundedRect(x, y0, CW, CH, 3, 3, 'FD');
    doc.setFillColor(...RL_C[r.k]); doc.rect(x, y0 + 4, 1.2, CH - 8, 'F');
    font('bold', 12, PDF_INK); doc.text(doc.splitTextToSize(r.name, CW - 70)[0], x + 6, y0 + 9);
    pill(r.k, x + CW - 5, y0 + 9, true);
    font('normal', 7.5, GR); doc.text(`${r.n} ${r.n === 1 ? 'treino' : 'treinos'} registrados`, x + 6, y0 + 14);
    const ty = wrap(rlTxt(r), x + 6, y0 + 20.5, CW - 58, 8.8, PDF_INK, 'normal', 1.35);
    // variação em destaque, à direita do texto
    font('x', 17, b.c); doc.text(b.t, x + CW - 6, y0 + 23, {align: 'right'}); font('normal', 7, GR); doc.text(b.s, x + CW - 6, y0 + 28, {align: 'right'});
    const gy = Math.max(ty + 3, y0 + 33), gh = y0 + CH - 9 - gy;
    const U = r.U, lbl = p => U === 'kg' ? (r.pl ? plShortV(p.v) : fmtKg(p.v)) : fmtKg(p.v);
    // carga igual em todos os treinos: o que mudou foram as repetições, então o gráfico mostra a soma delas
    const sameKg = U === 'kg' && r.pts.length > 1 && r.pts.every(p => p.kg === r.pts[0].kg) && r.pts.some(p => p.total !== r.pts[0].total);
    font('bold', 6.5, GR); doc.text(sameKg ? 'REPETIÇÕES SOMADAS EM CADA TREINO (MESMA CARGA)' : U === 's' ? 'TEMPO (s) EM CADA TREINO' : U === 'reps' ? 'REPETIÇÕES EM CADA TREINO' : 'CARGA EM CADA TREINO' + (r.pl ? '' : ' (kg)'), x + 6, gy - 1);
    if (gh > 10) lineChart(r.pts.map(p => ({d: p.d, v: sameKg ? p.total : p.kg})), x + 14, gy + 2, CW - 70, gh - 2, sameKg ? (p => String(p.v)) : lbl, PDF_RED, sameKg || U !== 'kg');
    // início, melhor e último
    const bx = x + CW - 46;
    [['Início', r.first], ['Melhor', r.best], ['Último', r.last]].forEach(([t, p], i) => { const yy = y0 + 32 + i * ((CH - 38) / 3);
      font('bold', 6.5, GR); doc.text(t.toUpperCase() + ' · ' + ddmm(p.d), bx, yy + 2); font('bold', 9, i === 2 ? PDF_INK : [70, 62, 62]); doc.text(epMark(p, U, r.pl).split(' · ')[0] + (U === 's' ? ' s' : U === 'reps' ? ' reps' : ''), bx, yy + 6.5);
      if (p.reps && p.reps.length){ font('normal', 7.5, GR); doc.text(p.reps.join(' / ') + ' reps', bx + 40, yy + 6.5, {align: 'right'}); } });
  };
  m.secs.forEach(s => {
    y = page(s.lab);
    font('bold', 8.5, PDF_RED); doc.setCharSpace(1); doc.text(s.lab.toUpperCase(), M, y); doc.setCharSpace(0);
    font('x', 20, PDF_INK); doc.text(doc.splitTextToSize(s.title, CW)[0], M, y + 8.5);
    const up = s.rows.filter(r => r.k === 'up').length;
    let line = s.n ? `Você fez este treino ${s.n} ${s.n === 1 ? 'vez' : 'vezes'} no período (o último em ${ddmm(s.last)}).` : 'Exercícios que você fez no período e que não estão na ficha atual.';
    const bt = s.rows.filter(rlBetter).length;
    line += bt ? ` ${bt === s.rows.length ? (bt === 1 ? 'No exercício deste treino' : `Em todos os ${bt} exercícios`) : `Em ${bt} de ${s.rows.length} exercícios`}, você está acima do ponto de partida` + (up ? `; em ${up}, o último treino foi o melhor registro.` : '.') : up ? ` Em ${up} ${up === 1 ? 'exercício' : 'exercícios'}, o último treino foi o melhor registro.` : '';
    y = wrap(line, M, y + 16, CW, 10, PDF_INK) + 2;
    if (s.vols.length >= 2){
      const f = s.vols[0].v, l = s.vols[s.vols.length - 1].v, p = rlPct(f, l);
      y = secTitle('Volume do treino (kg levantados)', y + 2);
      font('normal', 8.5, GR); doc.text(`Do primeiro ao último treino: de ${rlVol(f)} para ${rlVol(l)} (${rlSign(p)}%). Volume = carga × repetições, somando todas as séries válidas.`, M, y + 1, {maxWidth: CW});
      barChart(s.vols.slice(-12), M + 9, y + 6, CW - 9, 30, v => v >= 1000 ? fmtKg(Math.round(v / 100) / 10) + 'k' : String(Math.round(v)), p2 => ddmm(p2.d), PDF_RED);
      y += 46;
    }
    s.rows.forEach(r => { if (y + CH > H - 10) y = page(s.lab); card(r, y); y += CH + 5; });
  });

  // 4. próximos passos
  if (m.plan){
    y = page('Próximos passos');
    font('x', 20, PDF_INK); doc.text('Próximos passos', M, y + 2);
    y = wrap(m.plan, M, y + 13, CW, 11, PDF_INK, 'normal', 1.5);
  }
  // número das páginas
  const np = doc.getNumberOfPages(); for (let i = 2; i <= np; i++){ doc.setPage(i); font('normal', 7, GR); doc.text(`${i} de ${np}`, W - M, H - 6, {align: 'right'}); }
  return doc;
}
async function relPDFGo(btn){
  const c = state.evoPres, st = c && db.students.find(s => s.id === c.sid); if (!st) return;
  const t0 = btn ? btn.textContent : ''; if (btn){ btn.disabled = true; btn.textContent = 'Gerando o relatório...'; }
  try { const doc = await relPDF(rlModel(st)); await pdfDeliver(doc, pdfName('Relatório de evolução', st)); toast('Relatório pronto'); }
  catch (e){ console.error(e); toast('Não consegui gerar o relatório. Verifique a internet e tente de novo.'); }
  finally { if (btn && btn.isConnected){ btn.disabled = false; btn.textContent = t0; } }
}
const ED_RO_OK = new Set(['p-day', 'ex-tog', 'ap-tab', 'apoio-tog', 'ap-col', 'nx-mode', 'pdf-ficha', 'p-back', 'vid-open', 'p-edit', 'p-track', 'p-anam', 'p-open']);
function edLock(){
  const m = document.querySelector('main.edro'); if (!m) return;
  m.querySelectorAll('.edlay, .nxbar, .sectionhead + *').forEach(root => {
    root.querySelectorAll('input, textarea').forEach(i => { i.readOnly = true; i.tabIndex = -1; if (i.type === 'checkbox' || i.type === 'radio' || i.type === 'file' || i.type === 'date' || i.type === 'range') i.disabled = true; });
    root.querySelectorAll('select').forEach(x => { x.disabled = true; });
    root.querySelectorAll('[contenteditable]').forEach(x => x.setAttribute('contenteditable', 'false'));
    root.querySelectorAll('[draggable="true"]').forEach(x => x.setAttribute('draggable', 'false'));
    root.querySelectorAll('[data-act]').forEach(x => { if (!ED_RO_OK.has(x.dataset.act) && !x.closest('.pfemb')) x.hidden = true; });
  });
}
function drawCharts(){ edLock(); document.querySelectorAll('[data-chart]').forEach(drawChart); document.querySelectorAll('[data-pline]').forEach(drawPLine); const pd = document.querySelector('.pfdays'), po = pd && pd.querySelector('.pfdt.on'); if (pd && po && pd.scrollWidth > pd.clientWidth) pd.scrollLeft = Math.max(0, po.offsetLeft - pd.offsetLeft - 16); }

/* ---------- PDF das apresentações ----------
   Cada slide é montado numa tela 16:9 fora da vista (com o mesmo CSS da apresentação)
   e "fotografado" pelo próprio navegador, para o PDF sair igual ao que aparece na videochamada. */
let shotLibP = null;
function loadShotLib(){
  if (shotLibP) return shotLibP;
  shotLibP = new Promise((res, rej) => { const el = document.createElement('script'); el.src = 'vendor/modern-screenshot.js'; el.onload = () => window.modernScreenshot ? res(window.modernScreenshot) : rej(new Error('shot')); el.onerror = () => rej(new Error('shot')); document.head.appendChild(el); })
    .catch(e => { shotLibP = null; throw e; });
  return shotLibP;
}
async function pdfDeliver(doc, name){
  const blob = doc.output('blob'), file = typeof File === 'function' ? new File([blob], name, {type: 'application/pdf'}) : null, mobile = matchMedia('(pointer: coarse)').matches;
  let cdl = null; try { cdl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch(_){ cdl = null; }
  if (cdl){ try { await cdl.save({filename: name, data: blob}); } catch (e){ if (!e || e.code !== 'declined') throw e; } return; }
  if (mobile && file && navigator.canShare && navigator.canShare({files: [file]})){ try { await navigator.share({files: [file], title: name}); } catch (e){ if (e && e.name !== 'AbortError') doc.save(name); } }
  else doc.save(name);
}
const pdfName = (k, st) => (k + ' - ' + st.name + ' - ' + isoToday().split('-').reverse().join('-')).replace(/[\\/:*?"<>|]+/g, '').trim() + '.pdf';
// o fundo da apresentação (luz vermelha + granulado) vira uma imagem pronta antes da captura,
// porque a biblioteca de captura não lê os desenhos em SVG usados no fundo
async function shotBg(win, el, w, h, sc){
  const cs = win.getComputedStyle(el), urls = String(cs.backgroundImage).split('url("').slice(1).map(s => s.slice(0, s.indexOf('")')));
  const sizes = String(cs.backgroundSize).split(',').map(s => s.trim());
  const dim = u => { try { const s = decodeURIComponent(u.slice(u.indexOf(',') + 1)), vb = s.match(/viewBox=['"]\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/);
    if (vb) return [+vb[1], +vb[2]]; const W = s.match(/width=['"]([\d.]+)/), H = s.match(/height=['"]([\d.]+)/); if (W && H) return [+W[1], +H[1]]; } catch(e){} return [1600, 900]; };
  const load = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  const c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
  const x = c.getContext('2d'); x.fillStyle = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : '#0D0A0B'; x.fillRect(0, 0, c.width, c.height);
  for (let k = urls.length - 1; k >= 0; k--){
    const u = urls[k]; if (!u.startsWith('data:image/svg')) continue; const im = await load(u), sz = sizes[k] || sizes[0] || '', px = sz.match(/^([\d.]+)px/);
    if (px){ const ts = Math.round(+px[1] * sc), t = document.createElement('canvas'); t.width = t.height = ts; t.getContext('2d').drawImage(im, 0, 0, ts, ts); x.fillStyle = x.createPattern(t, 'repeat'); x.fillRect(0, 0, c.width, c.height); }
    else { const [iw, ih] = dim(u), s = Math.max(c.width / iw, c.height / ih); x.drawImage(im, (c.width - iw * s) / 2, 0, iw * s, ih * s); }
  }
  return c.toDataURL('image/jpeg', .92);
}
async function slidesPDF(slides, cls, name, btn){
  const t0 = btn ? btn.textContent : '', say = s => { if (btn && btn.isConnected) btn.textContent = s; };
  if (btn) btn.disabled = true; say('Preparando o PDF...');
  const W = 1280, H = 720; let fr = null;
  try {
    const [shot, jsPDF] = await Promise.all([loadShotLib(), loadPdfLib()]);
    fr = document.createElement('iframe'); fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
    fr.style.cssText = `position:fixed;left:-${W + 400}px;top:0;width:${W}px;height:${H}px;border:0;pointer-events:none`;
    document.body.appendChild(fr);
    const d = fr.contentDocument;
    d.open(); d.write(`<!doctype html><html lang="pt-BR" data-theme="dark"><head><meta charset="utf-8"><link rel="stylesheet" href="${new URL('styles.css', location.href).href}"><style>html,body{margin:0;overflow:hidden;background:#130D0D}.pshow{position:relative;inset:auto;width:${W}px;height:${H}px;box-sizing:border-box}.pres-slide{overflow:hidden}.pres-top{min-height:34px}</style></head><body><div class="pshow ${cls}"><div class="pres-top"><span class="muted small" id="pg"></span></div><div class="pres-slide"><div class="ps-in" id="sl"></div></div><div></div></div></body></html>`); d.close();
    await new Promise(r => { const l = d.querySelector('link'); if (l.sheet) return r(); l.onload = r; l.onerror = r; setTimeout(r, 5000); });
    const root = d.querySelector('.pshow'), box = d.querySelector('.pres-slide'), sl = d.getElementById('sl'), pg = d.getElementById('pg');
    let doc = null; const bgs = {};
    const bgFor = async h => { if (!(h in bgs)){ try { bgs[h] = await shotBg(fr.contentWindow, root, W, h, 1.5); } catch(e){ bgs[h] = null; } } return bgs[h]; };
    for (let k = 0; k < slides.length; k++){
      say(`Gerando PDF... ${k + 1} de ${slides.length}`);
      root.style.height = H + 'px'; fr.style.height = H + 'px';
      sl.innerHTML = slides[k]; pg.textContent = `${k + 1} de ${slides.length}`;
      sl.querySelectorAll('[data-chart]').forEach(drawChart);
      await Promise.all([...sl.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
      try { await d.fonts.ready; } catch(e){}
      // slide mais alto que a tela (ficha comprida, tabela grande): a página cresce em vez de cortar
      let h = H; if (box.scrollHeight > box.clientHeight + 2){ h = H + box.scrollHeight - box.clientHeight + 16; root.style.height = h + 'px'; fr.style.height = h + 'px'; sl.querySelectorAll('[data-chart]').forEach(drawChart); }
      root.style.removeProperty('background'); const bg = await bgFor(h);
      if (bg) root.style.setProperty('background', `#0D0A0B url("${bg}") 0 0 / 100% 100% no-repeat`, 'important');
      await new Promise(r => setTimeout(r, 80));
      const url = await shot.domToJpeg(root, {width: W, height: h, scale: 1.5, quality: .84, backgroundColor: '#130D0D'});
      if (!doc) doc = new jsPDF({orientation: 'landscape', unit: 'px', format: [W, h], hotfixes: ['px_scaling'], compress: true});
      else doc.addPage([W, h], h > W ? 'portrait' : 'landscape');
      doc.addImage(url, 'JPEG', 0, 0, W, h, undefined, 'FAST');
    }
    say('Salvando...'); await pdfDeliver(doc, name);
    return true;
  } catch (e){ console.error(e); return false; }
  finally { if (fr) fr.remove(); if (btn && btn.isConnected){ btn.disabled = false; btn.textContent = t0; } }
}
async function presPDFGo(btn){
  const st = state.pres && db.students.find(s => s.id === state.pres.sid); if (!st) return;
  const ok = await slidesPDF(presSlides(st), '', pdfName('Protocolo', st), btn);
  toast(ok ? 'PDF da apresentação pronto' : 'Não consegui gerar o PDF. Verifique a internet e tente de novo.');
}
async function epSlidesPDFGo(btn){
  const c = state.evoPres, st = c && db.students.find(s => s.id === c.sid); if (!st) return;
  const ok = await slidesPDF(epSlides(epModel(st)), 'epshow', pdfName('Evolução', st), btn);
  if (ok) toast('PDF da evolução pronto'); else epPDFGo(btn);   // se a captura falhar neste aparelho, sai o PDF simples
}
let rzT; window.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(drawCharts, 120); });

function evolution(st){
  const ids = [];
  Object.values(st.days).forEach(d => d.ex.forEach(e => e.items.forEach(i => { if (!ids.includes(i)) ids.push(i); })));
  st.logs.forEach(l => l.entries.forEach(e => e.items.forEach(i => { if (!ids.includes(i)) ids.push(i); })));
  const rows = ids.map(id => ({id, ser: seriesFor(st, id)})).filter(r => r.ser.length);
  if (!rows.length) return `<div class="empty">${state.mode === 'aluno' ? 'Assim que você registrar cargas' : 'Assim que ' + esc(st.name.split(' ')[0]) + ' registrar cargas'}, os gráficos de evolução aparecem aqui.</div>`;
  if (!state.evoLib || !rows.some(r => r.id === state.evoLib)) state.evoLib = rows[0].id;
  const cur = rows.find(r => r.id === state.evoLib), ser = cur.ser, U = ser.unit || 'kg', mode = state.evoMode === 'reps' && U !== 'kg' ? 'max' : state.evoMode;
  const first = ser[0].best, last = ser[ser.length - 1].best, delta = last.kg - first.kg, best = Math.max(...ser.map(p => p.best.kg));
  const pe = planExFor(st, cur.id);
  const partners = pe ? pe.items.filter(i => i !== cur.id).map(i => lib(i).name) : [];
  const ctx = pe && pe.method !== 'normal' ? `<p class="evctx">${methPill(pe.method)}${partners.length ? '<span>junto com ' + esc(partners.join(' e ')) + '</span>' : ''}</p>` : '';
  const lines = chartLines(mode, ser, U);
  const legendHTML = lines.length > 1 && mode !== 'reps' ? `<div class="clegend">${lines.map(l => `<span><i style="background:${l.color}"></i>${l.name}</span>`).join('')}</div>` : '';
  const recent = ser.slice(-6).reverse();
  const nS = Math.max(...ser.map(s => s.sets.length));
  const table = `<details class="ctable"><summary>Ver tabela</summary><div class="tablewrap"><table><thead><tr><th>Data</th>${Array.from({length: nS}, (_, k) => `<th>S${k + 1}</th>`).join('')}</tr></thead><tbody>${recent.map(s => `<tr><td>${ddmm(s.d)}</td>${Array.from({length: nS}, (_, k) => { const p = s.sets[k]; return `<td>${p ? (U === 's' ? fmtKg(p.kg) + ' s' + (p.reps ? ' · ' + esc(p.reps) : '') : (ser.pl ? plShortV(p.kg) : fmtKg(p.kg)) + ' × ' + esc(p.reps || '–')) : '–'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  return `${state.mode !== 'aluno' ? `<div class="evpres"><button type="button" class="btn sm" data-act="ep-open" data-v="${st.id}">Apresentar evolução</button><button type="button" class="btn sm ghost" data-act="ep-open" data-v="${st.id}" data-kind="rel">Relatório em PDF</button></div>` : ''}<section class="card evo-head">
      <label class="small muted" for="evo-sel">Exercício</label>
      <select id="evo-sel" class="selbox" data-change="evo">${rows.map(r => `<option value="${r.id}" ${r.id === cur.id ? 'selected' : ''}>${esc(lib(r.id).name)}</option>`).join('')}</select>
      ${ctx}
      ${repStatusHTML(st, ser)}
      <div class="stats">
        <div class="stat"><span>Última</span><b>${ser.pl ? plTxtV(last.kg) : fmtKg(last.kg) + ' ' + U}</b></div>
        <div class="stat"><span>Recorde</span><b>${ser.pl ? plTxtV(best) : fmtKg(best) + ' ' + U}</b></div>
        <div class="stat"><span>Desde ${ddmm(ser[0].d)}</span><b class="${delta > 0 ? 'up' : ''}">${ser.pl ? plDelta(first.kg, last.kg) : (delta > 0 ? '+' : '') + fmtKg(delta) + ' ' + U}</b></div>
      </div>
      <div class="seg" role="group" aria-label="Tipo de gráfico"><button type="button" data-act="evomode" data-v="serie" aria-pressed="${mode === 'serie'}">Por série</button><button type="button" data-act="evomode" data-v="max" aria-pressed="${mode === 'max'}">${U === 's' ? 'Maior tempo' : 'Maior carga'}</button>${U === 'kg' ? `<button type="button" data-act="evomode" data-v="reps" aria-pressed="${mode === 'reps'}">Repetições</button>` : ''}</div>
      ${legendHTML}
      <div class="chart" data-chart='${esc(JSON.stringify({mode, data: ser, unit: U, pl: !!ser.pl}))}'></div>
      <p class="small muted">${U === 's' ? (mode === 'serie' ? 'Exercício por tempo: uma linha para cada série de trabalho, em segundos. Toque no gráfico para ver o tempo e a carga, se houver.' : 'Maior tempo segurado em cada treino, em segundos.') : mode === 'reps' ? 'Cada grupo é um treino e cada barra é uma série, com as repetições que o aluno fez. A carga aparece em cima quando muda, e as barras ficam mais fortes quando ela sobe.' : (mode === 'serie' ? 'Uma linha para cada série de trabalho (aquecimento e preparatória ficam de fora). Toque no gráfico para ver carga e repetições.' : 'Maior carga feita em cada treino.')}</p>
      ${table}
    </section>
    <section class="card"><p class="eyebrow" style="margin-bottom:6px">Todos os exercícios</p><div class="evlist">${(state.evoAll ? rows : rows.filter((r, i) => i < 6 || r.id === cur.id)).map(r => {
      const d = r.ser[r.ser.length - 1].best.kg - r.ser[0].best.kg, px = planExFor(st, r.id);
      return `<button type="button" class="evrow" data-act="evo" data-v="${r.id}" aria-pressed="${r.id === cur.id}"><span class="nm">${esc(lib(r.id).name)}${px ? methPill(px.method, 'inl') : ''}${repTag(r.ser)}</span>${spark(r.ser)}<span class="vl">${r.ser.pl ? plTxtV(r.ser[r.ser.length - 1].best.kg) : fmtKg(r.ser[r.ser.length - 1].best.kg) + ' ' + r.ser.unit}<small class="${d > 0 ? '' : 'flat'}">${r.ser.pl ? plDelta(r.ser[0].best.kg, r.ser[r.ser.length - 1].best.kg) : (d > 0 ? '+' + fmtKg(d) : '=') + ' ' + r.ser.unit}</small></span></button>`;
    }).join('')}</div>${rows.length > 6 ? `<button type="button" class="moreb" data-act="evo-all">${state.evoAll ? 'Mostrar menos' : 'Ver todos os exercícios (' + rows.length + ')'}</button>` : ''}</section>
    ${st.logs.some(l => l.sample) ? '<p class="sample">O histórico das últimas 10 semanas é de exemplo, para demonstrar os gráficos. Os treinos registrados no app entram junto.</p>' : ''}`;
}

/* ---------- header ---------- */
const TABI = {
  inicio: HOMEI,
  treino: '<svg class="ti" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  evolucao: '<svg class="ti" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 19h16M6 15l4-4 3 3 5-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  perfil: '<svg class="ti" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5" stroke="currentColor" stroke-width="2"/><path d="M5 20c1.2-3.6 4-5.2 7-5.2s5.8 1.6 7 5.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};
/* ---------- ajustes e pendências (UX bloco 1) ---------- */
const ICON_GEAR = '<svg class="gear" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
/* ---------- e-mail quando o aluno some (3 dias de treino seguidos) ---------- */
const FALTA_DEF = 'Oi, {nome}! Senti sua falta nos treinos dos últimos dias. Aconteceu alguma coisa? Se a rotina apertou, me conta que a gente ajusta o treino para caber na sua semana. Bora voltar? 💪';
const FALTA = {list: null, loading: false, msg: '', busy: false};
function faltaCfg(){ return Object.assign({on: true, msg: FALTA_DEF}, (db.settings || {}).faltaMail || {}); }
function faltaCloud(){ return typeof sb !== 'undefined' && !!sb; }
function faltaLoad(){
  if (!faltaCloud() || FALTA.loading || FALTA.list !== null) return;
  FALTA.loading = true;
  try { sb.from('falta_sent').select('student_id,missed,sent_at').order('sent_at', {ascending: false}).limit(5)
    .then(r => { FALTA.list = r.error ? [] : (r.data || []); FALTA.loading = false; render(); }, () => { FALTA.list = []; FALTA.loading = false; }); } catch(e){ FALTA.list = []; FALTA.loading = false; }
}
function faltaHTML(){
  if (faltaCloud() && !isP()) return '';
  const c = faltaCfg(); faltaLoad();
  const when = iso => { const d = new Date(iso); return d.toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'}) + ' ' + d.toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'}); };
  const list = (FALTA.list || []).map(x => { const s = db.students.find(y => y.id === x.student_id); return `<li><b>${esc(s ? s.name : 'Aluno removido')}</b><span>${x.missed ? x.missed + ' treinos sem aparecer · ' : ''}${esc(when(x.sent_at))}</span></li>`; }).join('');
  return `<section class="card fcard"><p class="eyebrow">E-mail quando o aluno some</p>
    <p class="small">Quando um aluno passa <b>3 dias de treino seguidos</b> sem treinar, ele recebe um e-mail seu. Os dias de descanso da ficha não contam. Vai uma vez só por sumiço, e só volta a valer depois que ele treinar de novo. Sai do seu Gmail, todo dia às 10h.</p>
    <div class="seg fseg" role="group" aria-label="E-mail automático"><button type="button" data-act="falta-on" data-v="1" aria-pressed="${!!c.on}">Ligado</button><button type="button" data-act="falta-on" data-v="0" aria-pressed="${!c.on}">Desligado</button></div>
    <label class="fmsg">Mensagem <span class="hint">{nome} vira o primeiro nome do aluno. Para um aluno não receber, marque isso nos dados dele, em Editar ficha.</span><textarea id="falta-msg" data-falta="1" rows="4">${esc(c.msg)}</textarea></label>
    <div class="frow"><button type="button" class="btn sm ghost" data-act="falta-test" ${FALTA.busy ? 'disabled' : ''}>${FALTA.busy ? 'Enviando…' : 'Enviar um teste para mim'}</button>${c.msg !== FALTA_DEF ? '<button type="button" class="linkbtn small" data-act="falta-def">Voltar ao texto padrão</button>' : ''}</div>
    ${FALTA.msg ? `<p class="small fnote">${esc(FALTA.msg)}</p>` : ''}
    ${faltaCloud() ? `<p class="eyebrow fsub">Últimos e-mails enviados</p>${list ? `<ul class="flist">${list}</ul>` : `<p class="small muted">${FALTA.list === null ? 'Carregando…' : 'Nenhum ainda.'}</p>`}` : '<p class="small muted">No rascunho o envio é só simulado.</p>'}
  </section>`;
}
async function faltaTest(){
  FALTA.busy = true; FALTA.msg = ''; render();
  if (!faltaCloud()){ await new Promise(r => setTimeout(r, 600)); FALTA.busy = false; FALTA.msg = 'Rascunho: no app de verdade, o teste chega no seu e-mail em alguns segundos.'; render(); return; }
  try {
    const cfg = window.JAU_CONFIG || {}, s = await sb.auth.getSession(), tok = s && s.data && s.data.session ? s.data.session.access_token : cfg.supabaseKey;
    const r = await fetch(String(cfg.supabaseUrl || '').replace(/\/$/, '') + '/functions/v1/lembrete-falta', {method: 'POST', headers: {'Content-Type': 'application/json', apikey: cfg.supabaseKey, Authorization: 'Bearer ' + tok}, body: JSON.stringify({action: 'test', msg: faltaCfg().msg})});
    let d = null; try { d = await r.json(); } catch(_){}
    FALTA.msg = r.status === 404 ? 'A função lembrete-falta ainda não foi criada no Supabase.' : d && d.sent ? 'Teste enviado para ' + d.to + '. Confira a caixa de entrada (e o spam).' : 'Não deu certo: ' + ((d && d.error) || 'erro ' + r.status) + '.';
  } catch(e){ FALTA.msg = 'Não deu certo. Confira a internet e tente de novo.'; }
  FALTA.busy = false; render();
}
document.addEventListener('input', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.falta) return; db.settings = db.settings || {}; db.settings.faltaMail = Object.assign(faltaCfg(), {msg: t.value}); clearTimeout(window.__fmT); window.__fmT = setTimeout(save, 600); });
document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.nofalta) return; const s = stu(); if (!s) return; s.noFaltaMail = t.checked; save(); toast(t.checked ? 'Este aluno não vai receber o e-mail de falta.' : 'E-mail de falta ligado para este aluno.'); });
/* ---------- pesquisa de satisfação ---------- */
const PQ = [
  {k: 'tempo', l: 'Há quanto tempo você treina com a consultoria?', t: 'opt', o: ['Menos de 3 meses', '3 a 6 meses', '6 meses a 1 ano', 'Mais de 1 ano']},
  {k: 'atend', l: 'Como você avalia o atendimento?', h: 'Atenção, respostas e disponibilidade.', t: 'nota', n: 5},
  {k: 'result', l: 'Como você avalia os resultados que alcançou até agora?', t: 'nota', n: 5},
  {k: 'expect', l: 'A consultoria atendeu às suas expectativas?', t: 'opt', o: ['Superou', 'Atendeu', 'Atendeu em parte', 'Não atendeu']},
  {k: 'acomp', l: 'Como tem sido treinar com acompanhamento?', t: 'txt', ph: 'Conte em poucas palavras'},
  {k: 'app', l: 'O que você achou do app de treino?', t: 'nota', n: 5},
  {k: 'nps', l: 'De 0 a 10, o quanto você indicaria a consultoria para um amigo?', t: 'nps'},
  {k: 'gosta', l: 'O que você mais gosta na consultoria?', t: 'txt', op: 1},
  {k: 'melhora', l: 'O que poderia melhorar?', t: 'txt', op: 1},
  {k: 'msg', l: 'Quer deixar uma mensagem sobre a sua experiência?', h: 'Ela pode virar um depoimento, se você autorizar logo abaixo.', t: 'area', op: 1},
  {k: 'pub', l: 'Posso publicar o seu depoimento nas minhas redes?', t: 'opt', o: ['Sim, com meu nome', 'Sim, só com as iniciais', 'Não']}
];
const PQS = {ans: {}, open: false, err: '', img: null};
const pqCfg = () => (db.settings || {}).pesq || null;
const pqOpenNow = () => { const c = pqCfg(); return !!(c && c.open && (!c.until || c.until >= isoToday())); };
const PQR = {list: null, pid: null, loading: false, mine: {}, busy: false, delAsk: null};
const pqCloud = () => typeof sb !== 'undefined' && !!sb;
const pqLS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } };
const pqRow = x => ({id: x.id, sid: x.student_id, pid: x.pesquisa_id, at: x.created_at, ans: x.answers || {}});
const pqResp = () => { const c = pqCfg(); return c && PQR.pid === c.id ? (PQR.list || []) : []; };
function pqLoadAll(){
  const c = pqCfg(); if (!c || !pqCloud() || PQR.loading || PQR.pid === c.id) return;
  PQR.loading = true;
  sb.from('pesquisa_resp').select('*').eq('pesquisa_id', c.id).order('created_at', {ascending: true}).then(r => {
    PQR.loading = false; PQR.pid = c.id; PQR.list = r.error ? [] : (r.data || []).map(pqRow); PQR.err = r.error ? (/pesquisa_resp/.test(r.error.message || '') ? 'sql' : 'erro') : ''; render();
  }, () => { PQR.loading = false; });
}
// aluno: já respondeu esta rodada? (guarda no aparelho para não piscar o convite)
function pqMine(st){
  const c = pqCfg(); if (!c || !st) return true;
  const key = c.id + ':' + st.id;
  if (pqLS('jau-pq-ok:' + key) === '1') return true;
  if (isP()){ pqLoadAll(); return pqResp().some(r => r.sid === st.id); }
  if (PQR.mine[key] === undefined && pqCloud()){
    PQR.mine[key] = 'carregando';
    sb.from('pesquisa_resp').select('id').eq('pesquisa_id', c.id).eq('student_id', st.id).limit(1).then(r => {
      PQR.mine[key] = r.error ? 'erro' : (r.data && r.data.length ? true : false);
      if (PQR.mine[key] === true) pqLS('jau-pq-ok:' + key, '1');
      render();
    }, () => { PQR.mine[key] = 'erro'; });
  }
  return PQR.mine[key] !== false;
}
const pqLaterKey = st => 'jau-pq-depois:' + ((pqCfg() || {}).id || '') + ':' + st.id;
async function pqSend(st){
  const miss = PQ.filter(q => !q.op && (PQS.ans[q.k] === undefined || PQS.ans[q.k] === ''));
  if (miss.length){ PQS.err = 'Falta responder: ' + miss.map(q => PQ.indexOf(q) + 1).join(', ') + '.'; render(); return; }
  if (isP()){ toast('Esta é só a prévia de como o aluno vê. Quem envia é o aluno.'); return; }
  const c = pqCfg(); if (!c || !pqCloud() || PQR.busy) return;
  const ans = {}; PQ.forEach(q => { const v = PQS.ans[q.k]; if (v !== undefined && v !== '') ans[q.k] = typeof v === 'string' ? v.trim().slice(0, 2000) : v; });
  PQR.busy = true; PQS.err = ''; render();
  const {error} = await sb.from('pesquisa_resp').insert({id: uid(), pesquisa_id: c.id, student_id: st.id, answers: ans});
  PQR.busy = false;
  if (error && error.code !== '23505'){ PQS.err = navigator.onLine === false ? 'Sem internet agora. Suas respostas continuam aqui: é só tentar de novo.' : 'Não consegui enviar. Tente de novo em instantes.'; render(); return; }
  pqLS('jau-pq-ok:' + c.id + ':' + st.id, '1'); PQR.mine[c.id + ':' + st.id] = true;
  PQS.open = false; PQS.ans = {}; render(); toast('Obrigado! Suas respostas foram enviadas.');
}
async function pqDelete(id){
  if (PQR.delAsk !== id){ PQR.delAsk = id; render(); return; }
  PQR.delAsk = null;
  const {error} = await sb.from('pesquisa_resp').delete().eq('id', id);
  if (error){ toast('Não consegui apagar. Tente de novo.'); return; }
  PQR.list = (PQR.list || []).filter(r => r.id !== id); render(); toast('Resposta apagada.');
}
// ----- aluno -----
function pqCard(st){
  if (!st || !pqOpenNow()) return '';
  if (PQS.open && PQS.sid === st.id) return pqForm(st);
  if (pqMine(st) || pqLS(pqLaterKey(st)) === isoToday()) return '';
  if (PQS.open && PQS.sid === st.id) return pqForm(st);
  return `<section class="card pqcard"><span class="pqic" aria-hidden="true">★</span><div><p class="eyebrow">Pesquisa de fim de ano</p><b>Como está sendo treinar com a consultoria?</b><span class="small muted">São 2 minutinhos. A sua opinião ajuda a melhorar o acompanhamento.</span></div><div class="pqacts"><button type="button" class="btn sm" data-act="pq-start">Responder</button><button type="button" class="linkbtn" data-act="pq-later">Depois</button></div></section>`;
}
function pqField(q){
  const v = PQS.ans[q.k];
  if (q.t === 'opt') return `<div class="pqopts">${q.o.map(o => `<button type="button" data-act="pq-set" data-k="${q.k}" data-v="${esc(o)}" aria-pressed="${v === o}">${esc(o)}</button>`).join('')}</div>`;
  if (q.t === 'nota') return `<div class="pqnota" role="group">${Array.from({length: q.n}, (_, i) => i + 1).map(n => `<button type="button" data-act="pq-set" data-k="${q.k}" data-v="${n}" aria-pressed="${+v === n}" aria-label="${n}">${n <= (+v || 0) ? '★' : '☆'}</button>`).join('')}<span class="small muted">${v ? v + ' de ' + q.n : ''}</span></div>`;
  if (q.t === 'nps') return `<div class="pqnps">${Array.from({length: 11}, (_, i) => i).map(n => `<button type="button" data-act="pq-set" data-k="${q.k}" data-v="${n}" aria-pressed="${v !== undefined && +v === n}">${n}</button>`).join('')}</div><div class="pqnpsl small muted"><span>Não indicaria</span><span>Indicaria com certeza</span></div>`;
  return `<textarea data-pq="${q.k}" rows="${q.t === 'area' ? 5 : 2}" placeholder="${esc(q.ph || '')}">${esc(v || '')}</textarea>`;
}
function pqForm(st){
  return `<section class="card pqform"><p class="eyebrow">Pesquisa de satisfação${isP() ? ' · prévia' : ''}</p><h2 class="serif">Conta pra gente, ${esc(st.name.split(' ')[0])}</h2>
    ${PQ.map((q, i) => `<div class="pqq"><p class="pql"><span>${i + 1}</span>${esc(q.l)}${q.op ? ' <small>(opcional)</small>' : ''}</p>${q.h ? `<p class="small muted pqh">${esc(q.h)}</p>` : ''}${pqField(q)}</div>`).join('')}
    ${PQS.err ? `<p class="pqerr">${esc(PQS.err)}</p>` : ''}
    <div class="pqacts"><button type="button" class="btn" data-act="pq-send" ${PQR.busy ? 'disabled' : ''}>${PQR.busy ? 'Enviando…' : 'Enviar respostas'}</button><button type="button" class="linkbtn" data-act="pq-cancel">Cancelar</button></div></section>`;
}
// ----- personal -----
function pqStats(list){
  const avg = k => { const v = list.map(r => +r.ans[k]).filter(n => n > 0); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : null; };
  const nps = list.map(r => +r.ans.nps).filter(n => !isNaN(n)), pro = nps.filter(n => n >= 9).length, det = nps.filter(n => n <= 6).length;
  return {n: list.length, atend: avg('atend'), result: avg('result'), app: avg('app'), nps: nps.length ? Math.round((pro - det) / nps.length * 100) : null};
}
const ANR = {ask: false, mail: true, busy: false};
// e-mail da anamnese (Edge Function "aviso-anamnese", Gmail do personal). kind: 'novo' | 'lembrete'
async function anamMail(ids, kind){
  ids = (ids || []).filter(Boolean); if (!ids.length) return {sent: 0, semEmail: []};
  let d = null;
  if (!faltaCloud()){ await new Promise(r => setTimeout(r, 400)); const sts = ids.map(i => db.students.find(s => s.id === i)).filter(Boolean); d = {sim: true, ok: sts.filter(s => /@/.test(s.email || '')).map(s => s.id), semEmail: sts.filter(s => !/@/.test(s.email || '')).map(s => s.id)}; d.sent = d.ok.length; }
  else try {
    const cfg = window.JAU_CONFIG || {}, s = await sb.auth.getSession(), tok = s && s.data && s.data.session ? s.data.session.access_token : cfg.supabaseKey;
    const r = await fetch(String(cfg.supabaseUrl || '').replace(/\/$/, '') + '/functions/v1/aviso-anamnese', {method: 'POST', headers: {'Content-Type': 'application/json', apikey: cfg.supabaseKey, Authorization: 'Bearer ' + tok}, body: JSON.stringify({ids, kind})});
    try { d = await r.json(); } catch(_){}
    if (r.status === 404) return {err: 'O e-mail ainda não está ligado: falta criar a função aviso-anamnese no Supabase.'};
    if (!r.ok || !d) return {err: 'O e-mail não saiu: ' + ((d && d.error) || 'erro ' + r.status) + '.'};
  } catch(e){ return {err: 'O e-mail não saiu. Confira a internet e tente de novo.'}; }
  const at = new Date().toISOString();
  (d.ok || []).forEach(i => { const s = db.students.find(x => x.id === i); if (s) s.anamMail = {at, kind}; });
  if ((d.ok || []).length) save();
  return d;
}
const anamMailTxt = d => d.err ? d.err : (d.sent ? 'E-mail enviado para ' + d.sent + (d.sent === 1 ? ' aluno' : ' alunos') : 'Nenhum e-mail enviado') + ((d.semEmail || []).length ? ' (' + d.semEmail.length + ' sem e-mail no cadastro)' : '') + '.';
function anamReqHTML(){
  const sts = db.students || []; if (!sts.length) return '';
  if (asmCloud() && !ASM.loaded && !ASM.loading) asmLoad().then(ch => { if (ch) render(); });
  const pend = sts.filter(s => s.askAnam), done = pend.filter(s => asmFor(s).some(a => a.kind === 'anamnese' && a.created_at > s.askAnam));
  const since = pend.map(s => s.askAnam).sort()[0], rest = sts.length - pend.length;
  const doneIds = new Set(done.map(s => s.id)), wait = pend.filter(s => !doneIds.has(s.id));
  const lastMail = pend.map(s => s.anamMail && s.anamMail.at > s.askAnam ? s.anamMail.at : '').filter(Boolean).sort().pop();
  const confirm = ANR.ask ? `<div class="anrconf"><p class="small"><b>Pedir para ${rest === sts.length ? 'todos os ' + sts.length + ' alunos' : 'os outros ' + rest + ' alunos'}?</b> O convite aparece no Início deles a partir de agora.</p>
    <button type="button" class="anrmail" data-act="anr-mail" aria-pressed="${ANR.mail}"><span aria-hidden="true">${ANR.mail ? '✓' : ''}</span>Avisar também por e-mail</button><div class="row"><button type="button" class="btn sm" data-act="anam-all" data-v="1">Sim, pedir</button><button type="button" class="linkbtn" data-act="anam-all" data-v="0">Cancelar</button></div></div>` : '';
  return `<section class="card pqadm anreq"><p class="eyebrow">Nova anamnese</p>
    <p class="small">Pede para os alunos responderem a anamnese de novo, com fotos opcionais. As respostas antigas continuam guardadas. O convite aparece no Início de cada aluno até ele responder; quem toca em "Depois" vê de novo no dia seguinte.</p>
    ${pend.length ? `<div class="pqstats"><div><b>${asmCloud() && !ASM.loaded ? '…' : done.length}</b><span>de ${pend.length} já ${done.length === 1 ? 'respondeu' : 'responderam'}</span></div></div><p class="small muted">Pedido feito em ${esc(dateBR(since, {day: '2-digit', month: '2-digit', year: 'numeric'}))}.${lastMail ? ' Último e-mail em ' + esc(dateBR(lastMail, {day: '2-digit', month: '2-digit'})) + '.' : ''} As respostas aparecem na aba Anamnese de cada aluno.</p>
    ${wait.length && !ANR.ask && !(asmCloud() && !ASM.loaded) ? `<button type="button" class="btn sm ghost anrrem" data-act="anam-remind" ${ANR.busy ? 'disabled' : ''}>${ANR.busy ? 'Enviando…' : 'Lembrar por e-mail quem não respondeu (' + wait.length + ')'}</button>` : ''}` : ''}
    <div class="anmsgbox"><label class="small" for="anam-msg"><b>Mensagem no convite</b><span class="muted"> · aparece no card do Início dos alunos</span></label>
      <textarea id="anam-msg" rows="6" maxlength="600">${esc(anamMsg())}</textarea>
      <div class="row"><button type="button" class="btn sm ghost" data-act="anam-msg-save">Salvar mensagem</button>${db.settings && db.settings.anamMsg ? '<button type="button" class="linkbtn" data-act="anam-msg-pad">Voltar ao texto padrão</button>' : ''}</div></div>
    ${confirm || `<div class="row">${rest ? `<button type="button" class="btn sm" data-act="anam-all">${pend.length ? 'Pedir também para os outros ' + rest : 'Pedir para todos os alunos (' + sts.length + ')'}</button>` : ''}${pend.length ? `<button type="button" class="btn sm ghost" data-act="anam-all-off">Encerrar pedido</button>` : ''}</div>`}
  </section>`;
}

// ===== Ajustes em menu: lista por assunto; cada item abre só aquele ajuste =====
const AJI = {
  pesq: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
  anam: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8.5 12h7M8.5 16h5"/>',
  prog: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  falta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  wa: '<path d="M5 19l1.2-3.6A8 8 0 1 1 9 18.5z"/>',
  notif: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  tema: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 0 0 16z" fill="currentColor"/>',
  bk: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
  conta: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'
};
const AJG = [['Alunos', [['pesq', 'Pesquisa de satisfação'], ['anam', 'Nova anamnese'], ['prog', 'Sugestão de progressão'], ['falta', 'E-mail "Senti sua falta"']]],
  ['Contato e avisos', [['wa', 'WhatsApp'], ['notif', 'Notificações']]],
  ['App e conta', [['tema', 'Aparência'], ['bk', 'Backup'], ['conta', 'Conta']]]];
const AJN = Object.fromEntries(AJG.flatMap(g => g[1]));
function ajSum(k){
  try {
    if (k === 'pesq'){ const n = pqResp().length; return (pqOpenNow() ? 'Aberta' : 'Fechada') + (n ? ' · ' + n + (n === 1 ? ' resposta' : ' respostas') : ''); }
    if (k === 'anam'){ const pend = db.students.filter(s => s.askAnam); if (!pend.length) return 'Nenhum pedido aberto';
      const ok = pend.filter(s => asmFor(s).some(a => a.kind === 'anamnese' && a.created_at > s.askAnam)).length; return ok + ' de ' + pend.length + ' responderam'; }
    if (k === 'prog') return progOn() ? 'Ligada' : 'Desligada';
    if (k === 'falta') return faltaCfg().on ? 'Ligado' : 'Desligado';
    if (k === 'wa'){ const w = waNum().replace(/^55/, ''); return w.length >= 10 ? '(' + w.slice(0, 2) + ') ' + w.slice(2, -4) + '-' + w.slice(-4) : 'Não cadastrado'; }
    if (k === 'notif') return ({on: 'Ligadas neste aparelho', off: 'Desligadas neste aparelho', denied: 'Bloqueadas no aparelho', 'ios-browser': 'Instale o app na tela inicial', nosupport: 'Não disponível aqui', checking: 'Verificando…'})[notifState()] || '';
    if (k === 'tema') return ({auto: 'Automático', light: 'Claro', dark: 'Escuro'})[themeGet()] || '';
    if (k === 'bk'){ const t0 = bkLast(); if (!t0) return 'Nunca feito'; const d = Math.floor((Date.now() - t0) / 864e5); return 'Último ' + (d < 1 ? 'hoje' : d === 1 ? 'ontem' : 'há ' + d + ' dias'); }
    if (k === 'conta') return AUTH.user ? AUTH.user.email : '';
  } catch(e){}
  return '';
}
function ajBody(k){
  const b = {pesq: pesqHTML, anam: anamReqHTML, falta: faltaHTML, notif: notifHTML, tema: themeHTML, bk: bkHTML, conta: () => `<section class="card">${accountHTML()}</section>`,
    wa: () => `<section class="card form"><label>Seu WhatsApp <span class="hint">Os alunos falam com você por ele, direto do exercício. Com DDD, só números.</span><input id="set-wa" inputmode="tel" data-setwa="1" value="${esc(waNum().replace(/^55/, ''))}" placeholder="21984183052"></label></section>`, prog: () => `<section class="card form"><p class="eyebrow">Sugestão de progressão</p><p class="small muted">Quando o aluno bate o topo da faixa em todas as séries de trabalho, o app pergunta como foi a execução e sugere subir, repetir ou manter a carga no próximo treino. A resposta aparece para você no feed.</p><div class="seg" role="group" aria-label="Sugestão de progressão"><button type="button" data-act="prog-cfg" data-v="on" aria-pressed="${progOn()}">Ligada</button><button type="button" data-act="prog-cfg" data-v="off" aria-pressed="${!progOn()}">Desligada</button></div></section>`}[k];
  const h = b ? b() : '';
  return h && h.replace(/\s/g, '') ? h : `<section class="card"><p class="small muted">${k === 'notif' ? 'As notificações não estão disponíveis neste aparelho. No iPhone, elas funcionam com o app instalado na tela inicial.' : 'Nada para ajustar aqui.'}</p></section>`;
}
function ajustesView(){
  const k = state.aj && AJN[state.aj] ? state.aj : '';
  if (k) return `<main class="wrap v-narrow v-ajustes">
    <button type="button" class="linkbtn ajback" data-act="aj-back">‹ Ajustes</button>
    <div class="sectionhead"><div><p class="eyebrow">Ajustes</p><h2>${esc(AJN[k])}</h2></div></div>
    <div class="ajbody">${ajBody(k)}</div>
  </main>`;
  if (typeof pqLoadAll === 'function') pqLoadAll();
  return `<main class="wrap v-narrow v-ajustes">
    <div class="sectionhead"><div><p class="eyebrow">Painel do personal</p><h2>Ajustes</h2></div></div>
    ${AJG.map(([g, items]) => `<p class="ajgrp">${g}</p><div class="card ajlist">${items.map(([id, n]) => `<button type="button" class="ajrow" data-act="aj-open" data-v="${id}"><span class="ajic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${AJI[id]}</svg></span><span class="ajtx"><b>${esc(n)}</b><small>${esc(ajSum(id))}</small></span><span class="ajch" aria-hidden="true">›</span></button>`).join('')}</div>`).join('')}
  </main>`;
}
const pqLine = r => { const a = r.ans || {}, ns = [a.atend, a.result, a.app].map(Number).filter(x => x > 0), m = ns.length ? (ns.reduce((x, y) => x + y, 0) / ns.length).toFixed(1).replace('.', ',') : '';
  return [new Date(r.at).toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit', year: '2-digit'}), m ? 'nota ' + m + '/5' : '', a.nps != null && a.nps !== '' ? 'indicação ' + a.nps + '/10' : ''].filter(Boolean).join(' · '); };
function pesqHTML(){
  pqLoadAll();
  const c = pqCfg(), list = pqResp(), s = pqStats(list), open = pqOpenNow(), dep = list.filter(r => pqTexts(r).length && /^Sim/.test(r.ans.pub || ''));
  const f = v => v === null ? '—' : String(v).replace('.', ',');
  return `<section class="card pqadm"><p class="eyebrow">Pesquisa de satisfação</p>
    <p class="small">Quando aberta, aparece um convite no Início de cada aluno até ele responder. Quem toca em "Depois" vê de novo no dia seguinte. Fechada, some para todos, e as respostas continuam aqui.</p>
    ${PQR.err === 'sql' ? '<p class="pqerr">Falta rodar o SQL da pesquisa no Supabase (supabase/pesquisa.sql).</p>' : ''}
    <div class="pqrow"><div class="seg" role="group"><button type="button" data-act="pq-open" data-v="1" aria-pressed="${open}">Aberta</button><button type="button" data-act="pq-open" data-v="0" aria-pressed="${!open}">Fechada</button></div>
      <label class="pquntil">Até <input type="date" data-pquntil="1" value="${esc((c && c.until) || '')}"></label></div>
    ${!open && list.length ? '<button type="button" class="linkbtn small pqnew" data-act="pq-new">Começar uma pesquisa nova (para o ano que vem, por exemplo)</button>' : ''}
    ${c && PQR.pid !== c.id ? '<p class="small muted">Carregando respostas…</p>' : ''}
    <div class="pqstats"><div><b>${s.n}</b><span>${s.n === 1 ? 'resposta' : 'respostas'} de ${db.students.length}</span></div><div><b>${f(s.atend)}</b><span>Atendimento</span></div><div><b>${f(s.result)}</b><span>Resultados</span></div><div><b>${f(s.app)}</b><span>App</span></div><div><b>${f(s.nps)}</b><span>NPS</span></div></div>
    ${list.length ? `<details class="pqlist" ${PQS.listOpen ? 'open' : ''}><summary>Ver as respostas (${list.length})</summary>${list.slice(0, PQS.more || 5).map(r => { const st = db.students.find(x => x.id === r.sid); return `<details class="pqone"><summary><b>${esc(r.nome || (st ? st.name : 'Aluno'))}</b><span>${esc(pqLine(r))}</span></summary><div class="pqresp"><b>${esc(r.nome || (st ? st.name : 'Aluno'))}${r.sample ? ' · exemplo' : ''}</b><span class="small muted">${esc(r.ans.tempo || '')} · atendimento ${r.ans.atend || '—'}/5 · resultados ${r.ans.result || '—'}/5 · app ${r.ans.app || '—'}/5 · indicação ${r.ans.nps ?? '—'}/10 · ${esc(r.ans.expect || '')}</span>${['acomp', 'gosta', 'melhora', 'msg'].filter(k => (r.ans[k] || '').trim()).map(k => `<p><small>${esc(PQ.find(q => q.k === k).l)}</small>${esc(r.ans[k])}</p>`).join('')}<span class="pqpub">${esc(r.ans.pub || '')}</span><span class="small muted">${esc(new Date(r.at).toLocaleDateString('pt-BR'))} · <button type="button" class="linkbtn small" data-act="pq-del" data-v="${r.id}">${PQR.delAsk === r.id ? 'Toque de novo para apagar' : 'Apagar'}</button></span></div></details>`; }).join('')}${list.length > (PQS.more || 5) ? `<button type="button" class="linkbtn small pqmore" data-act="pq-more">Ver mais ${Math.min(5, list.length - (PQS.more || 5))} ${Math.min(5, list.length - (PQS.more || 5)) === 1 ? 'resposta' : 'respostas'}</button>` : ''}</details>` : ''}
    <p class="eyebrow pqsub">Depoimentos autorizados</p>
    ${dep.length ? dep.slice(0, PQS.depMore || 3).map(r => { const st = db.students.find(x => x.id === r.sid); return `<div class="pqdep">${(() => { const k = pqTexts(r).includes('msg') ? 'msg' : pqTexts(r)[0], m = r.ans[k].trim(); return `<p>“${esc(m.length > 160 ? m.slice(0, 157) + '…' : m)}”</p>`; })()}<span class="small muted">${pqTexts(r).length} ${pqTexts(r).length === 1 ? 'resposta escrita' : 'respostas escritas'} para escolher</span><span class="small muted">${esc(pqWho(st, r))}${r.sample ? ' · exemplo' : ''}</span><button type="button" class="btn sm" data-act="pq-img" data-v="${r.id}">Criar imagem para o Instagram</button></div>`; }).join('') + (dep.length > (PQS.depMore || 3) ? `<button type="button" class="linkbtn small pqmore" data-act="pq-depmore">Ver todos os ${dep.length} depoimentos</button>` : '') : '<p class="small muted">Nenhum depoimento autorizado ainda.</p>'}
  </section>`;
}
const PQT = {acomp: 'Como tem sido treinar com acompanhamento', gosta: 'O que mais gosta na consultoria', melhora: 'O que poderia melhorar', msg: 'Sobre a experiência'};
const pqTempo = t => ({'Menos de 3 meses': 'Na consultoria há menos de 3 meses', '3 a 6 meses': 'Na consultoria entre 3 e 6 meses', '6 meses a 1 ano': 'Na consultoria entre 6 meses e 1 ano', 'Mais de 1 ano': 'Na consultoria há mais de 1 ano'})[t] || 'Consultoria online';
const pqTexts = r => Object.keys(PQT).filter(k => (r.ans[k] || '').trim());
function pqWho(st, r){ const n = (r.nome || (st ? st.name : 'Aluno')).replace(/\s*\(.*?\)\s*/g, ' ').trim().split(/\s+/); return /iniciais/.test(r.ans.pub) ? n.map(p => p[0].toUpperCase() + '.').join(' ') : n[0] + (n.length > 1 ? ' ' + n[n.length - 1][0].toUpperCase() + '.' : ''); }
// ----- imagem do depoimento (1080 x 1350) -----
function pqLoadImg(src){ return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }
const NOIR_BG = "data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%201000%201800%27%20preserveAspectRatio%3D%27xMidYMid%20slice%27%3E%3Cdefs%3E%3CradialGradient%20id%3D%27a1%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23FF6B52%27%20stop-opacity%3D%270.95%27%2F%3E%3Cstop%20offset%3D%270.14%27%20stop-color%3D%27%23F2432F%27%20stop-opacity%3D%270.85%27%2F%3E%3Cstop%20offset%3D%270.32%27%20stop-color%3D%27%23C61E25%27%20stop-opacity%3D%270.62%27%2F%3E%3Cstop%20offset%3D%270.52%27%20stop-color%3D%27%238E141A%27%20stop-opacity%3D%270.34%27%2F%3E%3Cstop%20offset%3D%270.74%27%20stop-color%3D%27%235A0E12%27%20stop-opacity%3D%270.12%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%233A0A0D%27%20stop-opacity%3D%270%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27b1%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23F23A2C%27%20stop-opacity%3D%270.95%27%2F%3E%3Cstop%20offset%3D%270.2%27%20stop-color%3D%27%23D3252A%27%20stop-opacity%3D%270.82%27%2F%3E%3Cstop%20offset%3D%270.42%27%20stop-color%3D%27%23A3161D%27%20stop-opacity%3D%270.58%27%2F%3E%3Cstop%20offset%3D%270.64%27%20stop-color%3D%27%236E1015%27%20stop-opacity%3D%270.3%27%2F%3E%3Cstop%20offset%3D%270.84%27%20stop-color%3D%27%233A0B0E%27%20stop-opacity%3D%270.1%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%231A0A0B%27%20stop-opacity%3D%270%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27b2%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%230D0A0B%27%20stop-opacity%3D%271%27%2F%3E%3Cstop%20offset%3D%270.45%27%20stop-color%3D%27%230D0A0B%27%20stop-opacity%3D%270.92%27%2F%3E%3Cstop%20offset%3D%270.75%27%20stop-color%3D%27%230D0A0B%27%20stop-opacity%3D%270.45%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%230D0A0B%27%20stop-opacity%3D%270%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27b3%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.55%27%2F%3E%3Cstop%20offset%3D%270.18%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.451%27%2F%3E%3Cstop%20offset%3D%270.38%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.275%27%2F%3E%3Cstop%20offset%3D%270.58%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.132%27%2F%3E%3Cstop%20offset%3D%270.78%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.044%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.0%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27a2%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.3%27%2F%3E%3Cstop%20offset%3D%270.18%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.246%27%2F%3E%3Cstop%20offset%3D%270.38%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.15%27%2F%3E%3Cstop%20offset%3D%270.58%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.072%27%2F%3E%3Cstop%20offset%3D%270.78%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.024%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.0%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27a3%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.45%27%2F%3E%3Cstop%20offset%3D%270.18%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.369%27%2F%3E%3Cstop%20offset%3D%270.38%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.225%27%2F%3E%3Cstop%20offset%3D%270.58%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.108%27%2F%3E%3Cstop%20offset%3D%270.78%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.036%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.0%27%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%271000%27%20height%3D%271800%27%20fill%3D%27%230D0A0B%27%2F%3E%3Cellipse%20cx%3D%27500%27%20cy%3D%27-150%27%20rx%3D%27860%27%20ry%3D%27700%27%20fill%3D%27url%28%23b1%29%27%2F%3E%3Cellipse%20cx%3D%27500%27%20cy%3D%27860%27%20rx%3D%27700%27%20ry%3D%27760%27%20fill%3D%27url%28%23b2%29%27%2F%3E%3Cellipse%20cx%3D%27500%27%20cy%3D%27-30%27%20rx%3D%27320%27%20ry%3D%27120%27%20fill%3D%27url%28%23b3%29%27%2F%3E%3Cellipse%20cx%3D%27190%27%20cy%3D%271290%27%20rx%3D%27768%27%20ry%3D%27520%27%20fill%3D%27url%28%23a2%29%27%2F%3E%3Cellipse%20cx%3D%27-110%27%20cy%3D%271290%27%20rx%3D%27640%27%20ry%3D%27400%27%20fill%3D%27url%28%23a1%29%27%2F%3E%3Cellipse%20cx%3D%271050%27%20cy%3D%271350%27%20rx%3D%27154%27%20ry%3D%27200%27%20fill%3D%27url%28%23a3%29%27%2F%3E%3C%2Fsvg%3E";
const NOIR_BG_D = "data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%201600%201000%27%20preserveAspectRatio%3D%27xMidYMid%20slice%27%3E%3Cdefs%3E%3CradialGradient%20id%3D%27a1%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23FF6B52%27%20stop-opacity%3D%270.95%27%2F%3E%3Cstop%20offset%3D%270.14%27%20stop-color%3D%27%23F2432F%27%20stop-opacity%3D%270.85%27%2F%3E%3Cstop%20offset%3D%270.32%27%20stop-color%3D%27%23C61E25%27%20stop-opacity%3D%270.62%27%2F%3E%3Cstop%20offset%3D%270.52%27%20stop-color%3D%27%238E141A%27%20stop-opacity%3D%270.34%27%2F%3E%3Cstop%20offset%3D%270.74%27%20stop-color%3D%27%235A0E12%27%20stop-opacity%3D%270.12%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%233A0A0D%27%20stop-opacity%3D%270%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27b1%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23F23A2C%27%20stop-opacity%3D%270.95%27%2F%3E%3Cstop%20offset%3D%270.2%27%20stop-color%3D%27%23D3252A%27%20stop-opacity%3D%270.82%27%2F%3E%3Cstop%20offset%3D%270.42%27%20stop-color%3D%27%23A3161D%27%20stop-opacity%3D%270.58%27%2F%3E%3Cstop%20offset%3D%270.64%27%20stop-color%3D%27%236E1015%27%20stop-opacity%3D%270.3%27%2F%3E%3Cstop%20offset%3D%270.84%27%20stop-color%3D%27%233A0B0E%27%20stop-opacity%3D%270.1%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%231A0A0B%27%20stop-opacity%3D%270%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27b2%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%230D0A0B%27%20stop-opacity%3D%271%27%2F%3E%3Cstop%20offset%3D%270.45%27%20stop-color%3D%27%230D0A0B%27%20stop-opacity%3D%270.92%27%2F%3E%3Cstop%20offset%3D%270.75%27%20stop-color%3D%27%230D0A0B%27%20stop-opacity%3D%270.45%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%230D0A0B%27%20stop-opacity%3D%270%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27b3%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.55%27%2F%3E%3Cstop%20offset%3D%270.18%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.451%27%2F%3E%3Cstop%20offset%3D%270.38%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.275%27%2F%3E%3Cstop%20offset%3D%270.58%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.132%27%2F%3E%3Cstop%20offset%3D%270.78%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.044%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23FF4A36%27%20stop-opacity%3D%270.0%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27a2%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.3%27%2F%3E%3Cstop%20offset%3D%270.18%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.246%27%2F%3E%3Cstop%20offset%3D%270.38%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.15%27%2F%3E%3Cstop%20offset%3D%270.58%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.072%27%2F%3E%3Cstop%20offset%3D%270.78%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.024%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23A3161C%27%20stop-opacity%3D%270.0%27%2F%3E%3C%2FradialGradient%3E%3CradialGradient%20id%3D%27a3%27%3E%3Cstop%20offset%3D%270%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.45%27%2F%3E%3Cstop%20offset%3D%270.18%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.369%27%2F%3E%3Cstop%20offset%3D%270.38%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.225%27%2F%3E%3Cstop%20offset%3D%270.58%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.108%27%2F%3E%3Cstop%20offset%3D%270.78%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.036%27%2F%3E%3Cstop%20offset%3D%271%27%20stop-color%3D%27%23D3302A%27%20stop-opacity%3D%270.0%27%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%271600%27%20height%3D%271000%27%20fill%3D%27%230D0A0B%27%2F%3E%3Cellipse%20cx%3D%27800%27%20cy%3D%27-83%27%20rx%3D%271500%27%20ry%3D%27620%27%20fill%3D%27url%28%23b1%29%27%2F%3E%3Cellipse%20cx%3D%27800%27%20cy%3D%27470%27%20rx%3D%27820%27%20ry%3D%27380%27%20fill%3D%27url%28%23b2%29%27%2F%3E%3Cellipse%20cx%3D%27800%27%20cy%3D%27-17%27%20rx%3D%27560%27%20ry%3D%27110%27%20fill%3D%27url%28%23b3%29%27%2F%3E%3Cellipse%20cx%3D%27180%27%20cy%3D%27640%27%20rx%3D%271200%27%20ry%3D%27598%27%20fill%3D%27url%28%23a2%29%27%2F%3E%3Cellipse%20cx%3D%27-120%27%20cy%3D%27640%27%20rx%3D%271000%27%20ry%3D%27460%27%20fill%3D%27url%28%23a1%29%27%2F%3E%3Cellipse%20cx%3D%271650%27%20cy%3D%27700%27%20rx%3D%27240%27%20ry%3D%27230%27%20fill%3D%27url%28%23a3%29%27%2F%3E%3C%2Fsvg%3E";
const NOIR_GRAIN = "data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27220%27%20height%3D%27220%27%3E%3Cfilter%20id%3D%27n%27%3E%3CfeTurbulence%20type%3D%27fractalNoise%27%20baseFrequency%3D%27.85%27%20numOctaves%3D%272%27%20stitchTiles%3D%27stitch%27%2F%3E%3CfeColorMatrix%20values%3D%270%200%200%200%201%20%200%200%200%200%201%20%200%200%200%200%201%20%200%200%200%20.55%200%27%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%27220%27%20height%3D%27220%27%20filter%3D%27url%28%23n%29%27%20opacity%3D%27.09%27%2F%3E%3C%2Fsvg%3E";

// fundo do app (Fundo 4, versão deitada) para a capa e os cabeçalhos dos PDFs
async function pdfNoirBg(w, h, band){
  const S = 7, cw = Math.round(w * S), chh = Math.round(h * S), c = document.createElement('canvas'); c.width = cw; c.height = chh;
  const g = c.getContext('2d'); g.fillStyle = '#0D0A0B'; g.fillRect(0, 0, cw, chh);
  const [im, gr] = await Promise.all([pqLoadImg(NOIR_BG_D), pqLoadImg(NOIR_GRAIN)]);
  if (im){ const s = band ? cw / 1600 : Math.max(cw / 1600, chh / 1000), bw = 1600 * s, bh = 1000 * s; g.drawImage(im, (cw - bw) / 2, band ? 0 : (chh - bh) / 2, bw, bh); }
  if (gr){ for (let x = 0; x < cw; x += 220) for (let y = 0; y < chh; y += 220) g.drawImage(gr, x, y, 220, 220); }
  return c.toDataURL('image/jpeg', .9);
}
async function pqImage(r, sel){
  // Story 9:16 (1080x1920). Tudo fica na faixa do meio (1080x1350, formato 4:5 do feed).
  // Layout: fundo preto com faixas vermelhas em retícula, cartão de vidro vermelho→escuro com a nota, o texto e o aluno.
  const st = db.students.find(x => x.id === r.sid), W = 1080, H = 1920, OY = 285, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), F = 'Inter, "Helvetica Neue", Arial, sans-serif', FT = '"Inter Tight", Inter, "Helvetica Neue", Arial, sans-serif';
  try { await Promise.all(['500 44px Inter', '600 30px Inter', '700 30px Inter', '800 150px "Inter Tight"', '800 40px "Inter Tight"'].map(f => document.fonts.load(f))); } catch(_){}
  // fundo: o mesmo do app (Fundo 4) + granulado
  g.fillStyle = '#0D0A0B'; g.fillRect(0, 0, W, H);
  const bgi = await pqLoadImg(NOIR_BG), gri = await pqLoadImg(NOIR_GRAIN);
  if (bgi){ const s = Math.max(W / 1000, H / 1800), bw = 1000 * s, bh = 1800 * s; g.drawImage(bgi, (W - bw) / 2, 0, bw, bh); }
  if (gri){ for (let x = 0; x < W; x += 220) for (let y = 0; y < H; y += 220) g.drawImage(gri, x, y, 220, 220); }
  // logo
  const logo = await pqLoadImg(typeof LOGO_HI !== 'undefined' ? LOGO_HI : LOGO);
  let logoB = OY + 30;
  if (logo){ const lw = 230, lh = lw * logo.height / logo.width; g.drawImage(logo, (W - lw) / 2, OY + 30, lw, lh); logoB = OY + 30 + lh; }
  // texto: as respostas escolhidas; diminui a fonte até caber, e se nem no mínimo couber, corta com "…"
  sel = sel && sel.length ? sel : ['msg'];
  const blocks = sel.filter(k => (r.ans[k] || '').trim()).map(k => ({label: sel.length > 1 ? PQT[k].toUpperCase() : '', text: r.ans[k].trim()}));
  const cx = 110, cw = W - 220, pad = 70, boxW = cw - pad * 2, MIN = 30;
  const AREA_T = logoB + 60, AREA_B = OY + 1250;            // o cartão sempre fica dentro do corte 4:5
  const STARS = 46, GAP1 = 56, GAP2 = 64, AUTH = 78;
  const boxH = (AREA_B - AREA_T) - (pad * 2 + STARS + GAP1 + GAP2 + AUTH);
  const wrapT = (txt, font) => { g.font = font; const out = []; let line = ''; txt.split(/\s+/).forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > boxW && line){ out.push(line); line = w; } else line = t; }); if (line) out.push(line); return out; };
  const lay = sz => { const lsz = Math.max(20, Math.round(sz * .46)), lf = `700 ${lsz}px ${F}`, ls = lsz * 1.35, tf = `500 ${sz}px ${F}`, th = sz * 1.42, gap = Math.round(sz * .85);
    let h = 0; const L = blocks.map((bk, i) => { const ll = bk.label ? wrapT(bk.label, lf) : [], tl = wrapT(bk.text, tf); h += (i ? gap : 0) + ll.length * ls + (ll.length ? 8 : 0) + tl.length * th; return {ll, tl}; });
    return {L, h, lf, ls, tf, th, gap}; };
  let size = 58, P, cutT = false;
  for (; size >= MIN; size -= 2){ P = lay(size); if (P.h <= boxH) break; }
  if (size < MIN){ size = MIN; P = lay(size);
    while (P.h > boxH){ const last = P.L[P.L.length - 1]; if (last.tl.length > 1){ last.tl.pop(); P.h -= P.th; } else { P.L.pop(); P.h = boxH; } cutT = true; }
    const last = P.L[P.L.length - 1]; if (cutT && last){ g.font = P.tf; let l = last.tl[last.tl.length - 1]; while (l && g.measureText(l + '…').width > boxW) l = l.replace(/\s*\S+$/, ''); last.tl[last.tl.length - 1] = l.replace(/[,.;:!?\s]+$/, '') + '…'; } }
  // cartão do tamanho do conteúdo, centralizado na área livre
  const ch = Math.round(pad * 2 + STARS + GAP1 + Math.min(P.h, boxH) + GAP2 + AUTH), cy = Math.round(AREA_T + (AREA_B - AREA_T - ch) / 2), rad = 40, cut = 96;
  const path = () => { g.beginPath(); g.moveTo(cx + rad, cy); g.lineTo(cx + cw - cut, cy); g.lineTo(cx + cw, cy + cut); g.lineTo(cx + cw, cy + ch - rad); g.quadraticCurveTo(cx + cw, cy + ch, cx + cw - rad, cy + ch); g.lineTo(cx + rad, cy + ch); g.quadraticCurveTo(cx, cy + ch, cx, cy + ch - rad); g.lineTo(cx, cy + rad); g.quadraticCurveTo(cx, cy, cx + rad, cy); g.closePath(); };
  // vidro escuro igual aos cartões do app
  g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 64; g.shadowOffsetY = 26; path(); g.fillStyle = 'rgba(19,15,16,.6)'; g.fill(); g.restore();
  g.save(); path(); g.clip();
  const cg = g.createLinearGradient(cx, cy, cx + cw * .45, cy + ch); cg.addColorStop(0, 'rgba(44,33,35,.88)'); cg.addColorStop(.45, 'rgba(26,20,21,.9)'); cg.addColorStop(1, 'rgba(19,15,16,.92)'); g.fillStyle = cg; g.fillRect(cx, cy, cw, ch);
  const hi = g.createLinearGradient(0, cy, 0, cy + 3); hi.addColorStop(0, 'rgba(255,255,255,.18)'); hi.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hi; g.fillRect(cx, cy, cw, 3);
  g.restore();
  path(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.stroke();
  // só as estrelas (sem a nota em número)
  const nota = Math.max(1, Math.min(5, ((+r.ans.atend || 5) + (+r.ans.result || 5)) / 2)), stars = Math.round(nota);
  const star = (x, y, R, on) => { g.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .45 : R; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); g.fillStyle = on ? '#FF4B3A' : 'rgba(255,255,255,.18)'; g.fill(); };
  for (let i = 0; i < 5; i++) star(cx + pad + 23 + i * 58, cy + pad + 24, 24, i < stars);
  g.textBaseline = 'top';
  let y = cy + pad + STARS + GAP1;
  P.L.forEach((bk, i) => { if (i) y += P.gap;
    g.font = P.lf; g.fillStyle = 'rgba(255,190,178,.9)'; bk.ll.forEach(l => { g.fillText(l, cx + pad, y); y += P.ls; }); if (bk.ll.length) y += 8;
    g.font = P.tf; g.fillStyle = 'rgba(255,255,255,.92)'; bk.tl.forEach(l => { g.fillText(l, cx + pad, y); y += P.th; }); });
  // aluno: iniciais num quadrado vermelho + nome + tempo de consultoria
  const who = pqWho(st, r), ini = who.replace(/\./g, '').split(/\s+/).map(p => p[0] || '').join('').slice(0, 2).toUpperCase();
  const ay = cy + ch - pad - AUTH, as = 78;
  const ag = g.createLinearGradient(cx + pad, ay, cx + pad + as, ay + as); ag.addColorStop(0, '#F2453A'); ag.addColorStop(1, '#B3121A');
  g.beginPath(); g.roundRect ? g.roundRect(cx + pad, ay, as, as, 20) : g.rect(cx + pad, ay, as, as); g.fillStyle = ag; g.fill();
  g.fillStyle = '#fff'; g.font = `800 32px ${FT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ini, cx + pad + as / 2, ay + as / 2 + 1);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `700 36px ${F}`; g.fillText(who, cx + pad + as + 26, ay + 34);
  g.fillStyle = 'rgba(255,255,255,.66)'; g.font = `500 27px ${F}`; g.fillText(pqTempo(r.ans.tempo), cx + pad + as + 26, ay + 72);
  // rodapé
  g.fillStyle = 'rgba(255,255,255,.8)'; g.font = `800 26px ${FT}`; g.textAlign = 'right'; g.fillText('JAU TRAINING', W - 110, OY + 1300);
  g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.6)'; g.font = `600 24px ${F}`; g.fillText(r.sample ? 'Exemplo ilustrativo' : 'Depoimento de aluno', 110, OY + 1300);
  if (r.sample){ g.save(); g.translate(W / 2, H / 2); g.rotate(-0.42); g.fillStyle = 'rgba(255,255,255,.14)'; g.font = `900 190px ${FT}`; g.textAlign = 'center'; g.fillText('EXEMPLO', 0, 60); g.restore(); }
  cv.cut = cutT; cv.size = size;
  return cv;
}
async function pqImgOpen(id, sel){
  const r = pqResp().find(x => x.id === id); if (!r) return;
  const av = pqTexts(r); sel = (sel || [av.includes('msg') ? 'msg' : av[0]]).filter(k => av.includes(k));
  PQS.img = {id, sel, url: PQS.img && PQS.img.id === id ? PQS.img.url : null}; render();
  const cv = await pqImage(r, sel); if (!PQS.img || PQS.img.id !== id || PQS.img.sel.join() !== sel.join()) return;
  PQS.img.cut = cv.cut; PQS.img.url = cv.toDataURL('image/png'); PQS.img.blob = await new Promise(res => cv.toBlob(res, 'image/png')); render();
}
function pqImgHTML(){
  if (!PQS.img) return '';
  return `<div class="pshow pqimgv" role="dialog" aria-modal="true" aria-label="Imagem do depoimento"><div class="pres-top"><span class="muted small">Story do Instagram · 1080 × 1920</span><button type="button" class="icon" data-act="pq-imgx">Fechar</button></div>
    <div class="pres-slide"><div class="ps-in pqimgin">${(() => { const r = pqResp().find(x => x.id === PQS.img.id); return r ? `<div class="pqsel"><p class="eyebrow">Respostas na imagem</p><div class="pqselbox">${pqTexts(r).map(k => `<button type="button" data-act="pq-imgsel" data-v="${k}" aria-pressed="${PQS.img.sel.includes(k)}"><b>${PQS.img.sel.includes(k) ? '✓ ' : ''}${esc(PQT[k])}</b><span>${esc(r.ans[k].trim().length > 90 ? r.ans[k].trim().slice(0, 87) + '…' : r.ans[k].trim())}</span></button>`).join('')}</div><p class="small muted">Toque para incluir ou tirar. Com mais de uma, cada resposta ganha o título da pergunta.</p></div>` : ''; })()}${PQS.img.url ? `<figure class="pqfig"><div class="pqframe"><img src="${PQS.img.url}" alt="Depoimento do aluno em imagem para o Story"><span class="pqsafe" aria-hidden="true"></span></div><figcaption class="small muted">A linha tracejada mostra o corte para o feed (4:5): tudo fica dentro dela. Ela não sai na imagem.${PQS.img.cut ? ' <b class="pqcut">O texto ficou longo demais e o final foi cortado com “…”. Tire uma das respostas ou escolha outra.</b>' : ''}</figcaption></figure>` : '<p class="muted">Gerando a imagem…</p>'}</div></div>
    <div class="pres-nav"><button type="button" class="btn quiet" data-act="pq-imgx">Fechar</button><button type="button" class="btn" data-act="pq-imgdl" ${PQS.img.url ? '' : 'disabled'}>${matchMedia('(pointer:coarse)').matches ? 'Salvar ou compartilhar' : 'Baixar imagem'}</button></div></div>`;
}
async function pqImgDownload(){
  if (!PQS.img || !PQS.img.blob) return; const name = 'depoimento-jau-training.png';
  try { const file = new File([PQS.img.blob], name, {type: 'image/png'});
    if (navigator.canShare && navigator.canShare({files: [file]}) && matchMedia('(pointer:coarse)').matches){ await navigator.share({files: [file]}); return; }
  } catch(e){ if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = PQS.img.url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Imagem baixada.');
}
document.addEventListener('toggle', e => { const t = e.target; if (t && t.classList && t.classList.contains('pqlist')) PQS.listOpen = t.open; }, true);
document.addEventListener('input', e => { const t = e.target; if (t && t.dataset && t.dataset.pq) PQS.ans[t.dataset.pq] = t.value; });
document.addEventListener('change', e => { const t = e.target; if (t && t.dataset && t.dataset.pquntil){ db.settings = db.settings || {}; db.settings.pesq = Object.assign(pqCfg() || {id: 'fim-2026'}, {until: t.value}); save(); render(); } });
function setBtn(){ return `<button type="button" class="setbtn" data-act="psec" data-v="ajustes" aria-pressed="${state.psec === 'ajustes'}" aria-label="Ajustes">${ICON_GEAR}<span>Ajustes</span></button>`; }
function pendBar(){
  const c = f => { try { return f() || 0; } catch(e){ return 0; } };
  const an = c(() => asmOrphans().length), at = c(() => db.students.filter(s => alertFor(s)).length),
    fb = c(() => db.students.filter(s => { const f = fbState(s); return f && f.due; }).length), rn = c(() => db.students.filter(alRenew).length);
  const items = [[an, an === 1 ? 'anamnese nova' : 'anamneses novas', 'hi'], [at, 'precisam de atenção', 'hi'], [fb, fb === 1 ? 'feedback' : 'feedbacks', ''], [rn, 'renovação', '']].filter(x => x[0]);
  return `<button type="button" class="pendbar" data-act="al-pend" aria-expanded="${!!state.pendOpen}"><span class="pendt">Pendências</span><span class="pendc">${items.length ? items.map(([n, l, k]) => `<span class="pnd ${k}"><b>${n}</b> ${l}</span>`).join('') : '<span class="pnd ok">Tudo em dia</span>'}</span><span class="pendchev" aria-hidden="true"></span></button>`;
}
function header(){
  const tabs = state.mode === 'aluno'
    ? [['inicio','Início'], ['treino','Treino'], ['evolucao','Evolução'], ['perfil','Perfil']].map(([k, l]) => `<button type="button" data-act="stab" data-v="${k}" aria-pressed="${state.stab === k}">${TABI[k]}<span>${l}</span></button>`).join('')
    : [['painel','Painel'], ['alunos','Alunos'], ['feed','Atividade'], ['lib','Biblioteca'], ['metodos','Métodos']].map(([k, l]) => `<button type="button" data-act="psec" data-v="${k}" aria-pressed="${state.psec === k}">${PTABI[k] || ''}<span>${l}</span>${k === 'feed' && unreadCount() ? `<span class="tbadge">${unreadCount()}</span>` : ''}</button>`).join('');
  return `<header class="band"><div class="wrap">
    <div class="band-top"><img class="logo logo-w" src="${LOGO}" alt="Jau Training, Online Strength Coaching" width="560" height="406"><img class="logo logo-k" src="${LOGO_K}" alt="" aria-hidden="true" width="560" height="406">
    ${isP() ? `<div class="modes" role="group" aria-label="Visão">
      <button type="button" data-act="mode" data-v="aluno" aria-pressed="${state.mode === 'aluno'}">Aluno</button>
      <button type="button" data-act="mode" data-v="personal" aria-pressed="${state.mode === 'personal'}">Personal</button>
    </div>` : ''}${state.mode !== 'aluno' ? setBtn() : ''}</div>
    <nav class="tabs">${tabs}</nav></div></header>`;
}

/* ---------- vencimento do plano ---------- */
const isoToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function planState(s){
  if (!s || !s.planDue) return null;
  const t = isoToday();
  if (s.planDue === t) return 'hoje';
  if (s.planDue < t) return 'vencido';
  const days = Math.round((new Date(s.planDue + 'T12:00') - new Date(t + 'T12:00')) / 864e5);
  return days <= 5 ? 'breve' : 'ok';
}
function dueBR(iso){ const [y, m, d] = iso.split('-'); return d + '/' + m + (+y !== new Date().getFullYear() ? '/' + y.slice(2) : ''); }
function addMonth(iso){
  const [y, m, d] = (iso || isoToday()).split('-').map(Number);
  const last = new Date(y, m + 1, 0).getDate(), dt = new Date(y, m, Math.min(d, last));
  return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
}
function dueChip(s){
  const p = planState(s); if (!p) return '';
  const txt = p === 'hoje' ? 'Vence hoje' : p === 'vencido' ? 'Venceu ' + dueBR(s.planDue) : 'Vence ' + dueBR(s.planDue);
  return `<span class="due ${p}" title="Vencimento do plano">${esc(txt)}</span>`;
}
/* ---------- aluno: aviso do vencimento do plano ---------- */
const ICON_ALERT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>';
function renMsg(st){ const p = planState(st), tipo = st.plan && typeof planLbl === 'function' ? planLbl(st).toLowerCase() : '', nm = (st.name || '').trim().split(/\s+/)[0];
  return 'Oi! ' + (nm ? 'Aqui é ' + nm + '. ' : '') + (st.planDue ? 'Meu plano' + (tipo ? ' ' + tipo : '') + (p === 'vencido' ? ' venceu em ' : p === 'hoje' ? ' vence hoje (' : ' vence em ') + dueBR(st.planDue) + (p === 'hoje' ? ')' : '') + ' e quero renovar.' : 'Quero renovar meu plano.'); }
function planCard(st){
  const p = planState(st); if (!p || p === 'ok') return '';
  const n = Math.round((new Date(st.planDue + 'T12:00') - new Date(isoToday() + 'T12:00')) / 864e5);
  if (p === 'breve' && n > 2) return '';
  const k = p === 'vencido' ? 'vencido' : p === 'hoje' || n === 1 ? 'hoje' : 'breve';
  const t = p === 'vencido' ? 'Seu plano está vencido' : p === 'hoje' ? 'Seu plano venceu hoje' : n === 1 ? 'Seu plano vence amanhã' : `Seu plano vence em ${n} dias`;
  const sub = p === 'vencido' ? `Venceu em ${dueBR(st.planDue)}. Renove com seu personal para continuar recebendo treinos novos e ajustes.` : `Vencimento: ${dueBR(st.planDue)}. Renove para não ficar sem acompanhamento.`;
  return `<section class="plancard ${k}" role="status"><span class="plic">${k === 'breve' ? ICON_CAL : ICON_ALERT}</span><div class="pltx"><b>${t}</b><small>${esc(sub)}</small></div>${waNum() ? `<a class="btn sm plbtn" href="${esc(waLink(renMsg(st)))}" target="_blank" rel="noopener">Renovar pelo WhatsApp</a>` : ''}</section>`;
}
function planMsg(s){
  const p = planState(s); if (p !== 'hoje' && p !== 'vencido') return '';
  return `<div class="planmsg ${p}" role="status"><b>${p === 'hoje' ? 'Seu plano vence hoje' : 'Seu plano venceu'}</b>${waNum() ? `<a href="${esc(waLink(renMsg(s)))}" target="_blank" rel="noopener">Renovar pelo WhatsApp</a>` : ''}</div>`;
}

/* ---------- vídeo dentro do app ---------- */
const isShort = url => /youtube\.com\/shorts\//.test(String(url || ''));
function openVideo(libId){
  const l = lib(libId), id = ytId(l.video);
  if (!id) return;
  closeVideo(true);
  const src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&playsinline=1&loop=1&playlist=' + id + '&rel=0&modestbranding=1';
  const ov = document.createElement('div');
  ov.className = 'vidov'; ov.id = 'vidov';
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Vídeo de execução: ' + l.name);
  ov.innerHTML = `<div class="vidbox ${isShort(l.video) ? 'short' : ''}">
    <div class="vidtop"><div class="vidttl"><p class="eyebrow">Execução</p><b>${esc(l.name)}</b></div><button type="button" class="icon" data-act="vid-close">Fechar</button></div>
    <div class="vidframe">
      <p class="vidwait">${navigator.onLine === false ? 'Sem internet. O vídeo precisa de conexão para carregar.' : 'Carregando o vídeo…'}</p>
      ${navigator.onLine === false ? '' : `<iframe src="${src}" title="${esc(l.name)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}
    </div>
    ${l.instructions ? `<p class="vidhow">${esc(l.instructions)}</p>` : ''}
    <a class="vidext" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Não carregou? Abrir no YouTube</a>
  </div>`;
  ov.addEventListener('click', e => { if (e.target === ov) closeVideo(); });
  document.body.appendChild(ov);
  document.body.classList.add('noscroll');
  const c = ov.querySelector('[data-act="vid-close"]'); if (c) c.focus();
}
function closeVideo(silent){
  const ov = document.getElementById('vidov');
  if (ov) ov.remove();
  document.body.classList.remove('noscroll');
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('vidov')) closeVideo(); });

/* ---------- aluno ---------- */
function studentView(){
  const st = stu();
  if (!st) return `<main class="wrap"><div class="empty">Nenhum aluno cadastrado ainda. Vá em Personal para adicionar.</div></main>`;
  const preview = isP() ? `<p class="previewbar">Você está vendo o app como ${esc(st.name.split(' ')[0])}. Treinos registrados aqui entram no histórico do aluno.</p>` : '';
  if (state.done) return state.done.step === 'eff' ? effortView(st) : doneView(st);
  if (ANF.open) return `<main class="wrap">${anamForm()}</main>`;
  if (CDV.open && CDV.step === 'live' && CDL) return cardioView(st);
  if (CDV.open) return `<main class="wrap v-cardio">${cardioView(st)}</main>`;
  const first = st.name.split(' ')[0];
  const picker = isP() && db.students.length > 1 ? `<label class="viewas" for="viewas">Vendo como
      <select id="viewas" data-change="viewas">${db.students.map(s => `<option value="${s.id}" ${s.id === st.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>` : '';
  const hello = preview + cdLiveBanner() + autoBanner(st) + asmPrompt(st) + anamReCard(st) + newProtoMsg(st, isSeq(st) ? nextSlot(st) : DAYS[(new Date().getDay() + 6) % 7].k) + `<section class="hello"><p class="eyebrow">${esc(st.protocol || 'Sua ficha')}</p><h1>Olá, ${esc(first)}</h1>${st.focus ? `<p class="muted small">Foco: ${esc(st.focus)}</p>` : ''}${picker}</section>`;
  const mini = preview + cdLiveBanner() + autoBanner(st) + planMsg(st);
  const minip = preview + autoBanner(st) + asmPrompt(st);
  if (state.stab === 'inicio') return `<main class="wrap">${hello}${planCard(st)}${pqCard(st)}${isNewSt(st) ? homeFirst(st) : homeView(st)}</main>${onboardHTML(st)}`;
  if (state.stab === 'evolucao') return `<main class="wrap">${mini}<div class="tabhead"><p class="eyebrow">Seu progresso</p><h2 class="serif">Evolução</h2></div>${isNewSt(st) ? evoEmpty(st) : progressAll(st)}</main>`;
  if (state.stab === 'perfil') return `<main class="wrap">${minip}<div class="tabhead"><p class="eyebrow">Sua conta</p>${picker}</div>${pcover(st)}${isP() || !asmCloud() && !db.assessments ? '' : photoSendHTML()}${profile(st)}${isP() ? '' : accountHTML()}</main>`;
  const seq = isSeq(st), nxt = seq ? nextSlot(st) : null;
  if (seq && (!state.dayPicked || !seqSlots(st).includes(state.day))) state.day = nxt;
  const d = st.days[state.day] || {title:'', ex:[]};
  const df = {k: state.day, f: slotFull(st, state.day)};
  let body;
  if (!d.ex.length && !(d.mob || []).length){
    const isCardio = /barquinho|remo|cardio|corrida|bike/i.test(d.title);
    body = cardioList(d).length ? cardioCard(d, 'solo') : `<div class="restday"><h3>${esc(d.title || (noFicha(st) ? 'Sua ficha está sendo montada' : 'Sem treino neste dia'))}</h3>
      <p>${isCardio ? esc(st.cardio || 'Dia de cardio.') : (d.title ? 'Dia de recuperação. Sono, hidratação e alimentação também fazem parte do treino.' : noFicha(st) ? 'Assim que o personal terminar, seus treinos aparecem aqui, dia a dia.' : 'O personal ainda não montou o treino deste dia.')}</p></div>`;
  } else {
    body = !trainOpen() ? planCard(st) + startHTML(d) : `<button type="button" class="photobtn" data-act="sum-open">${ICON_CAM}<span><b>Ficha do dia numa tela só</b><small>Para mostrar ao professor da academia ou tirar foto</small></span></button>${mobHTML(d)}<div class="list">${d.ex.map((ex, i) => exCard(st, ex, i)).join('')}</div>
      ${cardioCard(d, true)}${muscleCard(d, 'O que foi treinado hoje', true)}
      <div id="finish-area"><button class="btn block" type="button" data-act="finish">Concluir e salvar treino</button></div>`;
  }
  return `<main class="wrap">${mini}
    ${seq ? `<nav class="week seqnav" aria-label="Treinos da sequência" style="grid-template-columns:repeat(${Math.max(seqSlots(st).length, 1)},minmax(0,1fr))">${seqSlots(st).map(k => {
      const t = st.days[k].title || '';
      return `<button type="button" data-act="day" data-v="${k}" aria-pressed="${k === state.day}" class="${k === nxt ? 'today' : ''}" title="${esc(t)}"><span class="d">${slotShort(st, k)}</span><span class="t">${esc(shortTitle(t))}</span></button>`;
    }).join('')}</nav>` : `<nav class="week" aria-label="Dias da semana">${DAYS.map(x => {
      const t = st.days[x.k] ? st.days[x.k].title : '';
      return `<button type="button" data-act="day" data-v="${x.k}" aria-pressed="${x.k === state.day}" class="${x.k === todayKey ? 'today' : ''}" title="${esc(t)}"><span class="d">${x.l}</span><span class="t">${esc(shortTitle(t))}</span></button>`;
    }).join('')}</nav>`}
    <header class="dayhead">
      <div><p class="eyebrow">${df.f}${seq ? (state.day === nxt ? ' · próximo da sequência' : '') : (state.day === todayKey ? ' · hoje' : '')}</p><h2 class="serif">${esc(d.title || (noFicha(st) ? 'Em montagem' : '—'))}</h2></div>
      <div class="dhr">${trainOpen() ? wclockHTML() : ''}${d.ex.length ? `<span class="prog" id="prog">${progText(d)}</span>` : ''}</div>
    </header>
    ${newProtoMsg(st, state.day)}${body}${guide()}
    <p class="foot">Supervisionado por Marcelo Júnior · CREF RJ-056749</p>
  </main>${state.sumOpen && d.ex.length ? `<div class="sumov" role="dialog" aria-modal="true" aria-label="Resumo do treino"><div class="sumov-in"><div class="sumov-top"><span class="small muted">Mostre ao professor ou tire uma foto</span><button type="button" class="icon" data-act="sum-close">Fechar</button></div>${summaryCard(st, d, df)}</div></div>` : ''}${onboardHTML(st)}`;
}
function progText(d){
  const dr = draft(); let tot = 0, done = 0;
  d.ex.forEach(ex => { const n = targets(ex).length; tot += n; for (let i = 0; i < n; i++) if (dr[ex.id] && dr[ex.id].sets && dr[ex.id].sets[i] && dr[ex.id].sets[i].done) done++; });
  return `${done} de ${tot} séries`;
}

/* ---------- sugestão de progressão ----------
   Só aparece quando o aluno bate o topo da faixa em TODAS as séries de trabalho do exercício.
   Aí o app pergunta como foi a execução, porque bater o topo falhando ou com a técnica ruim
   não é o mesmo que bater com folga: a sugestão para o próximo treino depende da resposta. */
const PROG = {
  up:   {lbl: 'Sobrou repetição, técnica limpa', now: 'Na próxima: suba um pouco a carga', sub: 'Salto pequeno: 1 kg a mais já conta. Técnica e controle em primeiro lugar; é normal as repetições caírem um pouco.', today: 'Hoje: suba um pouco a carga', tag: 'pronto para subir', ic: '↑'},
  hold: {lbl: 'Fui no limite para fechar', now: 'Na próxima: repita a carga', sub: 'Busque o topo da faixa em todas as séries antes de subir.', today: 'Hoje: repita a carga', tag: 'repetir a carga', ic: '='},
  tech: {lbl: 'A técnica caiu no final', now: 'Na próxima: mantenha a carga', sub: 'Capriche na execução; só suba quando fechar com técnica limpa.', today: 'Hoje: mantenha a carga e capriche na execução', tag: 'técnica caiu', ic: '!'}
};
function topRep(r){ const n = String(r || '').match(/\d+/g); return n ? +n[n.length - 1] : 0; }
function progOn(){ return !(db.settings && db.settings.prog === 'off'); }
function progEligible(ex, rec){
  if (!progOn() || !ex || !rec || !rec.sets) return false;
  const tg = targets(ex), w = tg.map((_, i) => i).filter(i => stypeOf(ex, i) === 'trab');
  if (!w.length || ex.items.some((_, k) => measOf(ex, k) === 'tempo')) return false;
  return w.every(i => { const t = topRep(tg[i]), s = rec.sets[i]; if (!t || !s || !s.done) return false;
    return ex.items.every((_, k) => { const p = s.parts && s.parts[k]; return p && parseFloat(String(p.reps).replace(',', '.')) >= t; }); });
}
function progUpSub(ex){ return PROG.up.sub; }
const PROG_CURTO = {up: 'Sobrou repetição', hold: 'Fui no limite', tech: 'Técnica caiu'};
function progBox(ex, dr, mini){
  if (!progEligible(ex, dr)) return '';
  const k = dr.prog, p = k && PROG[k];
  /* versão compacta: exercício concluído e recolhido */
  if (mini && p) return `<div class="progbox mini ${k}"><span class="progic" aria-hidden="true">${p.ic}</span><div class="progtx"><b>${p.now}</b>${k === 'up' ? '<small>1 kg a mais já conta</small>' : ''}</div><button type="button" class="linkbtn" data-act="prog" data-ex="${ex.id}" data-v="">Mudar</button></div>`;
  if (mini) return `<div class="progbox ask mini"><p><b>Bateu o topo em todas as séries.</b> Como foi a execução?</p>
    <div class="progopts" role="radiogroup" aria-label="Como foi a execução">${Object.keys(PROG).map(x => `<button type="button" class="progopt ${x}" role="radio" aria-checked="false" data-act="prog" data-ex="${ex.id}" data-v="${x}" aria-label="${PROG[x].lbl}">${PROG_CURTO[x]}</button>`).join('')}</div></div>`;
  if (p) return `<div class="progbox ${k}"><span class="progic" aria-hidden="true">${p.ic}</span><div class="progtx"><b>${p.now}</b><small>${k === 'up' ? progUpSub(ex) : p.sub}</small></div><button type="button" class="linkbtn" data-act="prog" data-ex="${ex.id}" data-v="">Mudar</button></div>`;
  return `<div class="progbox ask"><p><b>Você bateu o topo da faixa em todas as séries.</b> Como foi a execução?</p>
    <div class="progopts" role="radiogroup" aria-label="Como foi a execução">${Object.keys(PROG).map(x => `<button type="button" class="progopt ${x}" role="radio" aria-checked="false" data-act="prog" data-ex="${ex.id}" data-v="${x}">${PROG[x].lbl}</button>`).join('')}</div>
    <p class="proghint">Sua resposta vai para o seu personal.</p></div>`;
}
function progSug(ex, refs){
  const r = refs && refs[0]; if (!progOn() || !r || !r.entry || !PROG[r.entry.prog]) return '';
  const k = r.entry.prog, p = PROG[k];
  return `<div class="progsug ${k}"><span class="progic" aria-hidden="true">${p.ic}</span><div><b>${p.today}</b><small>${k === 'up' ? '1 kg a mais já conta. Mantenha a técnica e o controle; tudo bem fazer menos repetições.' : 'No último treino você marcou: ' + p.lbl.toLowerCase() + '.'}</small></div></div>`;
}
const progPills = l => { const ps = (l.entries || []).filter(e => PROG[e.prog]); return ps.length ? `<div class="fprog">${ps.map(e => `<span class="progpill ${e.prog}"><i aria-hidden="true">${PROG[e.prog].ic}</i>${esc(lib(e.items[0]).name)}: ${PROG[e.prog].tag}</span>`).join('')}</div>` : ''; };

function exCard(st, ex, i){
  const dr = (draft()[ex.id]) || {sets:{}, comment:''}, used = usedItems(ex, dr);
  const ps = used.map(lib), conj = ps.length > 1, L = k => String.fromCharCode(65 + k);
  const tg = targets(ex), refs = used.map(id => refFor(st, id)), m = meth(ex.method);
  const prs = draftPRs(st, ex, dr), best = prHistory(st).best[used[0]];
  const nSets = tg.length, nDone = tg.filter((_, si) => dr.sets && dr.sets[si] && dr.sets[si].done).length, allDone = nSets > 0 && nDone === nSets;
  if (allDone && !state.openEx[ex.id]) return `<article class="ex exdone" id="exc-${ex.id}"><div class="ex-top"><span class="num ok">${ICON_CHECK}</span>
    <div style="min-width:0;flex:1"><h3>${ps.map(p => esc(p.name)).join(' + ')}</h3><p class="musc">${nSets} de ${nSets} séries concluídas${prs.size ? ' · novo recorde!' : ''}</p></div>
    <button type="button" class="icon" data-act="ex-open" data-v="${ex.id}">Ver séries</button></div>${progBox(ex, dr, true)}</article>`;
  const isSw = k => !!(dr.swap && dr.swap[k] && ex.alt && ex.alt[k]);
  const swapBtns = ex.items.map((id, k) => { const a = ex.alt && ex.alt[k]; if (!a) return '';
    return `<button type="button" class="swapbtn" data-act="swap" data-ex="${ex.id}" data-i="${k}">${isSw(k) ? ICON_SWAP + 'Voltar para ' + esc(lib(id).name) : ICON_SWAP + 'Trocar por exercício alternativo: ' + esc(lib(a).name)}</button>`; }).join('');
  const lastTxt = refLine(st, refs, conj), sugTxt = progSug(ex, refs);
  const tag = k => isSw(k) ? '<span class="alttag">Alternativa</span>' : '';
  const title = conj ? ps.map((p, k) => `<span class="sub"><span class="ab">${L(k)}</span>${esc(p.name)}${tag(k)}</span>`).join('') : esc(ps[0].name) + tag(0);
  const muscles = [...new Set(ps.flatMap(p => p.primary))].map(k => MNAME[k]).join(', ');
  const rows = tg.map((t, si) => {
    const tp = conj ? t.split(/\s*\+\s*/) : [t];
    const s = (dr.sets && dr.sets[si]) || {};
    const curType = stypeOf(ex, si), ord = typeOrd(ex, si);
    const cells = ps.map((p, pi) => {
      const v = (s.parts && s.parts[pi]) || {}, lp = refPart(refs[pi], curType, ord), isPl = plOf(ex, pi), xOn = isPl && (dr.extra || Object.values(dr.sets || {}).some(q => q && q.parts && q.parts[pi] && q.parts[pi].ex));
      return `<div class="part ${conj ? 'withl' : ''}">${conj ? `<span class="plabel">${L(pi)}</span>` : ''}
        <span class="target">${esc(tgtFmt(tp[pi] || tp[0] || '', measOf(ex, pi)))}</span>
        ${nkOf(ex, pi) ? '<span class="fld nokg">sem carga</span>' : `<label class="fld"><input id="kg-${ex.id}-${si}-${pi}" inputmode="decimal" autocomplete="off" aria-label="${isPl ? 'Placas' : 'Carga'} série ${si + 1}${conj ? ' ' + L(pi) : ''}" data-in="kg" data-ex="${ex.id}" data-set="${si}" data-part="${pi}" value="${esc(v.kg || '')}" placeholder="${esc((lp && lp.kg) || '')}"><span>${isPl ? 'placas' : 'kg'}</span></label>`}
        <label class="fld"><input id="rp-${ex.id}-${si}-${pi}" inputmode="numeric" autocomplete="off" aria-label="${measOf(ex, pi) === 'tempo' ? 'Segundos' : 'Repetições'} série ${si + 1}${conj ? ' ' + L(pi) : ''}" data-in="reps" data-ex="${ex.id}" data-set="${si}" data-part="${pi}" value="${esc(v.reps || '')}" placeholder="${esc((lp && lp.reps) || '')}"><span>${measOf(ex, pi) === 'tempo' ? 'seg' : 'reps'}</span></label>
        ${xOn ? `<label class="fld fx"><input id="ex-${ex.id}-${si}-${pi}" inputmode="decimal" autocomplete="off" aria-label="Peso extra em kg, série ${si + 1}${conj ? ' ' + L(pi) : ''}" data-in="ex" data-ex="${ex.id}" data-set="${si}" data-part="${pi}" value="${esc(v.ex || '')}" placeholder="${esc((lp && lp.ex) || '+')}"><span>+kg</span></label>` : ''}
      </div>`;
    }).join('');
    return tecFlag(ex, si) + `<div class="set ${s.done ? 'done' : ''} ${ps.some((_, pi) => prs.has(si + '-' + pi)) ? 'pr' : ''}" id="set-${ex.id}-${si}"><span class="sn">${dot(stypeOf(ex, si))}${si + 1}</span><div class="parts ${conj ? 'conj' : ''}">${cells}</div>
      <button class="chk" type="button" data-act="set" data-ex="${ex.id}" data-set="${si}" aria-pressed="${!!s.done}" aria-label="Concluir série ${si + 1}">${ICON_CHECK}${ICON_TROPHY}</button></div>` + tecSub(ex, si, s, ps.length, conj);
  }).join('');
  const how = ps.filter(p => p.instructions).map((p, k) => `<p>${conj ? `<span class="ab">${L(used.indexOf(p.id))}</span>` : ''}${esc(p.instructions)}</p>`).join('');
  const vids = ps.map((p, k) => {
    const u = videoUrl(p);
    return u ? (ytId(p.video) ? `<button type="button" class="vcard" data-act="vid-open" data-v="${esc(p.id)}"><span class="thumb">${ICON_PLAY}</span><span class="vtxt"><b>${conj ? L(k) + ' · ' : ''}Ver execução</b><span>${esc(p.name)} · abre aqui no app</span></span></button>`
        : `<a class="vcard" href="${esc(u)}" target="_blank" rel="noopener"><span class="thumb">${ICON_PLAY}</span><span class="vtxt"><b>${conj ? L(k) + ' · ' : ''}Ver execução</b><span>${esc(p.name)} · abre em outra página</span></span></a>`)
      : `<a class="vcard none" href="https://www.youtube.com/results?search_query=${encodeURIComponent(p.name + ' execução')}" target="_blank" rel="noopener"><span class="thumb">${ICON_PLAY}</span><span class="vtxt"><b>${conj ? L(k) + ' · ' : ''}Vídeo em breve</b><span>Enquanto isso, buscar exemplo no YouTube</span></span></a>`;
  }).join('');
  const hasM = m.id !== 'normal';
  return `<article class="ex ${hasM ? 'hasm' : ''}">
    ${hasM ? `<div class="mband">${methPill(m.id)}<p>${esc(m.desc)}</p></div>` : ''}
    <div class="ex-top"><span class="num">${i + 1}</span><div style="min-width:0">
      <h3 class="${conj ? 'conjgrp' : ''}">${title}</h3>
      <div class="meta"><span class="chip">${countType(ex, 'trab')} ${countType(ex, 'trab') === 1 ? 'série' : 'séries'} de trabalho</span><span class="chip">Intervalo ${esc(ex.rest)}</span></div>
      ${how ? `<div class="howto ehow">${how}</div>` : ''}
    </div></div>
    ${ex.notes ? `<p class="pnote">${esc(ex.notes)}</p>` : ''}
    ${swapBtns}
    <details class="exinfo"><summary>${ps.length > 1 ? 'Vídeos de execução' : 'Vídeo de execução'}</summary><div class="vids">${vids}</div></details>
    <div class="exlinks">${lastTxt}
      ${best ? `<span class="last rbest">${ICON_TROPHY}Recorde: ${esc(markTxt(best))}</span>` : ''}
      ${refs.some(Boolean) ? `<button type="button" class="linkbtn" data-act="goevo" data-v="${used[0]}">Ver evolução</button>` : ''}
      ${allDone ? `<button type="button" class="linkbtn" data-act="ex-close" data-v="${ex.id}">Recolher</button>` : ''}</div>
    ${allDone ? '' : sugTxt}
    <div class="sets">
      <div class="tleg">${['aq','prep','trab'].filter(t => countType(ex, t)).map(t => `<span>${dot(t)}${STYPES[t].l}</span>`).join('')}</div>
      <div class="shead"><span>#</span><div class="cols ${conj ? 'withl' : ''}">${conj ? '<span></span>' : ''}<span>Meta</span><span>${ex.items.every((_, k) => plOf(ex, k)) ? 'Placas' : 'Carga'}</span><span>${ex.items.every((_, k) => measOf(ex, k) === 'tempo') ? 'Tempo' : ex.items.some((_, k) => measOf(ex, k) === 'tempo') ? 'Reps/tempo' : 'Reps'}</span></div><span></span></div>
      ${rows}
      ${ex.items.some((_, k) => plOf(ex, k)) && !(dr.extra || Object.values(dr.sets || {}).some(q => q && q.parts && q.parts.some(p => p && p.ex))) ? `<button type="button" class="linkbtn plx" data-act="pl-extra" data-v="${ex.id}">+ Peso extra (anilha, halter)</button>` : ''}
    </div>
    ${allDone ? progBox(ex, dr) : ''}
    <div class="cmtbox"><label for="cm-${ex.id}">Observação para o personal</label>
      <textarea id="cm-${ex.id}" rows="1" data-cm="${ex.id}" placeholder="Incômodo, equipamento que usou, ajuste de carga...">${esc(dr.comment || '')}</textarea></div>
    ${waNum() ? `<a class="walink" href="${esc(waLink(`Oi! Tenho uma dúvida no exercício ${ps.map(p => p.name).join(' + ')} (${st.days[state.day] ? st.days[state.day].title : ''}): `))}" target="_blank" rel="noopener">${ICON_CHAT}Dúvida? Fale com o personal no WhatsApp</a>` : ''}
  </article>`;
}
function guide(){
  return `<details class="guide"><summary>Como funciona o nosso trabalho</summary><ol>
    <li><b>Dúvidas e acompanhamento</b>Tem alguma dúvida sobre a planilha, execuções ou exercícios? Entre em contato. Sobre execução, grave um vídeo fazendo o exercício que eu corrijo o que for necessário.</li>
    <li><b>Dores ou desconforto</b>Fez algum movimento e não se sentiu bem? Não force: pule o exercício e me conte com detalhes o que aconteceu, no campo de observação do exercício. Se persistir, procure um profissional específico (fisioterapeuta, ortopedista).</li>
    <li><b>Execução e técnica</b>Uma boa execução sempre vem antes do aumento de carga: postura, cadência controlada, amplitude e core estável.</li>
    <li><b>Progressão de carga</b>Se a faixa é de 8 a 10 reps, ajuste a carga para que seja difícil chegar a 10, conseguindo no mínimo 8. Não chegou a 8: está pesado. Chegou a 10 com facilidade: aumente o peso.</li>
    <li><b>Comprometimento</b>O resultado é construído a cada treino e impulsionado por bons hábitos: alimentação regular, hidratação, sono de qualidade e respeito ao descanso.</li>
  </ol></details>`;
}

/* ---------- personal: alunos ---------- */
function trainerView(){
  if (ANF.open && ANF.manual) return `<main class="wrap">${anamForm()}</main>`;
  if (state.psec === 'ajustes') return ajustesView();
  if (state.psec === 'painel' && state.pview === 'list') return panelView();
  if (state.psec === 'lib') return libraryView();
  if (state.psec === 'feed') return feedView();
  if (state.psec === 'metodos') return methodsView();
  if (state.pview === 'import' && state.imp) return importView();
  if (state.pview === 'edit') return editView();
  if (state.pview === 'prof') return profView();
  if (state.pview === 'track') return trackView();
  return `<main class="wrap v-alunos">
    <div class="sectionhead"><div><p class="eyebrow">Painel do personal</p><h2>Seus alunos</h2></div><span class="muted small">${db.students.length} ${db.students.length === 1 ? 'aluno' : 'alunos'}</span></div>
    <div class="alay alay2"><div class="atop"><div class="stuacts"><input id="stu-q" class="search" placeholder="Buscar aluno" autocomplete="off" aria-label="Buscar aluno"><button class="btn sm" type="button" data-act="new-open">${ICON_PLUS}Novo aluno</button><button class="btn sm ghost" type="button" data-act="imp-start" data-v="new">${ICON_UP}Importar PDF</button></div>${testStuHTML()}
    ${state.newOpen ? `<form class="newst" id="newst"><input id="new-name" placeholder="Nome do novo aluno" aria-label="Nome do novo aluno" autocomplete="off" value="${esc((state.newPre || {}).name || '')}">
      <input id="new-email" type="email" inputmode="email" placeholder="E-mail do aluno (para o acesso ao app)" aria-label="E-mail do aluno" autocomplete="off" value="${esc((state.newPre || {}).email || '')}">
      <select id="new-from" class="selbox" aria-label="Começar com a ficha de"><option value="">Ficha em branco</option>${db.students.map(x => `<option value="${x.id}">Copiar ficha de ${esc(x.name.split(' ')[0])}</option>`).join('')}</select>
      <label class="newdue">Vencimento do plano<input id="new-due" type="date" aria-label="Vencimento do plano"></label><select id="new-plan" class="selbox" aria-label="Plano"><option value="">Tipo de plano</option>${PLANS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select>
      <button class="btn sm" type="submit">Adicionar</button></form>` : ''}
    ${alBoxes()}${alDetail()}${alFilLine()}</div><section class="alist"><div class="stugrid">${db.students.filter(alPass).sort((a, b) => a.name.trim().localeCompare(b.name.trim(), 'pt-BR', {sensitivity: 'base'})).map(s => {
      const lastLog = s.logs[s.logs.length - 1];
      const nc = lastLog ? lastLog.entries.filter(e => e.comment).length + (lastLog.cardioCmt ? 1 : 0) + (lastLog.effortMsg ? 1 : 0) : 0;
      return `<article class="stu" data-name="${esc(norm(s.name))}" data-act="p-prof" data-v="${s.id}">
      <div><p class="eyebrow">${esc(s.protocol || 'Sem protocolo')}${s.plan ? ' · ' + planLbl(s) : ''}</p><div class="namerow"><h3><button type="button" class="stuname" data-act="p-prof" data-v="${s.id}">${esc(s.name)}</button></h3>${dueChip(s)}</div>${nextChip(s)}${asmChip(s)}${anamOk(s) ? '' : '<span class="abadge anam">Anamnese pendente</span>'}<div class="accrow">${accessHTML(s)}</div>${(() => { const a = alertFor(s); return a ? `<span class="abadge ${a.lvl}">${esc(a.t)}</span>` : ''; })()}
      <p class="muted small" style="margin-top:4px">${s.last ? 'Último treino: ' + esc(dateBR(s.last)) : 'Ainda não registrou nenhum treino'} · ${s.logs.length} ${s.logs.length === 1 ? 'treino' : 'treinos'}</p>
      ${(() => { const f = freqStats(s); return `<p class="small stufreq" style="margin-top:4px"><b>${f.week}</b> de ${f.plan} treinos nesta semana · <b>${f.month}</b> no mês · sequência de ${f.streak} ${f.streak === 1 ? 'semana' : 'semanas'}</p>`; })()}
      ${s.privNotes ? `<p class="pnprev">Nota: ${esc(s.privNotes.length > 90 ? s.privNotes.slice(0, 90) + '…' : s.privNotes)}</p>` : ''}
      ${nc ? `<p class="alert" style="margin-top:4px">${nc} ${nc === 1 ? 'observação' : 'observações'} no último treino</p>` : ''}</div>
      ${splitChips(s)}
      <div class="row"><button class="btn sm" type="button" data-act="p-edit" data-v="${s.id}">Editar ficha</button>
        <button class="btn sm quiet" type="button" data-act="p-track" data-v="${s.id}">Acompanhar</button>
        <button class="btn sm ghost stux" type="button" data-act="p-open" data-v="${s.id}">Ver como aluno</button><button class="btn sm ghost pdfb stux" type="button" data-act="pdf-ficha" data-v="${s.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>Baixar PDF</button></div>
    </article>`;}).join('')}</div>
    <p class="empty" id="stu-none" hidden>Nenhum aluno com esse nome.</p></section></div>
  </main>`;
}
function editView(){
  const s = stu(), d = s.days[state.editDay];
  const pk = state.picker;
  const ro = !!state.edRO;
  return `<main class="wrap ${ro ? 'edro' : ''}">
    <button class="back" type="button" data-act="p-back">← Alunos</button>
    <div class="sectionhead"><div><p class="eyebrow">${ro ? esc(s.protocol || 'Ficha') + (s.plan ? ' · ' + planLbl(s) : '') : 'Editar ficha'}</p><h2>${esc(s.name)}</h2>${ro ? `<div class="pfchips">${dueChip(s)}${nextChip(s)}${asmChip(s)}${anamOk(s) ? '' : '<span class="abadge anam">Anamnese pendente</span>'}</div>` : ''}</div><div class="shacts">${ro
      ? `<button class="btn sm" type="button" data-act="p-edit" data-v="${s.id}" data-day="${state.editDay}">Editar ficha</button><button class="btn sm quiet" type="button" data-act="p-track" data-v="${s.id}">Acompanhar</button><button class="btn sm ghost" type="button" data-act="p-anam" data-v="${s.id}">Anamnese completa</button><button class="btn sm ghost" type="button" data-act="p-open" data-v="${s.id}">Ver como aluno</button>`
      : `<span class="muted small">Salvo automaticamente</span><button class="btn sm" type="button" data-act="ed-lock">Concluir edição</button>`}<button class="btn sm ghost pdfb" type="button" data-act="pdf-ficha" data-v="${s.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>Baixar PDF</button></div></div>
    ${nextBar(s)}
    <div class="edlay ${apCol() ? 'apcol' : ''}"><aside class="edside" aria-label="Dados e volume do aluno">
    <button type="button" class="aprail" data-act="ap-col" aria-label="Abrir o painel lateral">${ICON_SIDE}<span>Abrir painel</span></button><button type="button" class="apcolbtn" data-act="ap-col">Recolher painel <span aria-hidden="true">›</span></button>
    ${apoioHTML(s)}
    <p class="eyebrow sidehd">Visão geral</p>
    <details class="card sdata" id="sdata" ${state.sdataOpen ? 'open' : ''}><summary><span class="vsum"><b>Dados do aluno e anotações</b><small>${esc([s.protocol, s.focus].filter(Boolean).join(' · ') || 'Toque para preencher')}${s.privNotes ? ' · com anotação privada' : ''}</small></span></summary>
    <div class="form">
      <label>Nome<input id="f-name" data-sf="name" value="${esc(s.name)}"></label>
      <div class="duerow"><label>Vencimento do plano <span class="hint">${s.planDue ? (planState(s) === 'vencido' ? 'Vencido. O aluno vê o aviso "Seu plano venceu".' : planState(s) === 'hoje' ? 'Vence hoje. O aluno vê o aviso.' : 'Em dia.') : 'Opcional.'}</span><input id="f-due" type="date" data-sf="planDue" data-rerender="1" value="${esc(s.planDue || '')}"></label><button type="button" class="icon" data-act="due-plus">${renLbl(s)}</button></div>
      <div class="grid2al"><label>Plano<select id="f-plan" data-sf="plan"><option value="">Não definido</option>${PLANS.map(([k, l]) => `<option value="${k}" ${s.plan === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label>Sexo <span class="hint">Define o corpo do mapa muscular.</span><select id="f-sex" data-sexo="1"><option value="" ${s.sex ? '' : 'selected'}>Não informado</option><option value="f" ${s.sex === 'f' ? 'selected' : ''}>Feminino</option><option value="m" ${s.sex === 'm' ? 'selected' : ''}>Masculino</option></select></label><label>Anamnese<select id="f-anam" data-sf="anam"><option value="" ${anamOk(s) ? '' : 'selected'}>Pendente</option><option value="ok" ${anamOk(s) ? 'selected' : ''}>Respondida</option></select></label></div>
      ${fbEditHTML(s)}
      <label>E-mail de acesso <span class="hint">O aluno cria a conta no app com este e-mail e a ficha aparece pra ele. ${s.userId ? 'Situação: app ativo.' : s.email ? 'Situação: ainda não criou a conta.' : ''}</span><input id="f-email" type="email" inputmode="email" data-sf="email" value="${esc(s.email || '')}" placeholder="aluno@email.com"></label>
      <label class="nofalta"><input type="checkbox" data-nofalta="1" ${s.noFaltaMail ? 'checked' : ''}> Não enviar o e-mail de falta para este aluno</label>
      <div class="grid4" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
        <label>Organização dos treinos<select id="f-sched" data-sched="1"><option value="fixo" ${isSeq(s) ? '' : 'selected'}>Dias fixos da semana</option><option value="seq" ${isSeq(s) ? 'selected' : ''}>Sequência A, B, C (sem dia fixo)</option></select></label>
        ${isSeq(s) ? `<label>Meta de treinos por semana<input id="f-perweek" type="number" min="1" max="7" data-sf="perWeek" value="${esc(s.perWeek || '')}"></label>` : ''}
      </div>
      ${isSeq(s) ? '<span class="hint">Na sequência, o aluno faz A, B, C… na ordem, no dia que puder, e o app sugere o próximo. A frequência e os alertas usam a meta semanal.</span>' : ''}
      <div class="grid4" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
        <label>Protocolo<input id="f-protocol" data-sf="protocol" value="${esc(s.protocol)}"></label>
        <label>Foco<input id="f-focus" data-sf="focus" value="${esc(s.focus)}"></label>
      </div>
      <label>Orientações gerais de cardio <span class="hint">Opcional. O cardio de cada dia é prescrito dentro do dia, logo abaixo.</span><input id="f-cardio" data-sf="cardio" value="${esc(s.cardio)}"></label>
    </div>
    <label class="privn">Anotações privadas <span class="hint">Só você vê. O aluno não tem acesso.</span><textarea id="f-priv" data-sf="privNotes" rows="3" placeholder="Lesões, preferências, horários, combinados...">${esc(s.privNotes || '')}</textarea></label>
    <div class="newproto"><button class="icon" type="button" data-act="new-proto">Iniciar próximo protocolo</button><span class="hint">Avança o número do protocolo (${esc(s.protocol || '—')} → ${esc(nextProto(s.protocol))}) e guarda a ficha atual para comparar na aba Volume. O histórico de cargas continua: quando um exercício antigo volta para a ficha, a última carga dele aparece como referência.</span></div>
    </details>
    ${volumeCard(s)}
    ${d.ex.length ? muscleCard(d, 'Músculos deste treino', true) : ''}
    </aside><div class="edmain">
    <nav class="week" aria-label="Dia para editar">${DAYS.map(x => `<button type="button" data-act="p-day" data-v="${x.k}" aria-pressed="${x.k === state.editDay}"><span class="d">${slotShort(s, x.k)}</span><span class="t">${esc(shortTitle(s.days[x.k].title))}</span></button>`).join('')}</nav>
    <div class="form"><label>${isSeq(s) ? 'Nome do ' + slotFull(s, state.editDay) : 'Nome do treino de ' + slotFull(s, state.editDay).toLowerCase()}<input id="f-dtitle" data-dt="1" value="${esc(d.title)}" placeholder="Ex.: Inferiores Completo, Descanso"></label></div>
    <div class="tools"><button class="icon" type="button" data-act="copy-open" data-v="day">${ICON_COPY}Copiar este dia</button><button class="icon" type="button" data-act="copy-open" data-v="all">${ICON_COPY}Copiar ficha inteira</button><button class="icon" type="button" data-act="imp-start" data-v="${s.id}">${ICON_UP}Importar PDF</button></div>
    ${copyPanel(s)}
    ${cardioEditor(d)}
    ${mobEditor(d)}
    <div class="list">${d.ex.length ? d.ex.map((ex, i) => editEx(ex, i, d.ex.length) + (pk && pk.target === ex.id ? pickerHTML('Conjugar com qual exercício?') : '') + (pk && String(pk.target).startsWith('alt:' + ex.id + ':') ? pickerHTML('Escolha o exercício alternativo') : '') + (pk && String(pk.target).startsWith('swap:' + ex.id + ':') ? pickerHTML('Trocar ' + esc(lib(ex.items[+pk.target.split(':')[2]]).name) + ' por') : '')).join('') : '<div class="empty">Nenhum exercício neste dia. Deixe vazio para dia de descanso ou cardio.</div>'}</div>
    ${pk && pk.target === 'new' ? pickerHTML('Adicionar exercício da biblioteca') : `<button class="btn block ghost" type="button" data-act="pick-open" data-v="new">+ Adicionar exercício</button>`}
    </div></div>
    ${ro ? profView(true) : (pk ? '' : '<button class="fabadd" type="button" data-act="pick-open" data-v="new">+ Exercício</button>') + `<div class="row" style="justify-content:center;margin-top:12px"><button class="icon danger" type="button" data-act="st-del" data-v="${s.id}">Remover aluno</button></div>`}
  </main>`;
}
function editEx(ex, i, n){
  const L = k => String.fromCharCode(65 + k);
  const hasM = ex.method !== 'normal';
  const open = state.exOpen === ex.id;
  return `<div class="edit-ex ${hasM ? 'hasm' : ''} ${open ? 'exopen' : ''}" data-exc="${ex.id}">
    <button type="button" class="exsum" data-act="ex-tog" data-v="${ex.id}" aria-expanded="${open}"><span class="exn">${i + 1}</span><span class="ext"><b>${esc(ex.items.map(id => lib(id).name).join(' + '))}</b><small>${esc(exSum(ex))}</small></span><span class="exchev" aria-hidden="true"></span></button>
    ${hasM ? `<div class="mband">${methPill(ex.method)}<p>${esc(meth(ex.method).desc)}</p></div>` : ''}
    <div class="items ${ex.items.length > 1 ? 'conjgrp' : ''}">${ex.items.map((id, k) => { const l = lib(id); return `<div class="item"><span class="num">${ex.items.length > 1 ? L(k) : i + 1}</span>
      <span class="nm">${esc(l.name)}<small>${esc(l.primary.map(m => MNAME[m]).join(', ') || 'Sem músculos definidos')}</small>${editRef(id)}${ex.alt && ex.alt[k] ? `<span class="altline">Exercício alternativo: <b>${esc(lib(ex.alt[k]).name)}</b> <button type="button" class="linkbtn" data-act="alt-del" data-ex="${ex.id}" data-i="${k}">Remover</button></span>` : `<button type="button" class="linkbtn altadd" data-act="pick-open" data-v="alt:${ex.id}:${k}">+ Exercício alternativo</button>`}</span>
      <span class="iacts">${videoUrl(l) ? '<span class="vok">Vídeo ✓</span>' : `<button type="button" class="linkbtn small" data-act="go-lib" data-v="${id}">Adicionar vídeo</button>`}
      <button type="button" class="icon exl" data-act="exlib-edit" data-v="${ex.id}:${k}" aria-pressed="${state.exLib === ex.id + ':' + k}">Editar</button><button type="button" class="icon exl" data-act="exlib-copy" data-v="${ex.id}:${k}">Copiar</button><button type="button" class="icon swapit" data-act="pick-open" data-v="swap:${ex.id}:${k}" aria-label="Trocar ${esc(l.name)} por outro exercício">${ICON_SWAP}Trocar</button>
      ${ex.items.length > 1 ? `<button type="button" class="icon" data-act="p-unpart" data-ex="${ex.id}" data-i="${k}" aria-label="Tirar ${esc(l.name)} do conjugado">✕</button>` : ''}</span></div>`; }).join('')}</div>
    ${exLibEditor(ex)}
    <div class="grid4">
      <label>Método<select id="e-method-${ex.id}" data-ef="method" data-ex="${ex.id}">${db.methods.map(m => `<option value="${m.id}" ${ex.method === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label>
      <label>Intervalo<input id="e-rest-${ex.id}" data-ef="rest" data-ex="${ex.id}" value="${esc(ex.rest)}"></label>
      ${ex.items.map((id, k) => `<label>Medida${ex.items.length > 1 ? ' ' + L(k) : ''}<select id="e-meas-${ex.id}-${k}" data-meas="${k}" data-ex="${ex.id}">${measOpts(ex, k)}</select></label>`).join('')}
    </div>
    ${tecBox(ex)}
    <div class="sered"><span class="lbl2">Séries</span>
      ${ex.series.map((s, k) => `<div class="serow">${dot(s.type)}<span class="sn3">${k + 1}</span>
        <select id="sr-t-${ex.id}-${k}" data-srt="${k}" data-ex="${ex.id}" aria-label="Tipo da série ${k + 1}">${Object.entries(STYPES).map(([t, o]) => `<option value="${t}" ${s.type === t ? 'selected' : ''}>${o.l}</option>`).join('')}</select>
        <input id="sr-r-${ex.id}-${k}" data-srr="${k}" data-ex="${ex.id}" value="${esc(s.reps)}" aria-label="Meta da série ${k + 1}" placeholder="${ex.items.every((_, j) => measOf(ex, j) === 'tempo') ? 'Segundos (ex.: 30 a 45)' : 'Reps'}">
        ${tecChip(ex, k)}<button type="button" class="icon" data-act="sr-del" data-ex="${ex.id}" data-i="${k}" ${ex.series.length < 2 ? 'disabled' : ''} aria-label="Remover série ${k + 1}">✕</button></div>`).join('')}
      <div class="tools"><button type="button" class="icon" data-act="sr-add" data-ex="${ex.id}" data-v="trab">+ Série de trabalho</button><button type="button" class="icon" data-act="sr-add" data-ex="${ex.id}" data-v="aq">+ Aquecimento</button><button type="button" class="icon" data-act="sr-add" data-ex="${ex.id}" data-v="prep">+ Preparatória</button></div>
      <span class="hint">Aquecimento e preparatória entram antes das séries de trabalho. Em conjugado, separe as metas com + (12 a 15 + 12 a 15). ${ex.items.some((_, j) => measOf(ex, j) === 'tempo') ? 'Nas séries por tempo, escreva só os segundos (ex.: 30 a 45); o app mostra "s".' : ''}</span>
    </div>
    <label>Observação do personal para este aluno<textarea id="e-notes-${ex.id}" rows="2" data-ef="notes" data-ex="${ex.id}" placeholder="Opcional. A instrução de execução vem da biblioteca.">${esc(ex.notes)}</textarea></label>
    <div class="tools"><button class="icon" type="button" data-act="pick-open" data-v="${ex.id}">+ Conjugar</button><button class="icon" type="button" data-act="p-up" data-v="${ex.id}" ${i === 0 ? 'disabled' : ''}>↑ Subir</button><button class="icon" type="button" data-act="p-down" data-v="${ex.id}" ${i === n - 1 ? 'disabled' : ''}>↓ Descer</button><button class="icon danger" type="button" data-act="p-del" data-v="${ex.id}">Remover</button></div>
  </div>`;
}
function pickerHTML(t){
  return `<div class="picker"><div class="hd"><b>${t}</b><button type="button" class="icon" data-act="pick-close">Cancelar</button></div>
    <input id="pick-q" class="search" placeholder="Buscar ou digitar um exercício novo" autocomplete="off" value="${esc(state.picker.q)}">
    <div class="pres" id="pick-res">${pickResults()}</div></div>`;
}
function pickResults(){
  const q = norm(state.picker.q.trim());
  let items = pickCat(db.library.filter(l => !q || norm(l.name).includes(q) || l.primary.some(m => norm(MNAME[m]).includes(q))), q)
    .sort((a, b) => (q ? (norm(a.name).startsWith(q) ? 0 : 1) - (norm(b.name).startsWith(q) ? 0 : 1) : 0) || a.name.localeCompare(b.name, 'pt'));
  items = items.slice(0, q ? 20 : 12);
  const exact = db.library.some(l => norm(l.name) === q);
  return items.map(l => `<button type="button" data-act="pick" data-v="${l.id}">${esc(l.name)}<small>${esc(l.primary.map(m => MNAME[m]).join(', ') || 'Sem músculos definidos')}${pickRef(l.id)}</small></button>`).join('')
    + (q && !exact ? `<button type="button" class="new" data-act="pick-new">+ Criar "${esc(state.picker.q.trim())}" na biblioteca</button>` : '')
    + (!items.length && !q ? '<p class="muted small">Biblioteca vazia.</p>' : '');
}
function logCard(st, l, prMap, html){ return state.editLog === l.id ? logEditHTML(st, l) : html; }
function logViewHTML(st, l, prMap){
  return `<article class="log">
      <div class="loghd"><div><p class="eyebrow">${esc(dateBR(l.date, {weekday:'long', day:'2-digit', month:'2-digit'}))}${l.protocol ? ' · ' + esc(l.protocol) : ''}</p><h3>${esc(l.title)}</h3></div>${l.cardio ? `<span data-act="log-edit" data-v="${l.id}" hidden></span>` : `<button type="button" class="icon" data-act="log-edit" data-v="${l.id}">Editar</button>`}</div>${l.cardio ? cardioDetail(l, true) : ''}
      ${l.auto ? `<p class="effline autoline">Finalizado automaticamente</p>` : ''}${l.effort ? `<p class="effline">Esforço: ${effChip(l.effort)}</p>` : ''}${l.effortMsg ? `<div class="cmt cardiocmt"><b>Recado do treino</b>${esc(l.effortMsg)}</div>` : ''}${l.cardioCmt ? `<div class="cmt cardiocmt"><b>Observação do cardio</b>${esc(l.cardioCmt)}</div>` : ''}<div class="tablewrap"><table>${l.entries.map(e => `<tr><td>${esc(e.items.map(i => lib(i).name).join(' + '))}${(prMap[l.id] || []).some(p => p.exId === e.exId) ? '<span class="mpill inl gold">Recorde</span>' : ''}${PROG[e.prog] ? `<span class="progpill inl ${e.prog}"><i aria-hidden="true">${PROG[e.prog].ic}</i>${PROG[e.prog].tag}</span>` : ''}</td><td>${e.sets.map(x => `${dot(x.type || 'trab')} ` + esc(x.parts.map((p, pi) => partTxt(e, p, pi)).join(' + '))).join('<br>')}</td></tr>${e.comment ? `<tr class="c"><td colspan="2"><div class="cmt"><b>Observação</b>${esc(e.comment)}</div></td></tr>` : ''}`).join('')}</table></div>
    </article>`;
}
function logEditHTML(st, l){
  const d = state.logDraft;
  return `<article class="log editing" id="log-${l.id}">
    <div class="loghd"><div><p class="eyebrow">Corrigindo · ${esc(dateBR(l.date, {weekday:'long', day:'2-digit', month:'2-digit'}))}</p><h3>${esc(l.title)}</h3></div></div>
    ${d.entries.map((e, ei) => `<div class="le"><b class="le-n">${esc(e.items.map(i => lib(i).name).join(' + '))}</b>
      ${e.sets.map((x, si) => `<div class="le-row">${dot(x.type || 'trab')}<span class="sn3">${si + 1}</span>
        ${x.parts.map((p, pi) => `<label class="fld"><input id="le-kg-${ei}-${si}-${pi}" inputmode="decimal" autocomplete="off" data-le="kg" data-e="${ei}" data-s="${si}" data-p="${pi}" value="${esc(p.kg)}" aria-label="${plE(e, pi) ? 'Placas' : 'Carga'} da série ${si + 1}"><span>${plE(e, pi) ? 'pl' : 'kg'}</span></label>${plE(e, pi) ? `<label class="fld fx"><input id="le-ex-${ei}-${si}-${pi}" inputmode="decimal" autocomplete="off" data-le="ex" data-e="${ei}" data-s="${si}" data-p="${pi}" value="${esc(p.ex || '')}" placeholder="+" aria-label="Peso extra da série ${si + 1}"><span>+kg</span></label>` : ''}<label class="fld"><input id="le-rp-${ei}-${si}-${pi}" inputmode="numeric" autocomplete="off" data-le="reps" data-e="${ei}" data-s="${si}" data-p="${pi}" value="${esc(p.reps)}" aria-label="Repetições da série ${si + 1}"><span>reps</span></label>`).join('')}
        <label class="le-done"><input id="le-d-${ei}-${si}" type="checkbox" data-led="1" data-e="${ei}" data-s="${si}" ${x.done ? 'checked' : ''}> feita</label></div>${leTec(e, ei, x, si)}`).join('')}
      <textarea id="le-c-${ei}" class="le-c" rows="1" data-lec="${ei}" placeholder="Observação">${esc(e.comment || '')}</textarea></div>`).join('')}
    <div class="tools"><button class="btn sm" type="button" data-act="log-save">Salvar correção</button><button class="btn sm quiet" type="button" data-act="log-cancel">Cancelar</button><button class="icon danger" type="button" data-act="log-del" data-v="${l.id}">Excluir treino</button></div>
  </article>`;
}
function histSection(st){
  const all = st.logs.slice().sort((a, b) => a.date < b.date ? 1 : -1), logs = all.slice(0, state.histN), prMap = prHistory(st).prs;
  if (!logs.length) return '';
  return `<section class="hsec"><div class="sechd"><p class="eyebrow">Seus últimos treinos</p><span class="muted small">Toque para ver ou corrigir.</span></div>
    <div class="logsums">${logs.map(l => state.openLog === l.id || state.editLog === l.id ? logFull(st, l, prMap) : logSum(st, l, prMap)).join('')}</div>
    ${all.length > logs.length ? '<button class="btn block quiet" type="button" data-act="hist-more">Ver mais treinos</button>' : ''}</section>`;
}
function trackView(){
  const s = stu();
  const logs = s.logs.slice().reverse(), prMap = prHistory(s).prs;
  const histN = state.histFor === s.id ? state.histN : 5;
  const hist = logs.length ? logs.slice(0, histN).map(l => logCard(s, l, prMap, `<article class="log">
      <div class="loghd"><div><p class="eyebrow">${esc(dateBR(l.date, {weekday:'long', day:'2-digit', month:'2-digit'}))}${l.protocol ? ' · ' + esc(l.protocol) : ''}${l.sample ? ' · exemplo' : ''}</p><h3>${esc(l.title)}</h3></div>${l.cardio ? `<span data-act="log-edit" data-v="${l.id}" hidden></span>` : `<button type="button" class="icon" data-act="log-edit" data-v="${l.id}">Editar</button>`}</div>${l.cardio ? cardioDetail(l, true) : ''}
      ${l.auto ? `<p class="effline autoline">Finalizado automaticamente</p>` : ''}${l.effort ? `<p class="effline">Esforço: ${effChip(l.effort)}</p>` : ''}${l.effortMsg ? `<div class="cmt cardiocmt"><b>Recado do treino</b>${esc(l.effortMsg)}</div>` : ''}${l.cardioCmt ? `<div class="cmt cardiocmt"><b>${l.cardio ? 'Recado do cardio' : 'Observação do cardio'}</b>${esc(l.cardioCmt)}</div>` : ''}<div class="tablewrap"><table>${l.entries.map(e => `<tr><td>${esc(e.items.map(i => lib(i).name).join(' + '))}${methPill(e.method || (e.items.length > 1 ? 'conjugado' : 'normal'), 'inl')}${e.alt ? '<span class="mpill inl alt">Alternativa</span>' : ''}${(prMap[l.id] || []).some(p => p.exId === e.exId) ? '<span class="mpill inl gold">Recorde</span>' : ''}${PROG[e.prog] ? `<span class="progpill inl ${e.prog}"><i aria-hidden="true">${PROG[e.prog].ic}</i>${PROG[e.prog].tag}</span>` : ''}</td><td>${e.sets.map(st => st.parts.map((p, pi) => partTxt(e, p, pi)).join(' + ')).map(esc).join('<br>')}</td></tr>${e.comment ? `<tr class="c"><td colspan="2"><div class="cmt"><b>Observação</b>${esc(e.comment)}</div></td></tr>` : ''}`).join('')}</table></div>
    </article>`)).join('') : `<div class="empty">Quando ${esc(s.name.split(' ')[0])} finalizar um treino, as cargas, repetições e observações de cada exercício aparecem aqui.</div>`;
  return `<main class="wrap">
    <button class="back" type="button" data-act="p-back">← Alunos</button>
    <div class="sectionhead"><div><p class="eyebrow">Acompanhar</p><h2>${esc(s.name)}</h2></div><div class="shacts"><button class="btn sm ghost pdfb" type="button" data-act="pdf-ficha" data-v="${s.id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>Baixar PDF</button><button type="button" class="btn sm" data-act="pres-open">Apresentar protocolo</button></div></div>
    <details class="privd" ${state.privOpen ? 'open' : ''}><summary data-act="priv-tog"><b>Anotações privadas</b><small>${s.privNotes ? esc(s.privNotes.split('\n')[0].slice(0, 70)) : 'Só você vê. Toque para escrever.'}</small></summary><label class="privn"><textarea id="t-priv" data-sf="privNotes" rows="2" placeholder="Lesões, preferências, horários, combinados...">${esc(s.privNotes || '')}</textarea></label></details>
    <div class="seg ptabs" role="group"><button type="button" data-act="ptab" data-v="hist" aria-pressed="${state.ptab === 'hist'}">Histórico</button><button type="button" data-act="ptab" data-v="evo" aria-pressed="${state.ptab === 'evo'}">Evolução</button><button type="button" data-act="ptab" data-v="cargas" aria-pressed="${state.ptab === 'cargas'}">Cargas</button><button type="button" data-act="ptab" data-v="fb" aria-pressed="${state.ptab === 'fb'}">Feedbacks</button><button type="button" data-act="ptab" data-v="vol" aria-pressed="${state.ptab === 'vol'}">Volume</button><button type="button" data-act="ptab" data-v="anam" aria-pressed="${state.ptab === 'anam'}">Anamnese</button></div>
    ${state.ptab === 'anam' ? asmView(s) : state.ptab === 'vol' ? volView(s) : state.ptab === 'fb' ? fbTab(s) : state.ptab === 'evo' ? evolution(s) : state.ptab === 'cargas' ? loadsView(s) : `<div class="loggrid">${hist}</div>${logs.length > histN ? `<button class="btn block ghost histmore" type="button" data-act="hist-more">Ver mais treinos (${logs.length - histN})</button>` : ''}`}
  </main>`;
}

/* ---------- personal: biblioteca ---------- */
function libraryView(){
  return `<main class="wrap">
    <div class="sectionhead"><div><p class="eyebrow">Painel do personal</p><h2>Biblioteca de exercícios</h2></div><span class="muted small">${db.library.length} exercícios</span></div>
    <div class="filters"><input id="lib-q" class="search" placeholder="Buscar exercício" value="${esc(state.libQ)}" autocomplete="off">
      <select id="lib-m" class="selbox" data-change="libm" aria-label="Filtrar por músculo"><option value="">Todos os músculos</option>${MUSCLES.map(([k, l]) => `<option value="${k}" ${state.libM === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    ${libCats()}
    ${libRevHTML()}${libDupHTML()}${isDraft() ? `<div class="tststu"><p class="small"><b>Revisão da biblioteca</b> · Baixa um arquivo só com os exercícios e quantas fichas e treinos usam cada um, sem nome de aluno. Mande esse arquivo para o Claude.</p><button type="button" class="btn sm" data-act="lib-export">Exportar biblioteca para revisão</button></div>` : ''}
    <button class="btn block ghost" type="button" data-act="lib-new">+ Criar exercício${state.libC === 'mob' ? ' de mobilidade' : ''}</button>
    <div class="list libcols" id="lib-list">${libList()}</div>
  </main>`;
}
function libList(){
  const q = norm(state.libQ.trim());
  const items = db.library.filter(l => (!q || norm(l.name).includes(q)) && (!state.libM || l.primary.includes(state.libM) || l.secondary.includes(state.libM))).sort((a, b) => a.name.localeCompare(b.name, 'pt'));
  const vis = items.filter(l => !state.libC || catOf(l) === state.libC);
  if (!vis.length) return '<div class="empty">Nenhum exercício encontrado. Crie um novo.</div>';
  if (state.libC) return vis.map(libItem).join('');
  return CATS.map(([k, n]) => { const g = vis.filter(l => catOf(l) === k); return g.length ? `<h3 class="libgrp">${n}<span>${g.length}</span></h3>` + g.map(libItem).join('') : ''; }).join('');
}
function libItem(l){
  const open = state.libOpen === l.id, u = usage(l.id), yt = ytId(l.video);
  const chips = (key, cls) => `<div class="mchips ${cls}">${MUSCLES.map(([k, n]) => `<button type="button" data-act="lib-m" data-lib="${l.id}" data-key="${key}" data-v="${k}" aria-pressed="${l[key].includes(k)}">${n}</button>`).join('')}</div>`;
  const lv = {}; MUSCLES.forEach(([k]) => lv[k] = l.primary.includes(k) ? 2 : l.secondary.includes(k) ? 1 : 0);
  return `<article class="libitem ${open ? 'open' : ''}" id="lib-${l.id}">
    <div class="libhead"><div class="nm"><b>${esc(l.name)}</b><small>${esc(l.primary.map(m => MNAME[m]).join(', ') || 'Sem músculos definidos')} · ${yt ? 'vídeo do YouTube' : l.video ? 'vídeo' : 'sem vídeo'} · ${u ? 'em ' + u + (u === 1 ? ' ficha' : ' fichas') : 'não usado'}</small></div>
      <button type="button" class="icon" data-act="lib-open" data-v="${l.id}" aria-expanded="${open}">${open ? 'Fechar' : 'Editar'}</button></div>
    ${open ? `<div class="libed">
      <label>Nome<input id="l-name-${l.id}" data-lf="name" data-lib="${l.id}" value="${esc(l.name)}"></label>
      <label>Categoria<select id="l-cat-${l.id}" data-lcat="${l.id}">${CATS.map(([k, n]) => `<option value="${k}" ${catOf(l) === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <div class="libgrid"><div style="display:grid;gap:12px;min-width:0">
        <label>Músculos principais</label>${chips('primary', '')}
        <label>Músculos auxiliares</label>${chips('secondary', 'sec')}
      </div><div>${bodyMap(lv, true)}</div></div>
      <label>Como fazer<textarea id="l-ins-${l.id}" rows="3" data-lf="instructions" data-lib="${l.id}">${esc(l.instructions)}</textarea></label>
      <label>Vídeo do YouTube<input id="l-vid-${l.id}" type="url" data-lf="video" data-lib="${l.id}" value="${esc(l.video)}" placeholder="https://youtube.com/watch?v=... ou link de Shorts"></label>
      <span id="l-vst-${l.id}">${videoStatus(l)}</span>
      <div class="tools"><button type="button" class="icon" data-act="lib-copy" data-v="${l.id}">Copiar exercício</button>${libDelHTML(l)}</div>
    </div>` : ''}
  </article>`;
}
function videoStatus(l){
  if (!l.video) return '<span class="hint">Cole o link de um vídeo seu (pode ser não listado). O aluno vê o botão "Ver execução".</span>';
  const id = ytId(l.video);
  return id ? `<span class="ytok">Vídeo do YouTube reconhecido. <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" style="color:inherit">Testar</a></span>` : '<span class="ytbad">Não reconheci como link do YouTube. O aluno vai abrir o link como está.</span>';
}

/* ---------- personal: métodos ---------- */
function methodsView(){
  return `<main class="wrap">
    <div class="sectionhead"><div><p class="eyebrow">Painel do personal</p><h2>Técnicas e métodos</h2></div></div>
    <p class="note">O aluno vê o nome do método no exercício e toca nele para ler a explicação.</p>
    <div class="list mcols">${db.methods.map(m => { const u = methodUsage(m.id); return `<div class="edit-ex">
      <label>Nome<input id="m-name-${m.id}" data-mf="name" data-m="${m.id}" value="${esc(m.name)}"></label>
      <label>Explicação para o aluno<textarea id="m-desc-${m.id}" rows="2" data-mf="desc" data-m="${m.id}">${esc(m.desc)}</textarea></label>
      ${m.id !== 'normal' && m.id !== 'conjugado' ? `<label>O que o aluno anota na série<select id="m-tec-${m.id}" data-mtec="${m.id}"><option value="" ${!m.tec ? 'selected' : ''}>Só a carga e as reps de sempre</option><option value="drop" ${m.tec === 'drop' ? 'selected' : ''}>Drops: carga e reps de cada drop</option><option value="blocos" ${m.tec === 'blocos' ? 'selected' : ''}>Blocos: reps de cada bloco</option></select></label>` : ''}
      <div class="tools"><span class="hint">${u ? 'Usado em ' + u + (u === 1 ? ' exercício' : ' exercícios') : 'Ainda não usado'}</span>${methDelHTML(m, u)}</div>
    </div>`; }).join('')}</div>
    <button class="btn block ghost" type="button" data-act="m-new">+ Novo método</button>
  </main>`;
}
function methodUsage(id){ let n = 0; db.students.forEach(s => Object.values(s.days).forEach(d => d.ex.forEach(e => { if (e.method === id) n++; }))); return n; }

/* ---------- render ---------- */
function render(){ try { nextTick(); } catch(e){} render0(); polishAfter(); try { asmTick(); } catch(e){} try { syncBadge(); } catch(e){} }
function render0(){ autoFinish();
  if (AUTH.screen !== 'app'){ document.body.classList.remove('pm'); app.innerHTML = authView(); return; }
  document.body.classList.toggle('pm', state.mode !== 'aluno');
  app.innerHTML = header() + (state.mode === 'aluno' ? studentView() : trainerView()) + (state.mode === 'aluno' ? '' : presHTML() + epHTML() + pqImgHTML());
  drawCharts();
  if (state.done && state.mode === 'aluno' && state.done.step !== 'eff') renderSticker();
  if (state.mode === 'aluno' && CDV.open && CDV.step === 'done') cdStkRender();
  document.body.classList.toggle('cdopen', state.mode === 'aluno' && CDV.open);
}

/* ---------- timer ---------- */
const T = {el: document.getElementById('timer'), end: 0, total: 0, iv: null};
let wake = null;
async function keepAwake(){ try { if (!wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => wake = null); } } catch(e){} }
function startTimer(ex){
  const sec = restSecs(ex.rest); audioUnlock();
  T.total = sec; T.end = Date.now() + sec * 1000;
  document.getElementById('tmeta').textContent = 'meta ' + ex.rest;
  T.el.hidden = false; T.el.classList.remove('over');
  clearInterval(T.iv); T.iv = setInterval(tick, 250); tick(); keepAwake();
}
function tick(){
  const left = (T.end - Date.now()) / 1000;
  document.getElementById('tclock').textContent = fmt(Math.ceil(Math.max(0, left)));
  document.getElementById('tfill').style.width = Math.min(100, 100 * (1 - Math.max(0, left) / (T.total || 1))) + '%';
  if (left <= 0){
    clearInterval(T.iv); T.el.classList.add('over');
    document.getElementById('tlabel').textContent = 'Bora, próxima série';
    if (left > -3){ restBeep(); try { navigator.vibrate && navigator.vibrate([300, 120, 300, 120, 300]); } catch(e){} }
  } else document.getElementById('tlabel').textContent = 'Descanso';
}
document.getElementById('tplus').addEventListener('click', () => {
  if (Date.now() > T.end){ T.end = Date.now(); T.total = 0; }
  T.end += 15000; T.total += 15; T.el.classList.remove('over'); clearInterval(T.iv); T.iv = setInterval(tick, 250); tick();
});
document.getElementById('tskip').addEventListener('click', () => { clearInterval(T.iv); T.el.hidden = true; });

let toastT;
function toast(msg){ const t = document.getElementById('toast'); t.className = 'toast'; t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600); }
function toastHTML(html, cls){ const t = document.getElementById('toast'); t.className = 'toast ' + (cls || ''); t.innerHTML = html; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 3400); }

/* ---------- events ---------- */
function findEx(id){ const s = stu(); for (const k in s.days){ const i = s.days[k].ex.findIndex(e => e.id === id); if (i > -1) return {list: s.days[k].ex, i, ex: s.days[k].ex[i]}; } return null; }
function arm(b, label, reset){
  if (b.hasAttribute('data-armed')) return true;
  b.setAttribute('data-armed', ''); b.textContent = label;
  setTimeout(() => { if (b.isConnected){ b.removeAttribute('data-armed'); b.textContent = reset; } }, 3200);
  return false;
}
function top(){ window.scrollTo(0, 0); }
function newLibItem(name){ const l = {id: 'c-' + uid(), name, primary: [], secondary: [], instructions: '', video: '', custom: true, cat: 'musc'}; db.library.unshift(l); return l; }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, v = b.dataset.v;
  if (act === 'nx-mode'){ state.edNext = v === 'next'; state.picker = null; render(); return; }
  if (act === 'nx-new'){ const r = stu0(); r.next = {name: nextProto(r.protocol || 'Protocolo 0'), start: addDaysISO(28), days: cloneDays(r.days), created: new Date().toISOString()}; state.edNext = true; save(); render(); toast('Próxima ficha criada a partir da atual. Ajuste os treinos e a data de início.'); return; }
  if (act === 'nx-now'){ const r = stu0(); if (!r.next) return; if (!arm(b, 'Toque de novo para trocar agora', 'Ativar agora')) return; r.next.start = localISO(); applyNext(r); state.edNext = false; save(); render(); toast('Ficha nova ativada. A anterior ficou guardada nos protocolos.'); return; }
  if (act === 'nx-del'){ const r = stu0(); if (!r.next) return; if (!arm(b, 'Toque de novo para apagar a próxima ficha', 'Cancelar agendamento')) return; delete r.next; state.edNext = false; save(); render(); toast('Agendamento cancelado.'); return; }
  if (act === 'np-ok'){ try { localStorage.setItem('jau-np-' + v, '1'); } catch(e){} render(); return; }
  if (act === 'p-back' || act === 'p-edit') state.edNext = false;
  if (act === 'p-prof'){ const t = e.target.closest('a,button,input,select,textarea,label,summary,details'); if (t && t !== b) return; state.sid = v;
    const s0 = db.students.find(x => x.id === v); if (s0){ state.editBase = {sid: v, name: s0.protocol || '', days: JSON.parse(JSON.stringify(s0.days || {}))};
      const hasEx = k => s0.days[k] && ((s0.days[k].ex || []).length || cardioList(s0.days[k]).length); state.editDay = hasEx(todayKey) ? todayKey : (DAYS.map(x => x.k).find(hasEx) || 'seg'); }
    state.pview = 'edit'; state.edRO = true; state.picker = null; render(); top(); return; }
  if (act === 'ed-lock'){ state.edRO = true; state.picker = null; render(); return; }
  if (act === 'p-anam'){ state.sid = v; state.pview = 'track'; state.ptab = 'anam'; render(); top(); return; }
  if (act === 'ap-col'){ state.apCol = !apCol(); try { localStorage.setItem('jau-apcol', state.apCol ? '1' : '0'); } catch(e){} render(); return; }
  if (act === 'apoio-tog'){ e.preventDefault(); const d = b.closest('details'); state.apoioOpen = !(d && d.open); render(); return; }
  if (act === 'ap-tab'){ state.apoioTab = v; render(); return; }
  if (act === 'ap-ex' || act === 'ap-day'){ const s = stu(), {cur} = apSrc(s); if (!cur) return; const tgt = s.days[state.editDay], tl = slotShort(s, state.editDay);
    if (act === 'ap-ex'){ const [k, i] = v.split(':'), ex = cur.days[k] && cur.days[k].ex[+i]; if (!ex) return; tgt.ex.push(Object.assign(JSON.parse(JSON.stringify(ex)), {id: uid()})); save(); render(); toast(ex.items.map(id => lib(id).name).join(' + ') + ' foi para ' + tl); return; }
    const src = cur.days[v]; if (!src) return; if (tgt.ex.length && !arm(b, 'Toque de novo para substituir ' + tl, 'Copiar dia → ' + tl)) return;
    s.days[state.editDay] = cloneDay(src); save(); render(); toast('Treino copiado para ' + tl + '. Ajuste o que precisar.'); return; }
  if (act === 'cd-open'){ if (v === 'live'){ state.stab = 'treino'; const c = cdlLoad(); if (c && c.day) state.day = c.day; } cdOpen(v === 'extra'); return; }
  if (act === 'cd-home'){ state.stab = 'treino'; state.day = v; state.dayPicked = true; cdOpen(false); return; }
  if (act === 'cdv-close'){ CDV.open = false; CDV.dim = false; if (CDV.step !== 'live') CDV.step = 'pick'; render(); window.scrollTo(0, 0); return; }
  if (act === 'cdv-pick'){ CDV.step = 'pick'; CDV.err = ''; render(); return; }
  if (act === 'cdv-manual'){ CDV.f = Object.assign({}, {pres: CDV.f.pres, mod: CDV.f.mod || 'Esteira', presDur: CDV.f.presDur}, {how: 'manual', durM: '', distKm: '', vel: '', inc: '', eff: 0, msg: '', when: 'hoje', date: isoToday(), day: state.day}); CDV.step = 'form'; CDV.err = ''; render(); window.scrollTo(0, 0); return; }
  if (act === 'cdl-gps'){ CDV.f.mod = v; cdlStart('gps', v); return; }
  if (act === 'cdl-timer'){ cdlStart('timer', CDV.f.mod && !CD_GPS_MODS.includes(CDV.f.mod) ? CDV.f.mod : 'Esteira'); return; }
  if (act === 'cdl-pause'){ cdlPause(); return; }
  if (act === 'cdl-resume'){ cdlResume(); return; }
  if (act === 'cdl-finish'){ if (!arm(b, 'Toque de novo para finalizar', 'Finalizar')) return; cdlFinish(); return; }
  if (act === 'cdl-discard'){ if (!arm(b, 'Toque de novo para descartar', 'Descartar gravação')) return; cdlDiscard(); return; }
  if (act === 'cdl-dim'){ CDV.dim = true; render(); return; }
  if (act === 'cdstk-go'){ const car = document.getElementById('cdstk-car'); if (car) car.scrollTo({left: +v * car.clientWidth, behavior: 'smooth'}); return; }
  if (act === 'cdstk-save'){ cdStkSave(); return; }
  if (act === 'cd-art'){ CDV.open = true; CDV.step = 'done'; CDV.saved = v; render(); window.scrollTo(0, 0); return; }
  if (act === 'cdl-view'){ CDV.view = v; render(); return; }
  if (act === 'cdl-undim'){ CDV.dim = false; render(); return; }
  if (act === 'cdf-when'){ CDV.f.when = v; if (v === 'outro' && (!CDV.f.date || CDV.f.date === isoToday())) CDV.f.date = addDaysISO(-2); render(); return; }
  if (act === 'cdf-fmt'){ CDV.f.fmt = v; CDV.err = ''; render(); return; }
  if (act === 'cdf-eff'){ CDV.f.eff = +CDV.f.eff === +v ? 0 : +v; render(); return; }
  if (act === 'cdf-save'){ CDV.errK = ''; const st = stu(); if (st) cdSave(st); return; }
  if (act === 'cdf-discard'){ if (!arm(b, 'Toque de novo para descartar', 'Descartar')) return; CDV.open = false; CDV.step = 'pick'; render(); return; }
  if (act === 'cd-log'){ state.cdLog = state.cdLog === v ? null : v; render(); return; }
  if (act === 'cd-all'){ state.cdAll = !state.cdAll; render(); return; }
  if (act === 'cd-del'){ const st = stu(); if (!st || !arm(b, 'Toque de novo para apagar', 'Apagar este cardio')) return; st.logs = st.logs.filter(l => l.id !== v); state.cdLog = null; save(); render(); toast('Cardio apagado.'); return; }
  if (act === 'anf-open'){ if (asmCloud() && isPx()){ toast('Essa tela é para o aluno preencher, com a conta dele.'); return; } anfOpen(v); return; }
  if (act === 'anf-close'){ anfClose(); return; }
  if (act === 'anf-fotos-p'){ if (!db.students.find(x => x.id === v)) return; Object.assign(ANF, {open: true, kind: 'fotos', step: 0, photos: {}, err: '', sent: null, busy: false, manual: v, edit: null, pasteMsg: '', ans: {data: isoToday()}}); render(); window.scrollTo(0, 0); return; }
  if (act === 'anf-pick'){ ANF.ans[b.dataset.k] = b.dataset.v; anfSave(); render(); return; }
  if (act === 'anf-no'){ ANF.ans[b.dataset.k] = 'Não'; anfSave(); render(); return; }
  if (act === 'anf-back'){ ANF.err = ''; ANF.step = Math.max(0, ANF.step - 1); anfSave(); render(); window.scrollTo(0, 0); return; }
  if (act === 'anf-go'){ ANF.err = ''; ANF.step = +v; anfSave(); render(); window.scrollTo(0, 0); return; }
  if (act === 'anf-next'){ const m = anfMissing(ANF.step); if (m.length){ ANF.err = m.length === 1 ? 'Falta responder: ' + m[0].l : 'Faltam ' + m.length + ' respostas nesta etapa.'; render(); const el = document.querySelector('.anf.miss'); if (el) el.scrollIntoView({block: 'center', behavior: 'smooth'}); return; } ANF.err = ''; ANF.step++; anfSave(); render(); window.scrollTo(0, 0); return; }
  if (act === 'anf-send'){ anfSend(); return; }
  if (act === 'anf-manual'){ anfManual(v); return; }
  if (act === 'anf-edit'){ anfManual(b.dataset.s, v); return; }
  if (act === 'anf-paste'){ const t = document.getElementById('anf-paste'); const n = anfPaste(t ? t.value : ''); ANF.pasteMsg = n ? n + ' respostas preenchidas. Confira etapa por etapa e salve na revisão.' : 'Não reconheci as respostas. Copie a linha inteira da planilha, de preferência junto com a linha de títulos.'; render(); return; }
  if (act === 'ph-zoom'){ phZoom(b.dataset.src); return; }
  if (act === 'asm-toggle'){ state.asmOpen = state.asmOpen === v ? null : v; render(); return; }
  if (act === 'asm-create'){ const a = asmAll().find(x => x.id === v); if (!a) return; const x = a.data.answers || {}; state.newPre = {name: x.nome || '', email: a.email || '', focus: x.obj || '', asm: a.id}; state.newOpen = true; state.psec = 'alunos'; state.pview = 'list'; render(); window.scrollTo(0, 0); const f = document.getElementById('newst'); if (f) f.scrollIntoView({block: 'center', behavior: 'smooth'}); return; }
  if (act === 'ask-photos'){ const s = db.students.find(x => x.id === v); if (!s) return; s.askPhotos = new Date().toISOString(); save(); render(); toast('Pedido enviado. Aparece no app de ' + s.name.split(' ')[0] + '.'); return; }
  if (act === 'ask-anam'){ const s = db.students.find(x => x.id === v); if (!s) return; s.askAnam = new Date().toISOString(); save(); render(); const f = s.name.split(' ')[0];
    anamMail([s.id], 'novo').then(d => { render(); toast('Pedido enviado. Aparece no Início de ' + f + (d.err ? '. ' + d.err : d.sent ? ' e foi por e-mail.' : ', mas ' + f + ' não tem e-mail no cadastro.')); }); return; }
  if (act === 'anam-remind-one'){ const s = db.students.find(x => x.id === v); if (!s) return; anamMail([s.id], 'lembrete').then(d => { render(); toast(d.err || (d.sent ? 'Lembrete enviado por e-mail para ' + s.name.split(' ')[0] + '.' : s.name.split(' ')[0] + ' não tem e-mail no cadastro.')); }); return; }
  if (act === 'anr-mail'){ ANR.mail = !ANR.mail; render(); return; }
  if (act === 'anam-remind'){ if (ANR.busy) return; const sts = db.students.filter(s => s.askAnam && !asmFor(s).some(a => a.kind === 'anamnese' && a.created_at > s.askAnam));
    ANR.busy = true; render(); anamMail(sts.map(s => s.id), 'lembrete').then(d => { ANR.busy = false; render(); toast(d.err || 'Lembrete: ' + anamMailTxt(d).replace(/^E/, 'e')); }); return; }
  if (act === 'ask-anam-off'){ const s = db.students.find(x => x.id === v); if (!s) return; delete s.askAnam; save(); render(); return; }
  if (act === 'anam-all'){ if (!v){ ANR.ask = true; render(); return; } ANR.ask = false; if (v === '1'){ const now = new Date().toISOString(), ids = []; db.students.forEach(s => { if (!s.askAnam){ s.askAnam = now; ids.push(s.id); } }); save(); const n = ids.length, msg = 'Pedido enviado para ' + n + (n === 1 ? ' aluno' : ' alunos');
    if (ANR.mail){ ANR.busy = true; toast(msg + '. Enviando os e-mails…'); render(); anamMail(ids, 'novo').then(d => { ANR.busy = false; render(); toast(msg + '. ' + anamMailTxt(d)); }); return; }
    toast(msg + '.'); } render(); return; }
  if (act === 'anam-all-off'){ db.students.forEach(s => { delete s.askAnam; }); save(); render(); toast('Pedido encerrado. O convite sumiu do app dos alunos.'); return; }
  if (act === 'anam-msg-save' || act === 'anam-msg-pad'){ const ta = document.getElementById('anam-msg'); const txt = act === 'anam-msg-pad' ? '' : String((ta && ta.value) || '').trim().slice(0, 600);
    db.settings = db.settings || {}; if (!txt || txt === ANAM_MSG_PAD) delete db.settings.anamMsg; else db.settings.anamMsg = txt; save(); render(); toast(act === 'anam-msg-pad' ? 'Voltou ao texto padrão.' : 'Mensagem salva. Os alunos já veem o texto novo.'); return; }
  if (act === 'anam-later'){ const s = stu(); if (s) pqLS(anamLaterKey(s), isoToday()); render(); toast('Tudo bem! Amanhã o convite aparece de novo.'); return; }
  if (act === 'ask-photos-off'){ const s = db.students.find(x => x.id === v); if (!s) return; delete s.askPhotos; save(); render(); return; }
  if (act === 'push-on'){ pushOn(); return; }
  if (act === 'push-off'){ pushOff(); return; }
  if (act === 'push-test'){ pushTest(); return; }
  if (act === 'pdf-ficha'){ fichaPDFGo(v, b); return; }
  if (act === 'cd-obs'){ state.cdOpen = draftKey(); render(); const ta = document.getElementById('cm-cardio'); if (ta){ ta.focus(); ta.scrollIntoView({block:'center', behavior:'smooth'}); } return; }
  if (act === 'cardio-done'){ const st = stu(), d = st && st.days[state.day]; if (!d) return; const k = draftKey(), dr = db.drafts[k] || {}, cc = ((dr.__cardio || {}).comment || '').trim(), ex = cardioToday(d), now = new Date().toISOString();
    if (ex){ if (cc) ex.cardioCmt = cc; else if (state.cdEdit === k) delete ex.cardioCmt; toast(cc || state.cdEdit === k ? 'Observação do cardio salva' : 'Cardio já registrado hoje'); }
    else { st.logs = st.logs || []; st.logs.push(Object.assign({id: uid(), date: now, day: state.day, title: d.title || 'Cardio', protocol: st.protocol, entries: [], cardioOnly: 1}, cc ? {cardioCmt: cc} : {})); st.last = now; toast(cc ? 'Cardio concluído. Sua observação foi para o personal.' : 'Cardio concluído'); if (navigator.vibrate) try { navigator.vibrate(18); } catch(_){} }
    delete db.drafts[k]; if (db.draftMeta) delete db.draftMeta[k]; state.cdEdit = null; state.cdOpen = null; save(); render(); return; }
  if (act === 'falta-on'){ db.settings = db.settings || {}; db.settings.faltaMail = Object.assign(faltaCfg(), {on: v === '1'}); save(); render(); return; }
  if (act === 'falta-def'){ db.settings = db.settings || {}; db.settings.faltaMail = Object.assign(faltaCfg(), {msg: FALTA_DEF}); save(); render(); return; }
  if (act === 'falta-test'){ if (!FALTA.busy) faltaTest(); return; }
  if (act === 'ex-tog'){ state.exOpen = state.exOpen === v ? null : v; render(); const e = document.querySelector('[data-exc="' + v + '"]'); if (e && state.exOpen === v && e.getBoundingClientRect().top < 60) e.scrollIntoView({block: 'start'}); return; }
  if (act === 'hist-more'){ const cur = state.histFor === state.sid ? state.histN : 5; state.histFor = state.sid; state.histN = cur + 10; render(); return; }
  if (act === 'priv-tog'){ state.privOpen = !state.privOpen; return; }
  if (act === 'al-pend'){ state.pendOpen = !state.pendOpen; render(); return; }
  if (act === 'test-stu'){ if (testStu()) return; const s = makeTestStudent(); db.students.push(s); fixStudent(s); save(); state.sid = s.id; state.pview = 'track'; render(); top(); toast('Aluno de teste criado. Toque em "Aluno", no topo, para usar o app como ele.'); return; }
  if (act === 'mode' && v === 'aluno' && isDraft() && testStu()){ state.sid = testStu().id; setTimeout(() => toast('Rascunho: você está usando o app como o aluno de teste Jau Training.'), 50); }
  if (act === 'mode'){ state.done = null; state.editLog = null; state.mode = v; if (v === 'personal'){ state.pview = 'list'; state.psec = 'painel'; } render(); top(); }
  else if (act === 'stab'){ state.done = null; state.editLog = null; if (state.stab !== v) ANIM = 'tab'; state.stab = v; render(); top(); }
  else if (act === 'pq-more'){ PQS.more = (PQS.more || 5) + 5; PQS.listOpen = true; render(); }
  else if (act === 'pq-depmore'){ PQS.depMore = 999; render(); }
  else if (act === 'aj-open'){ state.aj = v; ANIM = 'tab'; render(); top(); }
  else if (act === 'aj-back'){ state.aj = null; render(); top(); }
  else if (act === 'psec'){ if (state.psec !== v) ANIM = 'tab'; state.psec = v; state.aj = null; state.pview = 'list'; state.picker = null; render(); top(); }
  else if (act === 'day'){ if (state.day !== v){ ANIM = 'day'; const ia = DAYS.findIndex(x => x.k === state.day), ib = DAYS.findIndex(x => x.k === v); ANIMDX = ib >= ia ? 14 : -14; } state.day = v; state.dayPicked = true; state.sumOpen = false; render(); }
  else if (act === 'meth'){ const box = document.getElementById('mx-' + v); if (box){ box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); } }
  else if (act === 'goevo'){ state.stab = 'evolucao'; state.evoLib = v; render(); top(); }
  else if (act === 'evo'){ state.evoLib = v; render(); }
  else if (act === 'evomode'){ state.evoMode = v; render(); }
  else if (act === 'fper'){ state.fperiod = v; render(); }
  else if (act === 'pl-extra'){ const rec = drEx(v); rec.extra = true; save(); render(); const f0 = document.querySelector(`[data-in="ex"][data-ex="${v}"]`); if (f0) f0.focus(); }
  else if (act === 'prog'){ const rec = drEx(b.dataset.ex); if (v) rec.prog = v; else delete rec.prog; save(); render(); }
  else if (act === 'prog-cfg'){ db.settings = db.settings || {}; db.settings.prog = v === 'off' ? 'off' : 'on'; save(); render(); }
  else if (act === 'evo-all'){ state.evoAll = !state.evoAll; render(); }
  else if (act === 'rec-all'){ state.recAll = !state.recAll; render(); }
  else if (act === 'ach-all'){ state.achAll = !state.achAll; render(); }
  else if (act === 'log-open'){ state.openLog = state.openLog === v ? null : v; render(); const e = document.querySelector('[data-act="log-open"][data-v="' + v + '"]'); if (e) e.closest('.log, .logsum').scrollIntoView({block: 'nearest'}); }
  else if (act === 'set'){
    const exId = b.dataset.ex, si = +b.dataset.set, rec = drEx(exId), f = findEx(exId), st = stu();
    touchStart();
    const before = f ? draftPRs(st, f.ex, rec) : new Set();
    rec.sets[si] = rec.sets[si] || {parts: []};
    const s = rec.sets[si]; s.done = !s.done; s.parts = s.parts || [];
    if (f && s.done && targets(f.ex).every((_, k) => rec.sets[k] && rec.sets[k].done)){ delete state.openEx[exId]; JUSTDONE = exId; setTimeout(() => { if (state.mode === 'aluno' && !state.done && !document.querySelector('.fconfirm')) render(); }, 900); }
    if (s.done && f) f.ex.items.forEach((_, pi) => ['kg', 'reps'].forEach(k => {
      const inp = document.getElementById((k === 'kg' ? 'kg-' : 'rp-') + exId + '-' + si + '-' + pi); s.parts[pi] = s.parts[pi] || {};
      if (inp && !inp.value && inp.placeholder){ inp.value = inp.placeholder; s.parts[pi][k] = inp.placeholder; } }));
    document.getElementById('set-' + exId + '-' + si).classList.toggle('done', s.done);
    b.setAttribute('aria-pressed', s.done); if (s.done){ b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); try { navigator.vibrate && navigator.vibrate(12); } catch(e){} }
    if (f){
      const after = draftPRs(st, f.ex, rec), used = usedItems(f.ex, rec);
      targets(f.ex).forEach((_, k) => { const row = document.getElementById('set-' + exId + '-' + k); if (row) row.classList.toggle('pr', f.ex.items.some((_, pi) => after.has(k + '-' + pi))); });
      const fresh = [...after].filter(x => !before.has(x));
      if (fresh.length){ const [fs, fp] = fresh[fresh.length - 1].split('-').map(Number); const p = rec.sets[fs].parts[fp];
        toastHTML(`${ICON_TROPHY}<span>Novo recorde! ${esc(lib(used[fp]).name)}: ${esc(markTxt({kg: (plOf(f.ex, fp) ? plVal(numKg(p.kg) || 0, p.ex) : numKg(p.kg)) || 0, reps: p.reps, t: measOf(f.ex, fp) === 'tempo', pl: plOf(f.ex, fp)}))}</span>`, 'gold'); }
      if (s.done) startTimer(f.ex);
    }
    const p = document.getElementById('prog'); if (p) p.textContent = progText(stu().days[state.day]);
    save();
  }
  else if (act === 'tec-apply'){ const f = findEx(b.dataset.ex); if (!f) return; f.ex.series.forEach(x => delete x.m);
    const w = f.ex.series.map((x, i) => x.type === 'trab' ? i : -1).filter(i => i >= 0);
    (v === 'all' ? w : [w.length ? w[w.length - 1] : f.ex.series.length - 1]).forEach(i => { if (f.ex.series[i]) f.ex.series[i].m = true; }); save(); render(); }
  else if (act === 'tec-tog'){ const f = findEx(b.dataset.ex); if (!f) return; const x = f.ex.series[+b.dataset.i]; if (x){ if (x.m) delete x.m; else x.m = true; } save(); render(); }
  else if (act === 'train-start'){ db.draftMeta = db.draftMeta || {}; db.draftMeta[draftKey()] = Date.now(); audioUnlock(); save(); render();
    const l = document.querySelector('.list'); if (l) l.scrollIntoView({block: 'start', behavior: 'smooth'}); }
  else if (act === 'theme'){ try { localStorage.setItem(THEME_KEY, v); } catch(e){} themeApply(v); render(); }
  else if (act === 'mob-del'){ const d = stu().days[state.editDay]; d.mob = (d.mob || []).filter(m => m.id !== v); save(); render(); }
  else if (act === 'mob-up'){ const d = stu().days[state.editDay], a = d.mob || [], i = a.findIndex(m => m.id === v); if (i > 0){ [a[i - 1], a[i]] = [a[i], a[i - 1]]; save(); render(); } }
  else if (act === 'mob-done'){
    touchStart(); const dd = draft(), k = 'mob:' + v, on = !dd[k]; if (on) dd[k] = {done: true}; else delete dd[k]; save();
    const car0 = document.getElementById('mobcar'), sl = car0 ? car0.scrollLeft : 0; render();
    const car = document.getElementById('mobcar'); if (car){ car.scrollLeft = sl; const nx = on && document.getElementById('mob-' + v) && document.getElementById('mob-' + v).nextElementSibling; if (nx) setTimeout(() => car.scrollTo({left: nx.offsetLeft - car.offsetLeft - 16, behavior: 'smooth'}), 450); }
  }
  else if (act === 'libc'){ state.libC = v; state.libOpen = null; render(); }
  else if (act === 'exlib-edit'){ state.exLib = state.exLib === v ? null : v; render(); const e = document.querySelector('.exlibed'); if (e) e.scrollIntoView({block: 'center'}); }
  else if (act === 'exlib-close'){ state.exLib = null; render(); }
  else if (act === 'exlib-copy'){
    const [exId, k] = v.split(':'), f = findEx(exId); if (!f) return;
    const o = lib(f.ex.items[+k]), c = JSON.parse(JSON.stringify(o)); c.id = 'c-' + uid(); c.name = o.name + ' (cópia)'; c.custom = true; if (!c.cat) c.cat = 'musc';
    db.library.push(c); f.ex.items[+k] = c.id; state.exLib = exId + ':' + k; save(); render();
    const i = document.getElementById('l-name-' + c.id); if (i){ i.scrollIntoView({block: 'center'}); i.focus(); i.select(); }
    toast('Cópia criada e colocada nesta ficha. Mude o nome e o que precisar.');
  }
  else if (act === 'pan-f'){ state.panF = v; render(); }
  else if (act === 'pan-open'){ state.sid = v; state.psec = 'alunos'; state.pview = 'track'; state.ptab = 'hist'; render(); top(); }
  else if (act === 'eff-pick'){ const m = document.getElementById('eff-msg'); if (m) state.done.msg = m.value; state.done.eff = +v; render(); }
  else if (act === 'eff-save' || act === 'eff-skip'){
    const st = stu(), l = st.logs.find(x => x.id === state.done.logId), m = document.getElementById('eff-msg');
    if (l && act === 'eff-save' && state.done.eff){ l.effort = state.done.eff; const t = ((m && m.value) || '').trim(); if (t) l.effortMsg = t; else delete l.effortMsg; dataVer++; save(); }
    state.done.step = null; render(); top();
  }
  else if (act === 'bk-go'){ doBackup(b); }
  else if (act === 'lib-export'){ libExport(); }
  else if (act === 'librev-go'){ if (!arm(b, 'Toque de novo para aplicar', 'Aplicar revisão da biblioteca')) return; const {P, moved} = libRevApply(); render();
    toast('Biblioteca revisada: ' + P.add.length + ' novos, ' + P.del.length + ' repetidos tirados' + (moved ? ' (' + moved + ' com histórico transferido)' : '') + ', ' + P.ren.length + ' nomes ajustados.'); }
  else if (act === 'fb-open'){ state.fbOpen = v; render(); const t = document.getElementById('fb-note'); if (t) t.focus(); }
  else if (act === 'fb-hist'){ state.sid = v; state.psec = 'alunos'; state.pview = 'track'; state.ptab = 'fb'; state.fbOpen = null; state.fbEdit = null; render(); top(); }
  else if (act === 'fb-edit'){ state.fbEdit = +v; state.fbDel = null; render(); const t = document.getElementById('fb-edit'); if (t) t.focus(); }
  else if (act === 'fb-ecancel'){ state.fbEdit = null; state.fbDel = null; render(); }
  else if (act === 'fb-esave'){ const s = stu(), x = (s.fbLog || [])[+v]; if (x){ x.t = ((document.getElementById('fb-edit') || {}).value || '').trim(); save(); toast('Feedback atualizado.'); } state.fbEdit = null; render(); }
  else if (act === 'fb-del'){ if (state.fbDel !== +v){ state.fbDel = +v; render(); return; }
    const s = stu(); s.fbLog.splice(+v, 1); s.fbLast = s.fbLog.length ? s.fbLog.reduce((m, x) => x.d > m ? x.d : m, '') : undefined; if (!s.fbLast) delete s.fbLast;
    state.fbEdit = null; state.fbDel = null; save(); render(); toast('Feedback apagado.'); }
  else if (act === 'fb-all'){ state.fbAll = true; render(); }
  else if (act === 'fb-cancel'){ state.fbOpen = null; render(); }
  else if (act === 'fb-save'){ const s = db.students.find(x => x.id === v); if (!s) return; const t = ((document.getElementById('fb-note') || {}).value || '').trim();
    s.fbLast = isoToday(); (s.fbLog = s.fbLog || []).push({d: s.fbLast, t}); if (s.fbLog.length > 60) s.fbLog = s.fbLog.slice(-60);
    state.fbOpen = null; save(); render(); toast('Feedback de ' + s.name.split(' ')[0] + ' registrado. Próximo em ' + fbEvery(s) + ' dias.'); }
  else if (act === 'al-f'){ state.alF = state.alF === v ? '' : v; render(); }
  else if (act === 'al-anam'){ const s = db.students.find(x => x.id === v); if (!s) return; s.anam = 'ok'; save(); render(); toast('Anamnese de ' + s.name.split(' ')[0] + ' marcada como respondida.'); }
  else if (act === 'al-renew'){ const s = db.students.find(x => x.id === v); if (!s) return; renewPlan(s); save(); render(); toast('Plano de ' + s.name.split(' ')[0] + ' renovado até ' + dueBR(s.planDue) + '.'); }
  else if (act === 'auto-ok'){ state.autoFin = (state.autoFin || []).filter(x => x.sid !== stu().id); render(); }
  else if (act === 'pf-day'){ state.stab = 'treino'; state.day = v; state.dayPicked = true; render(); top(); }
  else if (act === 'home-go'){ ANIM = 'tab'; state.stab = 'treino'; state.day = v; state.dayPicked = true; render(); top(); const bt = document.querySelector('[data-act=train-start]'); if (bt) bt.click(); }
  else if (act === 'volr-def'){ const s = stu(); db.settings = Object.assign({}, db.settings, {volRange: volRange(s)}); delete s.volRange; save(); render(); toast('Faixa ' + db.settings.volRange.lo + ' a ' + db.settings.volRange.hi + ' agora é o padrão de todos.'); }
  else if (act === 'volr-reset'){ const s = stu(); delete s.volRange; save(); render(); }
  else if (act === 'volmode'){ state.volMode = v; render(); }
  else if (act === 'volday'){ state.volDay = v; render(); }
  else if (act === 'pq-start'){ PQS.open = true; PQS.sid = state.sid; PQS.ans = {}; PQS.err = ''; render(); }
  else if (act === 'pq-later'){ const s = db.students.find(x => x.id === state.sid); if (s) pqLS(pqLaterKey(s), isoToday()); render(); toast('Tudo bem! Amanhã a pesquisa aparece de novo.'); }
  else if (act === 'pq-cancel'){ PQS.open = false; render(); }
  else if (act === 'pq-set'){ PQS.ans[b.dataset.k] = /^\d+$/.test(v) ? +v : v; render(); }
  else if (act === 'pq-send'){ const s = db.students.find(x => x.id === state.sid); if (s) pqSend(s); }
  else if (act === 'pq-open'){ db.settings = db.settings || {}; db.settings.pesq = Object.assign(pqCfg() || {id: 'p' + Date.now().toString(36), until: ''}, {open: v === '1'}); save(); render(); toast(v === '1' ? 'Pesquisa aberta: o convite aparece no Início dos alunos.' : 'Pesquisa fechada: o convite sumiu para todos.'); }
  else if (act === 'pq-new'){ db.settings = db.settings || {}; db.settings.pesq = {id: 'p' + Date.now().toString(36), open: false, until: ''}; PQR.pid = null; PQR.list = null; save(); render(); toast('Pesquisa nova pronta. Abra quando quiser.'); }
  else if (act === 'pq-del'){ pqDelete(v); }
  else if (act === 'pq-img'){ pqImgOpen(v); }
  else if (act === 'pq-imgsel'){ const s = PQS.img.sel.includes(v) ? PQS.img.sel.filter(k => k !== v) : Object.keys(PQT).filter(k => k === v || PQS.img.sel.includes(k)); if (!s.length){ toast('Deixe pelo menos uma resposta.'); } else pqImgOpen(PQS.img.id, s); }
  else if (act === 'pq-imgx'){ PQS.img = null; render(); }
  else if (act === 'pq-imgdl'){ pqImgDownload(); }
  else if (act === 'ep-open'){ state.evoPres = {sid: v, step: 'setup', range: 'proto', sel: null, plan: '', i: 0, kind: (b && b.dataset.kind) || 'pres', days: null}; render(); }
  else if (act === 'ep-dayall'){ if (state.evoPres){ state.evoPres.days = null; render(); } }
  else if (act === 'ep-day'){ const c = state.evoPres; if (c){ c.days = c.days || {}; c.days[v] = c.days[v] === false; render(); } }
  else if (act === 'rel-pdf'){ relPDFGo(b); }
  else if (act === 'ep-close'){ state.evoPres = null; render(); }
  else if (act === 'ep-range'){ if (state.evoPres){ state.evoPres.range = v; state.evoPres.sel = null; render(); } }
  else if (act === 'ep-selall' || act === 'ep-selatt' || act === 'ep-selnone'){ const c = state.evoPres, st2 = c && db.students.find(x => x.id === c.sid); if (st2){ c.sel = {}; epRows(st2, epStart(st2, c.range)).forEach(r => { if (act === 'ep-selall' || (act === 'ep-selatt' && ['down', 'stuck', 'flat'].includes(r.k))) c.sel[r.id] = true; }); render(); } }
  else if (act === 'ep-show'){ if (state.evoPres){ state.evoPres.step = 'show'; state.evoPres.i = 0; render(); } }
  else if (act === 'ep-back'){ if (state.evoPres){ state.evoPres.step = 'setup'; render(); } }
  else if (act === 'ep-go'){ if (state.evoPres){ state.evoPres.i = Math.max(0, +v); render(); } }
  else if (act === 'ep-pdf'){ epSlidesPDFGo(b); }
  else if (act === 'pres-pdf'){ presPDFGo(b); }
  else if (act === 'pres-open'){ state.pres = {sid: stu().id, i: 0}; render(); }
  else if (act === 'pres-close'){ state.pres = null; render(); }
  else if (act === 'pres-go'){ if (state.pres){ state.pres.i = Math.max(0, +v); render(); } }
  else if (act === 'proto-new'){ const s = stu(); if (!arm(b, 'Toque de novo para confirmar', 'Começar novo protocolo')) return;
    const old = s.protocol || 'Protocolo'; protoSave(s, old, s.days);
    s.protocol = nextProtoName(old); state.editBase = {sid: s.id, name: s.protocol, days: JSON.parse(JSON.stringify(s.days))}; save(); render(); toast('"' + old + '" guardado. Agora a ficha se chama "' + s.protocol + '": edite à vontade.'); }
  else if (act === 'finish'){
    const st = stu(), d = st.days[state.day], dr = draft(), entries = [];
    if (!b.dataset.force){
      let open = 0; d.ex.forEach(ex => targets(ex).forEach((_, si) => { if (!(dr[ex.id] && dr[ex.id].sets && dr[ex.id].sets[si] && dr[ex.id].sets[si].done)) open++; }));
      if (open > 0){ const fa = document.getElementById('finish-area');
        if (fa){ fa.innerHTML = `<div class="fconfirm" role="alert"><p><b>Faltam ${open} ${open === 1 ? 'série' : 'séries'} sem marcar.</b> Finalizar mesmo assim? Séries não marcadas não entram no volume, nos recordes nem no resumo.</p>
          <div class="row"><button class="btn sm" type="button" data-act="finish" data-force="1">Finalizar assim</button><button class="btn sm quiet" type="button" data-act="finish-cancel">Continuar treino</button></div></div>`; fa.scrollIntoView({block:'center'}); }
        return; }
    }
    const achBefore = new Set(unlocked(st).map(a => a.id));
    buildEntries(d, dr).forEach(e => entries.push(e));
    if (!entries.length && !(d.mob || []).some(m => dr['mob:' + m.id])){ toast('Marque ou preencha pelo menos uma série'); return; }
    const now = new Date().toISOString(), id = uid(), start = (db.draftMeta || {})[draftKey()];
    const cc = ((dr.__cardio || {}).comment || '').trim(); const dur = start ? Math.round((Date.now() - start) / 1000) : 0; st.logs.push(Object.assign({id, date: now, day: state.day, title: d.title, protocol: st.protocol, entries}, cc ? {cardioCmt: cc} : {}, dur >= 60 && dur <= 5 * 3600 ? {dur} : {}));
    st.last = now; delete db.drafts[draftKey()]; if (db.draftMeta) delete db.draftMeta[draftKey()];
    const newAch = unlocked(st).filter(a => !achBefore.has(a.id)).map(a => a.id);
    save(); T.el.hidden = true; clearInterval(T.iv);
    state.done = {logId: id, start, newAch, step: 'eff'}; ANIM = 'tab'; state.dayPicked = false;
    render(); top();
  }
  else if (act === 'stk-go'){ const car = document.getElementById('stk-car'); if (car) car.scrollTo({left: +v * car.clientWidth, behavior: 'smooth'}); }
  else if (act === 'save-sticker'){ saveSticker(); }
  else if (act === 'feedf'){ state.feedF = v; state.feedN = 20; render(); }
  else if (act === 'feed-more'){ state.feedN += 20; render(); }
  else if (act === 'feed-seen'){ db.seen = db.seen || {}; if (db.seen[v]) delete db.seen[v]; else db.seen[v] = true; save(); render(); }
  else if (act === 'feed-seen-st'){ const st2 = db.students.find(x => x.id === v); if (st2){ db.seen = db.seen || {}; st2.logs.forEach(l => db.seen[l.id] = true); save(); render(); } }
  else if (act === 'feed-st'){ state.psec = 'alunos'; state.sid = v; state.pview = 'track'; state.ptab = 'hist'; render(); top(); }
  else if (act === 'feed-allread'){ db.seen = db.seen || {}; allLogs().forEach(x => db.seen[x.l.id] = true); save(); render(); toast('Tudo marcado como lido'); }
  else if (act === 'feed-open'){ db.seen = db.seen || {}; db.seen[b.dataset.log] = true; save(); state.sid = v; state.psec = 'alunos'; state.pview = 'track'; state.ptab = 'hist'; render(); const el = document.querySelector('[data-act="log-edit"][data-v="' + b.dataset.log + '"]'); if (el){ const art = el.closest('.log'); if (art){ art.scrollIntoView({block: 'start'}); art.classList.add('flash'); } } }
  else if (act === 'cd-add'){ const d0 = stu().days[state.editDay]; d0.cardio = d0.cardio || []; d0.cardio.push({mod:'', dur:'', int:'', when: d0.ex.length ? 'depois' : 'livre', obs:''}); save(); render(); const i = document.getElementById('cd-mod-' + (d0.cardio.length - 1)); if (i){ i.focus(); i.scrollIntoView({block:'center'}); } }
  else if (act === 'cd-del'){ const d0 = stu().days[state.editDay]; if (!arm(b, 'Confirmar remoção', 'Remover cardio')) return; d0.cardio.splice(+b.dataset.i, 1); save(); render(); }
  else if (act === 'sum-open'){ state.sumOpen = true; render(); }
  else if (act === 'sum-close'){ state.sumOpen = false; render(); }
  else if (act === 'ob-next'){ state.obStep++; render(); }
  else if (act === 'ob-skip'){ db.onboarded = db.onboarded || {}; db.onboarded[stu().id] = true; state.obStep = 0; save(); render(); top(); }
  else if (act === 'ob-reset'){ if (db.onboarded) delete db.onboarded[stu().id]; state.obStep = 0; save(); render(); }
  else if (act === 'new-open'){ state.newOpen = !state.newOpen; render(); const i = document.getElementById('new-name'); if (i) i.focus(); }
  else if (act === 'copy-open'){ const s0 = stu(); const other = db.students.find(x => x.id !== s0.id);
    state.copy = {mode: v, sid: v === 'all' ? '' : s0.id, day: null}; render(); const cp = document.querySelector('.copyp'); if (cp) cp.scrollIntoView({block:'center'}); }
  else if (act === 'copy-cancel'){ state.copy = null; render(); }
  else if (act === 'cp-day'){ if (state.copy){ state.copy.day = v; render(); } }
  else if (act === 'copy-do'){
    const c = state.copy, src = stu(), tgt = c && db.students.find(x => x.id === c.sid); if (!tgt) return;
    if (c.mode === 'day'){ if (!c.day) return; tgt.days[c.day] = cloneDay(src.days[state.editDay]); state.sid = tgt.id; state.editDay = c.day;
      toast(`Treino copiado para ${isSeq(tgt) ? slotFull(tgt, c.day) : slotFull(tgt, c.day).toLowerCase()}${tgt.id !== src.id ? ' de ' + tgt.name.split(' ')[0] : ''}. Agora é só ajustar.`); }
    else { tgt.days = cloneDays(src.days); tgt.schedule = src.schedule; tgt.perWeek = src.perWeek; state.sid = tgt.id; state.editDay = 'seg'; toast(`Ficha copiada para ${tgt.name.split(' ')[0]}. Agora é só ajustar.`); }
    state.copy = null; save(); render(); top(); }
  else if (act === 'imp-start'){ state.imp = {stage: 'pick', target: v || 'new', from: state.pview}; impFile = null; state.pview = 'import'; state.copy = null; render(); top(); }
  else if (act === 'imp-cancel'){ if (impCtl) impCtl.abort(); const from = state.imp && state.imp.from; state.imp = null; impFile = null; state.pview = from === 'edit' ? 'edit' : 'list'; render(); top(); }
  else if (act === 'imp-go'){ runImport(); }
  else if (act === 'imp-stop'){ if (impCtl) impCtl.abort(); }
  else if (act === 'imp-retry'){ if (state.imp){ state.imp.stage = 'pick'; render(); } }
  else if (act === 'imp-del'){ const [k, ei] = v.split('|'); state.imp.data.dias[k].exercicios.splice(+ei, 1); render(); }
  else if (act === 'imp-save'){ saveImport(); }
  else if (act === 'ex-open'){ state.openEx[v] = true; render(); const el = document.getElementById('set-' + v + '-0'); if (el) el.scrollIntoView({block:'center'}); }
  else if (act === 'ex-close'){ delete state.openEx[v]; render(); }
  else if (act === 'finish-cancel'){ const fa = document.getElementById('finish-area'); if (fa) fa.innerHTML = '<button class="btn block" type="button" data-act="finish">Concluir e salvar treino</button>'; }
  else if (act === 'log-edit'){ const l = stu().logs.find(x => x.id === v); if (!l) return; state.editLog = v; state.logDraft = JSON.parse(JSON.stringify(l)); render(); const el = document.getElementById('log-' + v); if (el) el.scrollIntoView({block:'start'}); }
  else if (act === 'log-cancel'){ state.editLog = null; state.logDraft = null; render(); }
  else if (act === 'log-save'){ const st = stu(), l = st.logs.find(x => x.id === state.editLog); if (l && state.logDraft){ state.logDraft.entries.forEach(e => e.sets.forEach(x => x.parts.forEach(p => { if (p.drops && !p.drops.some(d => d && (d.kg || d.reps))) delete p.drops; if (p.blocks && !p.blocks.some(Boolean)) delete p.blocks; }))); l.entries = state.logDraft.entries; dataVer++; save(); } state.editLog = null; state.logDraft = null; render(); toast('Treino corrigido. Gráficos e recordes atualizados.'); }
  else if (act === 'log-del'){ if (!arm(b, 'Toque de novo para excluir', 'Excluir treino')) return; const st = stu(); st.logs = st.logs.filter(x => x.id !== v); st.last = st.logs.reduce((m, x) => !m || x.date > m ? x.date : m, null); dataVer++; state.editLog = null; state.logDraft = null; save(); render(); toast('Treino excluído'); }
  else if (act === 'hist-more'){ state.histN += 10; render(); }
  else if (act === 'done-close'){ state.done = null; render(); top(); }
  else if (act === 'swap'){ const rec = drEx(b.dataset.ex); rec.swap = rec.swap || {}; const k = +b.dataset.i; rec.swap[k] = !rec.swap[k]; save(); render(); }
  else if (act === 'alt-del'){ const f = findEx(b.dataset.ex); if (f && f.ex.alt){ f.ex.alt[+b.dataset.i] = null; save(); render(); } }
  else if (act === 'due-plus'){ const s = stu(); renewPlan(s); save(); render(); toast('Novo vencimento: ' + dueBR(s.planDue)); }
  else if (act === 'vid-open'){ openVideo(v); }
  else if (act === 'vid-close'){ closeVideo(); }
  else if (act === 'st-del'){ if (!arm(b, 'Toque de novo para remover o aluno e o histórico', 'Remover aluno')) return; db.students = db.students.filter(x => x.id !== v); state.sid = db.students[0] && db.students[0].id; state.pview = 'list'; save(); render(); top(); toast('Aluno removido'); }
  else if (act === 'pan-go'){ const e = document.getElementById(v); if (e) e.scrollIntoView({behavior: 'smooth', block: 'start'}); }
  else if (act === 'pan-dueall'){ state.panDueAll = !state.panDueAll; render(); }
  else if (act === 'renew-msg'){
    const st = db.students.find(x => x.id === v); if (!st) return; const msg = renewMsg(st);
    const fallback = () => { const row = b.closest('.attn-row, .pdest'); if (!row) return; let ta = row.nextElementSibling;
      if (!ta || !ta.classList.contains('nudgebox')){ row.insertAdjacentHTML('afterend', `<textarea class="nudgebox" readonly rows="3" aria-label="Mensagem para copiar">${esc(msg)}</textarea>`); ta = row.nextElementSibling; }
      ta.focus(); ta.select(); toast('Selecione e copie a mensagem abaixo'); };
    try { navigator.clipboard.writeText(msg).then(() => toast('Mensagem copiada. É só colar no WhatsApp.'), fallback); } catch(e){ fallback(); }
  }
  else if (act === 'nudge'){
    const st = db.students.find(x => x.id === v); if (!st) return; const msg = nudgeMsg(st);
    const fallback = () => { const row = b.closest('.attn-row, .pdest'); if (!row) return; let ta = row.nextElementSibling;
      if (!ta || !ta.classList.contains('nudgebox')){ row.insertAdjacentHTML('afterend', `<textarea class="nudgebox" readonly rows="3" aria-label="Mensagem para copiar">${esc(msg)}</textarea>`); ta = row.nextElementSibling; }
      ta.focus(); ta.select(); toast('Selecione e copie a mensagem abaixo'); };
    try { navigator.clipboard.writeText(msg).then(() => toast('Mensagem copiada. É só colar no WhatsApp.'), fallback); } catch(e){ fallback(); }
  }
  else if (act === 'p-edit'){ state.sid = v; state.pview = 'edit'; { const s0 = db.students.find(x => x.id === v); if (s0) state.editBase = {sid: v, name: s0.protocol || '', days: JSON.parse(JSON.stringify(s0.days || {}))}; } state.editDay = (b && b.dataset.day) || 'seg'; state.edRO = false; state.picker = null; render(); top(); }
  else if (act === 'p-track'){ state.sid = v; state.pview = 'track'; state.ptab = 'hist'; render(); top(); }
  else if (act === 'ptab'){ state.editLog = null; state.ptab = v; state.loadLib = null; render(); }
  else if (act === 'load-open'){ state.loadLib = v; render(); top(); }
  else if (act === 'load-back'){ state.loadLib = null; render(); }
  else if (act === 'load-chart'){ state.ptab = 'evo'; state.evoLib = v; state.loadLib = null; render(); top(); }
  else if (act === 'new-proto'){ const st = stu(); const from = st.protocol; { const B = state.editBase; protoSave(st, from, B && B.sid === st.id ? B.days : st.days); } st.protocol = nextProto(from); state.editBase = {sid: st.id, name: st.protocol, days: JSON.parse(JSON.stringify(st.days))}; st.protocolStart = new Date().toISOString(); save(); render(); toast(`${st.protocol} iniciado. O ${from || 'protocolo anterior'} ficou guardado para comparar na aba Volume.`); }
  else if (act === 'p-open'){ state.sid = v; state.mode = 'aluno'; state.stab = 'treino'; state.dayPicked = false; if (!isSeq(stu())) state.day = todayKey; render(); top(); }
  else if (act === 'p-back'){ state.pview = 'list'; state.picker = null; render(); top(); }
  else if (act === 'p-day'){ state.exLib = null; state.editDay = v; state.picker = null; render(); }
  else if (act === 'pick-open'){ state.picker = {target: v, q: ''}; render(); const q = document.getElementById('pick-q'); if (q){ q.focus(); q.scrollIntoView({block:'center'}); } }
  else if (act === 'pick-close'){ state.picker = null; render(); }
  else if (act === 'pick' || act === 'pick-new'){
    let l, created = false;
    if (act === 'pick-new'){ l = newLibItem(state.picker.q.trim()); created = true; } else l = lib(v);
    const day = stu().days[state.editDay];
    if (state.picker.target === 'mob'){ if (created) l.cat = 'mob'; day.mob = day.mob || []; day.mob.push({id: uid(), lib: l.id, sets: '2', reps: l.defMeas === 'tempo' ? '30' : '10', meas: l.defMeas === 'tempo' ? 'tempo' : 'reps'}); state.picker = null; save(); render(); toast(created ? 'Criado na biblioteca. Ponha o vídeo por lá.' : l.name + ' adicionado à mobilidade'); return; }
    if (String(state.picker.target).startsWith('swap:')){ const [, exId, k] = state.picker.target.split(':'); const f = findEx(exId);
      if (f){ const from = lib(f.ex.items[+k]).name; f.ex.items[+k] = l.id; if (f.ex.alt) f.ex.alt[+k] = null; if (l.defMeas){ f.ex.meas = f.ex.items.map((_, j) => j === +k ? l.defMeas : measOf(f.ex, j)); } if (f.ex.nokg) f.ex.nokg[+k] = false; if (f.ex.pl) f.ex.pl[+k] = false; state.picker = null; save(); render(); toast(`${from} trocado por ${l.name}`); }
      return; }
    if (String(state.picker.target).startsWith('alt:')){ const [, exId, k] = state.picker.target.split(':'); const f = findEx(exId); if (f){ f.ex.alt = f.ex.alt || []; f.ex.alt[+k] = l.id; } }
    else if (state.picker.target === 'new'){ const ne = P([l.id], 3, l.defMeas === 'tempo' ? '30 a 45' : '10 a 12', '1:30 a 2:00'); ne.meas = [l.defMeas || 'reps']; day.ex.push(ne); state.exOpen = ne.id; }
    else { const f = findEx(state.picker.target); if (f){ f.ex.items.push(l.id); f.ex.meas = f.ex.items.map((_, j) => j === f.ex.items.length - 1 ? (l.defMeas || 'reps') : measOf(f.ex, j)); if (f.ex.method === 'normal') f.ex.method = 'conjugado'; f.ex.series.forEach(s => s.reps = s.reps + ' + ' + (s.type === 'trab' ? '10 a 12' : '12')); } }
    state.picker = null; save(); render();
    toast(created ? 'Criado na biblioteca. Complete músculos e vídeo por lá.' : l.name + ' adicionado');
  }
  else if (act === 'p-unpart'){
    const f = findEx(b.dataset.ex); const k = +b.dataset.i; if (!f) return;
    f.ex.items.splice(k, 1); if (f.ex.meas) f.ex.meas.splice(k, 1); if (f.ex.nokg) f.ex.nokg.splice(k, 1); if (f.ex.pl) f.ex.pl.splice(k, 1);
    f.ex.series.forEach(s => { const ps = String(s.reps).split(/\s*\+\s*/); if (ps.length > 1) ps.splice(k, 1); s.reps = ps.join(' + '); });
    if (f.ex.items.length === 1 && f.ex.method === 'conjugado') f.ex.method = 'normal';
    save(); render();
  }
  else if (act === 'sr-add'){
    const f = findEx(b.dataset.ex); if (!f) return; const t = v, list = f.ex.series;
    const parts = f.ex.items.length;
    if (t === 'trab'){ const last = list[list.length - 1]; list.push({type:'trab', reps: last && last.type === 'trab' ? last.reps : Array(parts).fill('10 a 12').join(' + ')}); }
    else { const at = t === 'aq' ? list.filter(s => s.type === 'aq').length : list.filter(s => s.type !== 'trab').length;
      list.splice(at, 0, {type: t, reps: Array(parts).fill(t === 'aq' ? '12' : '6 a 8').join(' + ')}); }
    save(); render();
  }
  else if (act === 'sr-del'){ const f = findEx(b.dataset.ex); if (!f || f.ex.series.length < 2) return; f.ex.series.splice(+b.dataset.i, 1); save(); render(); }
  else if (act === 'p-up' || act === 'p-down'){
    const f = findEx(v); if (!f) return; const j = f.i + (act === 'p-up' ? -1 : 1);
    if (j < 0 || j >= f.list.length) return; [f.list[f.i], f.list[j]] = [f.list[j], f.list[f.i]]; save(); render();
  }
  else if (act === 'p-del'){ if (!arm(b, 'Confirmar remoção', 'Remover')) return; const f = findEx(v); if (f){ f.list.splice(f.i, 1); save(); render(); toast('Exercício removido da ficha'); } }
  else if (act === 'go-lib'){ state.psec = 'lib'; state.libOpen = v; state.libQ = ''; state.libM = ''; render(); const el = document.getElementById('lib-' + v); if (el) el.scrollIntoView({block:'start'}); }
  else if (act === 'lib-open'){ state.libOpen = state.libOpen === v ? null : v; document.getElementById('lib-list').innerHTML = libList(); }
  else if (act === 'lib-new'){ const l = newLibItem(state.libC === 'mob' ? 'Nova mobilidade' : 'Novo exercício'); if (state.libC === 'mob') l.cat = 'mob'; state.libOpen = l.id; state.libQ = ''; state.libM = ''; save(); render(); const i = document.getElementById('l-name-' + l.id); if (i){ i.focus(); i.select(); } }
  else if (act === 'lib-m'){
    const l = lib(b.dataset.lib), key = b.dataset.key, other = key === 'primary' ? 'secondary' : 'primary';
    const arr = l[key], ix = arr.indexOf(v);
    if (ix > -1) arr.splice(ix, 1); else { arr.push(v); const o = l[other].indexOf(v); if (o > -1) l[other].splice(o, 1); }
    save(); if (state.pview === 'edit' && state.exLib){ render(); return; } const el = document.getElementById('lib-' + l.id); if (el) el.outerHTML = libItem(l);
  }
  else if (act === 'lib-copy'){
    const o = db.library.find(l => l.id === v); if (!o) return;
    const c = JSON.parse(JSON.stringify(o)); c.id = 'c-' + uid(); c.name = o.name + ' (cópia)'; c.custom = true;
    db.library.push(c); state.libOpen = c.id; state.libQ = ''; state.libM = ''; save(); render();
    const el = document.getElementById('lib-' + c.id); if (el) el.scrollIntoView({block: 'start'});
    const i = document.getElementById('l-name-' + c.id); if (i){ i.focus(); i.select(); }
    toast('Cópia criada. Mude o nome e o que precisar.');
  }
  else if (act === 'lib-del'){ if (!arm(b, 'Toque de novo para apagar', 'Apagar da biblioteca')) return; db.library = db.library.filter(l => l.id !== v); state.libOpen = null; save(); document.getElementById('lib-list').innerHTML = libList(); toast('Exercício apagado'); }
  else if (act === 'm-new'){ const m = {id: 'm-' + uid(), name: 'Novo método', desc: ''}; db.methods.push(m); save(); render(); const i = document.getElementById('m-name-' + m.id); if (i){ i.focus(); i.select(); } }
  else if (act === 'lib-dup'){ state.libOpen = v; state.libQ = ''; state.libC = ''; state.libM = ''; state.libDel = null; render(); const e = document.getElementById('lib-' + v); if (e) e.scrollIntoView({block: 'start'}); }
  else if (act === 'lib-delopen'){ state.libDel = v; document.getElementById('lib-list').innerHTML = libList(); }
  else if (act === 'lib-delx'){ state.libDel = null; document.getElementById('lib-list').innerHTML = libList(); }
  else if (act === 'lib-delgo'){ const sel = document.getElementById('libdel-to'), to = sel ? sel.value : '', l = db.library.find(x => x.id === v); if (!l) return;
    if (!arm(b, to ? 'Toque de novo para confirmar' : 'Toque de novo para apagar', 'Substituir e apagar')) return;
    const toName = to ? (db.library.find(x => x.id === to) || {}).name : '';
    if (to) libReplace(v, to); else if (libRefs(v).f) return;
    db.library = db.library.filter(x => x.id !== v); state.libDel = null; state.libOpen = to || null; save(); render(); toast(to ? '"' + l.name + '" apagado. Fichas e histórico agora usam "' + toName + '".' : '"' + l.name + '" apagado.'); }
  else if (act === 'm-delopen'){ state.mDel = v; render(); }
  else if (act === 'm-delx'){ state.mDel = null; render(); }
  else if (act === 'm-delgo'){ const to = (document.getElementById('mdel-to') || {}).value || 'normal', m = db.methods.find(x => x.id === v); if (!m) return;
    if (!arm(b, 'Toque de novo para confirmar', 'Trocar e apagar')) return;
    const tn = (db.methods.find(x => x.id === to) || {}).name || 'Normal';
    db.students.forEach(s => { Object.values(s.days || {}).forEach(d => (d.ex || []).forEach(e => { if (e.method === v) e.method = to; })); (s.logs || []).forEach(l => (l.entries || []).forEach(e => { if (e.method === v) e.method = to; })); });
    if (typeof dataVer !== 'undefined') dataVer++;
    db.methods = db.methods.filter(x => x.id !== v); state.mDel = null; save(); render(); toast('Método "' + m.name + '" apagado. Os exercícios agora usam "' + tn + '".'); }
  else if (act === 'm-del'){ if (!arm(b, 'Confirmar', 'Apagar')) return; db.methods = db.methods.filter(m => m.id !== v); save(); render(); }
  else if (act === 'logout'){ if (hasPending() && !arm(b, 'Há dados ainda não enviados. Toque de novo para sair mesmo assim', 'Sair')) return; logout(); }
  else if (act === 'auth-view'){ AUTH.view = v; AUTH.err = AUTH.msg = ''; render(); top(); }
  else if (act === 'auth-retry'){ AUTH.err = ''; if (AUTH.user) enter(AUTH.user); else boot(); }
  else if (act === 'pw-toggle'){ const i = document.getElementById(v); if (i){ i.type = i.type === 'password' ? 'text' : 'password'; b.setAttribute('aria-label', i.type === 'password' ? 'Mostrar senha' : 'Esconder senha'); } }
  else if (act === 'invite'){ const st = db.students.find(x => x.id === v); if (st) shareText(inviteMsg(st), 'Convite copiado. Cole no WhatsApp do aluno.'); }
  else if (act === 'reset'){ if (!arm(b, 'Toque de novo para apagar tudo e restaurar', 'Restaurar dados de exemplo')) return; db = seed(); state.sid = db.students[0].id; save(); render(); toast('Dados de exemplo restaurados'); }
});

document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.apsrc){ state.apoioSrc = e.target.value; render(); return; }
  if (e.target.dataset && e.target.dataset.anp && e.target.files && e.target.files[0]){ const k = e.target.dataset.anp, f = e.target.files[0]; const big = asmCloud(); shrink(f, big ? 1440 : 560, big ? .82 : .7).then(p => { ANF.photos[k] = p; ANF.err = ''; render(); }).catch(() => toast('Não consegui abrir essa foto. Tente outra.')); return; }
  if (e.target.id === 'f-protocol'){ if (state.edNext) return; const s = stu(), B = state.editBase, nv = e.target.value.trim();
    if (B && B.sid === s.id && B.name && nv && nv !== B.name){ protoSave(s, B.name, B.days); state.editBase = {sid: s.id, name: nv, days: JSON.parse(JSON.stringify(s.days))}; save(); toast('"' + B.name + '" guardado como versão anterior. Dá para comparar na aba Volume.'); }
    return; }
  if (e.target.id === 'f-due' || e.target.id === 'f-plan' || e.target.id === 'f-anam'){ render(); return; }
  const t = e.target, c = t.dataset.change;
  if (c === 'cpst'){ if (state.copy){ state.copy.sid = t.value; render(); } return; }
  if (c === 'imptarget'){ if (state.imp) state.imp.target = t.value; return; }
  if (t.id === 'imp-file'){ impFile = t.files && t.files[0] || null; render(); return; }
  if (t.dataset.impobs){ state.imp.useObs = t.checked; return; }
  if (t.dataset.impmob){ const [k, mi] = t.dataset.impmob.split('|'); state.imp.data.dias[k].mob[+mi].choice = t.value; t.classList.toggle('isnew', t.value === '__new'); return; }
  if (t.dataset.implib){ const [k, ei, ii] = t.dataset.implib.split('|'); state.imp.data.dias[k].exercicios[+ei].itens[+ii].choice = t.value; t.classList.toggle('isnew', t.value === '__new'); return; }
  if (c === 'volb'){ state.volB = t.value; render(); return; }
  if (c === 'viewas'){ state.sid = t.value; state.evoLib = null; state.dayPicked = false; if (!isSeq(stu())) state.day = todayKey; render(); return; }
  if (t.dataset.sched !== undefined){ const st = stu(); st.schedule = t.value; if (st.schedule === 'seq' && !st.perWeek) st.perWeek = String(seqSlots(st).length || 3); save(); render(); return; }
  if (c === 'evo'){ state.evoLib = t.value; render(); return; }
  if (c === 'libm'){ state.libM = t.value; document.getElementById('lib-list').innerHTML = libList(); return; }
  if (t.dataset.led && state.logDraft){ state.logDraft.entries[+t.dataset.e].sets[+t.dataset.s].done = t.checked; return; }
  if (t.dataset.mtec !== undefined){ const m = db.methods.find(x => x.id === t.dataset.mtec); if (m){ m.tec = t.value; save(); } return; }
  if (t.dataset.meas !== undefined){ const f = findEx(t.dataset.ex); if (f){ const mk = +t.dataset.meas, mv = t.value; f.ex.meas = f.ex.items.map((_, j) => j === mk ? (mv.endsWith('tempo') ? 'tempo' : 'reps') : measOf(f.ex, j)); f.ex.nokg = f.ex.items.map((_, j) => j === mk ? mv.startsWith('s') : nkOf(f.ex, j)); const wasPl = plOf(f.ex, mk); f.ex.pl = f.ex.items.map((_, j) => j === mk ? mv === 'preps' : plOf(f.ex, j)); if (mv === 'preps' && !wasPl){ const sx = stu(); if (sx) plStamp(sx, f.ex.items[mk]); toast('Exercício em placas. O histórico dele passa a aparecer em placas.'); } save(); render(); } return; }
  if (t.dataset.srt !== undefined){ const f = findEx(t.dataset.ex); if (f){ f.ex.series[+t.dataset.srt].type = t.value; save(); render(); } return; }
  if (t.dataset.ef === 'method' || t.dataset.ef === 'warmup'){ const f = findEx(t.dataset.ex); if (f){ f.ex[t.dataset.ef] = t.type === 'checkbox' ? t.checked : t.value; save(); if (t.dataset.ef === 'method'){ if (tecOfMeth(f.ex.method) && !f.ex.series.some(x => x.m)){ const w = f.ex.series.map((x, i) => x.type === 'trab' ? i : -1).filter(i => i >= 0), li = w.length ? w[w.length - 1] : f.ex.series.length - 1; if (f.ex.series[li]) f.ex.series[li].m = true; save(); } render(); } } }
  if (t.dataset.ef === 'sets'){ render(); }
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.in){
    touchStart();
    const rec = drEx(t.dataset.ex), si = +t.dataset.set, pi = +t.dataset.part;
    rec.sets[si] = rec.sets[si] || {parts: []};
    const s = rec.sets[si]; s.parts = s.parts || []; s.parts[pi] = s.parts[pi] || {};
    const val = t.value.replace(',', '.'), P0 = s.parts[pi], kk = +t.dataset.k;
    if (t.dataset.in === 'dkg' || t.dataset.in === 'dreps'){ P0.drops = P0.drops || []; P0.drops[kk] = P0.drops[kk] || {}; P0.drops[kk][t.dataset.in === 'dkg' ? 'kg' : 'reps'] = val; }
    else if (t.dataset.in === 'blk'){ P0.blocks = P0.blocks || []; P0.blocks[kk] = val; }
    else P0[t.dataset.in] = val;
    save(); return;
  }
  if (t.dataset.le && state.logDraft){ const p = state.logDraft.entries[+t.dataset.e].sets[+t.dataset.s].parts[+t.dataset.p], v = t.value.replace(',', '.'), k = +t.dataset.k;
    if (t.dataset.le === 'dkg' || t.dataset.le === 'dreps'){ p.drops = p.drops || []; while (p.drops.length <= k) p.drops.push({kg: '', reps: ''}); p.drops[k] = p.drops[k] || {kg: '', reps: ''}; p.drops[k][t.dataset.le === 'dkg' ? 'kg' : 'reps'] = v; }
    else if (t.dataset.le === 'blk'){ p.blocks = p.blocks || []; while (p.blocks.length <= k) p.blocks.push(''); p.blocks[k] = v; }
    else p[t.dataset.le] = v; return; }
  if (t.dataset.lec !== undefined && state.logDraft){ state.logDraft.entries[+t.dataset.lec].comment = t.value; return; }
  if (t.dataset.effmsg){ if (state.done) state.done.msg = t.value; return; }
  if (t.dataset.volr){ const s = stu(), n = parseInt(t.value); if (isNaN(n) || n < 0) return; const r = volRange(s); r[t.dataset.volr] = n; if (r.lo > r.hi) return; s.volRange = r; save(); clearTimeout(window.__vrT); window.__vrT = setTimeout(() => { const id = document.activeElement && document.activeElement.id; render(); const el = id && document.getElementById(id); if (el){ el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch(e){} } }, 500); return; }
  if (t.dataset.anf){ ANF.ans[t.dataset.anf] = t.value; anfSave(); if (ANF.err && t.value.trim()){ const l = t.closest('.anf'); if (l) l.classList.remove('miss'); } return; }
  if (t.dataset.cardiocm === 'log'){ state.cdEdit = draftKey(); draft().__cardio = {comment: t.value}; save(); return; }
  if (t.dataset.cardiocm){ if (trainOpen()) touchStart(); draft().__cardio = {comment: t.value}; save(); return; }
  if (t.dataset.cm){ drEx(t.dataset.cm).comment = t.value; save(); return; }
  if (t.id === 'pick-q'){ state.picker.q = t.value; document.getElementById('pick-res').innerHTML = pickResults(); return; }
  if (t.id === 'stu-q'){ const q = norm(t.value.trim()); let any = false; document.querySelectorAll('article.stu').forEach(r => { r.hidden = !!q && !r.dataset.name.includes(q); if (!r.hidden) any = true; }); const n = document.getElementById('stu-none'); if (n) n.hidden = any; return; }
  if (t.id === 'load-q'){ const q = norm(t.value.trim()); document.querySelectorAll('#load-list .loadrow').forEach(r => r.hidden = !!q && !r.dataset.name.includes(q)); return; }
  if (t.id === 'pan-q'){ state.panQ = t.value; const l = document.getElementById('pan-list'); if (l) l.innerHTML = panList(); return; }
  if (t.id === 'lib-q'){ state.libQ = t.value; document.getElementById('lib-list').innerHTML = libList(); return; }
  if (t.dataset.lf){ const l = lib(t.dataset.lib); l[t.dataset.lf] = t.value; save();
    if (t.dataset.lf === 'video'){ const s = document.getElementById('l-vst-' + l.id); if (s) s.innerHTML = videoStatus(l); }
    return; }
  if (t.dataset.tecn){ const f = findEx(t.dataset.tecn); if (f){ f.ex.tecN = t.value; save(); } return; }
  if (t.dataset.mob){ const d = stu().days[state.editDay], m = (d.mob || []).find(x => x.id === t.dataset.mob); if (m){ m[t.dataset.mbf] = t.value; save(); if (t.dataset.mbf === 'meas') render(); } return; }
  if (t.dataset.lcat){ const l = lib(t.dataset.lcat); l.cat = t.value === 'mob' || t.value === 'elas' ? t.value : 'musc'; save(); const li = document.getElementById('lib-list'); if (li){ li.innerHTML = libList(); const el = document.getElementById('lib-' + l.id); if (el) el.scrollIntoView({block: 'center'}); } const c = document.querySelector('.libcats'); if (c) c.outerHTML = libCats(); return; }
  if (t.dataset.mf){ const m = meth(t.dataset.m); m[t.dataset.mf] = t.value; save(); return; }
  if (t.dataset.imp && state.imp){ state.imp.data[t.dataset.imp] = t.value; return; }
  if (t.dataset.impday && state.imp){ state.imp.data.dias[t.dataset.impday].titulo = t.value; return; }
  if (t.dataset.setwa){ const n = t.value.replace(/\D/g, ''); db.settings = db.settings || {}; db.settings.wa = n ? (n.length <= 11 ? '55' + n : n) : ''; save(); return; }
  if (t.dataset.nx){ const r = stu0(); if (!r.next) return; if (t.dataset.nx === 'start'){ if (!t.value) return; if (t.value <= localISO()){ toast('Escolha uma data a partir de amanhã. Para trocar hoje, use Ativar agora.'); t.value = r.next.start; return; } r.next.start = t.value; } else r.next.name = t.value; save(); return; }
  if (t.dataset.sexo){ const s0 = stu0(); if (s0){ if (t.value === 'f' || t.value === 'm') s0.sex = t.value; else delete s0.sex; save(); render(); } return; }
  if (t.dataset.sf){ stu()[t.dataset.sf] = t.dataset.sf === 'email' ? t.value.trim().toLowerCase() : t.value; save(); return; }
  if (t.dataset.dt){ stu().days[state.editDay].title = t.value; save(); return; }
  if (t.dataset.cd){ const d0 = stu().days[state.editDay]; if (d0.cardio && d0.cardio[+t.dataset.i]){ d0.cardio[+t.dataset.i][t.dataset.cd] = t.value; save(); if (t.dataset.cd === 'fmt') render(); } return; }
  if (t.dataset.srr !== undefined){ const f = findEx(t.dataset.ex); if (f){ f.ex.series[+t.dataset.srr].reps = t.value; save(); } return; }
  if (t.dataset.ef && t.type !== 'checkbox' && t.tagName !== 'SELECT'){
    const f = findEx(t.dataset.ex); if (!f) return;
    f.ex[t.dataset.ef] = t.dataset.ef === 'sets' ? Math.max(1, Math.min(10, parseInt(t.value) || 1)) : t.value;
    save();
  }
});

document.addEventListener('toggle', e => { const t = e.target; if (t.id === 'sdata') state.sdataOpen = t.open; if (t.id === 'volc') state.volOpen = t.open; }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape'){ if (state.sumOpen){ state.sumOpen = false; render(); } }
  if (e.key === 'Enter' && e.target.id === 'pick-q'){ e.preventDefault(); const first = document.querySelector('#pick-res button'); if (first) first.click(); }
});

document.addEventListener('submit', e => {
  if (e.target.id !== 'newst') return;
  e.preventDefault();
  const inp = document.getElementById('new-name'), name = inp.value.trim();
  if (!name){ inp.focus(); return; }
  const days = {}; DAYS.forEach(x => days[x.k] = {title: x.k === 'dom' ? 'Descanso' : '', ex: []});
  const fromId = (document.getElementById('new-from') || {}).value, src = fromId && db.students.find(x => x.id === fromId);
  const em = ((document.getElementById('new-email') || {}).value || '').trim().toLowerCase();
  const s = {id: uid(), name, email: em, planDue: ((document.getElementById('new-due') || {}).value || ''), plan: ((document.getElementById('new-plan') || {}).value || ''), protocol: 'Protocolo 1', focus: src ? src.focus : '', cardio: '', privNotes: '', schedule: src ? src.schedule : 'fixo', perWeek: src ? src.perWeek : '', days: src ? cloneDays(src.days) : days, logs: [], last: null};
  if (state.newPre){ if (state.newPre.focus) s.focus = state.newPre.focus; s.anam = 'ok'; const a = asmAll().find(x => x.id === state.newPre.asm); if (a){ a.student_id = s.id; if (asmCloud()) sb.from('assessments').update({student_id: s.id}).eq('id', a.id).then(() => {}); } state.newPre = null; }
  db.students.push(s); save();
  state.sid = s.id; state.pview = 'edit'; state.editDay = 'seg'; state.newOpen = false; render(); top();
  toast(name.split(' ')[0] + ' adicionado. Monte a ficha.');
});

boot();

// faixa de aviso: só aparece nos endereços de rascunho (rascunho-xxx.jautraining-app.pages.dev), nunca no app oficial
(function(){ try { const h = location.hostname; if (!/\.jautraining-app\.pages\.dev$/.test(h)) return;
  const d = document.createElement('div'); d.className = 'draftbar'; d.textContent = 'RASCUNHO · os dados são reais'; document.body.appendChild(d); document.body.classList.add('isdraft'); } catch(_){} })();
})();
