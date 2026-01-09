# StudyLink 移动端应用

StudyLink 是一款移动端优先的学习管理与社交应用，集成学习追踪、学习伙伴匹配、AI 辅助工具、笔记管理及番茄钟专注功能，支持本地优先模式与双后端架构部署。

## 功能概览
- **学习看板**: 追踪学习时间、管理任务（看板模式）、设定学习目标
- **社交发现**: 寻找学习搭子、加入学习小组、浏览社区动态（操场）
- **实用工具**:
  - AI 助手：基于 Google Gemini API（`gemini-2.5-flash`/`gemini-3-pro-preview`），支持多会话管理
  - 笔记：本地优先，支持自定义分组、私密/公开状态设置
- **番茄钟**: 全局悬浮专注计时器，包含任务历史记录功能

## 技术栈
- React 19 + TypeScript
- Vite 6
- Google Gemini API（AI 功能）

## 快速开始
1. 安装 Node.js（推荐 v18+）
2. 安装依赖
   ```bash
   npm install
   ```
3. 配置环境变量（见下文）
4. 启动开发服务器
   ```bash
   npm run dev
   ```
默认访问 `http://localhost:5173`。

## 环境变量
项目根目录创建 `.env.local`（或 `.env`），填入 Google Gemini API Key：
```env
API_KEY=你的_GOOGLE_GEMINI_API_KEY
```

## 后端与代理（双后端架构）
前端通过 Vite 代理分发请求至 Java 和 Python 后端，修改项目根目录 `vite.config.ts`：
```typescript
proxy: {
  '/api': {
    target: 'http://localhost:8080', // 替换为真实后端地址（Java 后端默认 8080）
    changeOrigin: true,
    // 后端接口不含 /api 前缀时保留此行，含 /api 时注释
    rewrite: (path) => path.replace(/^\/api/, '')
  },
  // Python 后端（AI 推理，默认端口 5000）
  '/api/ai': {
    target: 'http://localhost:5000',
    changeOrigin: true
  }
}
```

## 认证开关
打开 `context/AuthContext.tsx`，启用真实后端认证：
```typescript
// 设为 true 启用真实后端认证调用
const ENABLE_BACKEND_AUTH = true;
```

## 开发速记
- 入口：`index.tsx` 注入 `ToastProvider`/`AuthProvider`；`App.tsx` 通过 `MainTab` 切换主视图，未登录直接渲染 `AuthView`。
- 认证：`context/AuthContext.tsx` 里 `ENABLE_BACKEND_AUTH` 默认 `false`（本地模拟）；`true` 时走 `/user/login`、`/user/register`。本地缓存键：`study_link_token`（见 `services/api.ts` 的 `TOKEN_KEY`）与 `study_link_user`。
- API：`services/api.ts` 统一封装 `API_BASE_URL='/api'`，并把 token 写入请求头 `token`；AI 流式响应使用 `api.stream`（`text/event-stream`）。
- 结构：`types.ts` 维护主/子 Tab 枚举；页面集中在 `views/`，功能组件在 `components/`。
- 编码：部分中文字符串存在乱码（如 `services/api.ts`、`context/AuthContext.tsx`），如需处理建议统一转为 UTF-8。

## API 文档（数据模型 + 接口规范）

### 1. AI 聊天模块
#### 数据模型: `ChatSession`
```typescript
interface ChatSession {
  id: string;          // UUID
  title: string;       // 按首条提示词自动生成
  model: string;       // 'gemini-2.5-flash' | 'gemini-3-pro-preview'
  messages: Message[]; // 完整对话历史
  updatedAt: number;   // 时间戳
}
```

#### 接口端点
| 方法   | 端点                                  | 描述                          | 载荷/参数                          |
|--------|---------------------------------------|-------------------------------|-----------------------------------|
| GET    | `/api/user/chat/sessions`             | 获取当前用户会话列表          | Query: `limit`, `offset`          |
| POST   | `/api/user/chat/sessions`             | 创建新会话                    | `{ model: string }`               |
| DELETE | `/api/user/chat/sessions/:id`         | 删除指定会话                  | -                                 |
| POST   | `/api/user/chat/sessions/:id/messages`| 发送消息并获取流式响应        | `{ content: string }`             |
| POST   | `/api/ai/chat/stream`                 | AI 流式推理（Python 后端）    | `{"sessionId": "...", "message": "...", "model": "..."}` |

### 2. 笔记模块
#### 数据模型: `Note`
```typescript
interface Note {
  id: string;        // UUID
  title: string;     // 笔记标题
  content: string;   // Markdown 内容
  category: string;  // 自定义分组
  isPublic: boolean; // 是否公开（true=公开，false=私密）
  createdAt: number; // 创建时间戳
  updatedAt: number; // 更新时间戳
}
```

