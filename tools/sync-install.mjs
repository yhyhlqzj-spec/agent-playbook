#!/usr/bin/env node
/**
 * 日常同步的短名字：等价于 `node tools/install.mjs --sync`。
 * 改完代码 / pull 之后跑这一条，让本机四个安装位和数据目录跟上仓库。
 *
 *   node tools/sync-install.mjs [--repo <仓库根>] [--home <家目录>] [--skip-board] [--quiet]
 */
import { runInstall } from "./install.mjs";

const argv = process.argv.slice(2);
const flag = (name) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
};
const failed = runInstall({
  mode: "sync",
  repo: flag("--repo"),
  home: flag("--home"),
  skipBoard: argv.includes("--skip-board"),
  quiet: argv.includes("--quiet"),
});
process.exit(failed ? 1 : 0);
