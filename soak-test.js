import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Métricas customizadas
const errorRate = new Rate('errors');
const downloadTime = new Trend('download_time');
const memoryUsage = new Trend('memory_usage');

// Configuração do teste de soak
export const options = {
  stages: [
    // Rampa de subida - 5 minutos
    { duration: '5m', target: 10 },
    // Carga constante por 30 minutos
    { duration: '30m', target: 10 },
    // Rampa de descida - 5 minutos
    { duration: '5m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<3000'], // 95% das requisições devem ser menores que 3s
    http_req_failed: ['rate<0.05'],    // Taxa de erro deve ser menor que 5%
    errors: ['rate<0.05'],             // Taxa de erro customizada deve ser menor que 5%
  },
};

// URL para teste (pode ser sobrescrita via variável de ambiente TARGET_URL)
const PDF_URL = __ENV.TARGET_URL || 'https://claseflix-api-dev-2694863a7ef7.herokuapp.com/api/certificates/68892e872843260015929ede/pdf';

export default function () {
  const startTime = Date.now();
  
  // Fazendo a requisição para download do PDF
  const response = http.get(PDF_URL, {
    headers: {
      'Accept': 'application/pdf',
      'User-Agent': 'K6-Soak-Test/1.0',
    },
    timeout: '30s',
  });

  const endTime = Date.now();
  const downloadDuration = endTime - startTime;

  // Verificações
  const checks = check(response, {
    'status is 200': (r) => r.status === 200,
    'content-type is pdf': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/pdf'),
    'response has body': (r) => r.body && r.body.length > 0,
    'response time < 3000ms': (r) => r.timings.duration < 3000,
  });

  // Registrando métricas
  downloadTime.add(downloadDuration);
  
  if (response.status !== 200) {
    errorRate.add(1);
    console.log(`Erro no soak test: Status ${response.status}, Tempo: ${downloadDuration}ms`);
  } else {
    errorRate.add(0);
  }

  // Pausa entre requisições (2-5 segundos para teste de soak)
  sleep(Math.random() * 3 + 2);
} 