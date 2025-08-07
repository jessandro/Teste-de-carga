import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Métricas customizadas
const errorRate = new Rate('errors');
const downloadTime = new Trend('download_time');

// Configuração do teste rápido
export const options = {
  vus: 1,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.1'],
    errors: ['rate<0.1'],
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
      'User-Agent': 'K6-Quick-Test/1.0',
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
    'response time < 2000ms': (r) => r.timings.duration < 2000,
  });

  // Registrando métricas
  downloadTime.add(downloadDuration);
  
  if (response.status !== 200) {
    errorRate.add(1);
    console.log(`❌ Erro: Status ${response.status}, Tempo: ${downloadDuration}ms`);
  } else {
    errorRate.add(0);
    console.log(`✅ Sucesso: ${response.body.length} bytes em ${downloadDuration}ms`);
  }

  // Pausa entre requisições (2-4 segundos)
  sleep(Math.random() * 2 + 2);
} 