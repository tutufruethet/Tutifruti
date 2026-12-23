# Estúdio das Sombras

Seu escritório de IA em jogo 2D: 30 especialistas em três salas, com Claudinho dirigindo. Roda no seu computador e só nele.

## Abrir pela primeira vez

1. Instale o **Node.js LTS** em https://nodejs.org (precisa ser 22.13 ou mais novo).
2. Extraia este ZIP inteiro para uma pasta sua, por exemplo `C:\Estudio`.
3. Dê dois cliques em **Iniciar Estudio.cmd**. O navegador abre em `http://127.0.0.1:4830`.

Nada mais é instalado. No menu, comece por **Demonstração**: ela funciona sem internet e sem o Claude.

O mesmo pelo terminal, dentro da pasta extraída:

```
node estudio-das-sombras\estudio.mjs abrir
```

## Abrir de novo

Dois cliques no mesmo arquivo. Se o estúdio já estiver aberto, ele reutiliza e não repete a aba. Tudo volta como você deixou, com a fila parada até você mandar retomar.

## Ligar ao Claude Code

1. Tenha o Claude Code instalado. Abra um terminal, rode `claude` e entre na sua conta.
2. No estúdio, vá em **Ajustes** e toque em **Verificar**. O ponto fica verde quando conecta.
3. **Testar com uma chamada** confirma login e modelo. Gasta uma chamada mínima.

Os especialistas usam o modelo que você escolheu no Claude Code e gastam o limite da sua conta. Cada projeto tem teto de chamadas e, se você quiser, de valor.

Para conversar com o Diretor no terminal, abra o `claude` **dentro da pasta extraída** e diga "abrir meu escritório" ou `/claudinho-estudio`. Na primeira vez o Claude Code pergunta se você confia na pasta: sem isso a retomada automática não funciona.

## Pôr em um projeto que já existe

```
node estudio-das-sombras\estudio.mjs instalar "C:\caminho\do\projeto"
```

Ele acrescenta os 30 especialistas, a skill e os ganchos. Seus outros agentes, o `CLAUDE.md` e a configuração ficam como estão, com cópia do `settings.json` anterior.

## Só a skill

`claudinho-estudio.skill` traz só as instruções do Diretor. Ela não contém o jogo: abrir, ver a fila e retomar dependem da pasta `estudio-das-sombras` no mesmo projeto.

## Seus dados

- Ficam em `estudio-das-sombras\dados`. Não apague essa pasta.
- **Ajustes, Baixar cópia de segurança** salva tudo em um arquivo.
- Para atualizar, extraia o ZIP novo por cima. A pasta `dados` não vem no pacote, então não é trocada.
- Para trazer a campanha do jogo antigo: **Ajustes, Importar do jogo antigo**.

## O que ele não faz sozinho

Não envia mensagem e não publica site. Sem conector, o texto aprovado fica pronto para copiar e o site sai em ZIP. Para ligar um canal seu, veja `estudio-das-sombras\conectores\LEIA-ME.md`.

## Se algo não abrir

| O que aparece | O que fazer |
|---|---|
| "Falta o Node.js" ou "precisa do Node.js 22.13" | Instale a versão LTS e abra de novo |
| "Não achei os arquivos do estúdio" | Você abriu de dentro do ZIP. Extraia tudo antes |
| O Windows avisa que o arquivo veio da internet | Clique em Mais informações e em Executar assim mesmo, se confiar na origem |
| "O estúdio não respondeu" | Veja o fim de `estudio-das-sombras\dados\estudio.log` |
| Ponto vermelho ou amarelo no menu | Ajustes, Verificar. O motivo aparece ali |
| Porta 4830 ocupada | Ele usa a próxima livre e mostra o endereço |

Para fechar: **Ajustes, Fechar o estúdio**, ou `node estudio-das-sombras\estudio.mjs fechar`.

## Testar

```
cd estudio-das-sombras
npm ci
npm run teste
npm run teste:tela
```

O teste de tela usa o Chrome ou o Edge do seu computador. O que já foi testado está em `estudio-das-sombras\docs\RELATORIO-DE-TESTES.md`.
