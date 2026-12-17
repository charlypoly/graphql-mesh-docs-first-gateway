<p align="center">
  <a href="https://graphql-mesh.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://graphql-mesh.dev/logo-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="https://graphql-mesh.dev/public/logo.svg" />
      <img alt="GraphQL Mesh" src="https://graphql-mesh.dev/logo.svg" height="72" />
    </picture>
  </a>
</p>

<div align="center">
  <h5>First Gateway Example</h5>
  <h6>Companion services (Books REST, Authors gRPC, Stores GraphQL) and GraphQL Mesh + Hive Gateway setup</h6>
  <a href="https://graphql-mesh.dev/v2/examples/first-gateway"><b>Go to the tutorial</b></a>
</div>

## Setup

```sh
yarn install
```

### Build all APIs

```sh
yarn workspaces run build
```

## Examples

Each Mesh package uses `mesh.config.ts` (`composeConfig`, plus `gatewayConfig` when needed),
`mesh-compose -o supergraph.graphql`, then `hive-gateway supergraph`.

Hive Gateway CLI auto-loads installed `@graphql-mesh/transport-*` packages (Connect, protobuf, HTTP).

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
