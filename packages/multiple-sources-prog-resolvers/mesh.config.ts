import type { GraphQLSchema } from 'graphql';
import { defineConfig as defineGatewayConfig } from '@graphql-hive/gateway';
import {
  defineConfig as defineComposeConfig,
  loadGraphQLHTTPSubgraph,
} from '@graphql-mesh/compose-cli';
import { MapperKind, mapSchema } from '@graphql-tools/utils';
import { loadOpenAPISubgraph } from '@omnigraph/openapi';
import { loadProtobufSubgraph } from '@omnigraph/protobuf';
import resolvers from './resolvers';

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
    }
    extend type Sells {
      book: Book
    }
    extend type Book {
      author: authors__v1__Author
    }
  `,
});

export const gatewayConfig = defineGatewayConfig({
  transports: {
    rest: import('@graphql-mesh/transport-rest'),
    http: import('@graphql-mesh/transport-http'),
    protobuf: import('@graphql-mesh/transport-protobuf'),
  },
  additionalResolvers: resolvers,
});
