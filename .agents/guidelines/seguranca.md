# Segurança (SEG)

Agentes reproduzem padrões inseguros comuns na internet e podem instalar pacotes que não
existem ou são maliciosos. As regras SEG-01 a SEG-04 são invioláveis.

## Segredos

- **[SEG-01] NUNCA** coloque segredos (senhas, tokens, chaves de API, strings de conexão) em
  código, testes, fixtures, logs, mensagens de erro ou commits. Use variáveis de ambiente ou
  o gerenciador de segredos do projeto, e mantenha um `.env.example` sem valores reais.
  Por quê: segredo commitado é segredo vazado, mesmo depois de apagado.
  Verificado por: scanner de segredos (CI) + revisão.

- **[SEG-02] NUNCA** leia, exiba ou edite `.env`, arquivos de credenciais ou chaves privadas,
  nem por comandos de terminal (`cat`, `grep`, etc.). Se precisar saber quais variáveis
  existem, consulte o `.env.example`.
  Por quê: o conteúdo pode acabar no contexto do agente, em logs ou em commits.
  Verificado por: permissão `deny` + revisão.

## Entrada não confiável

- **[SEG-03] SEMPRE** trate como não confiável toda entrada externa: corpo e parâmetros de
  requisição, arquivos enviados, cabeçalhos, mensagens de fila, respostas de APIs de terceiros
  e saídas de modelos de linguagem.
  Por quê: toda vulnerabilidade de injeção começa por confiar em entrada externa.
  Verificado por: análise estática de segurança + revisão.

- **[SEG-04] NUNCA** concatene entrada em SQL, comandos de shell, caminhos de arquivo, HTML ou
  expressões avaliadas. Use consultas parametrizadas, APIs que recebem argumentos em lista,
  normalização de caminhos e o escape do framework.
  Por quê: concatenação é a origem de SQL injection, command injection, path traversal e XSS.
  Verificado por: análise estática de segurança + revisão.

- **[SEG-05] NUNCA** desserialize dados não confiáveis com formatos que executam código
  (ex.: `pickle`, desserialização nativa de objetos Java) nem avalie strings como código.
  Por quê: desserialização insegura é execução remota de código.
  Verificado por: análise estática de segurança.

## Dependências

- **[SEG-06] SEMPRE** peça aprovação antes de adicionar dependência e, antes de instalar,
  confirme no registro oficial que o pacote existe com esse nome exato, é mantido e tem
  licença compatível.
  Por quê: agentes inventam nomes de pacotes, e atacantes registram esses nomes.
  Verificado por: permissão `ask` nos manifestos + auditoria de dependências.

- **[SEG-07] SEMPRE** mantenha versões fixadas e o lockfile commitado.
  Por quê: build não reprodutível pode puxar uma versão comprometida sem ninguém perceber.
  Verificado por: CI.

## Acesso e dados

- **[SEG-08] SEMPRE** verifique autorização no servidor, em cada operação, para o recurso
  específico. **NUNCA** confie em checagem feita só no cliente.
  Por quê: acesso indevido a recursos de outro usuário é uma das falhas mais comuns em APIs.
  Verificado por: testes de autorização + revisão.

- **[SEG-09] SEMPRE** aplique o menor privilégio: permissões, escopos de token, usuários de
  banco e containers com o mínimo necessário.
  Por quê: limita o estrago quando algo é comprometido.
  Verificado por: revisão.

- **[SEG-10] SEMPRE** minimize dados pessoais: colete só o necessário, não registre em logs,
  mascare em mensagens e respeite a LGPD.
  Por quê: dado que não existe não vaza.
  Verificado por: revisão.

- **[SEG-11] NUNCA** implemente criptografia própria. Use bibliotecas consolidadas; senhas
  sempre com hash adequado para senhas (Argon2, bcrypt, scrypt), nunca com hash genérico.
  Por quê: criptografia caseira falha de formas que nenhum teste detecta.
  Verificado por: análise estática de segurança + revisão.

- **[SEG-12] NUNCA** exponha detalhes internos ao usuário final (stack trace, consulta SQL,
  caminhos de servidor, versões de bibliotecas) em mensagens de erro.
  Por quê: detalhes internos são mapa para um atacante.
  Verificado por: testes + revisão.
