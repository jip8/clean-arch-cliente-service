# Cliente Service

API de cadastro de clientes com TypeScript, MongoDB, Redis e Kafka.

## Stack

Node.js 20, TypeScript, Express, MongoDB, Redis, Kafka, Docker

## Como rodar

Precisa só do Docker instalado.

```bash
# Sobe tudo
docker compose up -d

# API roda em http://localhost:3000
```

Isso sobe:
- API na porta 3000
- MongoDB na 27017
- Redis na 6379
- Kafka na 9092
- Kafka UI em http://localhost:8080

Pra parar tudo:
```bash
docker compose down
```

Pra limpar dados:
```bash
docker compose down -v
```

## Estrutura de pastas

```
src/
├── domain/          # Entidades e interfaces de repositório
├── application/     # Use cases e serviços
├── infrastructure/  # MongoDB, Redis, Kafka
├── interfaces/      # Controllers, rotas, middleware
└── config/          # Env e logger

api/
├── bruno/          # Coleção Bruno pra testar a API
└── swagger/        # Documentação OpenAPI

dist/               # Onde o código é compilado
```

## Testando a API

### Bruno

A pasta `api/bruno/` tem uma coleção pronta pra testar.

1. Abre a pasta `api/bruno/cliente-service`
2. Seleciona o ambiente "local"
3. Testa as requisições

### Swagger

Pra ver a documentação de endpoints disponíveis e como chamá-los:

```bash
docker run -d --name swagger-ui -p 8081:8080 \
  -e SWAGGER_JSON=/openapi.yaml \
  -v $(pwd)/api/swagger/openapi.yaml:/openapi.yaml \
  swaggerapi/swagger-ui
```

Acessa em http://localhost:8081

Ou cola o `api/swagger/openapi.yaml` em https://editor.swagger.io/

## Rodar localmente

```bash
# Sobe só as dependências
docker compose up mongodb redis kafka zookeeper -d

# Copia o .env.example e ajusta as variáveis se necessário
cp .env.example .env

# Instala e roda
npm install
npm run dev
```

## Testes

```bash
npm test   # Roda os testes
```

## Kafka

O sistema publica eventos quando cria/atualiza clientes. Acessa http://localhost:8080 pra ver as mensagens no Kafka UI.

## Cache

Usa Redis com padrão Cache-Aside. Consultas por ID são cacheadas por 1 hora.

## Arquitetura

Clean Architecture com 4 camadas: Domain, Application, Infrastructure e Interfaces.
