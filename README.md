[![UK Legal Skills · 48 legal skills for your AI · England and Wales · Claude Code, ChatGPT and Codex](doc-site/public/images/uk-legal-skills.jpg)](https://uklegalskills.dev/)

<p align="center">
  <a href="https://uklegalskills.dev/#install"><strong>Get the plugin</strong></a> ·
  <a href="https://uklegalskills.dev/skills/">Explore 48 skills</a> ·
  <a href="https://uklegalskills.dev/agents/">Meet the 12 agents</a> ·
  <a href="https://uklegalskills.dev/docs/">Setup guide</a> ·
  <a href="https://uklegalskills.dev/evaluations/">Test results</a>
</p>

# UK Legal Skills

Compare two drafts, find obligations buried in a contract or turn a folder of correspondence into a chronology. Each skill gives your AI a specific task, a set of checks and a format for the result.

**For England and Wales only.** Treat outputs as working drafts for solicitor review. They are not legal advice. Use sample files until you have checked your host’s privacy and retention settings.

## Install the plugin

Choose your platform on the [download page](https://uklegalskills.dev/#install). Each package includes 48 specialist skills and a menu, so your host may show 49 entries.

| Platform | Installation | Open the menu |
| --- | --- | --- |
| ChatGPT | In Plugins, choose **Add**, upload the intact ChatGPT ZIP and select **Connect**. Upload availability depends on your account. | “Use UK Legal Skills to show me the legal skills menu.” |
| Claude Code | Extract the marketplace ZIP and run the Claude commands below from the extracted folder. | `/uk-legal:legal` |
| Codex | Extract the marketplace ZIP and run the Codex commands below from the extracted folder. | `$legal` |

Keep the extracted marketplace folder in place. Run only the block for your host.

**Claude Code**

```sh
claude plugin marketplace add "$PWD"
claude plugin install uk-legal@uk-legal-skills
claude plugin details uk-legal@uk-legal-skills
```

**Codex**

```sh
codex plugin marketplace add "$PWD"
codex plugin add uk-legal@uk-legal-skills
codex plugin list --marketplace uk-legal-skills --json
```

### Releases and updates

[Latest release](https://github.com/davendra/uk-legal-skills/releases/latest) · [Claude Code and Codex marketplace](https://github.com/davendra/uk-legal-skills/releases/latest/download/uk-legal-marketplace.zip) · [ChatGPT](https://github.com/davendra/uk-legal-skills/releases/latest/download/uk-legal-chatgpt.zip) · [Standalone Claude](https://github.com/davendra/uk-legal-skills/releases/latest/download/uk-legal-claude.zip)

Download the ZIP and `SHA256SUMS.txt` from the same release. On macOS, run `shasum -a 256 uk-legal-chatgpt.zip` with your chosen filename and compare the result with its entry. Use your host’s plugin manager to update existing installations. In ChatGPT, upload the new ZIP when an update is available.

## Try a comparison

> Use UK Legal Skills to compare these clauses from the customer's perspective. Quote the change and flag anything I should check before signing.
>
> **Original** — Either party may terminate on 30 days’ written notice.<br>
> **Revised** — The supplier may terminate on 10 days’ written notice.

Check that the response picks up **both changes**. The customer loses the express right in this clause and the supplier’s notice period falls from 30 days to 10. Ask the model to flag what it cannot tell from the excerpt.

| Task | Skill | What to look for |
| --- | --- | --- |
| Understand a new document | `legal-first-read` | Key terms and questions to ask |
| Compare drafts | `legal-compare` | Changed wording and its practical effect |
| Track commitments | `legal-obligations` | Who must do what, by when |
| Prepare a handover | `legal-matter-brief` | Open issues, deadlines and next actions |

Browse the [command reference](doc-site/reference/all-commands.md) or try the [sample documents](samples/). The reference uses the classic `/legal compare` syntax. With the plugin, use `/uk-legal:legal-compare` in Claude Code or `$legal-compare` in Codex.

## How the 12 specialist roles work

Three skills divide a review into focused questions and bring the findings together. Hosts with subagents can run the roles in parallel. Other hosts can follow the same instructions in a single conversation.

| Review | Roles | Areas covered |
| --- | ---: | --- |
| [Contract](skills/legal-review/SKILL.md) | 5 | Clauses, risks, compliance, terms and recommendations |
| [Employment](skills/legal-employment/SKILL.md) | 4 | Contract, rights, discrimination and obligations |
| [Corporate](skills/legal-corporate/SKILL.md) | 3 | Compliance, documents and risk |

Read the [agent instructions](agents/) and [weighting rules](doc-site/architecture/agents.md). Check individual findings against the source even when the overall score looks good.

## Research and evaluation

The plugins work without an API key of their own. Your host provides model access. For live research, configure the optional [UK legislation](mcp-servers/uk-legislation/) and [case law](mcp-servers/caselaw/) servers separately. Verify citations, commencement and jurisdiction against the original sources.

**253 of 253 synthetic cases** passed the [fourth Sol regression run](evaluation/regression-review-v4.md) on 13 December 2026. This measures performance against a fixed set of expected findings. Independent legal review remains outstanding. Results can vary by model, prompt and host.

[Evaluation method](evaluation/README.md) · [Earlier baseline](evaluation/validation-2026-12-12.md) · [Decision checks](evaluation/decision-review.md) · [Command review](evaluation/command-review.md)

## Local use and verification

To build all three archives from source, run `python3 scripts/package_plugin.py`. Compare the files in `output/plugins/` with the generated `SHA256SUMS.txt`. For classic Claude Code commands, run `./install.sh` from this checkout.

For Codex or another host that discovers SKILL.md folders, run `python3 scripts/prepare_skills.py .agents/skills` from a project checkout. This stages the router, commands and supporting files without replacing existing skill folders. Use `$legal` or a named skill such as `$legal-obligations` on hosts that use dollar invocation. The existing Claude installer remains available.

For optional reports install `python3 -m pip install -r requirements-reports.txt` in a virtual environment. Supply explicit sources and fresh output names.

```bash
python3 scripts/legal_files.py export review.md review.pdf
python3 scripts/legal_files.py export review.md review.docx
python3 scripts/legal_files.py redline previous.md revised.md tracked.docx
python3 scripts/legal_files.py save alpha brief.md
python3 scripts/legal_files.py history alpha
python3 scripts/legal_costs.py --net 12000 20 --gross 900
```

The cost estimator accepts net amounts with a specified tax percentage and gross amounts already including any tax. It calculates spending only. Verify the rates and invoices separately.

Word revisions compare UTF-8 text. Layout, embedded objects and existing Word revisions are outside the comparison. PDF and Word reports support headings, paragraphs and simple pipe tables. Check output against the signed source. Matter snapshots are local plaintext in `.legal-matters/`. Use an approved private workspace and retention policy. A content hash detects accidental changes, without authenticating the author.

### Run the checks

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements-test.txt
npm test
```

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Skill registry](registry/skill-registry.json) · [Documentation source](doc-site/)

## Data sources and licences

- **Legislation** — [legislation.gov.uk](https://www.legislation.gov.uk) under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- **Case law** — The [Open Justice Licence](https://caselaw.nationalarchives.gov.uk/open-justice-licence) permits reuse subject to conditions including attribution, currency and publication restrictions. Computational analysis falls outside that licence. Check the [Find Case Law terms](https://caselaw.nationalarchives.gov.uk/terms-of-use) and establish the applicable permission before such processing.

Not affiliated with or endorsed by HM Government, HM Courts & Tribunals Service, or The National Archives.

## Licence

UK Legal Skills is source-available under the [Functional Source License (FSL-1.1-Apache-2.0)](LICENSE.md). See the licence for permitted uses, the Apache 2.0 conversion and commercial licensing.
