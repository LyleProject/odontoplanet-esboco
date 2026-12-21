# Odontoplanet: esboço do site

Site de uma página (HTML, CSS e JS puros, sem framework) do Odontoplanet, consultório de odontopediatria da Dra. Paloma de Villio em Caieiras/SP.

Publicado em: https://lyleproject.github.io/odontoplanet-esboco/

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | Todo o conteúdo e os textos |
| `css/style.css` | Visual (mobile first) e as três versões de época. É o arquivo para editar |
| `css/style.min.css` | O mesmo estilo, compactado. É o que a página carrega |
| `js/main.js` | Seletor "Prévia", carrossel, galeria, animações, o festão de Natal e os fogos de Ano Novo. É o arquivo para editar |
| `js/main.min.js` | O mesmo script, compactado. É o que a página carrega |
| `img/` | Logo original e fotos otimizadas (WebP com PNG ou JPEG de reserva) |
| `fonts/` | Adventure (títulos), só os arquivos de web, e a licença da fonte |
| `og.jpg` | Imagem que aparece ao compartilhar o link (1200x630) |
| `favicon-*.png`, `apple-touch-icon.png` | Ícone: o dente com o anel, recortado do logo original |

### Depois de mudar o estilo ou o script

A página carrega as versões compactadas. Sempre que editar `css/style.css` ou `js/main.js`, gere de novo os dois arquivos (precisa do Node.js instalado), na pasta do site:

```
npx csso-cli css/style.css --no-restructure -o css/style.min.css
npx terser js/main.js -c -m -o js/main.min.js
```

Sem esse passo, a mudança não aparece no site.

## Identidade

- **Logo:** sempre a imagem original (`img/logo-odontoplanet-*`). O nome "Odontoplanet" nunca é digitado em fonte imitando o logo. O logo transparente só vai sobre fundo claro. O selo das faixas de Natal e Ano Novo (`img/simbolo-odontoplanet-144`) é o dente com o anel recortado do mesmo arquivo original, sobre fundo branco, sem mudar cor nem proporção.
- **Cores:** só as do logo, em variáveis no começo do `css/style.css`:
  `--azul #7DCEFC`, `--amarelo #F7DB78`, `--rosa #FC7A8C`, `--roxo #CB077C`, `--roxo-escuro #3D1A4F`, `--branco #FFFFFF`.
  Azul, amarelo e rosa não são usados como cor de texto sobre branco. O contraste dos textos foi conferido (mínimo 4,5:1).
- **Fontes:** Adventure (`--fonte-principal`) só em títulos grandes e chamadas curtas; Roboto 400 e 500 (`--fonte-secundaria`, Google Fonts) no restante.

### Licença da fonte Adventure

A Adventure é da Pixel Sagas. O texto da licença está em `fonts/Font License.txt`: uso pessoal é livre e uso comercial pede o pagamento de uma taxa ao autor. Antes de o site ir ao ar oficialmente, pagar a licença comercial e guardar o recibo. O arquivo original da fonte (`.otf`) não fica neste repositório e a fonte não é oferecida para download.

## Versões de época

A troca é automática, pela data (horário de São Paulo):

| Versão | Período | Endereço para ver a prévia |
| --- | --- | --- |
| Natal | 20/11 a 25/12 | `?tema=natal` |
| Ano Novo | 26/12 a 31/12 | `?tema=ano-novo` |
| Normal | resto do ano | `?tema=normal` |

O botão "Prévia", no canto inferior esquerdo, faz a mesma troca. As datas ficam na função `temaPorData`, no começo do `index.html`.

A faixa do topo ("Feliz Natal do Odontoplanet" e "Feliz Ano Novo") é um letreiro na fonte Adventure, com cada letra numa cor do logo, ao lado do selo com o símbolo. Para quem usa leitor de tela, o texto completo continua lá, numa frase só.

No Natal, o festão do topo é desenhado pelo `js/main.js` na largura da tela, com as quatro cores do logo. As lâmpadas acendem em sequência e o ritmo muda sozinho de tempos em tempos (ou ao tocar no festão). No Ano Novo, os fogos são desenhados pelo `js/main.js`, e a faixa e o cartão da chamada mostram o ano seguinte automaticamente.

## Animações e desempenho

- Tudo o que se mexe anima só posição e transparência, em peças próprias, para o navegador rodar na placa de vídeo sem travar a rolagem.
- O que está fora da tela fica pausado (blocos marcados com `data-vivo` no `index.html`).
- O movimento ligado à rolagem (fita de leitura no topo, profundidade da cena do início, caminho da seção "No tempo da criança") passa por um único laço com amortecimento, no `js/main.js`.
- Quem pede menos movimento no aparelho (`prefers-reduced-motion`) vê o site parado, com todo o conteúdo visível.
- As fontes do Google carregam sem segurar a primeira tela. Enquanto a Roboto não chega, o texto usa uma fonte do aparelho com as mesmas medidas, para nada mudar de lugar.
- Não há vídeo no site: o kit não trouxe nenhum, e só entram imagens reais do consultório.

## Pendências que já têm lugar pronto

### Foto de frente da Dra. Paloma

Procure no `index.html` o comentário `TROCAR: foto de frente da Dra. Paloma quando chegar`. A foto esperada é um retrato do peito para cima. Salve a foto nova, quadrada, com os nomes `img/dra-paloma-420` e `img/dra-paloma-620` (em `.webp` e `.jpg`) e atualize o texto do `alt`. O recorte redondo e o anel são feitos pelo CSS. Depois, vale refazer o `og.jpg` com a mesma foto.

### Antes e depois ("Alguns casos atendidos")

A seção já existe no `index.html`, escondida pelo atributo `hidden` (comentário `ATIVAR quando chegarem as fotos de antes e depois`). Para ativar:

1. Salve as fotos em `img/casos/` (só boca e dentes, nunca o rosto da criança).
2. Copie o cartão modelo que está comentado dentro da lista, um por caso, com legenda neutra ("Caso 1", "Caso 2").
3. Apague o atributo `hidden` da tag `<section>`.

Só publicar casos da própria Dra. Paloma, com autorização por escrito dos responsáveis. Nunca usar imagens de exemplo.

## Depoimentos

Para tirar o carrossel de depoimentos, troque `data-depoimentos="sim"` por `data-depoimentos="nao"` na tag `<html>` do `index.html`. No lugar entra o bloco "Nota 4,9 no Google". Para ver como fica sem mexer no código: `?depoimentos=nao`.

## WhatsApp

Todos os botões usam o número 5511943690214. A mensagem de cada botão está no próprio link (`?text=...`), no `index.html`.

## Antes da versão final

- Pagar a licença comercial da fonte Adventure e guardar o recibo.
- Trocar o endereço `https://lyleproject.github.io/odontoplanet-esboco/` pelo domínio definitivo em `canonical`, `og:url`, `og:image` e nos dados estruturados (`index.html`).
- Confirmar com a Dra. Paloma se os depoimentos ficam ou se entra só a nota do Google.

Site desenvolvido por Lyle.
