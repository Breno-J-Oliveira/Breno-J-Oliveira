# WakaTime no perfil

O cartão mostra o tempo de programação e as linguagens dos últimos sete dias. O GitHub Actions tenta sincronizar a cada seis horas e mantém a última imagem válida se a API falhar.

## Configuração

1. Entre no [WakaTime](https://wakatime.com/oauth) e obtenha um token OAuth pessoal com permissão `read_stats`, conforme a [documentação oficial](https://wakatime.com/developers/).
2. No repositório, abra **Settings → Secrets and variables → Actions → New repository secret**.
3. Crie o secret `WAKATIME_OAUTH_TOKEN` com o token. Se já tiver `WAKATIME_API_KEY` no repositório, o fluxo também aceita esse nome. Em ambos os casos, o valor precisa ser o token OAuth. Não coloque o token no README, em arquivos do projeto ou em mensagens.
4. Em **Actions → WakaTime · atualizar cartão → Run workflow**, execute a sincronização.

O workflow precisa de permissão para gravar no repositório. Se a execução retornar 401 ou 403, confira a validade do token e a permissão de leitura. A chave usada pelo plugin do editor serve para registrar atividade e não substitui o token OAuth de leitura.

Para executar os testes locais, use `node --test scripts/wakatime.test.mjs`. A sincronização local usa a variável de ambiente `WAKATIME_OAUTH_TOKEN`. O comando `node scripts/wakatime.mjs` atualiza somente a imagem do cartão.
