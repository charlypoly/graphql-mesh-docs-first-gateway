# GraphQL Mesh first-gateway examples (Mesh v2)

Companion services and Mesh Compose + Hive Gateway configs for the Mesh v2
[First Gateway](https://pr-9854.graphql-mesh-ai3.pages.dev/v2/examples/first-gateway)
walkthrough (Books REST, Authors gRPC, Stores GraphQL).

Docs (draft preview): https://pr-9854.graphql-mesh-ai3.pages.dev/v2/examples/first-gateway

Path once `/v2` ships: `/v2/examples/first-gateway`

## Setup

```sh
yarn install
```

### Build all APIs

```sh
yarn workspaces run build
```

## Examples

Each Mesh package uses `mesh.config.ts` (`composeConfig` + `gatewayConfig`),
`mesh-compose -o supergraph.graphql`, then `hive-gateway supergraph`.

`postinstall` patches `@omnigraph/protobuf` so it works with the current
stable `@graphql-mesh/utils` (TransportDirective export + `ctx.log`/`ctx.logger`).
Remove that script once a matching utils release is on npm.

### Single source (Books OpenAPI)

```sh
yarn run start-single-source
```

Gateway: http://localhost:4000

### Single source without an API definition (JSON Schema sample)

```sh
yarn run start-single-source-no-source-definition
```

### Multiple sources (Books + Authors + Stores)

```sh
yarn run start-multiple-sources
```

### Multiple sources with programmatic resolvers

```sh
yarn run start-multiple-sources-prog-resolvers
```

## Services

### Books API (OpenAPI / REST) - port 3002

- `GET /books`
- `GET /books/:id`
- `GET /categories`
- `GET /openapi.json`

### Authors API (gRPC) - port 3003

- `GetAuthor`
- `ListAuthors`

### Stores (GraphQL) - port 3004

- `stores` Query
- `bookSells(storeId: ID!)` Query
