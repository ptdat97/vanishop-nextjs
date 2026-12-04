// Sinh kiểu TypeScript từ ./api (OpenAPI 3.1) vào lib/vanishop/generated.
import openapiTS, { astToString } from "openapi-typescript";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const out = join(root, "lib/vanishop/generated");
mkdirSync(join(out, "plugins"), { recursive: true });

const banner = "// Sinh bởi `npm run api:types` từ ./api — không sửa tay.\n";
const generate = async (spec, file) => {
  // emptyObjectsUnknown: nhánh `allOf` chỉ có `required` (vd. CheckoutOrder) không thành `Record<string, never>`.
  const ast = await openapiTS(pathToFileURL(spec), { emptyObjectsUnknown: true });
  writeFileSync(file, banner + astToString(ast));
};

const { plugins } = JSON.parse(readFileSync(join(root, "api/SOURCE.json"), "utf8"));
await generate(join(root, "api/docs/api/openapi/storefront-v1.json"), join(out, "storefront.ts"));
for (const name of plugins) {
  await generate(join(root, "api/custom/plugin", name, "openapi.json"), join(out, "plugins", `${name}.ts`));
}
console.log("Đã sinh kiểu ở lib/vanishop/generated");
