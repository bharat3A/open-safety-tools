![3Analytics: safety tools for AI agents](https://raw.githubusercontent.com/bharat3A/open-safety-tools/main/assets/mcp.png)

# 3Analytics safety tools for AI assistants (MCP)

A small [Model Context Protocol](https://modelcontextprotocol.io) server. It lets an AI assistant check drug safety signals, IMDRF device codes and possible adverse event text. Needs Node.js 18 or later and nothing else.

| Tool | What it does |
|---|---|
| `check_drug_signal` | PRR, ROR and IC for a drug and reaction, from live openFDA reports |
| `check_imdrf_code` | Format, annex, level and parent of an IMDRF code |
| `score_adverse_event_text` | Tiny demo classifier for adverse event text |

## Set up

```sh
git clone https://github.com/bharat3A/open-safety-tools
```

Add this to your assistant's MCP settings, with the full path to the folder you cloned:

```json
{
  "mcpServers": {
    "3analytics-safety-tools": {
      "command": "node",
      "args": ["/full/path/to/open-safety-tools/mcp/server.js"]
    }
  }
}
```

Then ask, for example: "Is there a signal for lisinopril and angioedema?"

Only `check_drug_signal` uses the internet. It sends the drug and reaction names to openFDA. Do not enter patient details.

Demo and research use only. Not validated for GxP use and not medical advice. Results need review by a qualified safety professional. openFDA does not endorse this project.

MIT, by [3Analytics](https://3analytics.com).

## More from 3Analytics

- [Safety Toolkit live demo](https://bharat3a.github.io/open-safety-tools/web/)
- [All open-source tools](https://github.com/bharat3A/open-safety-tools)
- Products: [Signal Management](https://3analytics.com/signals/), [BioMed Literature](https://3analytics.com/bio-med-literature/), [IMDRF Coding](https://3analytics.com/imdrf/) and [RegIntel](https://3analytics.com/regintel/)
- [Contact us](https://3analytics.com/contact/)

The 3Analytics name and logo belong to 3Analytics and are not covered by the MIT license.
