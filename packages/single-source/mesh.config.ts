import {
  createFilterTransform,
  createPruneTransform,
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
          fieldRenamer: ({ typeName, fieldName }) => {
            if (typeName !== 'Query') {
              return fieldName;
            }
            const name = fieldName.startsWith('AppController_')
              ? fieldName.slice('AppController_'.length)
              : fieldName;
            return name === 'categories' ? 'booksCategories' : name;
          },
        }),
        createFilterTransform({
          rootFieldFilter: (typeName, fieldName) =>
            !(typeName === 'Query' && fieldName === 'book'),
        }),
        createPruneTransform(),
      ],
    },
  ],
});
