/**
 * Kiểm response thật của VaniShop theo hợp đồng đã đồng bộ ở ./api (OpenAPI 3.1 + JSON Schema 2020-12).
 *
 * Đây là lớp L2 trong PLAN §5: response lệch schema là bằng chứng cho một gap hợp đồng (docs/api-gaps.md).
 * Không phụ thuộc Next.js để Vitest dùng trực tiếp.
 */
import Ajv2020, { type ErrorObject, type ValidateFunction } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

type JsonObject = Record<string, unknown>;

type Operation = {
  spec: string;
  method: string;
  template: string;
  pattern: RegExp;
  responses: Record<string, unknown>;
  components: JsonObject;
  specDir: string;
};

export type ContractResult =
  | { status: "valid"; operation: string; undocumented?: string[] }
  | { status: "invalid"; operation: string; errors: string[] }
  | { status: "unvalidated"; operation: string | null; reason: string };

/** File schema của Core → tài nguyên enricher: object `extensions` gặp trong file đó kiểm theo `extension.<resource>` của plugin. */
const EXTENSION_RESOURCES: Record<string, string> = {
  "product.v1.json": "product",
  "product-card.v1.json": "product_card",
  "cart.v1.json": "cart",
  "order.v1.json": "order",
  "brand.v1.json": "brand",
  "category.v1.json": "category",
  "collection.json": "collection",
  "store.v1.json": "store",
};

type FoundExtension = { resource: string; plugin: string; data: unknown; at: string };

const METHODS = ["get", "post", "put", "patch", "delete"];

export class Contract {
  private readonly ajv: Ajv2020;
  private readonly operations: Operation[] = [];
  private readonly compiled = new Map<string, ValidateFunction>();
  /** Schema dữ liệu khối trang chủ theo loại (`components.schemas["block.<type>"]` của Core và plugin, G15): type → URL file. */
  private readonly blocks = new Map<string, string>();

  /** Schema dữ liệu `extensions` plugin công bố (G47): `<plugin id>/<resource>` → URL file. */
  private readonly extensions = new Map<string, string>();

  constructor(private readonly apiDir: string) {
    this.ajv = new Ajv2020({ allErrors: true, strict: false });
    addFormats(this.ajv);

    // Mọi schema đăng ký theo URL file: $ref tương đối giữa các file (kể cả plugin → docs/api) giải theo bố cục thư mục.
    for (const file of walk(apiDir)) {
      if (!file.endsWith(".json") || !file.includes(`${"/"}schemas${"/"}`)) continue;
      const schema = readJson(file);
      this.ajv.addSchema({ ...schema, $id: pathToFileURL(file).href });
    }

    this.addSpec(join(apiDir, "docs/api/openapi/storefront-v1.json"));
    const pluginRoot = join(apiDir, "custom/plugin");
    if (existsSync(pluginRoot)) {
      const source = join(apiDir, "SOURCE.json");
      const ids = (existsSync(source) ? (readJson(source).plugin_ids ?? {}) : {}) as Record<string, string>;
      for (const name of readdirSync(pluginRoot).sort()) {
        const spec = join(pluginRoot, name, "openapi.json");
        if (existsSync(spec)) this.addSpec(spec, ids[name]);
      }
    }
  }

  /** Tìm thao tác theo method + đường dẫn đầy đủ (vd. `/api/storefront/v1/carts/01J…`). */
  match(method: string, pathname: string): Operation | null {
    const lower = method.toLowerCase();
    return this.operations.find((op) => op.method === lower && op.pattern.test(pathname)) ?? null;
  }

