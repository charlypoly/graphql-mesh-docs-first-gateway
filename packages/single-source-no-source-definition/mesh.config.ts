import { OperationTypeNode } from 'graphql';
import { defineConfig as defineGatewayConfig } from '@graphql-hive/gateway';
import { defineConfig as defineComposeConfig } from '@graphql-mesh/compose-cli';
import { loadJSONSchemaSubgraph } from '@omnigraph/json-schema';

export const composeConfig = defineComposeConfig({
  subgraphs: [
    {
      sourceHandler: loadJSONSchemaSubgraph('Books', {
        endpoint: 'http://localhost:3002/',
        operations: [
          {
            type: OperationTypeNode.QUERY,
            field: 'book',
            path: '/books/{args.id}',
            method: 'GET',
            responseSample: './samples/book-1.json',
            responseTypeName: 'Book',
          },
        ],
      }),
    },
  ],
});

export const gatewayConfig = defineGatewayConfig({
  transports: {
    rest: import('@graphql-mesh/transport-rest'),
  },
});
