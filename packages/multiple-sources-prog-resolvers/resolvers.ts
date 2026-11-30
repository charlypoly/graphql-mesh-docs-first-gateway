const resolvers = {
  Book: {
    author: {
      selectionSet: /* GraphQL */ `
        {
          authorId
        }
      `,
      resolve: async (root: { authorId: string }, _args: unknown, context: any, info: unknown) => {
        return await context.Authors.Query.authors_v1_AuthorsService_GetAuthor({
          root,
          args: {
            input: {
              id: root.authorId,
            },
          },
          context,
          info,
        });
      },
    },
  },
  Store: {
    bookSells: {
      selectionSet: /* GraphQL */ `
        {
          id
        }
      `,
      resolve: async (root: { id: string }, _args: unknown, context: any, info: unknown) => {
        return await context.Stores.Query.bookSells({
          root,
          args: {
            storeId: root.id,
          },
          context,
          info,
        });
      },
    },
  },
  Sells: {
    book: {
      selectionSet: /* GraphQL */ `
        {
          bookId
        }
      `,
      resolve: async (root: { bookId: string }, _args: unknown, context: any, info: unknown) => {
        return await context.Books.Query.AppController_book({
          root,
          args: {
            id: root.bookId,
          },
          context,
          info,
        });
      },
    },
  },
};

export default resolvers;
