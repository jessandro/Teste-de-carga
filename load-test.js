import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Métricas customizadas
const errorRate = new Rate('errors');
const downloadTime = new Trend('download_time');
const pdfSize = new Trend('pdf_size');

// Configuração do teste
export const options = {
  stages: [
    // Rampa de subida - 2 minutos
    { duration: '2m', target: 10 },
    // Carga constante - 5 minutos
    { duration: '5m', target: 10 },
    // Rampa de subida - 2 minutos
    { duration: '2m', target: 20 },
    // Carga constante - 5 minutos
    { duration: '5m', target: 20 },
    // Rampa de subida - 2 minutos
    { duration: '2m', target: 30 },
    // Carga constante - 5 minutos
    { duration: '5m', target: 30 },
    // Rampa de descida - 2 minutos
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% das requisições devem ser menores que 2s
    http_req_failed: ['rate<0.1'],     // Taxa de erro deve ser menor que 10%
    errors: ['rate<0.1'],              // Taxa de erro customizada deve ser menor que 10%
    download_time: ['p(95)<3000'],     // 95% dos downloads devem ser menores que 3s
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
      'User-Agent': 'K6-Load-Test/1.0',
    },
    timeout: '30s', // Timeout de 30 segundos
  });

  const endTime = Date.now();
  const downloadDuration = endTime - startTime;

  // Verificações
  const checks = check(response, {
    'status is 200': (r) => r.status === 200,
    'content-type is pdf': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/pdf'),
    'response has body': (r) => r.body && r.body.length > 0,
    'response time < 2000ms': (r) => r.timings.duration < 2000,
    'response time < 5000ms': (r) => r.timings.duration < 5000,
  });

  // Registrando métricas
  downloadTime.add(downloadDuration);
  pdfSize.add(response.body.length);
  
  if (response.status !== 200) {
    errorRate.add(1);
    console.log(`Erro na requisição: Status ${response.status}, Tempo: ${downloadDuration}ms`);
  } else {
    errorRate.add(0);
    console.log(`Download bem-sucedido: ${response.body.length} bytes em ${downloadDuration}ms`);
  }

  // Log detalhado para debugging
  if (__ENV.DEBUG) {
    console.log(`Response Status: ${response.status}`);
    console.log(`Response Headers: ${JSON.stringify(response.headers)}`);
    console.log(`Response Size: ${response.body.length} bytes`);
    console.log(`Download Time: ${downloadDuration}ms`);
    console.log(`K6 Response Time: ${response.timings.duration}ms`);
  }

  // Pausa entre requisições (1-3 segundos)
  sleep(Math.random() * 2 + 1);
} 