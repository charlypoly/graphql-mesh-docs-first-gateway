import type { GraphQLSchema } from 'graphql';
import { defineConfig as defineGatewayConfig } from '@graphql-hive/gateway';
import {
  defineConfig as defineComposeConfig,
  loadGraphQLHTTPSubgraph,
} from '@graphql-mesh/compose-cli';
import { MapperKind, mapSchema } from '@graphql-tools/utils';
import { loadOpenAPISubgraph } from '@omnigraph/openapi';
import { loadProtobufSubgraph } from '@omnigraph/protobuf';

/**
 * Hide Query.bookSells from clients without orphaning the Sells type
 * (filter-schema would mark Sells @inaccessible and drop Store.bookSells).
 */
function hideQueryBookSells(schema: GraphQLSchema): GraphQLSchema {
  return mapSchema(schema, {
    [MapperKind.ROOT_FIELD]: (fieldConfig, fieldName, typeName) => {
      if (typeName === 'Query' && fieldName === 'bookSells') {
        const extensions: any = (fieldConfig.extensions ||= {});
        const directives = { ...(extensions.directives || {}) };
        directives.inaccessible = [{}];
        extensions.directives = directives;
        fieldConfig.astNode = undefined;
      }
      return fieldConfig;
    },
  });
}

export const composeConfig = defineComposeConfig({
  subgraphs: [
    {
      sourceHandler: loadOpenAPISubgraph('Books', {
        source: 'http://localhost:3002/openapi.json',
        endpoint: 'http://localhost:3002',
      }),
    },
    {
      sourceHandler: loadProtobufSubgraph('Authors', {
        type: 'grpc',
        endpoint: 'localhost:3003',
        source: {
          file: '../authors-service/src/service.proto',
          load: {
            defaults: true,
          },
        },
      }),
    },
    {
      sourceHandler: loadGraphQLHTTPSubgraph('Stores', {
        endpoint: 'http://localhost:3004/graphql',
      }),
      transforms: [hideQueryBookSells],
    },
  ],
  additionalTypeDefs: /* GraphQL */ `
    extend type Store {
      bookSells: [Sells!]!
        @resolveTo(
          sourceName: "Stores"
          sourceTypeName: "Query"
          sourceFieldName: "bookSells"
          requiredSelectionSet: "{ id }"
          sourceArgs: { storeId: "{root.id}" }
        )
    }
    extend type Sells {
      book: Book
        @resolveTo(
          sourceName: "Books"
          sourceTypeName: "Query"
          sourceFieldName: "AppController_book"
          requiredSelectionSet: "{ bookId }"
          sourceArgs: { id: "{root.bookId}" }
        )
    }
    extend type Book {
      author: authors__v1__Author
        @resolveTo(
          sourceName: "Authors"
          sourceTypeName: "Query"
          sourceFieldName: "authors_v1_AuthorsService_GetAuthor"
          requiredSelectionSet: "{ authorId }"
          sourceArgs: { input: { id: "{root.authorId}" } }
        )
    }
  `,
});

export const gatewayConfig = defineGatewayConfig({
  transports: {
    // OpenAPI (stable loaders still emit @httpOperation / kind: rest)
    rest: import('@graphql-mesh/transport-rest'),
    // GraphQL HTTP subgraphs (Stores)
    http: import('@graphql-mesh/transport-http'),
    protobuf: import('@graphql-mesh/transport-protobuf'),
  },
});
