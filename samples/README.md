# Sample legal documents

The repository includes 38 fictional documents for practising reviews without using client files. The folders describe the intended drafting quality. They do not guarantee a score.

| Folder | Files | What to test |
| --- | ---: | --- |
| [Good](generated/good/) | 10 | Whether the review avoids inventing problems |
| [Mixed](generated/mixed/) | 18 | Whether it spots specific gaps and changes |
| [Bad](generated/bad/) | 10 | Whether it highlights serious issues first |

## Try a comparison

Run this from the repository root in a host that supports classic commands.

```text
/legal compare samples/generated/mixed/contract-v1.md samples/generated/mixed/contract-v2.md
```

Alternatively, attach [version one](generated/mixed/contract-v1.md) and [version two](generated/mixed/contract-v2.md) to your assistant and ask UK Legal Skills to quote each change and explain its effect.

## Additional public documents

Use `/legal fetch-samples employment` to search for public employment examples. Results depend on source availability and your host’s network access. Downloads and their catalogue stay local under `samples/fetched/`, which this repository ignores.
