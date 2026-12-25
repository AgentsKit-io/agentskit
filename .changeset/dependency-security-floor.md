---
'@agentskit/cross-platform': patch
'@agentskit/mcp': patch
---

`@agentskit/cross-platform` moves to `cross-spawn` 7.1 (Windows command and argument injection fixes) and restores `.cmd`/`.bat` commands, which broke on Windows with that release. Batch arguments that contain line breaks are now rejected, because cmd.exe cannot escape them. `@agentskit/mcp` moves to `@modelcontextprotocol/sdk` 1.32.3.
