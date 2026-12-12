window.UNFOLD_T={
"ui": {
"excerpt": "Células de origem desta pergunta",
"accept": "Aceitar todas as leituras propostas",
"toLight": "Claro",
"toDark": "Escuro",
"toLightLong": "Mudar para o tema claro",
"toDarkLong": "Mudar para o tema escuro",
"unresolvedHint": "(palpite não resolvido; ative para responder)",
"traceCap": "Origem",
"traceIdle": "Clique em qualquer trecho sublinhado para ver de quais células ele vem.",
"traceFrom": "vem de",
"traceCells": "células de origem",
"emptyCell": "(vazio)",
"openN": "{n} palpites esperam por você.",
"allDone": "Nada mais é palpite.",
"done": "feito",
"use": "Usar esta leitura",
"change": "Mudar minha resposta",
"reopen": "Reabrir",
"reopened": "Pergunta reaberta.",
"acceptedAll": "Todas as leituras propostas aceitas. A primeira resposta está abaixo.",
"undone": "De volta à planilha sem respostas.",
"countedOnce": "contada uma vez",
"you": "você",
"keptSay": "Guardado. Simulado: nada foi enviado."
},
"focus": {
"all": "Tudo, por igual.",
"money": "Mostrando quanto entra.",
"owner": "Mostrando quem recebe.",
"cost": "Mostrando quanto custa.",
"trust": "Mostrando no que ainda não se pode confiar."
},
"fmt": {
"locale": "pt-BR",
"cur": "BRL"
},
"due": {
"1": "dia 1",
"5": "dia 5",
"10": "dia 10"
},
"whitOv": {
"same": "= uma pessoa",
"two": "= duas pessoas"
},
"tok": {
"units": {
"raw": "Sete linhas",
"drop": "Seis unidades",
"keep": "Sete unidades"
},
"p1": " rendem ",
"amount": {
"raw": "{amount} por mês",
"drop": "{amount} por mês",
"keep": "{amount} por mês"
},
"p2": " para ",
"owners": {
"raw": "dois proprietários, ou três",
"same": "dois proprietários",
"two": "três proprietários"
},
"p3": ": ",
"okonjo": "Okonjo Holdings",
"p4": ", repassado por ",
"onekey": "uma chave",
"p5": ", e ",
"whit": "J. Whitlock",
"p6": ", por ",
"twokeys": {
"raw": "duas chaves, uma pessoa ou duas",
"same": "duas chaves, uma pessoa",
"two": "duas chaves, duas pessoas"
},
"p7": "; a taxa aparece como ",
"fee": {
"raw": "0,08, que pode ou não ser 8 por cento",
"pct": "8 por cento, {fee} por mês",
"tiny": "0,08 por cento, {fee} por mês"
},
"p8": "; ",
"dupc": {
"raw": "A-102 está duas vezes na planilha e nada diz por quê",
"drop": "A-102 aparecia duas vezes e agora conta uma",
"keep": "A-102 aparece duas vezes e conta duas"
},
"p9": "; ",
"due": {
"raw": "três linhas não dizem quando o aluguel vence",
"1": "o aluguel vence no {due} em todas as linhas",
"5": "o aluguel vence no {due} em todas as linhas",
"10": "o aluguel vence no {due} em todas as linhas"
},
"p10": "."
},
"q": {
"fee": {
"chip": "0,08",
"tag": "um valor, perguntado sozinho",
"title": "0,08 significa oito por cento?",
"why": "Verificação contra a origem: três células já dizem 8%, quatro dizem 0,08. Lido como percentual, 0,08 seria 0,08 %, uma taxa cem vezes menor que as vizinhas. Proposta: 8 por cento.",
"opts": [
[
"pct",
"8 por cento (proposta)"
],
[
"tiny",
"0,08 por cento, exatamente como está"
]
],
"proposed": "pct",
"said": {
"pct": "Taxa lida como 8 por cento.",
"tiny": "Taxa lida como 0,08 por cento."
}
},
"dup": {
"chip": "A-102",
"tag": "um valor, perguntado sozinho",
"title": "A-102 está mesmo duas vezes na planilha?",
"why": "As linhas 3 e 4 são iguais em todas as células: mesma unidade, inquilino, chave e aluguel. Proposta: contar uma vez, mantendo as duas linhas na planilha.",
"opts": [
[
"drop",
"Contar uma vez (proposta)"
],
[
"keep",
"Dois contratos: contar os dois"
]
],
"proposed": "drop",
"said": {
"drop": "A-102 contada uma vez.",
"keep": "A-102 contada duas vezes."
}
},
"due": {
"chip": "vencimento",
"tag": "em lote: uma resposta para 3 linhas",
"title": "Três linhas não têm dia de vencimento.",
"why": "B-202, C-301 e C-302 estão vazias. Um dia de vencimento pode ser compartilhado com segurança, então uma resposta preenche as três. As células preenchidas dizem 5, 05, 05 e “dia 10”. Proposta: dia 5, o mais comum.",
"opts": [
[
"5",
"Dia 5 (proposta)"
],
[
"10",
"Dia 10"
],
[
"1",
"Dia 1"
]
],
"proposed": "5",
"said": {
"5": "Vencimento no dia 5 para três linhas.",
"10": "Vencimento no dia 10 para três linhas.",
"1": "Vencimento no dia 1 para três linhas."
}
},
"whit": {
"chip": "Whitlock",
"tag": "um valor, perguntado sozinho",
"title": "J. Whitlock tem duas chaves de repasse. Uma pessoa ou duas?",
"why": "Mesmo nome; PK-9022 em duas linhas, PK-7310 em uma. É um aviso, não um bloqueio: o repasse se divide por chave de qualquer forma. Proposta: uma pessoa com duas chaves.",
"opts": [
[
"same",
"Uma pessoa, duas chaves (proposta)"
],
[
"two",
"Duas pessoas diferentes"
]
],
"proposed": "same",
"said": {
"same": "J. Whitlock lido como uma pessoa.",
"two": "J. Whitlock lido como duas pessoas."
}
}
}
};
