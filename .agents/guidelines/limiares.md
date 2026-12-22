# Limiares de qualidade

Valores padrão, agnósticos de linguagem. Os módulos de stack traduzem cada métrica para a
ferramenta da linguagem e podem ajustar valores quando a linguagem exigir (com motivo). Um
projeto só altera limiares pela seção de exceções do `AGENTS.md`.

## Valores padrão

| Métrica | Limiar | Escopo | Observação |
|---|---|---|---|
| Cobertura de ramos | ≥ 80% | código alterado | Piso, não meta (TST-10) |
| Score de mutação | ≥ 70% | código alterado | Garante que os testes verificam (TST-09) |
| Complexidade ciclomática | ≤ 10 | por função | |
| Complexidade cognitiva | ≤ 15 | por função | Pega aninhamento que a ciclomática não vê |
| Tamanho de função | ≤ 40 linhas | por função | Sem contar docstring; ajustável por stack |
| Tamanho de arquivo | ≤ 400 linhas | por arquivo | |
| Parâmetros | ≤ 4 | por função | Acima disso, agrupe num objeto |
| Profundidade de aninhamento | ≤ 3 | por função | |
| Duplicação | ≤ 3% | projeto | |
| Comentário em linha | ≤ 2 linhas | por comentário | Verificado por revisão (MAN-13) |
| Avisos de linter, tipos e segurança | 0 novos | código alterado | |

## Como os limiares se aplicam

**Código alterado.** Cobertura, mutação e avisos são medidos sobre o código novo ou modificado
na entrega (cobertura de diff e mutação incremental). Assim um projeto antigo com métricas
baixas não trava toda tarefa, e a mutação continua viável em toda entrega.

**Catraca no projeto.** As métricas globais do projeto não podem piorar em relação ao estado
anterior à entrega. Elas só sobem. Em projeto novo, código alterado e projeto coincidem.

**Ao estourar um limiar**, a primeira resposta é corrigir o código (quebrar a função, escrever
o teste que falta). Pedir exceção é gatilho de desvio, nunca a primeira saída.

**Mutantes equivalentes** (que não mudam o comportamento observável) podem ser justificados
no relato em vez de mortos. Por isso o limiar de mutação não é 100%.

**Se uma métrica não puder ser medida** (ferramenta ausente, ambiente sem suporte), isso é
reportado como verificação não executada (ENT-07), nunca omitido.
