# Instalação do K6

## Métodos de Instalação

### 1. Snap (Recomendado para Ubuntu/Debian)

```bash
sudo snap install k6
```

### 2. Docker

```bash
docker pull grafana/k6
```

### 3. Instalação Manual

#### Ubuntu/Debian:
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

#### macOS:
```bash
brew install k6
```

#### Windows:
```bash
choco install k6
```

## Verificação da Instalação

Após a instalação, verifique se o K6 está funcionando:

```bash
k6 version
```

Você deve ver algo como:
```
k6 v0.47.0 (2023-12-19T10:30:00Z/v0.47.0, go1.21.5, linux/amd64)
```

## Teste Rápido

Para testar se tudo está funcionando, execute:

```bash
k6 run load-test.js
```

## Problemas Comuns

### 1. Comando não encontrado
Se o comando `k6` não for encontrado após a instalação:
- Reinicie o terminal
- Verifique se o PATH está configurado corretamente
- Para snap: `sudo snap refresh k6`

### 2. Permissões
Se houver problemas de permissão:
```bash
sudo chmod +x /usr/local/bin/k6
```

### 3. Docker (Alternativa)
Se tiver problemas com a instalação nativa, use Docker:
```bash
docker run -i --rm -v $(pwd):/app -w /app grafana/k6 run load-test.js
```

## Próximos Passos

Após a instalação bem-sucedida:

1. Execute um teste de smoke:
   ```bash
   ./run-tests.sh smoke
   ```

2. Execute o teste de carga principal:
   ```bash
   ./run-tests.sh load
   ```

3. Consulte o README.md para mais informações sobre os tipos de teste disponíveis. 