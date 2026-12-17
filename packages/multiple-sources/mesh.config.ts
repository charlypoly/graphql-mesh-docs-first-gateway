import type { GraphQLSchema } from 'graphql';
import {
  addInaccessibleDirective,
  defineConfig as defineComposeConfig,
  loadGraphQLHTTPSubgraph,
} from '@graphql-mesh/compose-cli';
import { loadOpenAPISubgraph } from '@omnigraph/openapi';
import { loadProtobufSubgraph } from '@omnigraph/protobuf';

/**
 * Hide Query.bookSells from clients without orphaning the Sells type
 * (createFilterTransform would mark Sells @inaccessible and break Store.bookSells).
 */
function hideQueryBookSells(schema: GraphQLSchema): GraphQLSchema {
  const bookSells = schema.getQueryType()?.getFields().bookSells;
  if (bookSells) {
    addInaccessibleDirective(bookSells);
  }
  return schema;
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
    extend schema @link(url: "https://specs.graphql-mesh.dev/core/v0.1", import: ["@resolveTo"])

    extend type Store {
      bookSells: [Sells!]!
        @resolveTo(subgraph: "Stores", coordinate: "Query.bookSells", args: "storeId: $this.id")
    }

    extend type Sells {
      book: Book
        @resolveTo(
          subgraph: "Books"
          coordinate: "Query.AppController_book"
          args: "id: $this.bookId"
          sourceSelectionSet: "{ id title authorId }"
        )
    }

    extend type Book {
      author: authors__v1__Author
        @resolveTo(
          subgraph: "Authors"
          coordinate: "Query.authors_v1_AuthorsService_GetAuthor"
          args: """
          input: { id: $this.authorId }
          """
        )
    }
  `,
});
