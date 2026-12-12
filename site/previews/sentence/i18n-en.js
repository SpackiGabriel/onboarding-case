window.UNFOLD_T={
"ui": {
"excerpt": "Source cells for this question",
"accept": "Accept all proposed readings",
"toLight": "Light",
"toDark": "Dark",
"toLightLong": "Switch to the light theme",
"toDarkLong": "Switch to the dark theme",
"unresolvedHint": "(unresolved guess; activate to answer)",
"traceCap": "Source",
"traceIdle": "Click any underlined phrase to see the cells it comes from.",
"traceFrom": "comes from",
"traceCells": "source cells",
"emptyCell": "(empty)",
"openN": "{n} guesses wait for you.",
"allDone": "Nothing is guessed any more.",
"done": "done",
"use": "Use this reading",
"change": "Change my answer",
"reopen": "Reopen",
"reopened": "Question reopened.",
"acceptedAll": "All proposed readings accepted. The first answer is below.",
"undone": "Back to the unresolved sheet.",
"countedOnce": "counted once",
"you": "you",
"keptSay": "Kept. Simulated: nothing was sent."
},
"focus": {
"all": "Everything, evenly.",
"money": "Showing how much comes in.",
"owner": "Showing who gets paid.",
"cost": "Showing what it costs.",
"trust": "Showing what you cannot trust yet."
},
"fmt": {
"locale": "en-US",
"cur": "USD"
},
"due": {
"1": "the 1st",
"5": "the 5th",
"10": "the 10th"
},
"whitOv": {
"same": "= one person",
"two": "= two people"
},
"tok": {
"units": {
"raw": "Seven rows",
"drop": "Six units",
"keep": "Seven units"
},
"p1": " bring in ",
"amount": {
"raw": "{amount} a month",
"drop": "{amount} a month",
"keep": "{amount} a month"
},
"p2": " for ",
"owners": {
"raw": "two owners, or three",
"same": "two owners",
"two": "three owners"
},
"p3": ": ",
"okonjo": "Okonjo Holdings",
"p4": ", paid through ",
"onekey": "one key",
"p5": ", and ",
"whit": "J. Whitlock",
"p6": ", through ",
"twokeys": {
"raw": "two keys, one person or two",
"same": "two keys, one person",
"two": "two keys, two people"
},
"p7": "; the fee reads ",
"fee": {
"raw": "0,08 (a decimal comma: 0.08, or 8 percent?)",
"pct": "8 percent, {fee} a month",
"tiny": "0.08 percent, {fee} a month"
},
"p8": "; ",
"dupc": {
"raw": "A-102 sits on the sheet twice and nothing says why",
"drop": "A-102 appeared twice and now counts once",
"keep": "A-102 appears twice and counts twice"
},
"p9": "; ",
"due": {
"raw": "three rows never say when rent is due",
"1": "rent is due on {due} in every row",
"5": "rent is due on {due} in every row",
"10": "rent is due on {due} in every row"
},
"p10": "."
},
"q": {
"fee": {
"chip": "0,08",
"tag": "one value, asked alone",
"title": "Is 0,08 eight percent?",
"why": "The sheet writes numbers with a decimal comma, as many European and Brazilian sheets do, so 0,08 is 0.08. Check against the source: three cells already say 8%, four say 0,08. Read as a percentage, 0,08 would be 0.08 %, a fee a hundred times smaller than its neighbours. Proposed: 8 percent.",
"opts": [
[
"pct",
"8 percent (proposed)"
],
[
"tiny",
"0.08 percent, exactly as written"
]
],
"proposed": "pct",
"said": {
"pct": "Fee read as 8 percent.",
"tiny": "Fee read as 0.08 percent."
}
},
"dup": {
"chip": "A-102",
"tag": "one value, asked alone",
"title": "Is A-102 on the sheet twice?",
"why": "Rows 3 and 4 match in every cell: same unit, tenant, key and rent. Proposed: count it once, and keep both rows on the sheet.",
"opts": [
[
"drop",
"Count it once (proposed)"
],
[
"keep",
"Two leases: count both"
]
],
"proposed": "drop",
"said": {
"drop": "A-102 counted once.",
"keep": "A-102 counted twice."
}
},
"due": {
"chip": "due day",
"tag": "bulk: one answer for 3 rows",
"title": "Three rows have no due day.",
"why": "B-202, C-301 and C-302 are empty. A due day is safe to share, so one answer fills all three. The filled cells say 5, 05, 05 and “day 10”. Proposed: the 5th, the commonest.",
"opts": [
[
"5",
"The 5th (proposed)"
],
[
"10",
"The 10th"
],
[
"1",
"The 1st"
]
],
"proposed": "5",
"said": {
"5": "Due day set to the 5th for three rows.",
"10": "Due day set to the 10th for three rows.",
"1": "Due day set to the 1st for three rows."
}
},
"whit": {
"chip": "Whitlock",
"tag": "one value, asked alone",
"title": "J. Whitlock has two payout keys. One person or two?",
"why": "Same name; PK-9022 on two rows, PK-7310 on one. This is a warning, not a blocker: payouts split by key either way. Proposed: one person with two keys.",
"opts": [
[
"same",
"One person, two keys (proposed)"
],
[
"two",
"Two different people"
]
],
"proposed": "same",
"said": {
"same": "J. Whitlock read as one person.",
"two": "J. Whitlock read as two people."
}
}
}
};
