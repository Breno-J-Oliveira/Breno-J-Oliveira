name: WakaTime · atualizar cartão

on:
  schedule:
    - cron: "17 */6 * * *"
  workflow_dispatch:
  push:
    branches: [main]
    paths:
      - scripts/wakatime.mjs
      - .github/workflows/waka-readme.yml

permissions:
  contents: write

concurrency:
  group: profile-wakatime
  cancel-in-progress: false

jobs:
  update:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: main
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Validar gerador
        run: node --test scripts/wakatime.test.mjs
      - name: Atualizar cartão
        env:
          WAKATIME_OAUTH_TOKEN: ${{ secrets.WAKATIME_OAUTH_TOKEN || secrets.WAKATIME_API_KEY }}
        run: node scripts/wakatime.mjs
      - name: Publicar imagem
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "github-actions[bot]@users.noreply.github.com"
          git add assets/profile/wakatime.svg
          if git diff --cached --quiet; then exit 0; fi
          git commit -m "chore: atualiza estatísticas do WakaTime"
          for attempt in 1 2 3; do
            git pull --rebase origin main
            if git push origin HEAD:main; then exit 0; fi
            sleep 3
          done
          exit 1
