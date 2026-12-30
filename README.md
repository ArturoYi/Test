# Test

LoopForge 交付流程演示仓库。

## 极简待办清单

本仓库包含一个零依赖的纯前端待办清单页面（`index.html`、`styles.css`、`todo-core.js`、`app.js`）。

功能：添加待办（按钮或 Enter）、完成/取消完成、删除待办、空内容校验、空状态显示。待办仅保存在当前页面内存中，刷新后清空。纯文本渲染，不执行用户输入中的 HTML；无后端、CDN、在线字体或第三方脚本。

### 本地运行

无需安装依赖，任选一种方式：

1. 直接用浏览器打开 `index.html`。
2. 在本目录启动本地静态服务器：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000/`。

### 运行测试

需要 Node.js 18 及以上版本（本仓库开发环境为 Node v22.24.0）：

```bash
node --test tests/todo-core.test.js
```
