# Fila manual

Para quando o aplicativo está aberto, mas não consegue chamar o Claude sozinho.

1. `node estudio-das-sombras/estudio.mjs fila` lista as tarefas. Pegue uma em "Na fila" que mostre um subagente. As de "regra local" o aplicativo resolve.
2. `node estudio-das-sombras/estudio.mjs assumir <tarefa>` reserva a tarefa e devolve o pedido em JSON.
3. Chame o subagente indicado em `subagente`, com o texto de `instrucoes`. Acrescente o `esquema_da_resposta` e peça só o JSON de volta.
4. Quando ele terminar, o gancho `SubagentStop` entrega o resultado sozinho. Confira com `fila`.
5. Se a tarefa continuar em "Executando", salve o JSON em um arquivo temporário e rode `node estudio-das-sombras/estudio.mjs entregar <tarefa> <arquivo.json>`.

O aplicativo confere o formato e as regras. Se recusar, leia o motivo, corrija e entregue de novo.

No máximo três tarefas ao mesmo tempo. Pare quando só restarem decisões do usuário.
