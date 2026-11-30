# Run instructions

The local server uses a file-backed mock database. Postgres, Redis, and third-party accounts are not required for the demo.

## Demo accounts

Both accounts use the password `password123`.

| Role | Email | Phone |
| --- | --- | --- |
| Rider | rider@example.com | 08000000001 |
| Driver | driver@example.com | 08000000002 |

The rider starts with a balance of 50. The driver starts with a balance of 120.

## Install

Use Node.js 20.

```bash
yarn install
```

`yarn install` also generates the Prisma client.

## Dev

```bash
yarn start:dev
```

The API listens on `http://localhost:3010/api/v1`.

Log in:

```bash
curl -s -X POST http://localhost:3010/api/v1/auth/login \
  -H 'content-type: application/json' \
  -d '{"provider":"email","email":"rider@example.com","password":"password123"}'
```

Load trips (replace `TOKEN` with `accessToken` from login):

```bash
curl -s http://localhost:3010/api/v1/trips \
  -H "authorization: Bearer TOKEN"
```

Add credits:

```bash
curl -s -X POST http://localhost:3010/api/v1/payments/credits \
  -H "authorization: Bearer TOKEN" \
  -H 'content-type: application/json' \
  -d '{"amount":25}'
```

Update the profile:

```bash
curl -s -X PATCH http://localhost:3010/api/v1/auth/profile \
  -H "authorization: Bearer TOKEN" \
  -H 'content-type: application/json' \
  -d '{"first_name":"Rae"}'
```

The runtime database file is `data/mock-db.json`. It is created on first use and is not committed. Delete that file to restore the demo accounts.

## Test

```bash
yarn test
```

## Production

```bash
yarn build
yarn start:prod
```

`yarn start:prod` serves the same mock API. Set `MOCK_DB=false` only when a real Postgres database and the other services in `.env.example` are available. Copy `.env.example` to `.env` for that mode. Do not commit `.env` or `data/mock-db.json`.
