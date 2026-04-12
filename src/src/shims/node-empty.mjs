// Empty stub for Node.js built-in modules.
// Used by the Vite build to replace Node.js modules (fs, path, etc.) that are
// pulled into the renderer bundle by dependencies like @xenova/transformers.
// These libraries detect the environment and fall back to browser APIs when
// Node.js APIs are unavailable.
export default {};
export const promises = {};
export const existsSync = () => false;
export const readFileSync = () => "";
export const writeFileSync = () => {};
export const mkdirSync = () => {};
export const statSync = () => ({ size: 0 });
export const createWriteStream = () => ({
  write() {},
  end() {},
  on() { return this; },
});
export const createReadStream = () => ({
  pipe() { return this; },
  on() { return this; },
});
export const join = (...args) => args.filter(Boolean).join("/");
export const dirname = (p) => p ? p.replace(/\/[^/]*$/, "") : ".";
export const basename = (p) => p ? p.split("/").pop() : "";
export const resolve = (...args) => args.filter(Boolean).join("/");
export const sep = "/";
