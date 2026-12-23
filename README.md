# Biztrip: credenciais de fornecedores

Gestão das credenciais que uma agência usa para se conectar a fornecedores de viagem. Os campos de cada credencial vêm do banco: um fornecedor novo não exige mudança de código.

| | |
|---|---|
| Aplicação | https://biztrip-credenciais-delta.vercel.app |
| API | https://biztrip-api-otff.onrender.com |
| Swagger | `/api/documentation` na API |
| Usuário de teste | `teste@biztrip.com.br` / `password` |

> O usuário de teste é público. **Não cadastre credenciais reais na demonstração.**

```
React (Vercel) ── HTTPS + Bearer ── Laravel (Render, Docker) ── PostgreSQL (Neon)
```

## Rodar

### API com Docker

```bash
docker compose up --build
```

A API sobe em http://localhost:8000, com banco migrado, fornecedores e 12 credenciais fictícias. O Swagger fica em http://localhost:8000/api/documentation.

### Front

Precisa do Node 22.24 (`web/.nvmrc`).

```bash
cd web
cp .env.example .env.local
npm ci
npm run dev
```

Abra http://localhost:5173. Se a porta estiver ocupada, o Vite usa outra; avise a API, senão o CORS bloqueia: `FRONTEND_URL=http://localhost:5174 docker compose up`.

### API sem Docker

Precisa de PHP 8.3+ com `pdo_pgsql`, Composer e PostgreSQL 17 com os bancos `biztrip` e `biztrip_test` (ou `docker compose up -d db`).

```bash
cd api
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan l5-swagger:generate
php artisan serve
```

Os valores são criptografados com a `APP_KEY`. A chave do `docker-compose.yml` é diferente da gerada aqui, então não alterne os dois modos no mesmo banco: use `docker compose down -v` antes de trocar (apaga os dados locais).

## Testar

```bash
docker compose run --rm --build test   # API, em PostgreSQL (banco biztrip_test)
cd api && composer lint                # Pint e Larastan nível 6
cd web && npm test                     # Vitest e Testing Library
cd web && npm run lint && npm run build
cd web && npm run storybook            # http://localhost:6006
```

## Arquitetura

- **API:** o *Form Request* valida, a *Action* executa a transação, o *Resource* define o contrato e o *Controller* liga os três. Não há Repository nem Service genérico: o Eloquent já abstrai o banco, e só dois casos de uso têm lógica própria.
- **Front:** `features` usa `components/ui` e `lib`, nunca o contrário. `components/ui` não conhece regra de negócio.

| Decisão | Motivo |
|---|---|
| Parâmetros em tabela, não em JSON | Fornecedor novo são linhas novas; cada valor tem UUID próprio, que o PUT exige |
| `bigint` interno e UUIDv7 público | Junções compactas e ids não enumeráveis na API |
| Todos os valores criptografados; só `password` mascarado | "API Key" é do tipo `text` e também é sensível |
| Sanctum com Bearer, 8 h | O contrato pede token no formato `1\|...` |
| Token em `localStorage` | Front e API ficam em domínios diferentes. O risco de XSS é reduzido por CSP, validade curta e logout que revoga |
| Testes da API em PostgreSQL | `uuid` e `ILIKE` se comportam diferente no SQLite e esconderiam erros |
| Swagger em `app/OpenApi`, com teste | Os controllers ficam limpos, e o teste falha se uma rota ficar sem documentação |
| React Query 4 | É a versão para a qual o enunciado aponta |
| Stitches 1.2.8 fixo | Requisito do desafio. Não tem mais manutenção, então o uso fica concentrado em `components/ui` |
| Filtros e página na URL | Link compartilhável, e o botão voltar funciona |

### Comportamentos que o enunciado não detalha

- Opcional não enviado é gravado como `null`, para poder ser preenchido depois pelo PUT.
- `password` preenchido volta como `********`. No PUT, receber a máscara significa "não alterar"; no POST, ela é recusada.
- No PUT, valores omitidos não mudam. Um obrigatório não pode ser esvaziado.
- Fornecedor inativo não recebe credencial nova; as existentes continuam editáveis.
- Erros seguem o Laravel (`{message, errors}`), com a chave apontando a posição enviada: `parameters.1.value`.

## Premissas

O enunciado recebido tinha trechos ausentes. Enquanto não há resposta, valem estas premissas:

| Lacuna | Adotado |
|---|---|
| A tabela com os três fornecedores não veio | Wooba, Trend e Distribusion (aparecem nas telas), com parâmetros **inventados**, mais Hotel Prime, dos exemplos. Está tudo em `ProviderSeeder` |
| Resposta do requisito 4 | `201` com `{"data": {...}}`, igual a um item da listagem |
| Formato de `credential_values` | `{uuid, value, parameter: {uuid, title, description, input_type, required}}` |
| Style guide não veio | Tokens medidos nas telas, em `web/src/styles/stitches.config.ts` |
| `service_type` (um) e `service_types` (vários) | O fornecedor atende vários tipos; `service_type` é o principal |
| Tipos de serviço | `flight`, `hotel`, `car`, `bus` |

## Diferenças conscientes em relação às telas

1. Rótulos e "Obrigatório" mais escuros: os tons originais ficam abaixo do contraste mínimo WCAG AA.
2. Card inativo com borda cinza e o texto "Inativo", sem depender só da cor.
3. Segundo campo de busca, por fornecedor, porque a API filtra pelos dois.
4. Ícone de serviço com nome acessível e dica ao passar o mouse.
5. Confirmação ao inativar, que pode interromper uma integração.
6. Botão para mostrar ou ocultar o que foi digitado em campos de senha.
7. "Página 1 de 3 · 25 credenciais" junto da paginação.
8. Menu do usuário com "Sair".

## Limitações

- No plano gratuito, a API dorme após 15 minutos e leva cerca de um minuto para acordar. A tela avisa.
- Um `input_type` novo exige código, porque traz uma regra de validação nova.
- Um parâmetro adicionado a um fornecedor não cria linha nas credenciais que já existem.
- A busca `%termo%` não usa índice comum; com muito volume, `pg_trgm` resolveria.

**Fora do escopo:** cadastro de fornecedor pela interface, papéis e permissões, múltiplas agências e exclusão (o desafio pede inativar).

**Próximos passos:** histórico de alterações das credenciais, teste de conexão com o fornecedor, rotação da `APP_KEY` e testes de ponta a ponta.

## Publicar

A ordem é Neon → Render → Vercel → `FRONTEND_URL` → teste completo.

1. **Neon:** crie o banco e copie a conexão **direta** (sem `-pooler`), com `sslmode=require`.
2. **Render:** crie um Blueprint a partir do `render.yaml` e preencha `DB_URL`, `APP_URL` e `APP_KEY` (gere com `php artisan key:generate --show`). Não troque a chave depois: os valores gravados ficariam ilegíveis.
3. **Vercel:** importe com *Root Directory* `web`, defina `VITE_API_URL=https://<api>.onrender.com/api/v1` e troque `SUA-API` em `web/vercel.json` pelo endereço real.
4. No Render, defina `FRONTEND_URL` com a URL do Vercel, sem barra no fim.
