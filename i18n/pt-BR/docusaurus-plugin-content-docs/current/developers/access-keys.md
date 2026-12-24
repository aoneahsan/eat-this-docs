---
title: "Chaves de acesso para a API do Eat This"
sidebar_label: "Chaves de acesso"
description: "Crie uma chave et_pat_ para o seu script, marque o que ela pode fazer e quando expira, veja-a de novo até 10 minutos depois do login, substitua ou remova."
---

# Chaves de acesso

Uma chave de acesso deixa seu próprio script ou aplicativo usar seus dados do Eat This como você faria, e faz só o que você marcou ao criá-la. As chaves começam com `et_pat_` e são criadas em [Configurações → Outros aplicativos → Chaves de acesso](https://eatthis.aoneahsan.com/settings/other-apps).

## Criar uma chave {#making-a-key}

1. Toque em **Criar uma chave**.
2. Em **Para que ela serve?**, dê o nome do lugar onde ela vai ficar: “Tablet da cozinha”, “Script de compras”.
3. Em **O que ela pode fazer**, marque o que ela pode ler e mudar (a tabela abaixo).
4. Em **Expira depois de**, escolha 30, 90 ou 365 dias, ou **Nunca** para uma chave que só lê.
5. Toque em **Criar a chave** e copie. Enviamos um e-mail para avisar que uma chave foi criada.

Se você não entrou nos últimos 10 minutos, o Eat This pede antes que você entre de novo. Com o [login em duas etapas](./two-step-sign-in.md) ativado, ele também pede um código.

Uma chave tem esta forma: `et_pat_` seguido de 43 letras, dígitos, `-` ou `_`, depois `_` e uma verificação de 8 caracteres. Uma chave com erro de digitação é recusada antes de qualquer outra coisa.

## O que uma chave pode fazer {#what-a-key-may-do}

| Você marca | Permissão | Com ela, a chave pode |
|---|---|---|
| Favoritos: ler | `favourites:read` | listar os alimentos que você salvou |
| Favoritos: mudar | `favourites:write` | salvar um alimento |
| Remover um alimento salvo | `favourites:delete` | remover um alimento salvo |
| Horários de lembrete: ler | `reminders:read` | listar seus horários de lembrete e lê-los como eventos diários |
| Horários de lembrete: mudar | `reminders:write` | adicionar ou mudar um horário, ativar ou desativar |
| Remover um horário | `reminders:delete` | remover um horário de lembrete |
| Preferências de comida: ler | `preferences:read` | ler sua dieta, os alimentos a deixar de fora, unidades, região e horário de silêncio |
| Preferências de comida: mudar | `preferences:write` | mudá-las |
| Plano e uso: ler | `account:read` | ler seu plano, planos anteriores e as perguntas feitas em cada dia |
| Família: ler | `household:read` | ler seu plano Família e quem está nele, pelo nome que cada pessoa mostra |
| (nada a marcar) | `catalogue:read` | ler alimentos, nutrientes e sensações. Toda chave tem |

As duas marcas de **Remover** ficam desativadas até você marcar. O seu Família só tem a marca de leitura: há outras pessoas nele.

## Quando uma chave expira {#when-a-key-runs-out}

Uma chave que muda qualquer coisa expira depois de 30, 90 ou 365 dias, então uma chave esquecida para sozinha. Só uma chave que apenas lê pode ficar em **Nunca**. Cada chave da lista mostra quando expira e quando foi usada pela última vez.

## Mostrar uma chave de novo {#showing-a-key-again}

A chave aparece sozinha uma vez, quando você a cria. Depois disso, **Mostrar a chave** só funciona até 10 minutos depois de um login, e com o login em duas etapas ativado, esse login precisa ter incluído o código (um navegador lembrado não conta). Fora desses 10 minutos, o botão diz **Entre de novo para mostrar**. É assim que o Eat This sabe que a pessoa diante da tela ainda é você. Os segredos de assinatura dos webhooks e os endereços de agenda seguem a mesma regra.

## Substituir uma chave {#replacing-a-key}

Toque em **Substituir** quando outra pessoa pode ter visto a chave, ou para trocá-la de tempos em tempos. Você recebe uma chave nova com o mesmo nome e as mesmas marcas. A antiga funciona por mais 24 horas e depois para, então você tem um dia para trocar. Se a chave antiga tinha data de fim, a nova vale 90 dias; uma chave em **Nunca** continua em **Nunca**. Substituir segue a regra dos 10 minutos, como criar.

## Remover uma chave {#removing-a-key}

Toque em **Remover** e toque de novo. Tudo o que usa a chave deixa de funcionar na hora.

## Conferir uma chave {#checking-a-key}

`GET /v1/token` diz qual é a chave que você enviou e o que ela pode fazer:

```bash
curl -s https://mbznqopsynqehmpddwbr.supabase.co/functions/v1/api/v1/token \
  -H "Authorization: Bearer $EATTHIS_KEY"
```

```json
{
  "data": {
    "kind": "pat",
    "user_id": "your account id",
    "client_id": null,
    "scopes": ["catalogue:read", "favourites:read", "favourites:write"]
  }
}
```

## Como manter a chave segura {#keeping-it-safe}

Uma chave age como você. Guarde-a no seu próprio servidor ou computador, em uma variável de ambiente, e não em código que você compartilha. A API do Eat This não responde a páginas de outros sites, então uma chave nunca precisa ficar em um navegador.
