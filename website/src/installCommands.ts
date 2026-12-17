/**
 * The installer start commands — the ONE copy the website renders (the Install page and the
 * home page both import these). SETUP.md and README.md carry their own copies for GitHub readers.
 *
 * Every command must pass DOCKER_USERNAME and DOCKER_TOKEN: Olympus's own images are private on
 * Docker Hub, and an installer started without them pulls every public image and then fails on
 * all eight olympusmobile/* ones ("pull access denied"). The token is a pull-only one, published
 * on purpose. scripts/check-install-commands.mjs (run before every build) fails the build when a
 * command lacks either, or when the token differs between this file, SETUP.md and README.md.
 * Rotating the token = update this file, SETUP.md and README.md together.
 */

/**
 * Linux, once, when Docker answers "permission denied … docker.sock": lets this user run
 * docker without sudo (Docker's own post-install step). Preferred over `sudo docker …`
 * in the commands: every later docker command in the docs (logs, uninstall, restart)
 * assumes plain `docker`, and Docker Desktop and rootless Docker need no sudo at all.
 */
export const DOCKER_GROUP_FIX = 'sudo usermod -aG docker $USER && newgrp docker';

/** Linux and macOS (bash): removes any earlier installer, pulls the newest one and starts it. */
export const LINUX_MAC_INSTALL = [
  "mkdir -p \"$HOME/olympus/app\" \"$HOME/olympus/data\" && \\",
  "docker rm -f olympus-setup >/dev/null 2>&1 || true && \\",
  "docker pull olympusmobile/olympus-master-setup:latest && \\",
  "docker run -d \\",
  "  --name olympus-setup \\",
  "  --restart unless-stopped \\",
  "  -p 8888:8888 \\",
  "  -v /var/run/docker.sock:/var/run/docker.sock \\",
  "  -v \"$HOME/olympus/app\":\"$HOME/olympus/app\" \\",
  "  -v \"$HOME/olympus/data\":\"$HOME/olympus/data\" \\",
  "  -e HOST_PROJECT_ROOT=\"$HOME/olympus/app\" \\",
  "  -e DOCKER_USERNAME=\"olympussupport\" \\",
  "  -e DOCKER_TOKEN=\"dckr_pat_nnZK2QRyooOHm944bKzRTKo12-w\" \\",
  "  olympusmobile/olympus-master-setup:latest >/dev/null && \\",
  "docker logs -f olympus-setup",
].join('\n');

/** Windows PowerShell — the same steps. */
export const POWERSHELL_INSTALL = [
  "New-Item -ItemType Directory -Force -Path \"$env:USERPROFILE\\olympus\\app\", \"$env:USERPROFILE\\olympus\\data\" | Out-Null; `",
  "docker rm -f olympus-setup *> $null; `",
  "docker pull olympusmobile/olympus-master-setup:latest; `",
  "docker run -d `",
  "  --name olympus-setup `",
  "  --restart unless-stopped `",
  "  -p 8888:8888 `",
  "  -v /var/run/docker.sock:/var/run/docker.sock `",
  "  -v \"${env:USERPROFILE}\\olympus\\app:/olympus/app\" `",
  "  -v \"${env:USERPROFILE}\\olympus\\data:/olympus/data\" `",
  "  -e HOST_PROJECT_ROOT=\"/olympus/app\" `",
  "  -e DOCKER_USERNAME=\"olympussupport\" `",
  "  -e DOCKER_TOKEN=\"dckr_pat_nnZK2QRyooOHm944bKzRTKo12-w\" `",
  "  olympusmobile/olympus-master-setup:latest > $null; `",
  "docker logs -f olympus-setup",
].join('\n');

/** Windows Command Prompt — the same steps. */
export const CMD_INSTALL = [
  "if not exist \"%USERPROFILE%\\olympus\\app\" mkdir \"%USERPROFILE%\\olympus\\app\"",
  "if not exist \"%USERPROFILE%\\olympus\\data\" mkdir \"%USERPROFILE%\\olympus\\data\"",
  "docker rm -f olympus-setup >nul 2>&1",
  "docker pull olympusmobile/olympus-master-setup:latest && ^",
  "docker run -d ^",
  "  --name olympus-setup ^",
  "  --restart unless-stopped ^",
  "  -p 8888:8888 ^",
  "  -v /var/run/docker.sock:/var/run/docker.sock ^",
  "  -v \"%USERPROFILE%\\olympus\\app:/olympus/app\" ^",
  "  -v \"%USERPROFILE%\\olympus\\data:/olympus/data\" ^",
  "  -e HOST_PROJECT_ROOT=\"/olympus/app\" ^",
  "  -e DOCKER_USERNAME=\"olympussupport\" ^",
  "  -e DOCKER_TOKEN=\"dckr_pat_nnZK2QRyooOHm944bKzRTKo12-w\" ^",
  "  olympusmobile/olympus-master-setup:latest >nul && ^",
  "docker logs -f olympus-setup",
].join('\n');