  validate(method: string, pathname: string, status: number, body: unknown): ContractResult {
    const operation = this.match(method, pathname);
    if (!operation) {
      return { status: "unvalidated", operation: null, reason: `${method.toUpperCase()} ${pathname} không có trong OpenAPI` };
    }
    const label = `${method.toUpperCase()} ${operation.template}`;
    const response = operation.responses[String(status)] ?? operation.responses[`${String(status)[0]}XX`] ?? operation.responses.default;
    if (!response) {
      return { status: "invalid", operation: label, errors: [`mã ${status} không được khai báo trong OpenAPI`] };
    }

    const resolved = this.resolveResponse(operation, response);
    if (resolved === null) {
      // Response khai báo không có thân (vd. 204): thân rỗng là đúng.
      return body === undefined || body === null || body === ""
        ? { status: "valid", operation: label }
        : { status: "invalid", operation: label, errors: [`mã ${status} không khai báo thân response`] };
    }
    if (resolved === undefined) {
      return { status: "unvalidated", operation: label, reason: `không giải được schema cho mã ${status}` };
    }

    const validator = this.validator(resolved.key, resolved.schema);
    if (!validator(body)) return { status: "invalid", operation: label, errors: formatErrors(validator.errors) };
    const extensions: FoundExtension[] = [];
    const undocumented = this.undocumented(resolved.schema, body, extensions);
    const extensionErrors: string[] = [];
    for (const { resource, plugin, data, at } of extensions) {
      const file = this.extensions.get(`${plugin}/${resource}`);
      if (!file) {
        undocumented.push(at);
        continue;
      }
      const schema = { $ref: file };
      const check = this.validator(file, schema);
      if (!check(data)) extensionErrors.push(...formatErrors(check.errors).map((error) => `${at}${error}`));
      else undocumented.push(...this.undocumented(schema, data).map((path) => `${at}${path.slice(1)}`));
    }
    if (extensionErrors.length) return { status: "invalid", operation: label, errors: extensionErrors };
    if (operation.template.endsWith("/pages/home") && status === 200) {
      // Khối plugin đi nhánh mặc định của home.json; kiểm `data` theo schema loại khối mà plugin công bố.
      const errors: string[] = [];
      for (const [index, block] of homeBlocks(body).entries()) {
        const file = this.blocks.get(block.type);
        if (!file) continue;
        const schema = { $ref: file };
        const check = this.validator(file, schema);
        if (!check(block.data)) errors.push(...formatErrors(check.errors).map((error) => `$.data[${index}](${block.type}).data${error}`));
        else
          undocumented.push(...this.undocumented(schema, block.data).map((path) => `$.data[${index}](${block.type}).data${path.slice(1)}`));
      }
      if (errors.length) return { status: "invalid", operation: label, errors };
    }
    return undocumented.length ? { status: "valid", operation: label, undocumented } : { status: "valid", operation: label };
  }

  /** URL file schema của loại khối trang chủ; undefined khi không có spec nào công bố. */
  blockSchema(type: string): string | undefined {
    return this.blocks.get(type);
  }

  /** URL file schema dữ liệu plugin thêm vào tài nguyên; undefined khi plugin không công bố. */
  extensionSchema(plugin: string, resource: string): string | undefined {
    return this.extensions.get(`${plugin}/${resource}`);
  }

