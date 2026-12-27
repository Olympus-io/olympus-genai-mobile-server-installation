# Olympus Installation Package — Project Context

---

## What This Repo Is

The **customer-facing installation package** — no source code, just documentation and API references. This is what end-users (system administrators) receive to deploy the Olympus platform.

---

## Contents

| Item | Purpose | Location |
|------|---------|----------|
| **SETUP.md** | End-to-end installation guide | Root |
| **Postman Collection** | Complete API reference (~8,400 lines) | `postman-collection/` |
| **SKILL.md** | OpenClaw AI skill definition (42 API operations) | `openclaw/` |

---

## System Requirements (from SETUP.md)

| Resource | Minimum | Recommended |
|----------|---------|-------------|
| RAM | 16 GB | 32 GB |
| CPU | 4 vCPUs | 8 vCPUs |
| Disk | 30 GB | 50+ GB |
| Software | Docker + Docker Compose | — |

### Storage Estimates by Scale

| Scale | Files | Storage |
|-------|-------|---------|
| Small | 5,000 | 49 GB |
| Medium | 50,000 | 600 GB |
| Large | 100,000 | 1.17 TB |

---

## Quick Start (Customer Flow)

```bash
docker run -d --name olympus-setup \
  -p 8888:8888 -v /var/run/docker.sock:/var/run/docker.sock \
  -v "$HOME/olympus/app":"$HOME/olympus/app" \
  -v "$HOME/olympus/data":"$HOME/olympus/data" \
  -e HOST_PROJECT_ROOT="$HOME/olympus/app" \
  -e DOCKER_USERNAME="olympussupport" -e DOCKER_TOKEN="<pull token — see SETUP.md>" \
  olympusmobile/olympus-master-setup:latest
# Open http://<server-ip>:8888 → Complete 9-step wizard
```

> The real commands live in `website/src/installCommands.ts` (rendered by the Install page and the home page) and in `SETUP.md` / `README.md`. **Every one must pass `DOCKER_USERNAME` and `DOCKER_TOKEN`**: Olympus's images are private on Docker Hub, and an installer started without them fails the deploy on all eight `olympusmobile/*` images. `website/scripts/check-install-commands.mjs` fails the site build when a command lacks them, or when the token differs between those files (2026-12-05: the home page showed a command without them).

---

## API Categories (from SKILL.md)

| Category | Count | Operations |
|----------|-------|-----------|
| Files | 8 | Upload, download, move, rename, delete, metadata |
| Directories | 10 | Create, list, move, rename, delete, tree |
| Sharing | 12 | Share privately, enable public access, revoke |
| Comments | 8 | Add, list, delete on files/directories |
| Favorites | 3 | Add, remove, list favorites |
| GenAI | 1 | Ask questions about files/directories, get summaries |

---

## How This Repo Relates to Others

This is the **distribution package** — it references the setup app (`olympus_master_setup_app`) via Docker Hub image. When updates happen:
1. Update SETUP.md if installation steps change
2. Update Postman collection if APIs change
3. Update SKILL.md if OpenClaw API operations change

---

## Last Updated

- **Date:** 2026-03-19
- **Updated by:** Initial creation from SETUP.md and SKILL.md analysis
- **Changes:** Full project context created
