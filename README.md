# Site do Carlos Jr Thevez (apresentação + captura de leads)

Entrega de bônus do social media. Duas páginas estáticas (HTML, CSS e JS, sem painel, login ou banco), feitas primeiro para o celular. Criado em 09/12/2026. Repositório: `performancevalor/site-carlosroberto`.

## Páginas
- `index.html`: apresentação. Capa em vídeo (cabeçalho transparente, menu lateral pela esquerda, que some ao descer), faixa de autoridade com CRECI, "Quem vai te atender", fotos reais do atendimento, vitrine em vídeo, especialidades em blocos com ícone, tipos de imóvel, como funciona, dúvidas e fechamento em vídeo. Cada tipo de imóvel abre o formulário já preenchido (`formulario.html?tipo=casa|sobrado|apartamento|terreno|litoral`).
- `formulario.html`: captura de leads. Formulário por etapas (painel com vídeo no computador, opções com foto no tipo de imóvel) que termina no WhatsApp do Carlos.

## Formulário (árvore em `JS/formulario.js`, array `PASSOS`)
1. O que procura: casa, sobrado, apartamento, terreno, litoral ou "ainda não sei".
2. Detalhe conforme o tipo: dormitórios (casa, sobrado, apartamento), finalidade (terreno) ou uso (litoral).
3. Como paga: à vista, financiado ou "ainda não sei". **Financiado** abre: já tem entrada? (se sim, valor aproximado) e FGTS.
4. Permuta aberta: tem algo para a troca? (sim, não ou talvez). Se sim ou talvez, escolhe o que teria (imóvel, terreno, carro, moto, outro bem) e pode escrever um complemento.
5. Faixa de valor.
6. Regiões: sugestões em botões + campo para digitar (obrigatório pelo menos um).
7. Prazo.
8. Nome (só no fim) e resumo com **Enviar no WhatsApp**.

Respostas guardadas só no aparelho (`localStorage`). Nada vai para servidor. Para trocar ou acrescentar uma opção, edite o array `PASSOS`. O número do WhatsApp está na constante `WHATS` (11 96688-1000, o de vendas que aparece nas legendas dele).

## Identidade (aprovada em 05/12/2026)
Marinho `#10213A`, areia `#C9A25D`, areia clara `#F5F1EA`. Libre Baskerville (títulos) e Inter (texto), hospedadas em `FONTES/` (licença OFL, via Fontsource). Sem verde e preto da Performance Valor.

## Mídia
- Fotos do Carlos, de `MATERIAIS\IMAGENS` do cliente: recorte sem fundo `30.png` ("Quem vai te atender", em arco), `03`, `09`, `10` e `12` (fotos de atendimento). Cada foto aparece uma vez. As fotos 09 e 10 mostram clientes e uma colega: confirmar autorização.
- Vídeos do acervo `02-CONTEÚDOS\MATERIAIS\I.A\PROJETOS\IMOBILIÁRIO`: capa = AMBIENTES 35; vitrine = AMBIENTES 01, 11, 12, 13, 20 e 32; "Como funciona" = AMBIENTES 70 (planta azul que vira maquete); fechamento e painel do formulário = PESSOAS 02. Comprimidos para web (540 a 720 px, sem áudio), tocam só quando aparecem na tela.
- Tipos de imóvel: imagens AMBIENTES 16, 30, 62, 100 e 106.
- Tudo do acervo é ambientação (imagens e vídeos gerados), não imóveis nem clientes do Carlos. Sem rótulo de IA no site e nada apresentado como trabalho feito por ele.

## Capa do link e favicon
Ele não tem logo. Foi criado um monograma "CJ" em arco (areia sobre marinho): `capa-link.jpg` (1200×630, monograma inteiro no quadrado central), `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icone-192.png`, `icone-512.png`. Trocar quando houver logo.
**Pendente:** `og:image` está com caminho relativo; ao definir o endereço final, trocar por URL absoluta (`https://dominio/capa-link.jpg`) para a miniatura aparecer ao colar o link.

## Pendências e confirmações
- Tempo de mercado, depoimentos e números: não informados, então não aparecem. Entram quando o Carlos mandar.
- Texto em primeira pessoa ("Quem vai te atender") e público ("sair do aluguel, mudar de padrão, investir") são inferidos do mapeamento: revisar com o Carlos.
- "Diretor de Vendas na UP House Empreendimentos" aparece como texto (vem da bio dele). Logo e material da UP House não foram usados (autorização pendente).
- Uso das fotos dele em arte depende do aval do Carlos.
- WhatsApp só no formulário (regra dos sites); CRECI exibido a pedido do fundador.

## Rodar localmente
```
python -m http.server 8765
```
Abrir `http://127.0.0.1:8765/`.

## Cores
Azul marinho predominante em toda a página, inclusive no formulário (fundo azul). Múltipla escolha (permuta e regiões) é lista de linhas iguais com caixinha de marcar; as regiões da home ficam em grade 2×3 (6 em uma linha no computador). Nada de botões de larguras diferentes. Areia só como acento.

## Mensagem do WhatsApp
Saudação com o nome no topo ("Olá, Carlos! Meu nome é *Nome* e vim pelo seu site..."), depois a "MINHA FICHA" com um bloco por campo (emoji + título em negrito, resposta na linha de baixo, linha em branco entre blocos) e fecho de agradecimento. Montada em `mensagem()` no `JS/formulario.js`.