  /**
   * Trường có trong response mà schema không mô tả (schema mặc định cho phép trường thừa nên Ajv không báo).
   * Map (`additionalProperties` là schema) không tính. Trả đường dẫn dạng `$.data.breadcrumb`, mảng gộp thành `[]`.
   * `extensions` (nếu truyền) nhận dữ liệu plugin gặp trên đường đi để kiểm theo schema của plugin.
   */
  undocumented(schema: JsonObject, data: unknown, extensions?: FoundExtension[]): string[] {
    const found = new Set<string>();
    const walk = (node: JsonObject | undefined, base: string, value: unknown, at: string, depth: number): void => {
      if (!node || depth > 40 || value === null || typeof value !== "object") return;
      if (typeof node.$ref === "string") {
        const target = new URL(node.$ref, base).href;
        const resolved = this.ajv.getSchema(target)?.schema as JsonObject | undefined;
        walk(resolved, target, value, at, depth + 1);
        return;
      }
      for (const part of (node.allOf ?? []) as JsonObject[]) walk(part, base, value, at, depth + 1);
      if (Array.isArray(value)) {
        const items = node.items as JsonObject | undefined;
        for (const item of value) walk(items, base, item, `${at}[]`, depth + 1);
        return;
      }
      const properties = (node.properties ?? {}) as Record<string, JsonObject>;
      const extra = node.additionalProperties;
      const resource = EXTENSION_RESOURCES[base.slice(base.lastIndexOf("/") + 1)];
      for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        // `variants[].extensions` đến từ VariantFieldProvider, không phải enricher.
        if (key === "extensions" && resource && extensions && !at.endsWith(".variants[]")) {
          for (const [plugin, data] of Object.entries((child ?? {}) as Record<string, unknown>))
            extensions.push({ resource, plugin, data, at: `${at}.extensions[${plugin}]` });
          continue;
        }
        if (key in properties) walk(properties[key], base, child, `${at}.${key}`, depth + 1);
        else if (extra && typeof extra === "object") walk(extra as JsonObject, base, child, `${at}{}`, depth + 1);
        else if (extra === undefined && !node.allOf && Object.keys(properties).length) found.add(`${at}.${key}`);
      }
    };
    const base = typeof schema.$id === "string" ? schema.$id : "file:///";
    walk(schema, base, data, "$", 0);
    return [...found].sort();
  }

  private addSpec(file: string, pluginId?: string): void {
    const spec = readJson(file);
    const schemas = ((spec.components as JsonObject | undefined)?.schemas ?? {}) as Record<string, { $ref?: string }>;
    for (const [name, schema] of Object.entries(schemas)) {
      if (typeof schema.$ref !== "string" || schema.$ref.startsWith("#")) continue;
      const url = pathToFileURL(resolve(dirname(file), schema.$ref)).href;
      if (name.startsWith("block.")) this.blocks.set(name.slice("block.".length), url);
      if (name.startsWith("extension.") && pluginId) this.extensions.set(`${pluginId}/${name.slice("extension.".length)}`, url);
    }
    const server = ((spec.servers as { url?: string }[] | undefined)?.[0]?.url ?? "").replace(/\/+$/, "");
    const paths = (spec.paths ?? {}) as Record<string, JsonObject>;
    for (const [template, item] of Object.entries(paths)) {
      for (const method of METHODS) {
        const op = item[method] as JsonObject | undefined;
        if (!op) continue;
        const full = `${server}${template}`;
        this.operations.push({
          spec: file,
          method,
          template: full,
          pattern: templateToRegExp(full),
          responses: (op.responses ?? {}) as Record<string, unknown>,
          components: (spec.components ?? {}) as JsonObject,
          specDir: dirname(file),
        });
      }
    }
    // Đường dẫn cố định phải thắng đường dẫn có tham số (`/orders/track` trước `/orders/{order}`).
    this.operations.sort((a, b) => paramCount(a.template) - paramCount(b.template));
  }

  /** null = response không có thân; undefined = không giải được. */
  private resolveResponse(operation: Operation, response: unknown): { key: string; schema: JsonObject } | null | undefined {
    let current = response as JsonObject;
    for (let guard = 0; typeof current.$ref === "string" && current.$ref.startsWith("#/"); guard++) {
      if (guard > 5) return undefined;
      const target = pointer(operation.components, current.$ref.replace(/^#\/components\//, ""));
      if (!target) return undefined;
      current = target as JsonObject;
    }
    const content = current.content as Record<string, { schema?: JsonObject }> | undefined;
    if (!content) return null;
    const schema = content["application/json"]?.schema;
    if (!schema) return undefined;

    if (typeof schema.$ref === "string" && !schema.$ref.startsWith("#")) {
      const file = resolve(operation.specDir, schema.$ref);
      return { key: pathToFileURL(file).href, schema: { $ref: pathToFileURL(file).href } };
    }
    if (JSON.stringify(schema).includes('"$ref":"#/')) return undefined; // schema nội tuyến trỏ vào components: chưa hỗ trợ
    // Schema nội tuyến có $ref tương đối: giải theo thư mục của spec.
    return {
      key: `${operation.spec}#${operation.method}${operation.template}`,
      schema: { ...schema, $id: pathToFileURL(join(operation.specDir, `__inline_${this.compiled.size}.json`)).href },
    };
  }

  private validator(key: string, schema: JsonObject): ValidateFunction {
    let fn = this.compiled.get(key);
    if (!fn) {
      fn = this.ajv.compile(schema);
      this.compiled.set(key, fn);
    }
    return fn;
  }
}

let shared: Contract | null = null;

/** Hợp đồng dùng chung, nạp một lần từ ./api của repo. */
export function contract(): Contract {
  shared ??= new Contract(join(process.cwd(), "api"));
  return shared;
}

function templateToRegExp(template: string): RegExp {
  const escaped = template
    .split(/(\{[^}]+\})/)
    .map((part) => (part.startsWith("{") ? "[^/]+" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    .join("");
  return new RegExp(`^${escaped}$`);
}

function paramCount(template: string): number {
  return (template.match(/\{/g) ?? []).length;
}

function pointer(root: JsonObject, path: string): unknown {
  return path.split("/").reduce<unknown>((node, key) => (node as JsonObject | undefined)?.[key], root);
}

function formatErrors(errors: ErrorObject[] | null | undefined): string[] {
  return (errors ?? [])
    .slice(0, 20)
    .map((e) => `${e.instancePath || "/"} ${e.message ?? ""}${e.params ? ` ${JSON.stringify(e.params)}` : ""}`);
}

function homeBlocks(body: unknown): { type: string; data: unknown }[] {
  const data = (body as { data?: unknown } | null)?.data;
  return Array.isArray(data) ? (data as { type: string; data: unknown }[]) : [];
}

function readJson(file: string): JsonObject {
  return JSON.parse(readFileSync(file, "utf8")) as JsonObject;
}

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else yield full;
  }
}
