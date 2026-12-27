# ListDiff · 双表核对

从 Excel 或 WPS 各复制一列编号，查出漏项、多出的编号和两表共有的记录。支持中英文界面，下载一个 HTML 文件就能离线使用。

**[在线试用](https://morganyhai1998.github.io/listdiff/)** · [获取离线版](https://github.com/MorganYHai1998/listdiff/blob/main/index.html) · [English](#english) · [反馈问题](https://github.com/MorganYHai1998/listdiff/issues)

## 找出还没归还的物品

1. 把借出记录里的编号列粘到 **A**，把归还记录里的编号列粘到 **B**。每行一个编号，跳过表头。
2. 默认从 A 中剔除 B 里有的编号。展开明细，按原行号检查每一项的去留原因。
3. 复制结果或下载为 TXT 文件。粘回 Excel 或 WPS 前，**先把目标列设为文本**，避免前导零消失或长编号被改写。

### 用这两列试一试

**A · 借出编号**

```text
00127
00128
00129
00128
127
00130
```

**B · 归还编号**

```text
00128
00130
00131
```

| 想查什么 | 选择 | 结果（默认去重） |
| --- | --- | --- |
| 哪些还没归还 | A 独有 | `00127`、`00129`、`127` |
| 哪些只有归还记录 | B 独有 | `00131` |
| 哪些两边都有 | 两表共有 | `00128`、`00130` |

`00127` 和 `127` 是两个编号。切到“两表共有”并关闭去重，A 第 2 行和第 4 行的 `00128` 都会留下。**工具只判断编号是否出现过**。如果同一件物品借出两次、归还一次，要核对每笔借还，请改用每笔交易的唯一流水号。

## 核对规则

- 按文本精确匹配，区分大小写，保留内部空格。忽略空行和首尾空白。行号从粘贴区域第一行开始，空行也占行号。
- 先筛选，再按原顺序保留首次出现的值。反向核对按 B 的顺序，另外两种模式按 A 的顺序。
- 输入含制表符，或某行去掉首尾空白后以 `=`、`+`、`-`、`@` 开头，页面会提示检查。请每次只复制一列纯文本编号。
- 工具只能核对粘贴进来的文本。如果原表已经把 `00127` 改成 `127`，需要先修正原表。

## 离线使用与隐私

打开 [GitHub 上的 index.html](https://github.com/MorganYHai1998/listdiff/blob/main/index.html)，点击右上角的 **Download raw file**，保存后用浏览器打开。无需安装、注册或联网。

页面在本机处理数据，不上传或主动保存粘贴内容，不加载外部脚本、字体或统计服务。系统剪贴板、下载的文件和表格软件各自保管对应副本。反馈问题请只用虚构数据。

## English

**[Try ListDiff](https://morganyhai1998.github.io/listdiff/)** or open [index.html on GitHub](https://github.com/MorganYHai1998/listdiff/blob/main/index.html), select **Download raw file**, and open the saved file in your browser. No installation, account, or network connection is required for the downloaded page.

Paste one column of IDs per side, without headers. Choose **A only**, **B only**, or **Both**. The default keeps the first occurrence of each surviving ID. Check the source lines and reasons, then copy the results or save a TXT file. Format spreadsheet cells as **Text** before pasting back.

Matching is case-sensitive. It preserves leading zeros and internal spaces, trims surrounding whitespace, and skips blank lines. It checks membership, so one match in B covers every occurrence in A. Use unique transaction IDs to reconcile individual events. Tabs and entries starting with `=`, `+`, `-`, or `@` are rejected.

The page processes pasted data locally, without uploads or persistent app storage. Use only fictional data in public issues and pull requests.

## 开发与反馈 · Contributing

使用 Node.js 20+ 在仓库根目录运行测试，无需安装依赖。See [CONTRIBUTING.md](CONTRIBUTING.md) for testing and bug reports.

```sh
node --test tests/compare.test.cjs
```

v1.0.0 · [MIT License](LICENSE)
