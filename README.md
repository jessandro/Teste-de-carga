# Teste de Carga com K6 - Download de PDF

Este projeto contém testes de carga para a API de download de PDF usando K6. O objetivo é mensurar o tempo de resposta e testar a capacidade da aplicação sob diferentes níveis de carga.

## URL Configurável

Por padrão, o projeto testa a seguinte URL:
```
https://claseflix-api-dev-2694863a7ef7.herokuapp.com/api/certificates/68892e872843260015929ede/pdf
```

Mas você pode facilmente alterar para qualquer URL através de:
- **Variável de ambiente** `TARGET_URL`
- **Parâmetro** no script bash
- **Edição** do arquivo `config.js`

## Pré-requisitos

- [K6](https://k6.io/docs/getting-started/installation/) instalado
- Node.js (opcional, para gerenciar scripts)

## Instalação

1. Clone este repositório
2. Instale as dependências (opcional):
   ```bash
   npm install
   ```

## Tipos de Teste

### 1. Teste de Carga Principal (`load-test.js`)

Teste com carga progressiva que simula:
- Rampa de subida gradual (10 → 20 → 30 usuários virtuais)
- Períodos de carga constante
- Rampa de descida

**Duração total:** ~26 minutos

**Executar:**
```bash
k6 run load-test.js
# ou com URL customizada:
TARGET_URL=https://sua-api.com/arquivo.pdf k6 run load-test.js
```

### 2. Teste de Smoke (`smoke-test.js`)

Teste básico para verificar se a aplicação está funcionando:
- 1 usuário virtual por 30 segundos

**Executar:**
```bash
npm run test:smoke
# ou com URL customizada:
TARGET_URL=https://sua-api.com/arquivo.pdf npm run test:smoke
```

### 3. Teste de Spike (`spike-test.js`)

Teste que simula picos repentinos de tráfego:
- Carga baixa (5 usuários)
- Spike 1 (50 usuários)
- Carga baixa (5 usuários)
- Spike 2 (100 usuários)

**Duração total:** ~9 minutos

**Executar:**
```bash
npm run test:spike
# ou com URL customizada:
TARGET_URL=https://sua-api.com/arquivo.pdf npm run test:spike
```

### 4. Teste de Soak (`soak-test.js`)

Teste de longa duração para verificar estabilidade:
- 40 minutos de teste contínuo
- Carga constante de 10 usuários

**Executar:**
```bash
npm run test:soak
# ou com URL customizada:
TARGET_URL=https://sua-api.com/arquivo.pdf npm run test:soak
```

## Scripts Disponíveis

```bash
# Teste básico
npm run test

# Teste rápido (30s)
npm run test:quick

# Teste de smoke (1 usuário, 30s)
npm run test:smoke

# Teste de carga (10 usuários, 60s)
npm run test:load

# Teste de stress (50 usuários, 120s)
npm run test:stress

# Teste de spike
npm run test:spike

# Teste de soak
npm run test:soak
```

## Métricas Coletadas

### Métricas Padrão do K6
- `http_req_duration`: Tempo de resposta das requisições
- `http_req_failed`: Taxa de falhas
- `http_reqs`: Número total de requisições
- `iterations`: Número de iterações completadas

### Métricas Customizadas
- `download_time`: Tempo de download do PDF
- `pdf_size`: Tamanho do arquivo PDF em bytes
- `errors`: Taxa de erros customizada

## Thresholds (Limites)

### Teste de Carga Principal
- 95% das requisições < 2 segundos
- Taxa de erro < 10%
- 95% dos downloads < 3 segundos

### Teste de Spike
- 95% das requisições < 5 segundos
- Taxa de erro < 20%

### Teste de Soak
- 95% das requisições < 3 segundos
- Taxa de erro < 5%

## Configurações

### Headers da Requisição
- `Accept: application/pdf`
- `User-Agent: K6-Load-Test/1.0`
- Timeout: 30 segundos

### Verificações Realizadas
- Status code 200
- Content-Type contém "application/pdf"
- Response body não está vazio
- Tempo de resposta dentro dos limites

## Usando URLs Customizadas

### Método 1: Variável de Ambiente
```bash
TARGET_URL=https://sua-api.com/download/arquivo.pdf k6 run load-test.js
TARGET_URL=https://exemplo.com/api/file.zip npm run test:load
```

### Método 2: Script Bash com Parâmetro
```bash
./run-tests.sh smoke https://sua-api.com/download/arquivo.pdf
./run-tests.sh load https://exemplo.com/api/file.zip
./run-tests.sh all https://minha-api.com/files/test.pdf
```

### Método 3: Editar config.js
Edite o arquivo `config.js` e altere a linha:
```javascript
PDF_URL: __ENV.TARGET_URL || 'https://sua-nova-url-padrao.com/arquivo.pdf',
```

## Execução com Debug

Para executar com logs detalhados:

```bash
DEBUG=true k6 run load-test.js
# ou com URL customizada:
DEBUG=true TARGET_URL=https://sua-api.com/arquivo.pdf k6 run load-test.js
```

## Análise dos Resultados

Após a execução, o K6 fornecerá um relatório detalhado incluindo:

- Resumo das métricas
- Percentis de tempo de resposta
- Taxa de erro
- Gráficos de tendência (se executado com `--out json`)

### Exemplo de Saída Esperada

```
     ✓ status is 200
     ✓ content-type is pdf
     ✓ response has body
     ✓ response time < 2000ms
     ✓ response time < 5000ms

     checks.........................: 100.00% ✓ 5000 ✗ 0
     data_received..................: 15 MB  1.0 MB/s
     data_sent......................: 1.1 MB 74 kB/s
     download_time..................: avg=1.2s    min=0.5s    med=1.1s    max=3.2s    p(90)=1.8s    p(95)=2.1s
     errors.........................: 0.00%  ✓ 0        ✗ 0
     http_req_duration..............: avg=1.2s    min=0.5s    med=1.1s    max=3.2s    p(90)=1.8s    p(95)=2.1s
     http_req_failed...............: 0.00%  ✓ 0        ✗ 0
     http_reqs......................: 5000   33.3/s
     iterations.....................: 5000   33.3/s
     pdf_size.......................: avg=3.1MB   min=3.1MB   med=3.1MB   max=3.1MB   p(90)=3.1MB   p(95)=3.1MB
```

## Troubleshooting

### Problemas Comuns

1. **Timeout de conexão**: Aumente o timeout no código
2. **Muitos erros**: Verifique se a URL está acessível
3. **Performance ruim**: Ajuste os thresholds conforme necessário

### Logs de Debug

Para habilitar logs detalhados, execute com a variável de ambiente `DEBUG=true`:

```bash
DEBUG=true k6 run load-test.js
```

## Contribuição

Para adicionar novos tipos de teste ou modificar configurações existentes:

1. Crie um novo arquivo `.js` seguindo o padrão dos existentes
2. Adicione o script correspondente no `package.json`
3. Atualize este README com as instruções

## Licença

MIT 