# 参与 ListDiff · Contributing

## 提交问题

在 [Issues](https://github.com/MorganYHai1998/listdiff/issues) 中说明复现步骤。**请只用虚构示例**，包括工单、截图、测试和提交记录。请勿上传真实表格、名单或凭据。遇到可能泄露数据的问题时，请勿公开粘贴敏感细节。

一个可复现的问题应当包括以下信息。

- 浏览器及版本，在线页面或离线文件版本
- A、B 两列的最小示例，每列使用独立代码块，保留空行和空格
- 核对模式、是否去重、复现步骤
- 预期结果、实际结果及相关行号

## 本地开发

浏览器直接打开 `index.html` 即可。保持单文件可离线使用，勿引入外部资源、遥测或输入内容持久化。请将用户输入当作纯文本处理。

在仓库根目录用 Node.js 20 或更高版本执行以下命令，无需安装依赖。

```sh
node --test tests/compare.test.cjs
```

测试直接读取 `index.html` 中的 `<script id="core">`，运行与页面相同的核对逻辑。请为规则变更补充测试，并同步中英文提示。

## 浏览器验收

1. 断网打开本地文件，粘贴 [README 里的两列虚构数据](README.md)。逐一核对三种模式的顺序和值。
2. 在“两表共有”下关闭去重，结果应依次为 `00128`、`00128`、`00130`。重新去重，查看 A 第 4 行的处理原因。
3. 粘贴含制表符的两列数据，再单独试一行 `=1+1`。两次都应提示检查输入，避免导出旧结果。修正后重新核对。
4. 复制结果并下载 TXT，对照两份内容的顺序和前导零。检查清空和恢复示例的行为。
5. 用桌面和手机宽度检查中英文界面，确认键盘能操作主要控件。

提交 Pull Request 时请说明解决了什么问题、具体改动和实际完成的验证。界面变更可附仅含虚构数据的截图。

## English

Use **fictional data only** in issues, screenshots, tests, and commits. Include the browser version, online or offline version, the two smallest reproducing lists in separate code blocks, mode, deduplication setting, expected output, and actual output.

Open `index.html` directly. Keep it self-contained and offline, render input as plain text, and avoid telemetry and persistent storage. Run `node --test tests/compare.test.cjs` from the repository root with Node.js 20+. No packages are required.

Before submitting a pull request, test all three modes with the [README sample](README.md), toggle deduplication, and inspect source row numbers. Check invalid input, copying, TXT export, clearing, and sample restoration. Verify keyboard controls and both languages at desktop and mobile widths. Describe the problem, changes, and checks you actually ran.
