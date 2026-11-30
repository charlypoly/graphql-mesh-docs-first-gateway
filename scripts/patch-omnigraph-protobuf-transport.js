/**
 * @omnigraph/protobuf@0.3.2 re-exports TransportDirective from @graphql-mesh/utils,
 * but the current stable utils release does not export it yet. Inline the directive
 * until a utils release ships the export (then this patch becomes a no-op).
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'node_modules', '@omnigraph', 'protobuf');
if (!fs.existsSync(root)) {
  process.exit(0);
}

const esmReplacement = `import { DirectiveLocation, GraphQLBoolean, GraphQLDirective, GraphQLList, GraphQLNonNull, GraphQLScalarType, GraphQLString } from 'graphql';
export const protobufRpcDirective = new GraphQLDirective({
    name: 'protobuf__rpc',
    locations: [DirectiveLocation.FIELD_DEFINITION, DirectiveLocation.OBJECT],
    args: {
        subgraph: {
            type: GraphQLString,
        },
        service: {
            type: GraphQLString,
        },
        method: {
            type: GraphQLString,
        },
        args: {
            type: GraphQLString,
        },
        selection: {
            type: GraphQLString,
        },
        stream: {
            type: GraphQLBoolean,
        },
        entity: {
            type: GraphQLBoolean,
        },
    },
});
const TransportOptionsScalar = new GraphQLScalarType({
    name: 'TransportOptions',
});
export const transportDirective = new GraphQLDirective({
    name: 'transport',
    isRepeatable: true,
    locations: [DirectiveLocation.SCHEMA],
    args: {
        subgraph: { type: new GraphQLNonNull(GraphQLString) },
        kind: { type: new GraphQLNonNull(GraphQLString) },
        location: { type: GraphQLString },
        headers: { type: new GraphQLList(new GraphQLList(GraphQLString)) },
        options: { type: TransportOptionsScalar },
    },
});
`;

const cjsReplacement = `"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transportDirective = exports.protobufRpcDirective = void 0;
const graphql_1 = require("graphql");
exports.protobufRpcDirective = new graphql_1.GraphQLDirective({
    name: 'protobuf__rpc',
    locations: [graphql_1.DirectiveLocation.FIELD_DEFINITION, graphql_1.DirectiveLocation.OBJECT],
    args: {
        subgraph: { type: graphql_1.GraphQLString },
        service: { type: graphql_1.GraphQLString },
        method: { type: graphql_1.GraphQLString },
        args: { type: graphql_1.GraphQLString },
        selection: { type: graphql_1.GraphQLString },
        stream: { type: graphql_1.GraphQLBoolean },
        entity: { type: graphql_1.GraphQLBoolean },
    },
});
const TransportOptionsScalar = new graphql_1.GraphQLScalarType({
    name: 'TransportOptions',
});
exports.transportDirective = new graphql_1.GraphQLDirective({
    name: 'transport',
    isRepeatable: true,
    locations: [graphql_1.DirectiveLocation.SCHEMA],
    args: {
        subgraph: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        kind: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        location: { type: graphql_1.GraphQLString },
        headers: { type: new graphql_1.GraphQLList(new graphql_1.GraphQLList(graphql_1.GraphQLString)) },
        options: { type: TransportOptionsScalar },
    },
});
`;

function patchFile(rel, needle, replacement) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) return;
  const src = fs.readFileSync(file, 'utf8');
  if (!src.includes(needle)) return;
  fs.writeFileSync(file, replacement);
  console.log(`[postinstall] patched ${rel}`);
}

patchFile(
  'dist/esm/directives.js',
  "export { TransportDirective as transportDirective } from '@graphql-mesh/utils';",
  esmReplacement,
);
patchFile('dist/cjs/directives.js', 'TransportDirective', cjsReplacement);

// Stable compose-cli still passes ctx.logger; protobuf 0.3.2 reads ctx.log.
function patchLoaderContextLog(rel) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) return;
  let src = fs.readFileSync(file, 'utf8');
  const before = src;
  src = src.replace(/ctx\.log\b/g, '(ctx.log || ctx.logger)');
  src = src.replace(/ctx\.logger\b \|\| \(ctx\.log \|\| ctx\.logger\)/g, '(ctx.log || ctx.logger)');
  if (src !== before) {
    fs.writeFileSync(file, src);
    console.log(`[postinstall] patched ${rel} (log|logger)`);
  }
}

patchLoaderContextLog('dist/esm/index.js');
patchLoaderContextLog('dist/cjs/index.js');
