// Dados da árvore: pessoas, parentes, documentos (com legenda e transcrição), estado da pesquisa e alterações.
// Pode editar este ficheiro à mão; a página lê-o ao abrir. Tudo o que aqui está fica público. Os dados das
// pessoas vivas entram por extenso porque a família concordou; quem pedir para sair, sai.
window.DADOS = {
 "atualizado": "30 de dezembro de 2026",
 "privacidade": "As pessoas vivas também aparecem, com o acordo da família. O que se sabe delas vem da família e está marcado como informação, porque os registos civis com menos de 100 anos não estão em linha. Quem preferir não aparecer, sai.",
 "pessoas": [
  {
   "id": "a1",
   "sosa": 1,
   "nome": "Ana Rita Gervásio Rodrigues Cardoso Dias",
   "papel": "pessoa de partida",
   "viva": "",
   "anos": "n. 1996",
   "estado": "informação",
   "aka": "",
   "lugar": "",
   "texto": [
    "[informação] Nasceu a 26 de maio de 1996 (informação da família, não um registo lido). É a pessoa de quem parte esta árvore.",
    "Os apelidos dela, Gervásio, Rodrigues, Cardoso e Dias, são as primeiras pistas para os quatro avós."
   ]
  },
  {
   "id": "a2",
   "sosa": 2,
   "nome": "Pai",
   "papel": "",
   "viva": "vivo",
   "anos": "",
   "estado": "informação",
   "aka": "",
   "lugar": "",
   "texto": [
    "[informação] Filho dos avós paternos (n.º 4 e 5), segundo a família.",
    "[não sei] O nome ainda não foi dado."
   ]
  },
  {
   "id": "a3",
   "sosa": 3,
   "nome": "Mãe",
   "papel": "",
   "viva": "viva",
   "anos": "",
   "estado": "não sei",
   "aka": "",
   "lugar": "",
   "texto": [
    "[não sei] O lado materno ainda não foi começado."
   ]
  },
  {
   "id": "a4",
   "sosa": 4,
   "nome": "João Costa Dias",
   "papel": "avô paterno",
   "viva": "",
   "anos": "n. anos 20",
   "estado": "informação",
   "aka": "",
   "lugar": "Cova da Piedade",
   "texto": [
    "[informação] Nasceu nos anos 20 na Cova da Piedade, hoje concelho de Almada (informação da família, não um registo lido).",
    "[bloqueado] O nascimento é do registo civil, que começou em 1911. Não se encontrou em linha nenhum fundo da conservatória do registo civil de Almada; é provável que seja preciso pedir uma certidão ou usar documentos de família."
   ]
  },
  {
   "id": "a5",
   "sosa": 5,
   "nome": "Maria Celeste Abrantes Lourenço Cardoso Dias",
   "papel": "avó paterna",
   "viva": "",
   "anos": "n. anos 20",
   "estado": "informação",
   "aka": "",
   "lugar": "Charneca da Caparica",
   "texto": [
    "[informação] Nasceu nos anos 20 na Charneca da Caparica, hoje concelho de Almada (informação da família, não um registo lido).",
    "[bloqueado] O nascimento é do registo civil, que começou em 1911. Não se encontrou em linha nenhum fundo da conservatória do registo civil de Almada; é provável que seja preciso pedir uma certidão ou usar documentos de família."
   ]
  }
 ],
 "parentes": [
  {
   "id": "r-amadeu",
   "ancora": ["a1"],
   "nome": "Amadeu Cardoso",
   "relacao": "bisavô, pai de uma das avós (ramo por confirmar)",
   "texto": "A família lembra-se de que o pai de uma das avós se chamaria Amadeu Cardoso e seria de Belmonte. Ainda não se sabe se é pai da avó paterna ou da materna; o apelido Cardoso, que a avó paterna Maria Celeste tem, aponta para a paterna. Não entra na árvore enquanto o ramo não estiver certo.",
   "estado": "hipótese"
  }
 ],
 "documentos": [],
 "pesquisa": {
  "falta": [
   "Saber se Amadeu Cardoso, de Belmonte, é pai da avó paterna ou da avó materna.",
   "Os nomes do pai e da mãe, e o que a família sabe do lado materno.",
   "Certidões de nascimento dos avós paternos (anos 20, registo civil do concelho de Almada), ou documentos de família com os nomes dos pais deles.",
   "Depois de saber o ramo e uma data aproximada: o batismo de Amadeu Cardoso nos livros de Belmonte."
  ],
  "pistas": [
   "[hipótese] Amadeu Cardoso, de Belmonte, pai de uma das avós.",
   "[hipótese] O apelido Cardoso está na avó paterna e na Ana, o que aponta para o Amadeu ser pai da avó paterna."
  ],
  "territorio": [
   ["Charneca da Caparica", "Charneca de Caparica, Almada, Setúbal", "Sem livros paroquiais antigos. A paróquia vizinha antiga é Caparica (Monte de Caparica), com livros de 1575 a 1911 no Arquivo Distrital de Setúbal."],
   ["Cova da Piedade", "Cova da Piedade, Almada, Setúbal", "Sem livros paroquiais antigos. Almada (São Tiago) tem livros de 1635 a 1911 no Arquivo Distrital de Setúbal."],
   ["Belmonte", "Belmonte, Belmonte, Castelo Branco", "Paróquia de Belmonte: 1567 a 1846 na Torre do Tombo e 1823 a 1911 no Arquivo Distrital de Castelo Branco. Outras freguesias do concelho: Caria, Inguias, Maçainhas, São Tiago, Colmeal da Torre."]
  ],
  "procuras": [
   ["30-12-2026", "Freguesias das terras dos avós paternos", "Tombo.pt (catálogo)", "Caparica 1575–1911 e Almada (São Tiago) 1635–1911 no Arquivo Distrital de Setúbal; Cova da Piedade e Charneca sem livros antigos."],
   ["30-12-2026", "Fundos de registo civil do concelho de Almada", "DigitArq, Arquivo Distrital de Setúbal (catálogo)", "Só aparecem as conservatórias de Alcochete e de Santiago do Cacém. Nenhum fundo de Almada. Não encontrar não quer dizer que não exista."],
   ["30-12-2026", "«Amadeu Cardoso» no índice de assentos", "paroquiais.genea.pt", "29 registos, em Terena (Alandroal) e no Porto. Nenhum em Belmonte."],
   ["30-12-2026", "Livros de Belmonte", "Tombo.pt (catálogo)", "Paróquia de Belmonte 1567–1846 (Torre do Tombo) e 1823–1911 (Arquivo Distrital de Castelo Branco)."]
  ],
  "livros": []
 },
 "alteracoes": [
  ["30-12-2026", "Página publicada: a pessoa de partida, os pais e os avós paternos como a família os conta, a pista de Amadeu Cardoso e as primeiras procuras nos catálogos. Ainda nenhum documento lido."],
  ["30-12-2026", "Com o acordo da família, a Ana e os avós paternos passam a aparecer com o nome completo, a data e a terra de nascimento."]
 ]
};
