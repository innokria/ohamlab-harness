## DESKTOP HARNESS
<img width="1400" height="905" alt="image" src="https://github.com/user-attachments/assets/f43f9470-205d-41e2-9832-d380743e2ed7" />

## Native Audio Support
<img width="1389" height="894" alt="image" src="https://github.com/user-attachments/assets/fbce89c9-5da8-4d50-88f6-d32a8dda49c3" />

<div align="center">

# OhamLab Harness

**Your AI workspace. Your models. Your machine.**

A local-first AI harness for working with language models, agents, tools and skills — now with a native desktop application powered by Electron.

![Desktop](https://img.shields.io/badge/Desktop-Electron-47848F?logo=electron&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-24_LTS-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/Target-macOS%20%7C%20Windows-555555)
![Status](https://img.shields.io/badge/Status-Development-orange)

[Website](https://www.ohamlab.com) · [Source](https://github.com/innokria/ohamlab-harness/tree/feature-desktop-app) · [Releases](https://github.com/innokria/ohamlab-harness/releases) · [Issues](https://github.com/innokria/ohamlab-harness/issues)

</div>

---

## Overview

OhamLab Harness brings a configurable AI runtime and a web-based workspace together in a desktop application. Connect your preferred model provider, run models locally with Ollama, or use a compatible hosted endpoint. Inspect model interactions through the LLM and Trajectory views as you develop and troubleshoot agent workflows.

The project builds on DeepSeek Harness and extends it with OhamLab branding, integrations and desktop tooling.

## Features

| Feature | Description |
| --- | --- |
| Desktop workspace | Electron shell with a locally launched Harness backend |
| Model management | Configure providers, model IDs and credentials from Settings |
| Free model preset | OpenRouter Free with your own API key |
| Local inference | Ollama preset for running models on your machine |
| Custom endpoints | Connect compatible model APIs without changing application code |
| LLM debugging | Inspect model interactions alongside the Trajectory view |
| Skills and tools | Harness skill discovery and MCP-based tool integrations |
| Persistent workspace | Desktop data stored separately from application files |

## Screenshots

The following screenshots show existing Harness interfaces; they are not screenshots of the new desktop installer.

<details>
<summary>View Harness UI and voice integration previews</summary>

<img alt="Harness interface with voice controls" src="https://github.com/user-attachments/assets/37b2820a-cb23-4015-ad44-c93bea201036" />

<img alt="Harness model workspace" src="https://github.com/user-attachments/assets/7460b85f-da82-4703-8005-ea2b609a80cc" />

</details>

## Quick start

> Desktop packaging is under development. Signed public installers are not yet confirmed available. Use the source launcher below to try the development build.

### Requirements

- Node.js 24 LTS (recommended)
- Git and npm
- Internet access for the initial dependency installation
- macOS or Windows development environment

```bash
git clone --branch feature-desktop-app https://github.com/innokria/ohamlab-harness.git
cd ohamlab-harness
```

### macOS

```bash
bash ./ohamlab-desktop.command
```

### Windows

From Command Prompt:

```bat
ohamlab-desktop.cmd
```

The launcher installs workspace dependencies using pnpm 11.7.0, builds Harness, installs Electron dependencies and starts the desktop application. The initial launch can take several minutes.

To close the app, quit the desktop window or press `Ctrl+C` in the launching terminal.

## Connect your first model

Open **Settings → Models → Add custom provider / free model**. Choose a preset or enter your own endpoint, save the provider, then select the model in the chat composer and send a test message.

### OpenRouter Free

Create an API key at [OpenRouter](https://openrouter.ai/keys).

| Setting | Value |
| --- | --- |
| Provider ID | `ohamlab-openrouter-free` |
| API protocol | `openai-completions` |
| Base URL | `https://openrouter.ai/api/v1` |
| Model ID | `openrouter/free` |
| API key | Your OpenRouter key |

Free model availability, rate limits and terms are controlled by OpenRouter. No shared API key or automatically activated hosted model is bundled.

### Ollama — local inference

Install [Ollama](https://ollama.com/download), then download a model:

```bash
ollama pull qwen3:4b
```

Ensure Ollama is running and choose the **Ollama Local** preset.

| Setting | Value |
| --- | --- |
| Provider ID | `ohamlab-ollama` |
| API protocol | `openai-completions` |
| Base URL | `http://127.0.0.1:11434/v1` |
| Model ID | `qwen3:4b` |
| API key | `ollama` (non-secret placeholder) |

### Bring your own model

Choose the custom provider option and enter a unique provider ID, display name, supported API protocol, base URL, model ID and credentials if required. Multiple models can be registered under one provider.

See [model configuration examples](templates/model-provider/) for the `llm-pi-ai` settings schema. Merge examples into existing settings rather than replacing the entire profile. Store credentials through Settings, not in committed YAML files.

## Architecture

```mermaid
flowchart TD
    A[Electron desktop shell] --> B[Local Harness web backend]
    B --> C[Workspace and model settings]
    B --> D[Agent runtime and tools]
    B --> E[LLM and Trajectory views]
    C --> F[Model provider adapters]
    F --> G[OpenRouter]
    F --> H[Ollama]
    F --> I[Custom compatible APIs]
    D --> J[MCP and skills]
    B --> K[Persistent desktop data]
```

The desktop shell launches a Node.js backend on a dynamically assigned loopback port. Electron uses context isolation and disables renderer Node integration. The desktop launcher sets `DSH_TELEMETRY_DISABLED=1`; this is not a guarantee that external providers or tools make no network requests. Hosted inference sends requests to the selected provider.

## Build desktop installers

Run on the target operating system:

**macOS**

```bash
bash ./ohamlab-desktop.command --package
```

**Windows (Command Prompt)**

```bat
ohamlab-desktop.cmd --package
```

Build output is written to `desktop/dist/`. Electron Builder targets DMG and ZIP on macOS and a one-click NSIS installer on Windows. Packaging includes a Node runtime and deployed Harness backend.

The [desktop build workflow](.github/workflows/desktop-release.yml) supports manual runs and `desktop-v*` tags. It targets Apple Silicon, Intel macOS and Windows runners and uploads build artifacts to GitHub Actions. Publishing those artifacts as public GitHub Release assets is a separate step.

## Development

```bash
npm install -g pnpm@11.7.0
pnpm install --frozen-lockfile
pnpm run build
```

| Path | Purpose |
| --- | --- |
| `desktop/` | Electron shell, packaging and runtime preparation |
| `apps/web/` | Harness web application |
| `apps/cli/` | Harness CLI entry point |
| `packages/client/ui-settings-models/` | Model provider management |
| `packages/client/ui-llm/` | LLM debug interface |
| `templates/model-provider/` | Provider configuration examples |
| `vendor/ohamlab/` | OhamLab integrations and skills |
| `.github/workflows/desktop-release.yml` | Desktop build automation |

### Troubleshooting

- **pnpm not found:** install pnpm 11.7.0 and ensure the Node/npm binary directory is in your PATH.
- **macOS Node version mismatch:** for Homebrew Node 24, try `export PATH="/opt/homebrew/opt/node@24/bin:$PATH"` on Apple Silicon.
- **Model does not respond:** check the endpoint, model ID, credentials and provider availability. For Ollama, verify the local service is running.
- **Startup failure:** inspect `desktop.log` inside the `harness` subdirectory of Electron's application user-data directory.
- **Git hook failure:** resolve missing configuration or vendor files and run validation before releasing. Bypassing a hook does not establish build correctness.

## Roadmap

- [x] Electron desktop launcher and OhamLab branding
- [x] LLM debug view and provider configuration presets
- [x] Desktop packaging configuration and CI artifact workflow
- [ ] Complete macOS and Windows installer validation
- [ ] Signed and notarized macOS releases and Windows signing
- [ ] Public download page and automated GitHub Release publishing
- [ ] First-launch model onboarding and connection testing
- [ ] OS-native credential vault integration and automatic updates

## Contributing

Open an issue to report a bug or propose an improvement. Submit focused pull requests, include reproduction steps or tests where applicable, and keep generated files and API credentials out of commits.

## Acknowledgements and licensing

Built on DeepSeek Harness, with OhamLab extensions and open-source components including Electron and the Node.js ecosystem. Refer to the repository's license files and third-party notices for applicable terms. The desktop extension does not change upstream licensing obligations.

---

<div align="center">

**OhamLab — build with the models you choose.**

**OhamLab:** [ohamlab.com](https://ohamlab.com)
- Built on top of DeepSeekHarness , All credits goes to the DSH Team

</div>

