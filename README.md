# Flora Jardim · SnowFlora

Floricultura fictícia do portfólio SnowDev em português brasileiro. A simulação roda inteiramente no navegador. Nenhum formulário envia dados e nenhuma compra, cobrança ou entrega é realizada.

## Experiência

- Oito composições pesquisáveis por flor, nome ou descrição. A busca ignora maiúsculas e acentos e funciona em conjunto com o filtro de ocasião.
- Tamanho clássico ou grande, três cores de laço e cartão opcional de até 180 caracteres. As fotos ilustram a composição base.
- Sacola com edição de cada presente, quantidades, remoção e total em reais. O tamanho grande acrescenta R$ 40 por unidade. A entrega é gratuita na simulação e a data única começa no dia seguinte ao da visita, no horário local.
- A sacola e os cartões ficam apenas na memória da página. O recarregamento ou a conclusão da simulação descarta os itens. Use mensagens fictícias.

## Executar

Abra `index.html` diretamente ou inicie um servidor no diretório deste projeto.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Visite [a página local](http://127.0.0.1:8765/). A aplicação usa HTML, CSS e JavaScript sem compilação ou dependências em produção. Os caminhos relativos funcionam em subdiretórios do GitHub Pages. Edite a coleção e as ocasiões em `app.js`, as cores e os estilos em `style.css` e o conteúdo institucional em `index.html`.

## Verificação

1. Em celular, abra o menu e navegue até Flores e buquês. Em computador, use a lupa. Busque `bale` e confirme o resultado Balé Rosa. Selecione Amizade, confira o estado vazio e limpe os filtros.
2. Abra Balé Rosa, marque Grande e Verde e escreva um cartão fictício. Confirme o preço de R$ 159 e adicione à sacola.
3. Aumente a quantidade para duas unidades e confira R$ 318. Edite o tamanho para Clássico e confirme R$ 238. Diminua a quantidade e verifique R$ 119.
4. Adicione outro arranjo, remova-o e confirme a preservação do cartão anterior. Teste uma data passada e a ausência de data. Ambas devem impedir a conclusão.
5. Escolha amanhã e simule o pedido. Confira a data, o valor e o esvaziamento da sacola. Teste Tab e Escape nos diálogos.

O teste automatizado opcional usa Node, Playwright Core e uma sessão Chromium de testes local com CDP. O servidor acima deve estar em execução. No Termux, use o Chromium instalado no sistema.

```sh
npm install --no-save --no-package-lock playwright-core
chromium-browser --headless --user-data-dir="$TMPDIR/flora-qa" --remote-debugging-port=9224 about:blank &
node tests/fluxo.cjs
```

Para mudar o endereço do site ou do navegador, defina `BASE_URL` ou `CDP_URL`. Encerre o navegador de testes ao concluir. Não publique dependências de teste.

## Créditos

Ícone de tulipa, selo e ícones de interface desenhados em SVG para esta demonstração. Tipografia local em WOFF2 do Google Fonts, com licenças SIL Open Font License 1.1 incluídas em [DM Sans](assets/dmsans-OFL.txt) e [Fraunces](assets/fraunces-OFL.txt).

Fotografias baixadas em WebP com recorte e redimensionamento, sob a [licença Unsplash](https://unsplash.com/license).

| Arquivo em assets | Autoria e original |
| --- | --- |
| aquarela.webp | [@rpconcierge](https://unsplash.com/photos/a-beautiful-arrangement-of-roses-and-hydrangeas-uRKznpPtZss) |
| bale.webp | [@anajlu](https://unsplash.com/photos/pink-petaled-flower-centerpiece-in-clear-glass-vase-NFj6pEUdmpY) |
| raio.webp | [@caribou15](https://unsplash.com/photos/person-holding-bouquet-of-flowers-s3AFTBZ3cnc) |
| romance.webp | [@rikonavt](https://unsplash.com/photos/pink-roses-in-close-up-photography-oEWdQsbRVZk) |
| poente.webp | [@christieckim](https://unsplash.com/photos/red-flower-arrangement-on-white-table-0IsBu45B3T8) |
| brisa.webp | [@eviefjord](https://unsplash.com/photos/white-and-purple-flower-bouquet-in-white-ceramic-vase-QrnL7ljcb18) |
| seda.webp | [@shche_](https://unsplash.com/photos/a-person-holding-a-bouquet-of-flowers-in-their-hand-hY6mzHREM8I) |
| luar.webp | [@farmsteadphoto](https://unsplash.com/photos/white-poppies-in-amber-glass-vase-V_MV68oW3FE) |
| atelie.webp | [@micheile](https://unsplash.com/photos/brown-leather-sandals-on-brown-wooden-floor-FrLEWPxNjl0) |

## Publicação automática

O fluxo em [pages.yml](.github/workflows/pages.yml) requer que a origem do GitHub Pages seja GitHub Actions. A cada envio para `main` ou execução manual, o fluxo valida os scripts e testa o site no Chrome em um subdiretório. Só depois publica o HTML, CSS, JavaScript e a pasta `assets`. Os testes e a documentação ficam fora do site. A autenticação usa as permissões temporárias do Actions.
