# Sistema de Apoio a Amigo Secreto (SAAS)

## Objetivo do Sistema
O **SAAS** tem como objetivo automatizar a troca de mensagens entre os participantes do amigo secreto, preservando o sigilo de suas identidades e mantendo as informações dos participantes.  
O sistema realiza o sorteio, a distribuição dos amigos secretos, além de disponibilizar demonstrativos e avisos gerais.

---

## Necessidades

- **a.** Permitir o cadastramento de participantes.  
- **b.** Permitir o sorteio automático.  
- **c.** Distribuir a notificação informando quem é o amigo secreto de cada participante.  
- **d.** Permitir a troca de mensagens entre os participantes, preservando o anonimato.  
- **e.** Permitir ao patrocinador registrar avisos gerais.  
- **f.** Permitir o cadastramento da lista de sugestões de presentes.  
- **g.** Disponibilizar a relação dos participantes.  
- **h.** Disponibilizar, após o encerramento do amigo secreto, demonstrativos contendo:
  - **i.** Total de mensagens.
  - **ii.** Ranking dos participantes que mais receberam mensagens.
  - **iii.** Ranking dos participantes que mais enviaram mensagens.
  - **iv.** Lista dos codinomes com seus respectivos participantes.
  - **v.** Lista de quem tirou quem.
- **i.** Permitir aos participantes avaliar e dar sugestões para os próximos amigos secretos.  
- **j.** Manter relação entre quem tirou quem, evitando que haja a mesma troca nos próximos quatro amigos secretos.  
  - Caso isso não seja possível, o sistema deverá apresentar uma solução alternativa.

---

## Benefícios Esperados

- **a.** Aviso imediato de novas mensagens ao participante.  
- **b.** Eliminação total do trabalho de administração da caixa de mensagens.  
- **c.** Redução em 90% do uso de papel para a troca de mensagens.

---

## Restrições

- **a.** Número máximo de participantes: **60**.

---

## Vocabulário do Negócio

- **Codinome:** Pseudônimo com o qual um participante irá se identificar ao escrever mensagens para seu amigo secreto.  
- **Destinatário:** Participante que receberá uma mensagem.  
- **Mensagem:** Texto livre a ser escrito pelos participantes.  
- **Notificação:** Mensagem enviada automaticamente pelo sistema a cada participante, divulgando o nome de seu amigo secreto.  
- **Participante:** Pessoa alocada no departamento que deverá fornecer nome e ramal.  
- **Ranking:** Lista descendente (do maior para o menor) que apresenta os participantes que mais receberam e enviaram mensagens.  
- **Sorteio:** Processo automático que define qual participante deverá entregar o presente a outro, sem permitir que o participante tire a si próprio.