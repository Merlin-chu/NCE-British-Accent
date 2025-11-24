# 将代码推送到GitHub的步骤

本文件提供了将这个英国口音版本的新概念英语项目推送到GitHub的详细步骤和命令。

## 前提条件

1. 您需要有一个GitHub账号
2. 您需要在本地安装Git
3. 您已经完成了本项目的本地Git仓库初始化和代码提交

## GitHub账号设置

如果您还没有GitHub账号，请按照以下步骤创建：

1. 访问 [GitHub官网](https://github.com/)
2. 点击右上角的"Sign up"按钮
3. 按照提示输入用户名、邮箱地址和密码
4. 完成验证步骤
5. 选择适合您的计划（免费计划即可）
6. 完成设置问卷或跳过

## 配置Git用户信息

在推送代码之前，您需要在本地配置Git的用户名和邮箱，这将与您的GitHub提交记录关联：

```bash
# 替换为您的GitHub用户名
git config --global user.name "您的GitHub用户名"

# 替换为您的GitHub注册邮箱
git config --global user.email "您的GitHub邮箱"

# 验证配置是否成功
git config --global --list
```

这些信息将显示在您的所有Git提交记录中，确保它们与您的GitHub账号信息一致。

## 步骤

### 1. 在GitHub上创建一个新的仓库

1. 登录您的GitHub账号
2. 点击右上角的"+"图标，选择"New repository"
3. 填写仓库信息：
   - Repository name: 建议使用如"NCE-British-Accent"等名称
   - Description: 可以填写"新概念英语全四册英国口音版本"
   - 选择公开(Public)或私有(Private)
   - **不要**勾选"Add a README file"、"Add .gitignore"或"Choose a license"
4. 点击"Create repository"

### 2. 连接本地仓库与GitHub仓库

在GitHub创建仓库后，您会看到一个页面，包含了将本地仓库连接到GitHub仓库的命令。请复制类似于以下的命令：

```bash
# 替换下面的URL为您的GitHub仓库URL
git remote add origin https://github.com/Merlin-chu/NCE-British-Accent.git
git branch -M main
git push -u origin main
```

### 3. 在本地执行连接和推送命令

在项目根目录下执行以下命令：

```bash
# 添加远程仓库（替换为您的GitHub仓库URL）
git remote add origin https://github.com/Merlin-chu/NCE-British-Accent.git

# 确保本地分支名称为main
git branch -M main

# 推送到GitHub并设置上游跟踪
git push -u origin main
```

## 4. 后续更新

当您对项目进行了修改并提交后，可以使用以下命令推送到GitHub：

```bash
git push
```

## 5. 注意事项

- 确保您的GitHub仓库名称具有描述性，能清楚表明这是英国口音版本
- 推送可能需要输入您的GitHub用户名和密码/访问令牌
- 如果您使用的是GitHub的双因素认证，您需要使用个人访问令牌而不是密码
- 音频文件较大，请确保您的网络连接稳定

## 6. 个人访问令牌设置（推荐）

无论您是否启用了双因素认证，使用个人访问令牌都是更安全的方式：

1. 在GitHub上，点击右上角头像 -> Settings
2. 在左侧边栏中，点击"Developer settings"
3. 点击"Personal access tokens" -> "Tokens (classic)" -> "Generate new token"
4. 选择"Generate new token (classic)"
5. 设置token名称（例如："NCE-Project-Token"）
6. 设置过期时间（根据您的需要选择）
7. 在权限部分，勾选至少"repo"权限
8. 滚动到底部，点击"Generate token"
9. **重要**：立即复制生成的token并保存在安全的地方，因为它只会显示一次
10. 推送时，当系统要求输入密码，粘贴您的个人访问令牌

如果您不想每次都输入用户名和token，可以配置Git凭据缓存：

```bash
# 缓存凭据15分钟（默认）
git config --global credential.helper cache

# 或者设置更长的缓存时间，例如1小时
git config --global credential.helper 'cache --timeout=3600'

# 或者永久保存（不推荐，除非在您的私人电脑上）
git config --global credential.helper store
```

---

完成以上步骤后，您的英国口音版本新概念英语项目就成功发布到GitHub上了！