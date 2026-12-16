# CodexWeb

通过本机浏览器或 Tailscale 使用 Windows 上的 Codex。在电脑或手机上查看对话与任务进度、继续聊天、切换模型、上传附件和预览文件。项目通过本机 Codex 的 App Server 读写对话。

## 快速开始

需要 Windows、Node.js 24 和已登录的 Codex 桌面端。跨设备访问还需要登录同一 Tailscale 网络。

1. 克隆此仓库，在 Windows 上打开项目目录。
2. 双击 start.cmd，或在 PowerShell 中运行以下命令。

   ```powershell
   .\start.cmd
   ```

3. 使用 [本机地址](http://127.0.0.1:17863/)，或在另一台 Tailscale 设备打开启动时打印的 Tailscale 地址。

使用 status.cmd 查看地址和运行状态，使用 stop.cmd 停止服务。桌面端审批、停止和继续等功能与已安装的 Codex 版本及窗口状态有关。详见[使用说明](使用说明.md)。

## HTTPS

在 Tailscale 管理控制台启用 HTTPS 证书，并在启动服务的同一个 PowerShell 窗口设置主机的完整 Tailscale 设备域名。将示例域名替换成 `tailscale status --json` 中的 `Self.DNSName`，或在 Tailscale 管理控制台的设备详情里复制。

```powershell
$env:BRIDGE_HTTPS_DNS = 'my-host.my-tailnet.ts.net'
.\start.cmd
```

若服务已经启动，先执行 stop.cmd。HTTPS 监听 17864，证书就绪后 status.cmd 会显示入口。保留 Tailscale 对访问设备的限制，避免把服务通过端口转发、反向代理或 Funnel 开放到公网。访问者可以查看会话并在 Windows 主机上提交任务。服务会为设备域名向本机 Tailscale 请求证书。[Tailscale HTTPS 配置](https://tailscale.com/kb/1153/enabling-https)

## 可选听写

在项目目录运行 `npm ci`。从 sherpa-onnx 下载 SenseVoice int8 模型，把压缩包中的 `model.int8.onnx` 和 `tokens.txt` 放入 `voice`。使用麦克风时请通过本机地址或 HTTPS 访问网页。音频转写在 Windows 主机完成。[SenseVoice 模型下载](https://k2-fsa.github.io/sherpa/onnx/sense-voice/pretrained.html)

## 第三方组件

- Markdown 渲染使用 markdown-it。[MIT 许可证](markdown-it.LICENSE)
- PDF 预览使用 PDF.js。[Apache 2.0 许可证](public/pdf/LICENSE)
- 可选听写使用 sherpa-onnx 及另行下载的 SenseVoice 模型，适用各自的许可证。
