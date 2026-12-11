/*
 * Curso c3: Fotografia de Imóveis com Smartphone — roteiro das aulas (falas, cenas, PDF e perguntas).
 * A Aula 1 não tem exercício, por isso não tem perguntas.
 */
'use strict';

module.exports = {
    id: 'c3', curso: 'Fotografia de Imóveis com Smartphone', voz: 'antonio', icone: 'camera', total: 3,
    aulas: [
        {
            n: 1, titulo: 'Fundamentos de Composição',
            arquivo: 'c3-aula1-fundamentos-de-composicao', proxima: 'Iluminação Natural',
            topicos: ['Preparar o ambiente', 'Posição do celular', 'Regra dos terços'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Seja bem-vindo ao curso de Fotografia de Imóveis com Smartphone.',
                    'Uma boa foto faz o cliente parar no seu anúncio. Nesta aula, você vai aprender a preparar o ambiente, a posicionar o celular e a usar a regra dos terços.',
                ] },
                { tipo: 'passos', titulo: 'Antes de fotografar', itens: [
                    ['Arrume o ambiente', 'Tire objetos pessoais, fios e o que estiver sobrando.'],
                    ['Limpe a lente', 'Um pano macio resolve a foto embaçada.'],
                    ['Ligue a grade da câmera', 'Ela ajuda a alinhar a foto.'],
                ], falas: [
                    'Antes de tirar a primeira foto, faça três coisas.',
                    'Arrume o ambiente: tire objetos pessoais, fios e tudo o que estiver sobrando.',
                    'Limpe a lente do celular. Parece bobagem, mas é a causa mais comum de foto embaçada.',
                    'E ligue a grade da câmera, nas configurações. Ela vai ajudar você a alinhar a foto.',
                ] },
                { tipo: 'cartoes', titulo: 'A posição do celular', itens: [
                    ['smartphone', 'Deitado', 'Foto na horizontal mostra mais do ambiente.'],
                    ['move-vertical', 'Na altura do peito', 'Mais ou menos 1,20 m do chão, nem de cima, nem de baixo.'],
                    ['ruler', 'Reto', 'Paredes e portas devem ficar em pé, sem inclinar.'],
                ], nota: 'Fotografe de um canto: o ambiente parece maior',
                    falas: [
                        'Agora, a posição do celular.',
                        'Use o celular deitado. A foto na horizontal mostra muito mais do ambiente.',
                        'Segure na altura do peito, a mais ou menos um metro e vinte do chão.',
                        'E mantenha o celular reto. As paredes e as portas precisam ficar em pé na foto, sem inclinar.',
                        'Uma dica final: fotografe de um canto do cômodo. O ambiente parece maior.',
                    ] },
                { tipo: 'destaque', titulo: 'A regra dos terços',
                    rotulo: 'A grade divide a tela em 9 partes', grande: '1/3', sub: 'Coloque o que importa nas linhas',
                    itens: [
                        'A grade tem duas linhas na horizontal e duas na vertical.',
                        'Ponha o destaque do ambiente sobre uma das linhas.',
                        'A foto fica mais equilibrada do que com tudo no centro.'],
                    falas: [
                        'Lembra da grade que você ligou? Ela divide a tela em nove partes.',
                        'São duas linhas na horizontal e duas na vertical.',
                        'Coloque o que mais importa no ambiente, como a janela ou a bancada, sobre uma dessas linhas.',
                        'A foto fica mais equilibrada e mais agradável do que com tudo no centro.',
                    ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Prepare', 'Ambiente arrumado e lente limpa.'],
                    ['Posicione', 'Celular deitado, reto e na altura do peito.'],
                    ['Componha', 'Use a grade e a regra dos terços.'],
                ], falas: [
                    'Para resumir: prepare o ambiente e limpe a lente. Fotografe com o celular deitado, reto e na altura do peito.',
                    'E use a grade para compor a foto.',
                    'O material de apoio, em PDF, está logo abaixo do vídeo. Na próxima aula, vamos falar de iluminação natural. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. Por que a foto importa'],
                ['p', 'A foto é o primeiro contato do cliente com o imóvel. Um anúncio com boas fotos recebe mais cliques e mais pedidos de visita. E não é preciso câmera profissional: um smartphone atual resolve.'],
                ['h', '2. Antes de fotografar'],
                ['l', [
                    'Arrume o ambiente: camas feitas, pia vazia, tampas fechadas.',
                    'Tire objetos pessoais, fios, lixeiras e roupas.',
                    'Abra cortinas e persianas.',
                    'Limpe a lente do celular com um pano macio.',
                    'Ligue a grade da câmera (Configurações da câmera > Grade).',
                ]],
                ['h', '3. A posição do celular'],
                ['t', ['Regra', 'Por quê'], [
                    ['Celular deitado (horizontal)', 'Mostra mais do ambiente e combina com os portais de imóveis.'],
                    ['Altura do peito (cerca de 1,20 m)', 'Evita distorcer móveis e paredes.'],
                    ['Celular reto', 'As linhas verticais (paredes, portas) ficam em pé.'],
                    ['Fotografar de um canto', 'O ambiente parece maior e aparece por inteiro.'],
                ], [0.4, 0.6]],
                ['h', '4. A regra dos terços'],
                ['p', 'A grade divide a tela em nove partes iguais, com duas linhas horizontais e duas verticais. Em vez de centralizar tudo, coloque o ponto de destaque (uma janela, a bancada, a cama) sobre uma das linhas ou nos cruzamentos.'],
                ['d', 'Linhas retas e ambiente arrumado valem mais do que qualquer filtro.'],
                ['h', '5. Lista rápida para a visita'],
                ['l', [
                    'Uma foto geral de cada cômodo, a partir de um canto.',
                    'Fachada e áreas comuns do condomínio.',
                    'Detalhes que valorizam: vista, varanda, armários.',
                    'Confira cada foto na hora: ficou reta? Ficou nítida?',
                ]],
            ],
        },
        {
            n: 2, titulo: 'Iluminação Natural',
            arquivo: 'c3-aula2-iluminacao-natural', proxima: 'Edição com Apps Gratuitos',
            topicos: ['A melhor hora', 'Luz a seu favor', 'Erros comuns'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Vamos para a segunda aula.',
                    'A luz é o que mais muda uma foto. Hoje você vai ver qual é a melhor hora para fotografar, como usar a luz da janela e os erros mais comuns.',
                ] },
                { tipo: 'cartoes', titulo: 'A melhor hora', itens: [
                    ['sun', 'De dia', 'Prefira o meio da manhã ou o meio da tarde.'],
                    ['blinds', 'Tudo aberto', 'Cortinas, persianas e portas abertas.'],
                    ['lightbulb', 'Luzes acesas', 'Acenda as lâmpadas para clarear os cantos escuros.'],
                ], falas: [
                    'Sempre que puder, fotografe de dia.',
                    'O meio da manhã e o meio da tarde têm uma luz mais suave, sem sombras duras.',
                    'Abra tudo: cortinas, persianas e portas.',
                    'E acenda as lâmpadas. Elas ajudam a clarear os cantos mais escuros.',
                ] },
                { tipo: 'comparar', titulo: 'Onde ficar em relação à janela',
                    a: { nome: 'Faça assim', icone: 'thumbs-up', itens: [
                        'Fique de costas ou de lado para a janela.',
                        'A luz ilumina o ambiente à sua frente.',
                        'Use o modo HDR quando a janela aparecer.'] },
                    b: { nome: 'Evite', icone: 'thumbs-down', itens: [
                        'Fotografar de frente para a janela: o cômodo fica escuro.',
                        'Usar o flash: ele achata a foto e cria reflexos.'] },
                    falas: [
                        'A posição da janela faz toda a diferença.',
                        'Fique de costas ou de lado, para a janela. Assim, a luz ilumina o ambiente à sua frente. Se a janela precisar aparecer, ligue o modo {HDR|agá dê érre}, que equilibra o claro e o escuro.',
                        'Evite fotografar de frente para a janela, porque o cômodo fica escuro. E não use o flash: ele achata a foto e cria reflexos.',
                    ] },
                { tipo: 'passos', titulo: 'Se a foto ficou escura', itens: [
                    ['Toque na parte escura da tela', 'O celular ajusta a luz para aquele ponto.'],
                    ['Deslize o dedo para cima', 'A foto clareia aos poucos.'],
                    ['Apoie o celular', 'Com pouca luz, qualquer tremida borra a foto.'],
                ], falas: [
                    'E se, mesmo assim, a foto ficar escura?',
                    'Toque na parte escura da tela. O celular ajusta a luz para aquele ponto.',
                    'Depois, deslize o dedo para cima e a foto vai clareando.',
                    'E apoie o celular num móvel ou use um tripé. Com pouca luz, qualquer tremida borra a foto.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Hora', 'De dia, com tudo aberto e as luzes acesas.'],
                    ['Posição', 'De costas ou de lado para a janela.'],
                    ['Sem flash', 'Use o HDR e ajuste a luz na tela.'],
                ], falas: [
                    'Para resumir: fotografe de dia, com tudo aberto. Fique de costas ou de lado para a janela.',
                    'Esqueça o flash e ajuste a luz tocando na tela.',
                    'Agora é com você: responda o exercício desta aula. O material de apoio está logo abaixo do vídeo. Na próxima aula: edição com aplicativos gratuitos. Até lá!',
                ] },
            ],
            pdf: [
                ['h', '1. A luz certa'],
                ['p', 'A luz natural deixa as cores do imóvel mais fiéis e o ambiente mais convidativo. O objetivo é ter o cômodo claro por igual, sem áreas estouradas (brancas demais) nem cantos escuros.'],
                ['h', '2. Quando fotografar'],
                ['t', ['Horário', 'Como é a luz'], [
                    ['Meio da manhã', 'Suave e clara: ótima para a maioria dos cômodos.'],
                    ['Meio-dia', 'Forte e dura: cria sombras marcadas perto das janelas.'],
                    ['Meio da tarde', 'Suave e mais quente: boa para salas e varandas.'],
                    ['Noite', 'Evite. Só para mostrar iluminação da fachada ou da piscina.'],
                ], [0.3, 0.7]],
                ['h', '3. Preparar o ambiente'],
                ['l', [
                    'Abra cortinas, persianas e portas.',
                    'Acenda todas as lâmpadas, de preferência da mesma cor (todas brancas ou todas amarelas).',
                    'Desligue a televisão e feche telas que refletem.',
                ]],
                ['h', '4. Onde ficar'],
                ['d', 'Fique de costas ou de lado para a janela. De frente para ela, o cômodo fica escuro.'],
                ['l', [
                    'Se a janela precisa aparecer, ligue o HDR: o celular junta uma foto clara e uma escura.',
                    'Não use o flash: ele ilumina só o que está perto e cria reflexos em vidros e azulejos.',
                ]],
                ['h', '5. Se a foto ficar escura'],
                ['l', [
                    'Toque na parte mais escura da tela para o celular medir a luz ali.',
                    'Deslize o dedo para cima (ou use o controle de exposição) para clarear.',
                    'Apoie o celular ou use um tripé: com pouca luz, a foto treme com facilidade.',
                ]],
            ],
            perguntas: [
                ['Em relação à janela, qual é a melhor posição para fotografar um cômodo?',
                    ['De frente para a janela', 'De costas ou de lado para a janela', 'Com a janela fechada'], 1],
                ['Por que evitar o flash nas fotos de imóveis?',
                    ['Ele achata a foto e cria reflexos', 'Ele gasta muita bateria', 'Ele deixa a foto na vertical'], 0],
                ['O que fazer quando a foto fica escura?',
                    ['Aproximar com o zoom', 'Usar um filtro colorido', 'Tocar na parte escura da tela e clarear a exposição'], 2],
            ],
        },
        {
            n: 3, titulo: 'Edição com Apps Gratuitos',
            arquivo: 'c3-aula3-edicao-com-apps-gratuitos', proxima: null,
            topicos: ['Os ajustes que valem a pena', 'O limite da edição', 'Antes de publicar'],
            cenas: [
                { tipo: 'abertura', falas: [
                    'Olá! Esta é a última aula do curso.',
                    'A edição dá o acabamento na foto. Hoje você vai ver os ajustes que valem a pena, o limite entre melhorar e enganar e o que conferir antes de publicar.',
                ] },
                { tipo: 'passos', titulo: 'Quatro ajustes que resolvem', itens: [
                    ['Endireitar', 'Deixe as paredes e o horizonte retos.'],
                    ['Cortar', 'Tire as sobras das bordas da foto.'],
                    ['Clarear', 'Aumente um pouco o brilho e levante as sombras.'],
                    ['Ajustar a cor', 'Corrija o tom amarelado ou azulado.'],
                ], nota: 'Dá para fazer no editor do próprio celular ou em apps gratuitos, como o Snapseed',
                    falas: [
                        'Quatro ajustes resolvem quase todas as fotos.',
                        'Endireitar: deixe as paredes e o horizonte retos.',
                        'Cortar: tire as sobras das bordas.',
                        'Clarear: aumente um pouco o brilho e levante as sombras.',
                        'E ajustar a cor, para corrigir aquele tom amarelado ou azulado.',
                        'Tudo isso dá para fazer no editor do próprio celular ou em aplicativos gratuitos, como o {Snapseed|isnépi síd}.',
                    ] },
                { tipo: 'comparar', titulo: 'Melhorar não é enganar',
                    a: { nome: 'Pode', icone: 'check', itens: [
                        'Corrigir a luz e a cor.',
                        'Endireitar e cortar a foto.',
                        'Deixar a foto parecida com o que o olho vê.'] },
                    b: { nome: 'Não pode', icone: 'x', itens: [
                        'Apagar defeitos do imóvel, como rachaduras e infiltrações.',
                        'Mudar a vista da janela ou aumentar os cômodos.'] },
                    nota: 'A foto precisa mostrar o imóvel como ele é',
                    falas: [
                        'Mas existe um limite e ele é importante.',
                        'Você pode corrigir a luz e a cor, endireitar e cortar. O objetivo é deixar a foto parecida com o que o olho vê.',
                        'O que não pode é apagar defeitos do imóvel, como rachaduras e infiltrações, nem mudar a vista da janela.',
                        'A foto precisa mostrar o imóvel como ele é. Anúncio que engana gera reclamação e pode virar problema com o cliente e com o {CRECI|créci}.',
                    ] },
                { tipo: 'cartoes', titulo: 'Antes de publicar', itens: [
                    ['list-ordered', 'Ordem', 'Comece pela melhor foto: fachada ou sala.'],
                    ['images', 'Quantidade', 'Uma boa foto de cada ambiente é melhor que dez parecidas.'],
                    ['scan-search', 'Conferência', 'Veja se não aparecem pessoas, placas de carro ou documentos.'],
                ], falas: [
                    'Antes de publicar, confira três pontos.',
                    'A ordem: comece pela melhor foto, que costuma ser a fachada ou a sala.',
                    'A quantidade: uma boa foto de cada ambiente vale mais do que dez parecidas.',
                    'E a conferência: veja se não aparecem pessoas, placas de carro ou documentos.',
                ] },
                { tipo: 'resumo', titulo: 'Para resumir', itens: [
                    ['Ajustes', 'Endireitar, cortar, clarear e corrigir a cor.'],
                    ['Limite', 'Melhorar a foto, sem esconder defeitos.'],
                    ['Publicação', 'Melhor foto primeiro, e nada de dados pessoais.'],
                ], falas: [
                    'Para resumir: quatro ajustes simples dão o acabamento. Melhore a foto, mas nunca esconda os defeitos do imóvel.',
                    'E confira tudo antes de publicar.',
                    'Responda o exercício desta aula e consulte o material de apoio, logo abaixo do vídeo. Esta foi a última aula do curso. Parabéns e boas fotos!',
                ] },
            ],
            pdf: [
                ['h', '1. Para que serve a edição'],
                ['p', 'A edição corrige pequenas falhas da foto: inclinação, sobras nas bordas, pouca luz e cor alterada pelas lâmpadas. Ela leva poucos minutos e pode ser feita no próprio celular.'],
                ['h', '2. Os quatro ajustes'],
                ['t', ['Ajuste', 'O que fazer', 'Cuidado'], [
                    ['Endireitar', 'Alinhar paredes e horizonte', 'Use a grade do editor'],
                    ['Cortar', 'Tirar sobras das bordas', 'Mantenha o formato horizontal'],
                    ['Clarear', 'Subir brilho e sombras', 'Sem estourar as janelas'],
                    ['Cor', 'Corrigir tom amarelo ou azul', 'Paredes brancas devem ficar brancas'],
                ], [0.2, 0.4, 0.4]],
                ['h', '3. Aplicativos gratuitos'],
                ['l', [
                    'Editor da galeria do celular (Android e iPhone): faz os quatro ajustes.',
                    'Snapseed: ferramentas "Ajustar imagem", "Girar" e "Perspectiva".',
                    'Lightroom Mobile (versão gratuita): bom controle de luz e cor.',
                ]],
                ['h', '4. O limite da edição'],
                ['d', 'Melhorar a foto é permitido. Esconder defeitos ou mudar o imóvel é propaganda enganosa.'],
                ['t', ['Pode', 'Não pode'], [
                    ['Corrigir luz e cor', 'Apagar rachaduras, mofo ou infiltrações'],
                    ['Endireitar e cortar', 'Trocar a vista da janela'],
                    ['Aumentar um pouco a nitidez', 'Esticar a foto para o cômodo parecer maior'],
                ]],
                ['p', 'O Código de Defesa do Consumidor proíbe a publicidade enganosa, e o Código de Ética Profissional exige que o corretor informe com exatidão sobre o imóvel.'],
                ['h', '5. Antes de publicar'],
                ['l', [
                    'Coloque a melhor foto em primeiro lugar.',
                    'Uma boa foto por ambiente; evite repetições.',
                    'Confira se não aparecem pessoas, placas de carro, documentos ou o reflexo de quem fotografou.',
                ]],
            ],
            perguntas: [
                ['Qual destes é um ajuste de edição recomendado?',
                    ['Endireitar a foto para as paredes ficarem retas', 'Apagar uma infiltração da parede', 'Trocar a vista da janela'], 0],
                ['Por que não se deve esconder defeitos do imóvel na edição?',
                    ['Porque a foto fica muito pesada', 'Porque o aplicativo cobra por isso', 'Porque é propaganda enganosa'], 2],
                ['Qual foto deve vir primeiro no anúncio?',
                    ['A do banheiro', 'A melhor foto, como a fachada ou a sala', 'A mais escura'], 1],
            ],
        },
    ],
};