#### 接口端点
| 方法   | 端点                  | 描述                | 载荷                                                      |
|--------|-----------------------|---------------------|-----------------------------------------------------------|
| GET    | `/api/user/note/notes`     | 获取当前用户所有笔记 | -                                                         |
| POST   | `/api/user/note/notes`     | 创建新笔记          | `{ title: string, content: string, category: string, isPublic: boolean }` |
| PUT    | `/api/user/note/notes/:id` | 更新现有笔记        | `{ title?: string, content?: string, category?: string, isPublic?: boolean }` |
| DELETE | `/api/user/note/notes/:id` | 删除笔记            | -                                                         |

### 3. 社交模块（发现）
#### 3.1 学习小组 (Groups)
##### 数据模型: `Group`
```typescript
interface Group {
  id: string;
  name: string;
  desc: string;
  members: number;
  tags: string[];
  role?: 'owner' | 'admin' | 'member'; // 当前用户角色
}
```

##### 接口端点
| 方法   | 端点                  | 描述                | 载荷/参数                          |
|--------|-----------------------|---------------------|-----------------------------------|
| GET    | `/api/groups`         | 获取公共小组列表    | Query: `search`                   |
| GET    | `/api/user/groups`    | 获取我加入/创建的小组| -                                 |
| POST   | `/api/groups`         | 创建新小组          | `{ name: string, desc: string, tags: string[] }` |
| PUT    | `/api/groups/:id`     | 更新小组信息        | `{ name?: string, desc?: string, tags?: string[] }` |
| DELETE | `/api/groups/:id`     | 解散/删除小组       | -                                 |
| POST   | `/api/groups/:id/join`| 加入小组            | -                                 |

#### 3.2 操场动态 (Posts)
##### 数据模型: `Post`
```typescript
interface Post {
  id: string;
  userId: string;
  content: string;
  timestamp: number;
  image?: string;
  likes: number;
  comments: number;
}
```

##### 接口端点
| 方法   | 端点                  | 描述                | 载荷/参数                          |
|--------|-----------------------|---------------------|-----------------------------------|
| GET    | `/api/posts`          | 获取社区动态列表    | Query: `page`, `limit`            |
| POST   | `/api/posts`          | 发布新动态          | `{ content: string, image?: string }` |
| PUT    | `/api/posts/:id`      | 编辑动态            | `{ content?: string }`            |
| DELETE | `/api/posts/:id`      | 删除动态            | -                                 |
| POST   | `/api/posts/:id/like` | 点赞动态            | -                                 |

### 4. 用户模块
#### 数据模型: `UserProfile`
```typescript
interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  stats: { following: number; followers: number; likes: number };
  isFollowing: boolean;
  // ... 其他详情字段
}
```

#### 接口端点
| 方法   | 端点                          | 描述                | 载荷/参数                          |
|--------|-------------------------------|---------------------|-----------------------------------|
| GET    | `/api/users/:id`              | 获取用户完整资料    | -                                 |
| POST   | `/api/users/:id/follow`       | 切换关注状态        | -                                 |
| GET    | `/api/discover/partners`      | 获取推荐学习伙伴    | Query: `tag`                      |

### 5. 学习与番茄钟模块
#### 数据模型: `PomodoroTask`
```typescript
interface PomodoroTask {
  id: string;
  name: string;
  duration: number; // 持续时间（秒）
  completedAt: number; // 完成时间戳
}
```

#### 接口端点
| 方法   | 端点                                  | 描述                | 载荷/参数                          |
|--------|---------------------------------------|---------------------|-----------------------------------|
| GET    | `/api/user/pomodoro/recent`           | 获取最近任务名称    | -                                 |
| POST   | `/api/user/pomodoro/log`              | 记录专注会话        | `{ taskName: string, duration: number }` |
| GET    | `/api/user/study/stats`               | 获取学习统计数据    | -                                 |
| GET    | `/api/user/plans`                     | 获取学习计划        | -                                 |
| GET    | `/api/user/targets`                   | 获取学习目标        | -                                 |

## 项目结构
```
├── index.tsx          # 应用入口文件
├── types.ts           # TypeScript 类型定义
├── components/        # 可复用 UI 组件（Chat、Layout、Pomodoro、User 等）
├── views/             # 主视图页面（Study、Discover、Tool、My）
├── context/           # 全局上下文（如 AuthContext.tsx）
├── vite.config.ts     # Vite 配置（代理、构建等）
└── .env               # 环境变量（API Key 等）
```
