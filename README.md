# AI Claim Review

Open **`index.html`** (or `aiwashingdetector.html`) for the company screening tool. It works locally without a server.

- **Screening:** choose among 500 current S&P 500 companies or 100 historical case records. Results are concise; evidence, sources and scoring details expand on demand.
- **Information:** `aiwashinginfo.html` explains the essentials and score interpretation.
- **Case library:** `aiwashingcases.html` preserves the documented historical records.
- **Advanced review:** `aiwashingreview.html` retains the optional manual evidence workflow.

The November 22, 2026 S&P 500 snapshot was reconciled against November 20 holdings. It includes public SEC metadata, annual-filing keyword matches, news discovery and eight reviewed company-source AI claims. Six companies link to historical scored cases; other companies remain unscored pending evidence assessment. Source collection is not an AI-washing verdict or a live scan on selection.

Read [collection coverage and refresh instructions](sp500-research-methodology.md), [the scoring method](aiwashing-company-methodology.md), and [the manual-review method](aiwashing-detector-methodology.md).

Run engineering checks by opening `screening-directory-tests.html`, `aiwashing-company-tests.html`, and `aiwashing-detector-tests.html`. These checks do not establish real-world detection accuracy.
