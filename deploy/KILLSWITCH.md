# Killswitch (suspend / restore a site)

Reversible, remote, auditable way to take a site offline — for example when an
invoice is overdue. It does **not** delete data and can be undone in seconds.

There are two modes:

| Mode | What happens | API | Reversible |
| --- | --- | --- | --- |
| `page` (default) | Every page serves a branded maintenance screen. Containers and data keep running. | `503` JSON | Yes, instantly |
| `down` | App containers are stopped. Caddy answers `502`. | `502` | Yes, `start` |

The switch itself is a marker file inside `deploy/maintenance/`:

- `prod.on` → suspends **kosmokey.es** (production)
- `test.on` → suspends **kosmokey.cloud** (pre-production)

Caddy checks for the marker on every request (`file()` matcher) and is reloaded
after a change, so no rebuild or container restart is required.

## Trigger it remotely (recommended)

### GitHub UI

1. Open the repo → **Actions** → **Killswitch (suspend / restore site)**.
2. **Run workflow**:
   - `action`: `enable` (suspend) / `disable` (restore) / `status`
   - `target`: `prod` / `test` / `both`
   - `mode`: `page` / `down`
   - `confirm`: type `SUSPEND` to suspend, `RESTORE` to restore.
3. Run. The job prints the resulting state.

### Terminal

```bash
# Suspend production with the maintenance page
gh workflow run killswitch.yml -f action=enable -f target=prod -f mode=page -f confirm=SUSPEND

# Check status
gh workflow run killswitch.yml -f action=status -f target=both -f mode=page -f confirm=-

# Restore production
gh workflow run killswitch.yml -f action=disable -f target=prod -f mode=page -f confirm=RESTORE
```

Only users with **write access** to the repository can run it. There is no
public HTTP endpoint, so there is no token to leak or brute-force.

## Trigger it directly over SSH

```bash
ssh root@179.67.214.26

/opt/kosmo-key/deploy/killswitch.sh status both
/opt/kosmo-key/deploy/killswitch.sh enable prod page
/opt/kosmo-key/deploy/killswitch.sh disable prod page

# Hard down / restore
/opt/kosmo-key/deploy/killswitch.sh enable test down
/opt/kosmo-key/deploy/killswitch.sh disable test down
```

## Verify

```bash
curl -sI https://kosmokey.es | grep -i x-kosmo-maintenance   # present while suspended
curl -s  https://kosmokey.es/api/health                       # 503 while suspended
```

## How it is wired

- `deploy/Caddyfile.prod` — `@maintApi` / `@maintPage` matchers per site.
- `deploy/maintenance/maintenance.html` — the page shown to visitors.
- `docker-compose.prod.yml` — mounts `deploy/maintenance` read-only into the
  proxy at `/etc/caddy/maintenance`.
- `deploy/killswitch.sh` — creates/removes markers and reloads Caddy.
- `.github/workflows/killswitch.yml` — authenticated remote trigger.

## Before you rely on it

- Put a **"suspension for non-payment"** clause in the contract, with notice
  terms, so the action is contractual rather than a surprise. Keep the
  maintenance page neutral (it currently says "temporary maintenance").
- Do not delete databases, uploads, or DNS records — suspension is enough, and
  destroying data turns a payment dispute into a much bigger liability.
- Restoring is always `disable`; it never requires a redeploy.
