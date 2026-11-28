// This is a simplified example config file for quickstart
// Some not frequently used features are omitted/commented out here
// For a full-featured example, please refer to `uptime.config.full.ts`

// Don't edit this line
import { MaintenanceConfig, PageConfig, WorkerConfig } from './types/config'

const pageConfig: PageConfig = {
  // Title for your status page
  title: "小辉辉b的状态页",
  // Links shown at the header of your status page, could set `highlight` to `true`
  links: [
    { link: 'https://github.com/xiaohuihuib', label: 'GitHub' },
    { link: 'https://www.xiaohuihuib.dpdns.org/', label: '博客' },
  ],
}

const workerConfig: WorkerConfig = {
  // Define all your monitors here
  monitors: [
    {
      id: 'blog',
      name: '博客',
      method: 'HEAD',
      target: 'https://www.xiaohuihuib.dpdns.org/',
      statusPageLink: 'https://www.xiaohuihuib.dpdns.org/',
    },
    {
      id: 'mail',
      name: '邮箱',
      method: 'HEAD',
      target: 'https://mail.xhhb.dpdns.org/',
      statusPageLink: 'https://mail.xhhb.dpdns.org/',
    },
    {
      id: 'imgbed',
      name: '图床',
      method: 'HEAD',
      target: 'https://imgbed.xhhb.dpdns.org/',
      statusPageLink: 'https://imgbed.xhhb.dpdns.org/',
    },
    {
      id: 'openlist',
      name: '虚境云盘',
      method: 'HEAD',
      target: 'https://pan.xhhb.dpdns.org/',
      statusPageLink: 'https://pan.xhhb.dpdns.org/',
    },
    {
      id: 'chatcrypt',
      name: '聊天加密',
      method: 'HEAD',
      target: 'https://chatcrypt.xhhb.dpdns.org/',
      statusPageLink: 'https://chatcrypt.xhhb.dpdns.org/',
    },
    {
      id: 'edgechat',
      name: '虚境聊天',
      method: 'HEAD',
      target: 'https://edgechat.xhhb.dpdns.org/',
      statusPageLink: 'https://edgechat.xhhb.dpdns.org/register/dZZk6zCxYWsv4RaKwhMEQPRfz7bGvjt2',
      tooltip: '点击后跳转至注册链接，登录链接：https://edgechat.xhhb.dpdns.org/',
    },
    {
      id: 'oneip',
      name: 'IP网路工具',
      method: 'HEAD',
      target: 'https://ip.xhhb.dpdns.org/',
      statusPageLink: 'https://ip.xhhb.dpdns.org/',
    },
    {
      id: 'daily',
      name: 'bingdaily',
      method: 'HEAD',
      target: 'https://daily.xhhb.dpdns.org/',
      tooltip: 'bing每日一图api',
      statusPageLink: 'https://daily.xhhb.dpdns.org/',
    },
    {
      id: 'uptimeflare',
      name: 'UptimeFlare',
      method: 'HEAD',
      target: 'https://up.xhhb.dpdns.org/',
      statusPageLink: 'https://up.xhhb.dpdns.org/',
    },
    {
      id: 'subscription',
      name: '订阅管理系统',
      method: 'HEAD',
      target: 'https://subscription-manager.xhhb.dpdns.org/',
    },
  ],
  notification: {
    // 通知邮件统一在 callbacks.onStatusChange 中通过 Cloudflare Email Service REST API 发送
    // 需要的环境变量: CF_API_TOKEN(Secret)、CF_ACCOUNT_ID、MAIL_TO(可选)、MAIL_FROM(可选)
    // [Optional] timezone used in notification messages, default to "Etc/GMT"
    timeZone: 'Asia/Shanghai',
    // [Optional] grace period in minutes before sending a notification
    // 注意: gracePeriod 只作用于 notification.webhook，onStatusChange 里发信不受其约束
    //gracePeriod: 5,
  },
  callbacks: {
    onStatusChange: async (
      env: any,
      monitor: any,
      isUp: boolean,
      timeIncidentStart: number,
      timeNow: number,
      reason: string
    ) => {
      // 状态变化时立即发送邮件通知（Cloudflare Email Service REST API）

      if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) {
        console.error('缺少 CF_API_TOKEN 或 CF_ACCOUNT_ID，跳过邮件通知')
        return
      }

      const mailTo: string = env.MAIL_TO || 'xiaohuihuib@qq.com'
      const mailFrom: string = env.MAIL_FROM || 'uptimeflare@xhhb.dpdns.org'

      try {
        const statusText = isUp ? '恢复正常 (UP)' : '服务中断 (DOWN)'
        const color = isUp ? '#4ade80' : '#ef4444' // green-400 : red-500
        const subject = `[${statusText}] ${monitor.name} 状态变更通知`

        let timeString = new Date(timeNow * 1000).toISOString()
        try {
          timeString = new Date(timeNow * 1000).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
        } catch (e) {}

        const htmlContent = `
          <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
            <h2 style="color: ${color};">${statusText}</h2>
            <p><strong>监控名称:</strong> ${monitor.name}</p>
            <p><strong>时间:</strong> ${timeString}</p>
            <p><strong>原因:</strong> ${reason}</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #888;">来自 UptimeFlare 监控报警</p>
          </div>
        `

        const payload = {
          to: mailTo,
          from: { address: mailFrom, name: 'UptimeFlare 状态监控' },
          subject: subject,
          html: htmlContent,
          text: `[${statusText}] ${monitor.name}\n时间: ${timeString}\n原因: ${reason}`,
        }

        const resp = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${env.CF_API_TOKEN}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
          }
        )

        // Cloudflare API 即使 HTTP 200 也可能 success=false，必须同时判断
        const data: any = await resp.json().catch(() => null)
        if (!resp.ok || !data?.success) {
          console.error(`Cloudflare Email Service 发送失败: ${resp.status} ${JSON.stringify(data?.errors ?? data)}`)
        }
      } catch (e) {
        console.error(`Error calling Cloudflare Email Service: ${e}`)
      }
    },
    onIncident: async (
      env: any,
      monitor: any,
      timeIncidentStart: number,
      timeNow: number,
      reason: string
    ) => {
      // 如果任何监控有正在进行的事件，此回调将每分钟调用一次
      // 在这里编写任何 Typescript 代码
    },
  },
}

// You can define multiple maintenances here
// During maintenance, an alert will be shown at status page
// Also, related downtime notifications will be skipped (if any)
// Of course, you can leave it empty if you don't need this feature

const maintenances: MaintenanceConfig[] = []

// Don't edit this line
export { maintenances, pageConfig, workerConfig }
