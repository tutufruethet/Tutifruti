# Problemas comuns

| O que aparece | O que fazer |
|---|---|
| "precisa do Node.js 22.13" | Instalar a versão LTS em https://nodejs.org e abrir de novo |
| "O estúdio não respondeu" | Ler o fim de `estudio-das-sombras/dados/estudio.log` |
| Tela "O estúdio foi fechado" | `node estudio-das-sombras/estudio.mjs abrir`. A tela volta sozinha |
| Desconectado, "sem login" | O usuário abre um terminal, roda `claude` e entra na conta. Depois, Verificar em Ajustes |
| Desconectado, "versão antiga" | `claude update` |
| Fila parada por limite de uso | Esperar o limite voltar e retomar. Nada se perde |
| Equipe com menos de 30 configurados | Na pasta `estudio-das-sombras`: `node ferramentas/gerar-agentes.mjs` |
| Tarefa "Falhou" | Ficha da pessoa, ler o motivo, Tentar de novo |
| Entrega incerta | Só o usuário pode dizer se a mensagem saiu, olhando no canal |

Os dados ficam em `estudio-das-sombras/dados`. Não apague essa pasta. Para uma cópia, use Ajustes, Baixar cópia de segurança.
