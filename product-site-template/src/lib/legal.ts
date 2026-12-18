import {site} from '@/config/site';
import type {Locale} from '@/content/types';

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

const en: Copy = {
  privacy: {
    title: 'Privacy Policy',
    description:
      'What this website stores in your browser, what its hosting provider records, and how to exercise your rights.',
    sections: [
      {
        heading: 'Who is responsible for this website',
        paragraphs: [
          `This website is operated by ${operator} (“we”, “us”), ${address}. Contact: ${email}.`,
          'These details are examples. Before publishing, replace them with the legal name, postal address and contact address of the person or organisation that operates the site.',
        ],
      },
      {
        heading: 'What this website stores in your browser',
        paragraphs: [
          'The interactive preview runs entirely in your browser. Nothing you type or click in the preview is sent to us, and this template does not include accounts, so no profile is created for you.',
          'Your language choice is stored in a cookie so the site opens in the language you selected. Your light or dark theme choice is stored in your browser’s local storage. Both are needed only to remember preferences you set and are not used for anything else. You can remove them by clearing site data in your browser.',
        ],
      },
      {
        heading: 'Server logs',
        paragraphs: [
          'Our hosting provider records standard request logs needed to deliver and secure the site, which may include your IP address, browser and device information, referring page and the time of a request. We do not use these logs to build a profile of visitors. Replace this paragraph with the fields and retention period of your actual host.',
        ],
      },
      {
        heading: 'Analytics and advertising',
        paragraphs: [
          'This template does not load analytics or advertising services. If you add them, update this page, list the providers and the data they collect, and obtain consent before loading them where the law requires it.',
        ],
      },
      {
        heading: 'Contact and links to other sites',
        paragraphs: [
          `If you email ${email}, we keep your message and email address only to respond and to keep a record of the exchange. Links to registration, download or contact destinations lead to services that are not part of this website; their own privacy notices apply.`,
        ],
      },
      {
        heading: 'Legal bases',
        paragraphs: [
          'Where the GDPR or the UK GDPR applies, we process request logs to provide and secure the site (legitimate interests), and language and theme preferences to provide the features you asked for (legitimate interests or pre-contractual steps, depending on your setup). Confirm these bases with the operator’s legal adviser before launch.',
        ],
      },
      {
        heading: 'Retention',
        paragraphs: [
          `Hosting logs: [retention period to be defined]. Messages received at ${email}: [retention period to be defined]. We keep personal data only as long as needed for the purposes above, to meet legal obligations or to resolve disputes.`,
        ],
      },
      {
        heading: 'Service providers and international transfers',
        paragraphs: [
          'Hosting and content delivery are provided by third parties that process data on our instructions and may be located outside your country. Where data leaves the EEA, the United Kingdom or Switzerland, we rely on safeguards such as adequacy decisions or Standard Contractual Clauses. List the actual providers and the safeguard that applies to each before launch.',
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'Where the GDPR or similar laws apply, you may ask to access, correct, delete or restrict the personal data we hold about you, object to processing based on legitimate interests, or request a portable copy. You may also lodge a complaint with your local supervisory authority.',
          `To make a request, email ${email}. We may ask you to confirm your identity and respond within the period required by applicable law.`,
        ],
      },
      {
        heading: 'Changes',
        paragraphs: [`We update this page when our practices change. The date at the top shows the latest revision. Questions: ${email}.`],
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    description: 'The conditions for using this website, the status of its demo content, and the limits of the operator’s responsibility.',
    sections: [
      {
        heading: 'Who provides this website',
        paragraphs: [
          `This website is operated by ${operator} (“we”, “us”), ${address}. Contact: ${email}. These details are examples and must be replaced before publishing.`,
        ],
      },
      {
        heading: 'Using the website',
        paragraphs: [
          'You may browse and use the interactive preview for personal, non-commercial purposes. You agree not to interfere with the operation of the site, not to probe it with automated tools at a volume that burdens the service, and not to use it for unlawful purposes.',
          'If you add accounts, payments or user content, extend these terms with the rules that apply to those features before launch.',
        ],
      },
      {
        heading: 'A fictional product',
        paragraphs: [
          `${site.name} is a fictional product created to demonstrate a website template. The preview is a scripted interface: it does not send prompts to an AI service, does not open your files and does not connect to any account. Nothing on this site is an offer to provide AI services.`,
          'Descriptions of other products are illustrative, not verified competitor reviews.',
        ],
      },
      {
        heading: 'Intellectual property',
        paragraphs: [
          `The design, code and written content of this website belong to ${operator} or their licensors unless stated otherwise. Product names, trademarks and content reachable through external links belong to their respective owners and are not endorsed by this site.`,
        ],
      },
      {
        heading: 'Availability and liability',
        paragraphs: [
          'The website is provided “as is”. We aim to keep it accurate and available but do not guarantee that it will be uninterrupted or free of errors, and we may change or discontinue parts of it.',
          'To the extent permitted by law, we are not liable for indirect or consequential loss arising from your use of the site. Nothing in these terms excludes liability that cannot be excluded under applicable law, including your statutory rights as a consumer.',
        ],
      },
      {
        heading: 'Changes to these terms',
        paragraphs: ['We may update these terms. The date at the top shows the latest revision, and continued use of the site after a revision means you accept the revised terms.'],
      },
      {
        heading: 'Governing law',
        paragraphs: [
          `These terms are governed by ${site.legal.jurisdiction}, without prejudice to mandatory consumer protection rules that apply in your country of residence. Replace this clause with the governing law that fits the operator and its audience. Questions: ${email}.`,
        ],
      },
    ],
  },
  refunds: {
    title: 'Refund Policy',
    description: 'This website is free and sells nothing. What that means today, and what must be added before paid features are introduced.',
    sections: [
      {
        heading: 'Who provides this website',
        paragraphs: [
          `This website is operated by ${operator} (“we”, “us”), ${address}. Contact: ${email}. These details are examples and must be replaced before publishing.`,
        ],
      },
      {
        heading: 'No sales on this website',
        paragraphs: [
          'Everything on this website is free of charge. We do not sell subscriptions, licences, digital goods or services here, and no payment can be made through this site. Because nothing is purchased here, there are no payments to refund.',
          'Registration, download and contact buttons lead to external services. Purchases made there are governed by that provider’s refund terms, which you should read before you pay.',
        ],
      },
      {
        heading: 'Before adding paid features',
        paragraphs: [
          'If this website later sells products or services, replace this page before the first sale. State the price and currency, the billing period, how to cancel, the conditions for refunds, the refund method and timing, and how to request one.',
          'Where consumers have a statutory right of withdrawal, such as the 14-day right for distance contracts in the European Union, describe it accurately together with any exception that applies, such as digital content supplied immediately at the consumer’s express request. A refund policy must not remove or misstate rights that consumers have by law.',
        ],
      },
      {
        heading: 'Contact',
        paragraphs: [
          `If you believe a payment was taken in connection with this website, email ${email} with the date, the amount and the name shown on the payment so that it can be investigated.`,
        ],
      },
    ],
  },
};

const zh: Copy = {
  privacy: {
    title: '隐私政策',
    description: '本网站会在你的浏览器中保存哪些内容、托管服务商会记录什么，以及你如何行使自己的权利。',
    sections: [
      {
        heading: '谁负责本网站',
        paragraphs: [
          `本网站由 ${operator}（以下简称“我们”）运营，地址：${address}。联系方式：${email}。`,
          '以上均为示例信息。上线前请替换为实际运营者的法定名称、邮政地址和联系方式。',
        ],
      },
      {
        heading: '本网站在浏览器中保存的内容',
        paragraphs: [
          '交互预览完全在你的浏览器中运行。你在预览中输入或点击的内容不会发送给我们；本模板不包含账号系统，因此不会为你创建任何用户档案。',
          '你的语言选择会保存在 Cookie 中，以便下次访问时使用所选语言；浅色或深色主题选择保存在浏览器的本地存储中。二者只用于记住你主动设置的偏好，不会用于其他用途。你可以在浏览器中清除本站数据来删除它们。',
        ],
      },
      {
        heading: '服务器日志',
        paragraphs: [
          '托管服务商会记录提供和保障网站运行所需的标准请求日志，其中可能包含 IP 地址、浏览器与设备信息、来源页面和请求时间。我们不会利用这些日志建立访客画像。上线前请根据实际托管服务商填写具体字段和保存期限。',
        ],
      },
      {
        heading: '分析与广告',
        paragraphs: ['本模板不加载任何分析或广告服务。如果你添加了此类服务，请同步更新本页，列明服务提供商及其收集的数据，并在法律要求的范围内先取得同意再加载。'],
      },
      {
        heading: '联系我们与其他网站的链接',
        paragraphs: [
          `如果你发送邮件至 ${email}，我们只会为回复你并保留沟通记录而保存你的邮件内容和邮箱地址。注册、下载或联系等外部链接指向不属于本网站的服务，适用其各自的隐私说明。`,
        ],
      },
      {
        heading: '处理个人数据的法律依据',
        paragraphs: [
          '在《通用数据保护条例》（GDPR）或英国 GDPR 适用的情况下，我们基于正当利益处理请求日志以提供和保障网站安全，并基于正当利益或履行合同所必需的步骤（视具体配置而定）处理语言和主题偏好。上线前请由运营者的法律顾问确认这些依据。',
        ],
      },
      {
        heading: '保存期限',
        paragraphs: [
          `托管日志：[待填写的保存期限]。发送至 ${email} 的邮件：[待填写的保存期限]。我们只在实现上述目的、履行法律义务或解决争议所需的期限内保存个人数据。`,
        ],
      },
      {
        heading: '服务提供商与跨境传输',
        paragraphs: [
          '托管和内容分发由第三方提供，它们按照我们的指示处理数据，并可能位于你所在国家或地区之外。当数据传输至欧洲经济区、英国或瑞士以外时，我们依赖充分性决定或标准合同条款等保障措施。上线前请列明实际的服务提供商及各自适用的保障措施。',
        ],
      },
      {
        heading: '你的权利',
        paragraphs: [
          '在 GDPR 或类似法律适用的情况下，你可以要求访问、更正、删除或限制我们持有的你的个人数据，反对基于正当利益的处理，或要求获取可移植的数据副本，也可以向当地监管机构投诉。',
          `如需提出请求，请发送邮件至 ${email}。我们可能需要你确认身份，并会在适用法律规定的期限内答复。`,
        ],
      },
      {
        heading: '政策变更',
        paragraphs: [`当我们的处理方式发生变化时，我们会更新本页，页首日期为最近一次修订的时间。如有疑问，请联系 ${email}。`],
      },
    ],
  },
  terms: {
    title: '服务条款',
    description: '使用本网站的条件、演示内容的性质，以及运营者责任的边界。',
    sections: [
      {
        heading: '本网站的提供者',
        paragraphs: [
          `本网站由 ${operator}（以下简称“我们”）运营，地址：${address}。联系方式：${email}。以上均为示例信息，上线前必须替换。`,
        ],
      },
      {
        heading: '使用本网站',
        paragraphs: [
          '你可以出于个人、非商业目的浏览和使用交互预览。你同意不干扰网站的正常运行，不以会给服务造成负担的规模用自动化工具探测本站，也不将本站用于非法用途。',
          '如果你添加了账号、支付或用户内容功能，请在上线前补充适用于这些功能的条款。',
        ],
      },
      {
        heading: '这是一个虚构产品',
        paragraphs: [
          `${site.name} 是为展示网站模板而设计的虚构产品。预览是一个预设的脚本界面：它不会向 AI 服务发送请求，不会打开你的文件，也不会连接任何账号。本网站上的任何内容都不构成提供 AI 服务的要约。`,
          '对其他产品的描述仅作说明用途，并非经过核实的竞品评测。',
        ],
      },
      {
        heading: '知识产权',
        paragraphs: [
          `除另有说明外，本网站的设计、代码和文字内容归 ${operator} 或其许可方所有。通过外部链接访问到的产品名称、商标和内容归其各自所有者所有，本网站不作任何背书。`,
        ],
      },
      {
        heading: '可用性与责任',
        paragraphs: [
          '本网站按“现状”提供。我们努力保持内容准确、服务可用，但不保证网站不会中断或没有错误，并可能变更或停止部分内容。',
          '在法律允许的范围内，我们对因使用本网站而产生的间接损失或后果性损失不承担责任。本条款不排除依法不能排除的责任，包括你作为消费者依法享有的权利。',
        ],
      },
      {
        heading: '条款变更',
        paragraphs: ['我们可能更新本条款。页首日期为最近一次修订的时间；条款修订后继续使用本网站，即表示你接受修订后的条款。'],
      },
      {
        heading: '适用法律',
        paragraphs: [
          `本条款受 ${site.legal.jurisdiction} 管辖，但不影响你居住地强制性消费者保护规定的适用。请将本条替换为符合运营者及其受众的适用法律。如有疑问，请联系 ${email}。`,
        ],
      },
    ],
  },
  refunds: {
    title: '退款政策',
    description: '本网站免费且不销售任何商品。这是目前的情况，以及在引入付费功能前必须补充的内容。',
    sections: [
      {
        heading: '本网站的提供者',
        paragraphs: [
          `本网站由 ${operator}（以下简称“我们”）运营，地址：${address}。联系方式：${email}。以上均为示例信息，上线前必须替换。`,
        ],
      },
      {
        heading: '本网站不进行销售',
        paragraphs: [
          '本网站上的所有内容均免费提供。我们不在此销售订阅、许可证、数字商品或服务，也无法通过本网站付款。由于没有购买行为，也就不存在需要退款的款项。',
          '注册、下载和联系按钮指向外部服务。在那里完成的购买适用该服务提供商的退款条款，请在付款前仔细阅读。',
        ],
      },
      {
        heading: '在添加付费功能之前',
        paragraphs: [
          '如果本网站日后销售产品或服务，请在首次销售前替换本页。请说明价格和币种、计费周期、取消方式、退款条件、退款方式和时限，以及申请退款的途径。',
          '在消费者享有法定撤回权的情况下（例如欧盟针对远程合同的 14 天撤回权），请准确说明该权利及任何适用的例外情形，例如应消费者明确要求立即提供的数字内容。退款政策不得排除或歪曲消费者依法享有的权利。',
        ],
      },
      {
        heading: '联系我们',
        paragraphs: [
          `如果你认为有与本网站相关的扣款，请发送邮件至 ${email}，并注明扣款日期、金额和付款记录中显示的名称，以便我们核查。`,
        ],
      },
    ],
  },
};

export function getLegalDoc(slug: LegalSlug, locale: Locale): LegalDoc {
  return (locale === 'zh' ? zh : en)[slug];
}
