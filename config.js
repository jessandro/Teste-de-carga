// Configuração centralizada para os testes de carga
export const config = {
  // URL para teste (pode ser sobrescrita via variável de ambiente TARGET_URL)
  PDF_URL: __ENV.TARGET_URL || 'https://claseflix-api-dev-2694863a7ef7.herokuapp.com/api/certificates/68892e872843260015929ede/pdf',
  
  // Headers padrão para as requisições
  headers: {
    'Accept': 'application/pdf',
    'User-Agent': 'K6-Load-Test/1.0',
  },
  
  // Timeout para as requisições
  timeout: '30s',
  
  // Thresholds padrão
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% das requisições < 2s
    http_req_failed: ['rate<0.1'],     // Taxa de erro < 10%
    errors: ['rate<0.1'],              // Taxa de erro customizada < 10%
    download_time: ['p(95)<3000'],     // 95% dos downloads < 3s
  },
  
  // Configurações de teste
  testConfigs: {
    smoke: {
      vus: 1,
      duration: '30s',
      thresholds: {
        http_req_duration: ['p(95)<1000'],
        http_req_failed: ['rate<0.05'],
      }
    },
    
    load: {
      vus: 10,
      duration: '60s',
      thresholds: {
        http_req_duration: ['p(95)<2000'],
        http_req_failed: ['rate<0.1'],
      }
    },
    
    stress: {
      vus: 50,
      duration: '120s',
      thresholds: {
        http_req_duration: ['p(95)<5000'],
        http_req_failed: ['rate<0.2'],
      }
    },
    
    spike: {
      stages: [
        { duration: '2m', target: 5 },
        { duration: '1m', target: 50 },
        { duration: '2m', target: 5 },
        { duration: '1m', target: 100 },
        { duration: '2m', target: 5 },
        { duration: '1m', target: 0 },
      ],
      thresholds: {
        http_req_duration: ['p(95)<5000'],
        http_req_failed: ['rate<0.2'],
      }
    },
    
    soak: {
      stages: [
        { duration: '5m', target: 10 },
        { duration: '30m', target: 10 },
        { duration: '5m', target: 0 },
      ],
      thresholds: {
        http_req_duration: ['p(95)<3000'],
        http_req_failed: ['rate<0.05'],
      }
    }
  }
};

// Função para obter configuração de teste
export function getTestConfig(testType) {
  return config.testConfigs[testType] || config.testConfigs.load;
}

// Função para obter headers com User-Agent customizado
export function getHeaders(userAgent = 'K6-Load-Test/1.0') {
  return {
    ...config.headers,
    'User-Agent': userAgent,
  };
} 