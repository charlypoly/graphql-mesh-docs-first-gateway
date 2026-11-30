import { defineConfig as defineGatewayConfig } from '@graphql-hive/gateway';
import {
  createFilterTransform,
  createRenameTransform,
  defineConfig as defineComposeConfig,
} from '@graphql-mesh/compose-cli';
import { loadOpenAPISubgraph } from '@omnigraph/openapi';

export const composeConfig = defineComposeConfig({
  subgraphs: [
    {
      sourceHandler: loadOpenAPISubgraph('Books', {
        source: 'http://localhost:3002/openapi.json',
        endpoint: 'http://localhost:3002',
      }),
      transforms: [
        createRenameTransform({
          renames: [
            {
              from: {
                type: 'Query',
                field: 'AppController_(.*)',
              },
              to: {
                type: 'Query',
                field: '$1',
              },
              useRegExpForFields: true,
            },
          ],
        }),
        createFilterTransform({
          filters: ['Query.!book'],
        }),
        createRenameTransform({
          renames: [
            {
              from: {
                type: 'Query',
                field: 'categories',
              },
              to: {
                type: 'Query',
                field: 'booksCategories',
              },
            },
          ],
        }),
      ],
    },
  ],
});

export const gatewayConfig = defineGatewayConfig({
  transports: {
    rest: import('@graphql-mesh/transport-rest'),
  },
});
