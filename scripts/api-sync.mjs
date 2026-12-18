// Chép hợp đồng Storefront API từ repo VaniShop (mặc định ../vanishop) vào ./api rồi sinh kiểu TypeScript.
// Nguồn duy nhất của hợp đồng là VaniShop; không sửa tay file trong ./api.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const source = resolve(root, process.env.VANISHOP_REPO ?? "../vanishop");
const target = join(root, "api");

if (!existsSync(join(source, "docs/api/openapi/storefront-v1.json"))) {
  console.error(`Không thấy VaniShop ở ${source} (đặt VANISHOP_REPO).`);
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
// Giữ nguyên bố cục thư mục của VaniShop để các $ref tương đối (kể cả plugin → docs/api) vẫn đúng.
const copy = (rel) => cpSync(join(source, rel), join(target, rel), { recursive: true });
copy("docs/api/openapi/storefront-v1.json");
copy("docs/api/schemas/storefront");
copy("docs/api/schemas/integration/error.v1.json"); // lỗi Storefront API dùng chung schema này

const plugins = [];
const pluginIds = {}; // thư mục → id plugin (khoá của `extensions`)
for (const name of readdirSync(join(source, "custom/plugin")).sort()) {
  const dir = join("custom/plugin", name);
  if (existsSync(join(source, dir, "openapi.json"))) {
    copy(join(dir, "openapi.json"));
    if (existsSync(join(source, dir, "schemas"))) copy(join(dir, "schemas"));
    plugins.push(name);
    pluginIds[name] = JSON.parse(readFileSync(join(source, dir, "vanishop.json"), "utf8")).id;
  }
}

const git = (...args) => execFileSync("git", ["-C", source, ...args], { encoding: "utf8" }).trim();
const coreVersion = /'version'\s*=>\s*'([^']+)'/.exec(readFileSync(join(source, "config/vanishop.php"), "utf8"))?.[1];
writeFileSync(
  join(target, "SOURCE.json"),
  JSON.stringify(
    {
      core_version: coreVersion,
      commit: git("rev-parse", "--short", "HEAD"),
      dirty: git("status", "--porcelain", "--", "docs/api", "custom/plugin") !== "",
      plugins,
      plugin_ids: pluginIds,
    },
    null,
    2,
  ) + "\n",
);

console.log(`api/ ← VaniShop ${coreVersion} (${plugins.length} plugin có OpenAPI)`);
execFileSync(process.execPath, [join(root, "scripts/api-types.mjs")], { stdio: "inherit" });
