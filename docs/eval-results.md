# Step 6 results (December 21, 2026)

Chat model `gemini-3.5-flash-lite` (backup `gemini-3.1-flash-lite`), embeddings `gemini-embedding-001`.

| Check | Result |
| --- | --- |
| Search ranks the expected article first | 18 / 18 |
| Assistant cites the expected article | 18 / 18 (17 / 18 before the fix below) |
| Answers from the official pages the articles cite | 3 / 4 |
| Declines personal advice | 4 / 4 |
| No answer when off topic or not covered | 2 / 2 |
| Pages in light and dark, desktop and mobile: contrast, sideways scroll, errors | 52 / 52 |

## Do the citations match?

All 18 answers from the articles were read against the articles, by Claude rather than a person. The cited article supports the facts in each one.

One general fact in a declined question was off: it said you can start *an emergency fund* with a small amount, but the article says that about *investing*. Answers can vary between runs, so spot-check before relying on one.

## Misses fixed

- "Avalanche or snowball?" was declined as personal advice. Comparing general methods now gets an answer.
- The CFPB "Credit card key terms" link in the credit article went to the CFPB homepage. It now points to the page's new address.

## Known limits

- "What is a balance transfer fee?" gets no answer. Gemini can't open one CFPB page and doesn't find the answer in the other, although the page has it.
- Outside answers use only the .gov and .edu pages the articles cite, so many money topics (Roth IRAs, minimum wage) get "I couldn't find an answer."
- Gemini's free tier is sometimes busy. Most replies take 1 to 9 seconds, and some take over 20.
