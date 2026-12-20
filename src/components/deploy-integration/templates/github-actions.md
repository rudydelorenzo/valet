# Using your deploy hook in GitHub Actions

## Option 1: Pre-built actions (recommended)

[Valet Actions](https://github.com/rudydelorenzo/valet-action) wrap the deploy API, so there are no curl scripts to maintain.

First, store the deploy URL as a repository secret:

1. Go to **Settings → Secrets and variables → Actions**
2. Click **New repository secret**
3. Name it `DEPLOY_WEBHOOK_URL` and paste the following value:

```url
{{{deployUrl}}}
```

### Deploy and wait

One step triggers the deploy and waits for it to finish. The workflow fails if the deploy errors or times out.

```yaml
- uses: rudydelorenzo/valet-action/deploy@v1
  with:
    deploy-url: ${{{ghSecrets}}}
```

### Trigger now, wait later

Split the deploy into two phases — trigger, do other work, then wait:

```yaml
- uses: rudydelorenzo/valet-action/trigger@v1
  id: deploy
  with:
    deploy-url: ${{{ghSecrets}}}

# ... build artifacts, tag the release ...

- uses: rudydelorenzo/valet-action/wait@v1
  with:
    status-url: ${{{ghStatusUrl}}}
```

`deploy` and `wait` accept `timeout-seconds` (default 300) and `poll-interval` (default 5). `trigger` also outputs `event-id`.

### Full workflow example

A minimal workflow that builds and deploys on push to `main`.

```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build
        run: echo "Building..."

      - uses: rudydelorenzo/valet-action/deploy@v1
        with:
          deploy-url: ${{{ghSecrets}}}
```

## Option 2: Raw curl

Prefer the raw API? Combine these two steps in a workflow shaped like the example above.

### Trigger deploy

```yaml
- name: Trigger deploy
  id: deploy
  run: |
    RESPONSE=$(curl -s -X POST "$DEPLOY_WEBHOOK_URL")
    STATUS_URL=$(echo "$RESPONSE" | jq -r '.statusUrl')
    echo "status_url=$STATUS_URL" >> "$GITHUB_OUTPUT"
```

### Wait for deploy

Poll the deploy status with exponential backoff until it succeeds or fails.

```yaml
- name: Wait for deploy
  run: |
    STATUS_URL="${{{ghStatusUrlLegacy}}}"
    DELAY=2
    MAX_RETRIES=10
    RETRIES=0
    while true; do
      STATUS=$(curl -s -H "Accept: text/plain" "$STATUS_URL")
      case "$STATUS" in
        success) echo "Deploy succeeded"; exit 0 ;;
        error)   echo "Deploy failed"; exit 1 ;;
        *)       RETRIES=$((RETRIES + 1))
                 if [ "$RETRIES" -ge "$MAX_RETRIES" ]; then
                   echo "Deploy timed out after $MAX_RETRIES retries"; exit 1
                 fi
                 echo "  $STATUS — retrying in ${DELAY}s..."; sleep "$DELAY"
                 DELAY=$((DELAY * 2 > 30 ? 30 : DELAY * 2)) ;;
      esac
    done
```
