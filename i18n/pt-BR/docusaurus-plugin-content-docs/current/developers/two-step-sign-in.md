---
title: "Login em duas etapas"
description: "Ative o login em duas etapas do Eat This com um aplicativo autenticador, guarde dez códigos de recuperação, lembre o navegador por 30 dias e volte se perder o celular."
---

# Login em duas etapas

Com o login em duas etapas ativado, entrar no Eat This pede o Google e depois um código de seis dígitos de um aplicativo no seu celular, então alguém com a sua senha do Google ainda assim não consegue entrar. É opcional, existe em todos os planos e leva uns dois minutos para configurar em [Configurações → Segurança](https://eatthis.aoneahsan.com/settings/security).

## Como configurar {#setting-it-up}

1. Toque em **Configurar o login em duas etapas**.
2. Escaneie o QR code com um aplicativo autenticador: Google Authenticator, Microsoft Authenticator, 2FAS ou qualquer um que mostre códigos de seis dígitos. Não consegue escanear? Digite a chave de configuração.
3. Digite os seis dígitos que o aplicativo mostra.
4. Guarde os dez códigos de recuperação: **Copiar os dez** ou **Baixar como arquivo**, marque **Guardei estes códigos em um lugar seguro** e toque em **Concluir**. Eles só aparecem desta vez.

A partir daí, chaves, segredos de webhook e endereços de agenda pedem um código, além de um login recente, antes de aparecer de novo ([a regra dos 10 minutos](./access-keys.md#showing-a-key-again)).

Cinco códigos errados seguidos pausam os códigos por dez minutos. Se os códigos continuarem falhando, confira se a hora do seu celular está no ajuste automático.

## Códigos de recuperação {#recovery-codes}

Cada código funciona uma vez, no lugar dos seis dígitos. Em Configurações → Segurança você vê quantos dos dez restam, com um aviso quando sobram três ou menos. **Gerar novos códigos de recuperação** pede um código do seu aplicativo e substitui o conjunto inteiro: os antigos deixam de funcionar na hora. Guarde-os em um lugar que não seja o seu celular. Enviamos um e-mail sempre que um deles é usado.

## Lembrar um navegador {#remembering-a-browser}

Depois de um código, marque **Lembrar este navegador por 30 dias**, e esse navegador entra só com o Google até a data mostrada. Marque só no seu próprio celular ou computador. Os 30 dias contam a partir desse login e não aumentam com as visitas. Mostrar uma chave ou um segredo, mudar o login em duas etapas e abrir as telas de administração continuam pedindo um código.

Configurações → Segurança lista cada navegador lembrado, marca aquele em que você está e deixa você **Esquecer** um ou **Esquecer todos os navegadores**. Ao sair, o navegador de onde você sai é esquecido. Desativar o login em duas etapas esquece todos.

## Celular novo ou perdido {#a-new-phone-or-a-lost-one}

- **Você ainda tem o celular antigo:** Configurações → Segurança → **Configurar um novo celular**, digite um código do antigo e escaneie o novo código no celular novo. Seus códigos de recuperação continuam os mesmos.
- **O celular foi perdido ou restaurado:** entre com o Google, escolha **Usar um código de recuperação** e digite um dos seus dez. Você entrou, e o login em duas etapas continua ativado. Toque logo em **Configurar o novo celular**; você tem dez minutos para escanear o novo código antes de precisar de outro código de recuperação.

## Como desativar {#turning-it-off}

Configurações → Segurança → **Desativar o login em duas etapas**, depois digite um código do seu aplicativo. A partir daí, entrar pede só o Google. As contas da equipe que operam as telas de administração do Eat This não podem desativar: sem ele, essas telas ficam fechadas.

## Sem o celular e sem os códigos {#lost-both-the-phone-and-the-codes}

Escreva para [aoneahsan@gmail.com](mailto:aoneahsan@gmail.com) a partir do endereço de e-mail que a sua conta do Eat This usa. Antes de mudar qualquer coisa, o suporte confere que é você com pelo menos duas destas:

- você escreveu do e-mail da própria conta;
- você disse seu plano e o mês em que ele começou;
- você citou dois alimentos que salvou.

Depois, o suporte desativa o login em duas etapas da sua conta, o que também apaga seus códigos de recuperação e navegadores lembrados, e enviamos um e-mail para avisar. Entre com o Google e configure de novo.

O que o suporte **não pode** fazer: ver seus códigos de recuperação (guardamos só uma cópia embaralhada de cada um), ver uma chave, um segredo ou um endereço de agenda por inteiro (o suporte vê os nomes e os primeiros caracteres) ou pular as conferências acima. Cada redefinição fica registrada junto do pedido de ajuda que a originou.

## Logins recentes {#recent-sign-ins}

Configurações → Segurança também mostra as dez últimas vezes em que alguém entrou na sua conta, e como: Google, Google e um código, um navegador lembrado ou um código de recuperação. Não reconhece um deles? Toque em **Sair de todos os outros lugares** e depois ative o login em duas etapas.
