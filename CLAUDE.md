# Claude Code context — `olympus-genai-mobile-server-installation/` (customer distribution)

The **customer-facing installation package**. No source code — only documentation and API references. This is what end-users (system administrators) receive to deploy the Olympus platform. Sub-repo of `~/coding/` workspace.

## Contents

| Path | Purpose |
|------|---------|
| `SETUP.md` | End-to-end customer installation guide (system requirements, single `docker run` quick start, troubleshooting) |
| `website/` | Docusaurus source for **setup.olympus.io** — the published install docs. `website/docs/install.mdx` carries the same launch commands as `SETUP.md`; the two must move together |
| `postman-collection/*.postman_collection.json` | Complete API reference — ~8,400 lines |

## Customer install one-liner — keep consistent with `olympus_master_setup_app/`

```bash
docker run -d --name olympus-setup \
  -p 8888:8888 -v /var/run/docker.sock:/var/run/docker.sock \
  -v "$HOME/olympus/app":"$HOME/olympus/app" \
  -v "$HOME/olympus/data":"$HOME/olympus/data" \
  -e HOST_PROJECT_ROOT="$HOME/olympus/app" \
  -e DOCKER_USERNAME="olympussupport" -e DOCKER_TOKEN="<pull token — see SETUP.md>" \
  olympusmobile/olympus-master-setup:latest
# Open http://<server-ip>:8888 → 9-step wizard
```

> The real commands live in `website/src/installCommands.ts` (rendered by the Install page and the home page) and in `SETUP.md` / `README.md`. **Every one must pass `DOCKER_USERNAME` and `DOCKER_TOKEN`**: Olympus's images are private on Docker Hub, and an installer started without them fails the deploy on all eight `olympusmobile/*` images. `website/scripts/check-install-commands.mjs` fails the site build when a command lacks them, or when the token differs between those files (2026-12-05: the home page showed a command without them).

Don't update this snippet here in isolation — it must stay aligned with the wizard's expected launch command (changes to `HOST_PROJECT_ROOT`, mounts, image tag, port all start in `olympus_master_setup_app/`).

### Windows uses a different mount form — this is correct, do not "fix" it

```powershell
-v "${env:USERPROFILE}\olympus\app:/olympus/app" `
-e HOST_PROJECT_ROOT="/olympus/app" `
```

Linux/macOS mount the app dir **1:1** (`$HOME/olympus/app` → same path inside the
container), so `HOST_PROJECT_ROOT` doubles as the host path. Windows **cannot** do that: a
Linux container can't use `C:\Users\...` as a bind *destination*. So the Windows mount
translates, and `HOST_PROJECT_ROOT` is the container-side `/olympus/app`.

This asymmetry looks like a copy-paste error and has been mistaken for one. It isn't. The
setup app resolves the real host path at deploy time by inspecting its own container's
mounts (`_detect_host_project_root()` → `_generate_resolved_compose()`), so the translating
mount is fully supported. Rewriting the Windows blocks to match the Linux form would break
every Windows install.

Corollary for the setup app: `HOST_PROJECT_ROOT` is unix-shaped on *every* supported
Windows launch, so nothing may infer the launch OS from its shape. Use the host-side
`Source` of the container's own mount instead.

## When something changed elsewhere, sync here

| If this changed in another repo… | Update here |
|----------------------------------|-------------|
| Setup wizard install steps / launch command | `SETUP.md` |
| Any backend or Flask API endpoint signature | Postman collection |

## When working on… read first

| Task area | Read |
|-----------|------|
| What's in this package, system requirements, repo relationships | `.github/instructions/project-context.instructions.md` |

## This repository is public

- Never commit a real key, token, licence, password hash, private email or development address. Saved Postman answers bring them along: replace them with placeholders such as `<NVIDIA_API_KEY>`.
- `scripts/check_secrets.py` refuses them on every push. Switch it on before commits too, once per clone: `git config core.hooksPath .githooks`.
- The Docker Hub pull token in the install commands is intentional (read-only).
- The history was started again on December 16, 2026, because older commits held three provider keys. Commit ids from before that date no longer exist here.
