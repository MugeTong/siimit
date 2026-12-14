<div align="center">
<h1>Siimit</h1>

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Bun](https://img.shields.io/badge/runtime-Bun-black?logo=bun)](https://bun.sh/)
[![license](https://img.shields.io/github/license/MugeTong/siimit)](LICENSE)
[![release](https://img.shields.io/github/v/release/MugeTong/siimit?color=green)](https://github.com/MugeTong/siimit/releases)
![downloads](https://img.shields.io/github/downloads/MugeTong/siimit/total)

</div>
Siimit 是面向 Inspire 分布式训练空间的 GPU 任务提交工具，支持资源查询、任务提交、状态管理和容器日志。

## 快速开始

从Releases中安装（支持Linux-amd64、Darwin-arm64）:

```bash
curl -fsSL https://raw.githubusercontent.com/MugeTong/siimit/main/scripts/install.sh | bash
```

安装完成后，使用`siimit --help`查看更多功能。

> 初次运行登录命令后，Siimit会在`~\.config\siimit`目录下生成相应的凭证和配置文件。

## 常用命令

```bash
login       登陆并保存自动续期凭证
logout      清除登陆凭证
projects    查看项目、优先级、点券
images      查看个人镜像列表
groups      查看 GPU 计算分区及使用情况
submit      校验或提交 GPU 任务
list        查看任务列表
get         查看单个任务信息
stop        停止任务
delete      删除任务记录
events      查看任务调度事件
logs        打印任务日志
wait        等待任务达到指定状态
```

## 环境变量

支持通过环境变量临时覆盖 `~/.config/siimit/config.json` 中的对应配置：

```bash
SIIMIT_WORKSPACE_ID   覆盖默认工作空间 ID（用于切换工作空间）
SIIMIT_BASE_URL       覆盖平台接口地址
```

示例：

```bash
SIIMIT_WORKSPACE_ID=ws-xxxx siimit projects
```
