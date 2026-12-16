# Odontoplanet – esboço do site

Site de uma página (HTML, CSS e JS puros, sem framework) do Odontoplanet, consultório de odontopediatria da Dra. Paloma de Villio em Caieiras/SP.

Publicado em: https://lyleproject.github.io/odontoplanet-esboco/

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | Todo o conteúdo e os textos |
| `css/style.css` | Visual (mobile first) e as três versões de época |
| `js/main.js` | Seletor "Prévia", carrossel, galeria e animações |
| `img/` | Fotos otimizadas (WebP com JPEG de reserva) |
| `fonts/` | Fredoka (títulos) e Nunito (texto), hospedadas no próprio site |
| `og.jpg` | Imagem que aparece ao compartilhar o link (1200x630) |

## Versões de época

A troca é automática, pela data (horário de São Paulo):

| Versão | Período | Endereço para ver a prévia |
| --- | --- | --- |
| Natal | 20/11 a 25/12 | `?tema=natal` |
| Ano Novo | 26/12 a 31/12 | `?tema=ano-novo` |
| Normal | resto do ano | `?tema=normal` |

O botão "Prévia", no canto inferior esquerdo, faz a mesma troca. As datas ficam na função `temaPorData`, no começo do `index.html`.

## Depoimentos

Para tirar o carrossel de depoimentos, troque `data-depoimentos="sim"` por `data-depoimentos="nao"` na tag `<html>` do `index.html`. No lugar entra o bloco "Nota 4,9 no Google". Para ver como fica sem mexer no código: `?depoimentos=nao`.

## WhatsApp

Todos os botões usam o número 5511943690214. A mensagem de cada botão está no próprio link (`?text=...`), no `index.html`.

## Antes da versão final

- Trocar o endereço `https://lyleproject.github.io/odontoplanet-esboco/` pelo domínio definitivo em `canonical`, `og:url`, `og:image` e nos dados estruturados (`index.html`).
- Se a Dra. Paloma enviar novas fotos, substituir os arquivos em `img/` mantendo os mesmos nomes.

Site desenvolvido por Lyle.
