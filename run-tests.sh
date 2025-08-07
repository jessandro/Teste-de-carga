#!/bin/bash

# Script para executar testes de carga com K6
# Uso: ./run-tests.sh [tipo_teste] [url]

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para imprimir mensagens coloridas
print_message() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================${NC}"
}

# Verificar se o K6 está instalado
check_k6() {
    if ! command -v k6 &> /dev/null; then
        print_error "K6 não está instalado. Por favor, instale o K6 primeiro."
        print_message "Instruções de instalação: https://k6.io/docs/getting-started/installation/"
        exit 1
    fi
    print_message "K6 encontrado: $(k6 version)"
}

# Função para executar teste
run_test() {
    local test_file=$1
    local test_name=$2
    local target_url=$3
    local output_file="results/${test_name}-$(date +%Y%m%d-%H%M%S).json"
    
    print_header "Executando $test_name"
    print_message "Arquivo de teste: $test_file"
    print_message "URL de destino: ${target_url:-'URL padrão'}"
    print_message "Arquivo de saída: $output_file"
    
    # Criar diretório de resultados se não existir
    mkdir -p results
    
    # Executar o teste com ou sem URL customizada
    if [ -n "$target_url" ]; then
        TARGET_URL="$target_url" k6 run --out json="$output_file" "$test_file"
    else
        k6 run --out json="$output_file" "$test_file"
    fi
    
    print_message "Teste $test_name concluído!"
    print_message "Resultados salvos em: $output_file"
}

# Função para mostrar ajuda
show_help() {
    echo "Uso: $0 [tipo_teste] [url]"
    echo ""
    echo "Tipos de teste disponíveis:"
    echo "  smoke     - Teste básico (1 usuário, 30s)"
    echo "  load      - Teste de carga (10 usuários, 60s)"
    echo "  stress    - Teste de stress (50 usuários, 120s)"
    echo "  spike     - Teste de spike (picos de tráfego)"
    echo "  soak      - Teste de soak (longa duração)"
    echo "  all       - Executar todos os testes"
    echo "  help      - Mostrar esta ajuda"
    echo ""
    echo "Parâmetros:"
    echo "  url       - URL para teste (opcional, padrão: URL do certificado)"
    echo ""
    echo "Exemplos:"
    echo "  $0 smoke"
    echo "  $0 load https://api.exemplo.com/download/arquivo.pdf"
    echo "  $0 all https://minha-api.com/files/test.pdf"
    echo ""
    echo "Variável de ambiente:"
    echo "  TARGET_URL=https://exemplo.com/api k6 run load-test.js"
}

# Função principal
main() {
    local test_type=${1:-help}
    local target_url=$2
    
    # Verificar se o K6 está instalado
    check_k6
    
    case $test_type in
        "smoke")
            run_test "quick-test.js" "smoke-test" "$target_url"
            ;;
        "load")
            run_test "load-test.js" "load-test" "$target_url"
            ;;
        "stress")
            run_test "load-test.js" "stress-test" "$target_url"
            ;;
        "spike")
            run_test "spike-test.js" "spike-test" "$target_url"
            ;;
        "soak")
            run_test "soak-test.js" "soak-test" "$target_url"
            ;;
        "all")
            print_header "Executando todos os testes"
            run_test "quick-test.js" "smoke-test" "$target_url"
            sleep 5
            run_test "load-test.js" "load-test" "$target_url"
            sleep 5
            run_test "spike-test.js" "spike-test" "$target_url"
            sleep 5
            run_test "soak-test.js" "soak-test" "$target_url"
            print_message "Todos os testes foram concluídos!"
            ;;
        "help"|*)
            show_help
            ;;
    esac
}

# Executar função principal
main "$@" 