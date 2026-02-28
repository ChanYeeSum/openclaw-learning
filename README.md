# OpenClaw 本地 AI 助手部署

基于 [OpenClaw](https://github.com/openclaw/openclaw) 的本地 AI 助手部署方案，接入 NVIDIA NIM 免费 API，支持 QQ Bot、飞书等多平台消息接入。

## 特性

- **免费 AI 模型**: 接入 NVIDIA NIM 提供的免费大语言模型
- **多平台支持**: QQ Bot、飞书、Discord、Telegram、Slack 等
- **本地部署**: 数据本地存储，隐私安全
- **插件系统**: 灵活的插件架构，可扩展功能
- **Web UI**: 内置控制界面，直观管理

## 环境要求

| 依赖 | 版本要求 | 说明 |
|------|---------|------|
| Node.js | >= 22 | 运行环境 |
| npm | >= 10 | 包管理器 |
| Git | 最新版 | 可选，用于源码安装 |

**支持系统**: Windows 10/11、macOS、Linux

## 快速开始

### 1. 安装 OpenClaw CLI

```bash
# 全局安装
npm install -g openclaw

# 验证安装
openclaw --version
```

### 2. 获取 NVIDIA API Key

1. 访问 [NVIDIA NIM](https://build.nvidia.com/settings/api-keys)
2. 登录 NVIDIA 账号（支持 Google、GitHub 等第三方登录）
3. 点击 **Get API Key** 生成密钥
4. 复制并保存 API Key

> NVIDIA NIM 提供免费 API 调用额度，适合个人使用。

### 3. 初始化配置

```bash
# 运行配置向导
openclaw config wizard

# 或手动编辑配置文件
# Windows: C:\Users\<用户名>\.openclaw\openclaw.json
# macOS/Linux: ~/.openclaw/openclaw.json
```

配置文件示例：

```json
{
  "models": {
    "mode": "merge",
    "providers": {
      "nvidia": {
        "baseUrl": "https://integrate.api.nvidia.com/v1",
        "apiKey": "你的NVIDIA_API_KEY",
        "api": "openai-completions",
        "models": [
          {
            "id": "moonshotai/kimi-k2.5",
            "name": "Kimi K2.5 (via NVIDIA)",
            "input": ["text", "image"],
            "cost": { "input": 0, "output": 0, "cacheRead": 0, "cacheWrite": 0 },
            "contextWindow": 256000,
            "maxTokens": 8192,
            "reasoning": false
          }
        ]
      }
    }
  },
  "agents": {
    "defaults": {
      "model": {
        "primary": "nvidia/moonshotai/kimi-k2.5"
      },
      "workspace": "~/.openclaw/workspace",
      "maxConcurrent": 4
    }
  },
  "gateway": {
    "port": 18789,
    "mode": "local",
    "bind": "loopback",
    "controlUi": {
      "dangerouslyDisableDeviceAuth": true
    }
  }
}
```

### 4. 启动服务

```bash
# 前台运行
openclaw gateway

# 后台运行
openclaw gateway run --bind loopback --port 18789
```

### 5. 访问 Web UI

打开浏览器访问：http://localhost:18789

## 可用模型

NVIDIA NIM 提供的免费模型：

| 模型 ID | 提供商 | 上下文窗口 | 特点 |
|---------|--------|-----------|------|
| `moonshotai/kimi-k2.5` | Moonshot | 256K | 推荐，中文优秀 |
| `minimaxai/minimax-m2.1` | MiniMax | 200K | 多语言支持 |
| `stepfun-ai/step-3.5-flash` | StepFun | 128K | 快速响应 |
| `z-ai/glm4.7` | 智谱 AI | 128K | 中文优化 |
| `mistralai/devstral-2-123b-instruct-2512` | Mistral | 128K | 代码能力强 |

## 消息平台接入

### QQ Bot

#### 前置条件

1. 注册 [QQ 开放平台](https://qun.qq.com/) 账号
2. 完成实名认证（个人/企业）
3. 创建机器人获取 AppID 和 AppSecret

#### 安装插件

```bash
# 从 npm 安装
openclaw plugins install @sliverp/qqbot@latest

# 或从源码安装
cd qqbot
openclaw plugins install .
```

#### 配置步骤

1. **配置 IP 白名单**
   
   登录 QQ 开放平台 → 机器人管理 → 开发管理 → IP 白名单
   
   添加本机公网 IP：
   ```bash
   # 获取公网 IP
   curl ifconfig.me
   ```

2. **配置通道**
   ```bash
   openclaw channels add --channel qqbot --token "AppID:AppSecret"
   ```

3. **沙箱配置**
   
   - 进入「开发管理」→「沙箱配置」
   - 添加测试成员（输入 QQ 号）
   - 配置私聊：「在消息列表配置」
   - 使用 QQ 扫码添加机器人

4. **禁用 Markdown（沙箱环境必需）**
   ```bash
   openclaw config set channels.qqbot.markdownSupport false
   ```

#### 配置文件

```json
{
  "channels": {
    "qqbot": {
      "enabled": true,
      "appId": "你的AppID",
      "clientSecret": "你的AppSecret",
      "dmPolicy": "pairing",
      "groupPolicy": "allowlist",
      "markdownSupport": false
    }
  }
}
```

### 飞书

#### 前置条件

1. 创建 [飞书开放平台](https://open.feishu.cn/) 应用
2. 获取 App ID 和 App Secret
3. 配置事件订阅和权限

#### 安装插件

```bash
openclaw plugins install @openclaw/feishu@latest
```

#### 配置步骤

1. 在飞书开放平台创建企业自建应用
2. 配置事件订阅 URL
3. 添加机器人所需权限
4. 发布应用版本

```bash
openclaw channels add --channel feishu --token "AppID:AppSecret"
```

## 插件管理

```bash
# 列出插件
openclaw plugins list

# 安装插件
openclaw plugins install <插件名>

# 升级插件
openclaw plugins upgrade <插件名>@latest

# 启用/禁用插件
openclaw config set plugins.entries.<插件名>.enabled true/false
```

## 常用命令

```bash
# 基础命令
openclaw --version          # 查看版本
openclaw --help             # 查看帮助
openclaw doctor             # 运行诊断

# 通道管理
openclaw channels status    # 查看通道状态
openclaw channels add       # 添加通道
openclaw channels remove    # 移除通道

# 配置管理
openclaw config get <key>   # 获取配置
openclaw config set <key> <value>  # 设置配置

# Gateway 管理
openclaw gateway            # 前台启动
openclaw gateway run        # 后台运行
openclaw gateway stop       # 停止服务
```

## 目录结构

```
openclaw/
├── README.md                 # 本文档
├── openclaw-main/            # OpenClaw 源码
│   ├── src/                  # 源代码
│   ├── extensions/           # 内置插件
│   └── docs/                 # 文档
├── qqbot/                    # QQ Bot 插件
│   ├── src/                  # 插件源码
│   ├── skills/               # 技能配置
│   └── package.json
```

## 配置文件位置

| 系统 | 配置目录 |
|------|---------|
| Windows | `C:\Users\<用户名>\.openclaw\` |
| macOS | `~/.openclaw/` |
| Linux | `~/.openclaw/` |

主要配置文件：
- `openclaw.json` - 主配置文件
- `extensions/` - 插件目录
- `workspace/` - 工作空间
- `sessions/` - 会话数据

## 故障排除

### 端口被占用

```bash
# Windows
netstat -ano | findstr :18789
taskkill /F /PID <进程ID>

# macOS/Linux
lsof -i :18789
kill -9 <进程ID>

# 或使用其他端口
openclaw gateway run --port 18790
```

### 插件加载失败

```bash
# 安装插件依赖
cd ~/.openclaw/extensions/<插件名>
npm install --omit=dev
```

### QQ Bot 连接失败

| 错误信息 | 解决方案 |
|---------|---------|
| IP 不在白名单 | 在 QQ 开放平台添加公网 IP |
| 不允许发送原生 markdown | 执行 `openclaw config set channels.qqbot.markdownSupport false` |
| 认证失败 | 检查 AppID 和 AppSecret 是否正确 |

### Gateway 启动失败

```bash
# 运行诊断
openclaw doctor

# 查看详细日志
openclaw gateway --verbose
```

### 配置错误恢复

```bash
# 恢复备份
cp ~/.openclaw/openclaw.json.bak ~/.openclaw/openclaw.json

# 重置配置
openclaw config wizard
```

## 高级配置

### 自定义模型

```json
{
  "models": {
    "providers": {
      "openai": {
        "baseUrl": "https://api.openai.com/v1",
        "apiKey": "你的API_KEY",
        "api": "openai-completions",
        "models": [
          {
            "id": "gpt-4o",
            "name": "GPT-4o",
            "input": ["text", "image"],
            "contextWindow": 128000,
            "maxTokens": 4096
          }
        ]
      }
    }
  }
}
```

### 多账号配置

```json
{
  "channels": {
    "qqbot": {
      "accounts": {
        "bot1": {
          "appId": "AppID1",
          "clientSecret": "Secret1"
        },
        "bot2": {
          "appId": "AppID2",
          "clientSecret": "Secret2"
        }
      }
    }
  }
}
```

## 开发指南

### 本地开发

```bash
# 克隆仓库
git clone https://github.com/openclaw/openclaw.git
cd openclaw

# 安装依赖
pnpm install

# 开发模式运行
pnpm dev

# 运行测试
pnpm test

# 构建
pnpm build
```

### 开发插件

参考 `qqbot/` 目录结构：

```
my-plugin/
├── index.ts           # 入口文件
├── package.json       # 包配置
├── openclaw.plugin.json  # 插件配置
└── src/               # 源代码
```

## 安全建议

1. **API Key 安全**: 不要将 API Key 提交到代码仓库
2. **凭证管理**: 使用环境变量或加密存储
3. **IP 白名单**: 仅允许可信 IP 访问
4. **定期更新**: 保持 OpenClaw 和插件为最新版本

## 相关链接

- [OpenClaw 官方文档](https://docs.openclaw.ai)
- [OpenClaw GitHub](https://github.com/openclaw/openclaw)
- [NVIDIA NIM](https://build.nvidia.com)
- [QQ 开放平台](https://qun.qq.com/)
- [飞书开放平台](https://open.feishu.cn/)
- [QQ Bot 插件](https://github.com/sliverp/qqbot)

## 许可证

本项目仅供学习和个人使用。OpenClaw 遵循其官方许可证。

## 致谢

- [OpenClaw](https://github.com/openclaw/openclaw) - 核心框架
- [NVIDIA NIM](https://build.nvidia.com) - 免费 AI API
- [QQ Bot 插件](https://github.com/sliverp/qqbot) - QQ Bot 集成
