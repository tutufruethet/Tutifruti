# Conectores

Sem nada aqui, o estúdio **não envia e não publica**. O texto aprovado fica pronto para copiar e o site sai em ZIP.

Um conector é um arquivo `.mjs` nesta pasta, lido quando o estúdio abre. Comece por `exemplo.mjs.txt`: copie, troque o fim do nome para `.mjs` e complete a função `entregar`.

| Campo | O que é |
|---|---|
| `id`, `nome` | Identificação. O nome aparece no botão de aprovar |
| `tipo` | `mensagem` ou `publicacao` |
| `canais` | Para mensagem: `whatsapp`, `direct`, `email` |
| `entregar(pedido)` | Recebe `chave`, `canal`, `destino`, `remetente`, `texto` e, em publicação, `arquivos` |

## Regras

- O estúdio só chama `entregar` depois do seu clique em aprovar, para aquela versão e aquele destino.
- Devolva `{ id }` com o comprovante do provedor. Sem `id`, a entrega fica como incerta.
- Se tiver certeza de que nada saiu, lance um erro com `nao_enviado: true`. Aí dá para tentar de novo.
- Use `chave` para evitar repetição no provedor. Ela não muda se você clicar duas vezes.
- Leia senhas e tokens de variáveis de ambiente (`process.env`). Não escreva segredo no arquivo.
- Prefira a interface oficial do canal. Automatizar o WhatsApp Web ou o Instagram fora das regras deles pode bloquear a sua conta.

O empacotador não leva os seus conectores para o ZIP.
