import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Métricas customizadas
const errorRate = new Rate('errors');
const downloadTime = new Trend('download_time');

// Configuração do teste de spike
export const options = {
  stages: [
    // Carga baixa - 2 minutos
    { duration: '2m', target: 5 },
    // Spike - 1 minuto
    { duration: '1m', target: 50 },
    // Carga baixa - 2 minutos
    { duration: '2m', target: 5 },
    // Spike - 1 minuto
    { duration: '1m', target: 100 },
    // Carga baixa - 2 minutos
    { duration: '2m', target: 5 },
    // Rampa de descida
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<5000'], // 95% das requisições devem ser menores que 5s
    http_req_failed: ['rate<0.2'],     // Taxa de erro deve ser menor que 20%
    errors: ['rate<0.2'],              // Taxa de erro customizada deve ser menor que 20%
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
      'User-Agent': 'K6-Spike-Test/1.0',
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
  });

  // Registrando métricas
  downloadTime.add(downloadDuration);

  if (response.status !== 200) {
    errorRate.add(1);
    console.log(`Erro no spike test: Status ${response.status}, Tempo: ${downloadDuration}ms`);
  } else {
    errorRate.add(0);
  }

  // Pausa mínima entre requisições durante spike
  sleep(0.1);
}