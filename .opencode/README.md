# OpenCode 配置

本仓库的共享规则与 Skills 都不放在这里，OpenCode 直接读取：

- `AGENTS.md`：项目级规则（与 Claude Code 共用）。
- `.agents/skills/`：专项 Skills，OpenCode 原生扫描该目录。

因此 `.opencode/` 目前只用于存放 **OpenCode 专属**、不适用于其他工具的 Agent 配置，
新建时放在 `agents/` 下。通用内容不要写在这里，避免同一规则维护两份。

> `.claude/skills/` 下的软链只是为了让 Claude Code（只认 `.claude/skills/`）能看到
> `.agents/skills/` 的实体，OpenCode 不需要这些软链。
