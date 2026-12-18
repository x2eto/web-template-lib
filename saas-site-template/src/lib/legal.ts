import {site} from '@/config/site';
import type {Locale} from '@/i18n/routing';

export const legalSlugs = ['privacy', 'terms', 'refunds'] as const;
export type LegalSlug = (typeof legalSlugs)[number];

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDoc {
  title: string;
  description: string;
  sections: LegalSection[];
}

type Copy = Record<LegalSlug, {title: string; description: string; sections: LegalSection[]}>;

const email = site.supportEmail;
const operator = site.legal.operatorName;
const address = site.legal.address;
const refundWindow = String(site.legal.refundWindowDays);

const en: Copy = {
  privacy: {
    title: 'Privacy Policy',
    description:
      'What we store when you create an account, buy a plan or upload a file, why we store it, and how to exercise your rights.',
    sections: [
      {
        heading: 'Who is responsible for your data',
        paragraphs: [
          `${operator} (“we”, “us”) operates this website and is the controller of the personal data described here. Postal address: ${address}. Contact: ${email}.`,
          'These details are examples. Before publishing, replace them with the legal name, postal address and contact address of the organisation that operates the site.',
        ],
      },
      {
        heading: 'The data we process and why',
        paragraphs: [
          'Account and sign-in. When you sign up we store your name, email address and a hashed password, together with the time of creation and whether your email is confirmed. Sign-in sessions store a session token, its expiry, your IP address and browser description. Social sign-in with Google or GitHub, when enabled, stores the provider, your account ID at that provider and access tokens needed to keep the connection working. This data is needed to create and secure your account (performing our contract with you).',
          'Emails. Confirmation and password-reset emails pass through an outbox that stores the recipient address, the message type and delivery status until the message is sent. This is necessary to operate the account (performing our contract with you).',
          'Orders, subscriptions and entitlements. When you pay, we store the offer, amount, currency, status, provider and customer reference, the rights the order grants and when they end or are revoked. Payments are collected by the payment provider (Stripe or Paddle), and we do not receive your card details. This is necessary to deliver what you paid for, keep records and meet tax and accounting obligations (performing our contract and legal obligation).',
          'Files you upload. Uploaded files are stored together with their name, type, size and owner so that you can download or delete them (performing our contract with you).',
          'Preferences and logs. A cookie remembers your language choice and local storage remembers your theme; both only serve the preference you set. The hosting provider records request logs, which may include IP address, browser and device information, to deliver and secure the site (legitimate interests). Replace this paragraph with the fields and retention period of your actual host.',
        ],
      },
      {
        heading: 'Service providers and international transfers',
        paragraphs: [
          'We use third parties to run the service: hosting and database providers, the payment provider, the email delivery service and, when configured, object storage for uploaded files. They process data on our instructions and may be located outside your country.',
          'Where data leaves the EEA, the United Kingdom or Switzerland, we rely on safeguards such as the European Commission’s adequacy decisions or Standard Contractual Clauses. List the actual providers, their locations and the safeguard that applies to each before launch.',
        ],
      },
      {
        heading: 'How long we keep data',
        paragraphs: [
          'We keep account data for as long as your account exists. Order and payment records are kept for the period required by tax and accounting law. Uploaded files are deleted when you delete them or close your account. Delivery records for transactional emails are kept for [retention period to be defined], and hosting logs for [retention period to be defined]. Confirm these periods with the operator before launch.',
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'Where the GDPR, the UK GDPR or similar laws apply, you may ask to access, correct, delete or restrict the personal data we hold about you, object to processing based on legitimate interests, or request a portable copy of data you provided to us. You may also lodge a complaint with your local supervisory authority.',
          `To make a request, email ${email}. We may ask you to confirm your identity and respond within the period required by applicable law. This template does not include an automated export or account-deletion feature; requests are handled by the operator. Some records, such as paid orders, may need to be kept to comply with legal obligations.`,
        ],
      },
      {
        heading: 'Security',
        paragraphs: [
          'Session cookies are marked HttpOnly and secure on HTTPS connections, passwords are stored as hashes, and uploaded files are served only to their owner. No system is completely secure; if a breach affects your rights, we will notify you and the authorities where the law requires it.',
        ],
      },
      {
        heading: 'Changes',
        paragraphs: [
          `When we change this policy, the date at the top changes as well. Questions about this policy can be sent to ${email}.`,
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    description:
      'The agreement for using this website, creating an account, subscribing to the hosted workspace or buying the desktop licence.',
    sections: [
      {
        heading: 'Who provides the service',
        paragraphs: [
          `This website is operated by ${operator} (“we”, “us”), ${address}. Contact: ${email}. These details are examples and must be replaced before publishing.`,
        ],
      },
      {
        heading: 'Your account',
        paragraphs: [
          'You may create one account with a valid email address and must keep your password confidential. You are responsible for activity carried out through your account. You must be old enough to enter into a contract under the law of your country, and you confirm that the information you give us is accurate.',
          'We may suspend or close an account that is used to break these terms, interfere with the service or harm other users.',
        ],
      },
      {
        heading: 'Using the service and your content',
        paragraphs: [
          'You may use the service only for lawful purposes. You keep ownership of the files you upload and give us permission to store and process them only to provide the service to you. Do not upload content you have no right to use or that infringes the rights of others.',
          'You may not probe or disrupt the service, circumvent payment or access limits, or access other users’ data.',
        ],
      },
      {
        heading: 'Subscriptions',
        paragraphs: [
          'The monthly and yearly workspace plans are subscriptions. A subscription renews automatically at the end of each billing period until you cancel it, and the card or payment method on file is charged the then-current price. You can cancel at any time from the billing section of your account. Cancelling stops the next renewal; you keep access until the end of the period you already paid for, and cancelling does not refund earlier periods.',
          'We will give notice of price changes before they take effect in the way the law requires.',
        ],
      },
      {
        heading: 'Desktop licence',
        paragraphs: [
          'The desktop buyout is a one-time payment. It grants a licence to use the current desktop version for as long as the licence terms of that version allow, together with updates released within twelve months of purchase. Cloud compute and hosted workspace access are not included.',
        ],
      },
      {
        heading: 'Payments, cancellation and refunds',
        paragraphs: [
          `Prices are shown in US dollars; the payment provider calculates any applicable tax at checkout. Access to what you buy starts when the payment provider confirms the payment. Refunds and your statutory rights are described in the Refund Policy. Email ${email} to ask for a refund or report a payment problem.`,
        ],
      },
      {
        heading: 'Changes to the service and these terms',
        paragraphs: [
          'We may change or discontinue features of the service. If we change these terms, the date at the top shows the latest revision, and we will notify you of changes that affect you in the way the law requires.',
        ],
      },
      {
        heading: 'Liability',
        paragraphs: [
          'The service is provided “as is”. To the extent permitted by law, we are not liable for indirect or consequential loss, or for loss of data you did not keep a copy of. Nothing in these terms excludes liability that cannot be excluded under applicable law, including your statutory rights as a consumer.',
        ],
      },
      {
        heading: 'Governing law',
        paragraphs: [
          `These terms are governed by ${site.legal.jurisdiction}, without prejudice to mandatory consumer protection rules that apply in your country of residence. Replace this clause with the governing law that fits the operator and its audience.`,
        ],
      },
    ],
  },
  refunds: {
    title: 'Refund Policy',
    description: 'How refunds work for subscriptions and the desktop licence, how to cancel, and the rights you keep as a consumer.',
    sections: [
      {
        heading: 'Who provides the service',
        paragraphs: [
          `This website is operated by ${operator} (“we”, “us”), ${address}. Contact: ${email}. These details are examples and must be replaced before publishing.`,
        ],
      },
      {
        heading: 'Our refund window',
        paragraphs: [
          `As a commercial policy, we refund a subscription payment or the desktop licence if you ask within ${refundWindow} days of the payment and we have not yet provided the service or delivered the licence. This is an example rule: confirm the window and the conditions with the operator before launch.`,
          `To request a refund, email ${email} with the email address of your account and, if you have it, the order number. Do not send your card details or password. We confirm receipt within a reasonable time and process approved refunds to the original payment method; your bank may take additional time to post the refund.`,
        ],
      },
      {
        heading: 'Cancelling a subscription is not a refund',
        paragraphs: [
          'You can cancel a subscription at any time from the billing section of your account. Cancelling stops the next renewal. You keep access until the end of the period you already paid for, and cancelling does not refund periods that have already started.',
        ],
      },
      {
        heading: 'What happens to your access',
        paragraphs: [
          'When an order is refunded, the rights that came from that order end. Rights you hold from other orders are not affected.',
        ],
      },
      {
        heading: 'Your statutory rights',
        paragraphs: [
          'Nothing in this policy affects rights you have under the law of your country. If you are a consumer in the European Union, you normally have the right to withdraw from a distance contract within 14 days without giving a reason. For digital content or services, this right may end only when the legal conditions are met, including your express request to start delivery during the withdrawal period and your acknowledgement that you then lose the right once delivery has begun. Paying does not by itself waive this right.',
          `If you think a payment was taken in error, email ${email} with the date, the amount and the name shown on the payment so that it can be investigated.`,
        ],
      },
    ],
  },
};

const zh: Copy = {
  privacy: {
    title: '隐私政策',
    description: '当你创建账号、购买方案或上传文件时，我们会保存哪些数据、为什么保存，以及你如何行使自己的权利。',
    sections: [
      {
        heading: '谁对你的数据负责',
        paragraphs: [
          `本网站由 ${operator}（以下简称“我们”）运营，我们是本页所述个人数据的控制者。邮政地址：${address}。联系方式：${email}。`,
          '以上均为示例信息。上线前请替换为实际运营者的法定名称、邮政地址和联系方式。',
        ],
      },
      {
        heading: '我们处理的数据及其目的',
        paragraphs: [
          '账号与登录。注册时我们会保存你的姓名、邮箱地址和经过哈希处理的密码，以及创建时间和邮箱是否已确认的状态。登录会话会保存会话令牌及其有效期、你的 IP 地址和浏览器信息。启用 Google 或 GitHub 登录时，我们会保存服务提供商、你在该提供商处的账号标识以及维持登录所需的访问令牌。这些数据用于创建和保护你的账号（履行与你的合同）。',
          '邮件。确认邮件和密码重置邮件会经过发件队列，队列在发送完成前保存收件人地址、邮件类型和投递状态。这是运营账号所必需的（履行与你的合同）。',
          '订单、订阅与权益。付款时我们会保存所购方案、金额、币种、状态、支付服务商和客户标识，以及该订单授予的权益及其到期或撤销时间。款项由支付服务商（Stripe 或 Paddle）收取，我们不会收到你的银行卡信息。这些数据用于交付你购买的内容、保存记录并履行税务和会计义务（履行合同和法定义务）。',
          '你上传的文件。上传的文件会连同文件名、类型、大小和所有者一起保存，以便你下载或删除（履行与你的合同）。',
          '偏好设置与日志。Cookie 会记住你的语言选择，本地存储会记住你的主题设置，二者只用于实现你主动设置的偏好。托管服务商会记录请求日志，其中可能包含 IP 地址、浏览器与设备信息，用于提供和保障网站安全（正当利益）。上线前请根据实际托管服务商填写具体字段和保存期限。',
        ],
      },
      {
        heading: '服务提供商与跨境传输',
        paragraphs: [
          '我们使用第三方服务来运行本站：托管与数据库服务商、支付服务商、邮件投递服务，以及在配置后用于存储上传文件的对象存储。它们按照我们的指示处理数据，并可能位于你所在国家或地区之外。',
          '当数据传输至欧洲经济区、英国或瑞士以外时，我们依赖充分性决定或标准合同条款等保障措施。上线前请列明实际的服务提供商、其所在地及各自适用的保障措施。',
        ],
      },
      {
        heading: '保存期限',
        paragraphs: [
          '账号数据在你的账号存续期间保存。订单和支付记录按税务和会计法律要求的期限保存。你删除文件或注销账号后，上传的文件会被删除。事务性邮件的投递记录保存 [待填写的保存期限]，托管日志保存 [待填写的保存期限]。上线前请与运营者确认这些期限。',
        ],
      },
      {
        heading: '你的权利',
        paragraphs: [
          '在 GDPR、英国 GDPR 或类似法律适用的情况下，你可以要求访问、更正、删除或限制我们持有的你的个人数据，反对基于正当利益的处理，或要求获取你提供给我们的数据的可移植副本，也可以向当地监管机构投诉。',
          `如需提出请求，请发送邮件至 ${email}。我们可能需要你确认身份，并会在适用法律规定的期限内答复。本模板不包含自动导出或注销账号的功能，相关请求由运营者人工处理。为履行法律义务，部分记录（例如已付款的订单）可能需要继续保留。`,
        ],
      },
      {
        heading: '安全',
        paragraphs: [
          '会话 Cookie 在 HTTPS 连接下带有 HttpOnly 和安全标记，密码以哈希形式保存，上传的文件只对其所有者开放。没有任何系统是绝对安全的；如果发生影响你权益的数据泄露，我们会在法律要求的范围内通知你和相关监管机构。',
        ],
      },
      {
        heading: '政策变更',
        paragraphs: [`当我们修改本政策时，页首日期会同步更新。如对本政策有疑问，请联系 ${email}。`],
      },
    ],
  },
  terms: {
    title: '服务条款',
    description: '使用本网站、创建账号、订阅托管工作区或购买桌面版许可证的协议。',
    sections: [
      {
        heading: '服务提供者',
        paragraphs: [
          `本网站由 ${operator}（以下简称“我们”）运营，地址：${address}。联系方式：${email}。以上均为示例信息，上线前必须替换。`,
        ],
      },
      {
        heading: '你的账号',
        paragraphs: [
          '你可以使用有效邮箱创建一个账号，并须妥善保管密码。你对通过自己账号进行的活动负责。你必须达到所在地法律规定的订立合同的年龄，并确认提供给我们的信息真实准确。',
          '对于违反本条款、干扰服务或损害其他用户的账号，我们可以暂停或关闭。',
        ],
      },
      {
        heading: '使用服务与你的内容',
        paragraphs: [
          '你只能将本服务用于合法目的。你上传的文件归你所有，你仅授权我们为向你提供服务而存储和处理这些文件。请勿上传你无权使用或侵犯他人权益的内容。',
          '你不得探测或干扰服务、规避付款或访问限制，也不得访问其他用户的数据。',
        ],
      },
      {
        heading: '订阅',
        paragraphs: [
          '按月和按年的工作区方案属于订阅。订阅会在每个计费周期结束时自动续订，直到你取消，并按当时的价格向你绑定的银行卡或支付方式收费。你可以随时在账号的账单管理中取消订阅。取消后会停止下一次续订；在已付费周期结束前你仍可使用服务，取消不会退还已开始的周期。',
          '如价格发生变动，我们会按法律要求的方式在生效前通知你。',
        ],
      },
      {
        heading: '桌面版许可证',
        paragraphs: [
          '桌面版买断为一次性付款。它授予你在该版本许可条款允许的范围内长期使用当前桌面版本的许可，并包含购买后十二个月内发布的更新。云计算资源和托管工作区不包含在内。',
        ],
      },
      {
        heading: '付款、取消与退款',
        paragraphs: [
          `价格以美元显示，适用税费由支付服务商在结账时计算。购买的内容在支付服务商确认付款后开通访问权限。退款事宜及你的法定权利见退款政策。如需申请退款或反馈付款问题，请发送邮件至 ${email}。`,
        ],
      },
      {
        heading: '服务与本条款的变更',
        paragraphs: [
          '我们可能变更或停止服务的部分功能。如果我们修改本条款，页首日期为最近一次修订的时间，并会按法律要求的方式通知你影响你的变更。',
        ],
      },
      {
        heading: '责任',
        paragraphs: [
          '本服务按“现状”提供。在法律允许的范围内，我们对间接损失或后果性损失，以及你未保留副本的数据丢失不承担责任。本条款不排除依法不能排除的责任，包括你作为消费者依法享有的权利。',
        ],
      },
      {
        heading: '适用法律',
        paragraphs: [
          `本条款受 ${site.legal.jurisdiction} 管辖，但不影响你居住地强制性消费者保护规定的适用。请将本条替换为符合运营者及其受众的适用法律。`,
        ],
      },
    ],
  },
  refunds: {
    title: '退款政策',
    description: '订阅与桌面版许可证如何退款、如何取消订阅，以及你作为消费者保留的权利。',
    sections: [
      {
        heading: '服务提供者',
        paragraphs: [
          `本网站由 ${operator}（以下简称“我们”）运营，地址：${address}。联系方式：${email}。以上均为示例信息，上线前必须替换。`,
        ],
      },
      {
        heading: '我们的退款期限',
        paragraphs: [
          `作为一项商业政策，如果你在付款后 ${refundWindow} 天内提出申请，且我们尚未提供服务或交付许可证，我们会为订阅付款或桌面版许可证退款。这是一条示例规则：上线前请与运营者确认退款期限和条件。`,
          `如需申请退款，请发送邮件至 ${email}，注明你的账号邮箱以及订单号（如有）。请勿提供银行卡信息或密码。我们会在合理时间内确认收到申请，并将批准的退款退回原支付方式；银行入账可能需要额外时间。`,
        ],
      },
      {
        heading: '取消订阅不等于退款',
        paragraphs: [
          '你可以随时在账号的账单管理中取消订阅。取消后会停止下一次续订；在已付费周期结束前你仍可使用服务，取消不会退还已开始的周期。',
        ],
      },
      {
        heading: '退款后的权益变化',
        paragraphs: ['订单退款后，该订单授予的权益随之终止。你通过其他订单获得的权益不受影响。'],
      },
      {
        heading: '你的法定权利',
        paragraphs: [
          '本政策不影响你依据所在国家或地区法律享有的权利。如果你是欧盟消费者，通常有权在 14 天内无理由撤销远程合同。对于数字内容或服务，只有在满足法定条件时该权利才会终止，包括你在撤回期内明确要求开始提供，并确认在开始提供后即失去撤回权。付款本身并不意味着你放弃该权利。',
          `如果你认为存在错误扣款，请发送邮件至 ${email}，并注明扣款日期、金额和付款记录中显示的名称，以便我们核查。`,
        ],
      },
    ],
  },
};

export function getLegalDoc(slug: LegalSlug, locale: Locale): LegalDoc {
  return (locale === 'zh' ? zh : en)[slug];
}
