# Exemplos de Uso com URLs Customizadas

Este arquivo contém exemplos práticos de como usar o projeto de teste de carga com diferentes URLs e cenários.

## 🎯 Cenários Comuns

### 1. Teste de API de Download de PDF
```bash
# URL original do projeto
./run-tests.sh load

# PDF de outro certificado
./run-tests.sh load https://api.exemplo.com/certificates/123456/pdf

# Usando variável de ambiente
TARGET_URL=https://minha-api.com/documents/report.pdf k6 run load-test.js
```

### 2. Teste de Download de Arquivos ZIP
```bash
# Arquivo ZIP grande
./run-tests.sh stress https://cdn.exemplo.com/downloads/software-v1.2.zip

# Relatório em ZIP
TARGET_URL=https://api.relatorios.com/export/monthly.zip npm run test:spike
```

### 3. Teste de Imagens/Media
```bash
# Imagem grande
./run-tests.sh load https://cdn.exemplo.com/images/high-res-photo.jpg

# Vídeo de demonstração
TARGET_URL=https://media.exemplo.com/videos/demo.mp4 k6 run quick-test.js
```

### 4. Teste de APIs Diferentes
```bash
# API REST
./run-tests.sh smoke https://api.exemplo.com/v1/users/export

# API GraphQL (se retornar arquivo)
TARGET_URL=https://graphql.exemplo.com/download?query=exportData npm run test:load
```

## 🔧 Configurações por Tipo de Arquivo

### Para Arquivos Grandes (>50MB)
```bash
# Aumentar timeout no código ou usar variável
TIMEOUT=60s TARGET_URL=https://exemplo.com/arquivo-grande.zip ./run-tests.sh soak
```

### Para APIs com Autenticação
Edite os arquivos de teste para adicionar headers de autenticação:

```javascript
// No arquivo load-test.js, spike-test.js, etc.
const response = http.get(PDF_URL, {
  headers: {
    'Accept': 'application/pdf',
    'Authorization': 'Bearer ' + __ENV.API_TOKEN,
    'User-Agent': 'K6-Load-Test/1.0',
  },
  timeout: '30s',
});
```

Depois execute:
```bash
API_TOKEN=seu_token_aqui TARGET_URL=https://api-protegida.com/download ./run-tests.sh load
```

## 📊 Exemplos por Indústria

### E-commerce
```bash
# Catálogo de produtos em PDF
./run-tests.sh load https://loja.exemplo.com/catalog/products.pdf

# Fatura de compra
TARGET_URL=https://loja.exemplo.com/invoices/12345.pdf npm run test:quick
```

### Educação
```bash
# Certificado de curso
./run-tests.sh spike https://plataforma.edu.com/certificates/student-123.pdf

# Material didático
TARGET_URL=https://escola.com/materials/lesson-1.pdf ./run-tests.sh soak
```

### Saúde
```bash
# Relatório médico
./run-tests.sh load https://clinica.com/reports/patient-456.pdf

# Exame laboratorial
TARGET_URL=https://lab.exemplo.com/results/exam-789.pdf npm run test:stress
```

### Financeiro
```bash
# Extrato bancário
./run-tests.sh load https://banco.com/statements/account-123.pdf

# Relatório de investimentos
TARGET_URL=https://corretora.com/reports/portfolio.pdf ./run-tests.sh spike
```

## 🚀 Execução em Lote

### Testar Múltiplas URLs Sequencialmente
Crie um script personalizado:

```bash
#!/bin/bash
# testar-multiplas-urls.sh

URLS=(
    "https://api1.exemplo.com/download/file1.pdf"
    "https://api2.exemplo.com/download/file2.zip"
    "https://api3.exemplo.com/download/file3.jpg"
)

for url in "${URLS[@]}"; do
    echo "Testando: $url"
    ./run-tests.sh quick "$url"
    sleep 10
done
```

### Comparar Performance Entre URLs
```bash
# Testar URL A
TARGET_URL=https://cdn-a.exemplo.com/file.pdf k6 run --out json=results-a.json load-test.js

# Testar URL B
TARGET_URL=https://cdn-b.exemplo.com/file.pdf k6 run --out json=results-b.json load-test.js

# Comparar resultados manualmente ou com ferramentas de análise
```

## 🔍 Debugging e Monitoramento

### Debug Detalhado
```bash
DEBUG=true TARGET_URL=https://api.problema.com/download ./run-tests.sh smoke
```

### Salvando Resultados Específicos
```bash
# Criar diretório para projeto específico
mkdir -p results/projeto-x

# Executar com saída customizada
TARGET_URL=https://projeto-x.com/api/download k6 run --out json=results/projeto-x/teste-$(date +%Y%m%d).json load-test.js
```

### Variações de Carga por URL
```bash
# Para URLs rápidas - mais usuários
TARGET_URL=https://api-rapida.com/file ./run-tests.sh stress

# Para URLs lentas - menos usuários, mais tempo
TARGET_URL=https://api-lenta.com/bigfile ./run-tests.sh soak
```

## 📝 Logs e Análise

### Capturar Logs Detalhados
```bash
# Redirecionar saída para arquivo
TARGET_URL=https://sua-api.com/download ./run-tests.sh load 2>&1 | tee logs/teste-$(date +%Y%m%d-%H%M).log
```

### Monitoramento em Tempo Real
```bash
# Em um terminal - executar teste
TARGET_URL=https://api.exemplo.com/download ./run-tests.sh load

# Em outro terminal - monitorar recursos
watch -n 1 'ps aux | grep k6'
```

## 🎛️ Configurações Avançadas

### Timeout Customizado por URL
```bash
# Para arquivos grandes
TIMEOUT=120s TARGET_URL=https://exemplo.com/arquivo-gigante.zip ./run-tests.sh load
```

### Headers Específicos por API
```bash
# API que exige User-Agent específico
USER_AGENT="MeuApp/1.0" TARGET_URL=https://api.exemplo.com/download ./run-tests.sh load
```

### Rate Limiting
```bash
# Para APIs com limite de taxa
SLEEP_TIME=5 TARGET_URL=https://api-limitada.com/download ./run-tests.sh load
```

---

💡 **Dica**: Sempre teste primeiro com `quick-test.js` ou `smoke` antes de executar testes de carga completos em URLs novas! 