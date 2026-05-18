# Quiz Assistant

Chrome 插件，自动识别页面题目，调用 AI 获取答案，微信推送。

## 功能

- 自动识别页面中的选择题/填空题
- 调用 AI API（默认 MiniMax）获取答案
- 通过企业微信推送答案到指定用户

## 使用方法

1. 打开 `chrome://extensions/`
2. 开启「开发者模式」
3. 点击「加载已解压项目」→ 选择 `chrome-quiz-assistant` 文件夹
4. 点击插件图标配置 API Key
5. 打开含题目的页面，按 **Command+Shift+/** 触发

## 工作流程

```
按 Command+Shift/ → 识别页面题目 → 调用 AI → 微信推送答案
```

## 配置说明

| 配置项 | 说明 |
|--------|------|
| API Key | MiniMax API Key（必填） |
| API URL | AI 接口地址（默认 MiniMax） |
| 推送用户 | 微信接收者（默认 laity） |

## 文件结构

```
├── manifest.json    # 插件配置
├── content.js      # 页面题目识别
├── background.js   # AI调用 + 微信推送
├── popup.html      # 设置界面
└── popup.js       # 设置逻辑
```