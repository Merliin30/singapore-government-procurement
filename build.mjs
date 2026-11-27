import {build} from "esbuild";
await build({entryPoints:["server.js"],outfile:"dist/server.mjs",platform:"node",format:"esm",bundle:true,
  banner:{js:'import {createRequire} from "node:module";const require=createRequire(import.meta.url);'}});
