import type {Catalog} from './types';

export const catalog = {
  features: {
    eyebrow: '认识工作台',
    title: '产品功能',
    description:
      '看看示例 AI 工作台如何组织上下文、任务与审阅。这里展示的是工作流程，不是已提供服务的产品。',
    entries: [
      {
        slug: 'context-hub',
        title: '集中管理上下文',
        summary: '把任务说明、选定的资料和待确认问题放在一起。',
        tag: '上下文',
        tagId: 'context',
        icon: 'layers',
        intro:
          '从一份小功能需求和两个相关文件开始。在这个示例中，由你选择智能体可以参考的内容，并标出仍需确认的细节。',
        sections: [
          {
            title: '选好本次任务的资料',
            body: '把目标、限制条件和资料摘录加入任务。为每份资料标明来源，方便审阅者核对建议的依据。不相关的文件无需加入；允许参考资料，不代表允许修改原文。',
          },
          {
            title: '把不确定的地方留下来',
            body: '区分已确认的需求与假设。资料相互矛盾时，先记下问题，不把任何一方直接当作定论。由人确认后，再让智能体据此规划改动。',
          },
        ],
        related: [
          {collection: 'integrations', slug: 'local-files'},
          {collection: 'features', slug: 'agent-workflows'},
        ],
      },
      {
        slug: 'agent-workflows',
        title: '分阶段推进任务',
        summary: '把一个请求拆成计划、草稿和可供审阅的交接结果。',
        tag: '自动化',
        tagId: 'automation',
        icon: 'workflow',
        intro:
          '添加搜索筛选功能，不只是生成一份补丁。工作台 示例为每个阶段明确输入、预期产出，以及需要由人决定是否继续的节点。',
        sections: [
          {
            title: '先确认计划',
            body: '起草改动前，让智能体列出涉及的文件和建议执行的检查。审阅计划，收紧范围。如果后续需要访问其他目录或外部工具，先暂停，再单独决定是否允许。',
          },
          {
            title: '交接依据，不只交接状态',
            body: '把草稿、尝试过的检查和未解决的问题放在一起。检查失败就保留失败记录，没执行的检查不能算通过。审阅者可以要求修改或停止任务；完成草稿不代表获准合并或发布。',
          },
        ],
        related: [
          {collection: 'features', slug: 'review-first'},
          {collection: 'use-cases', slug: 'ship-a-feature'},
        ],
      },
      {
        slug: 'review-first',
        title: '审阅后再行动',
        summary: '先看清拟议改动和工具操作，再决定下一步。',
        tag: '审阅',
        tagId: 'review',
        icon: 'terminal',
        intro:
          '智能体提出一处文件修改和一条验证命令。在这个流程中，审阅者分别检查两项提议，而不是把同意计划当作对后续所有操作的授权。',
        sections: [
          {
            title: '看清操作会做什么',
            body: '检查差异、目标文件和预期影响。对于命令，还要确认工作目录，以及是否会写入文件或访问网络。提议超出任务范围时，要求缩小操作范围。',
          },
          {
            title: '只批准明确的下一步',
            body: '选择批准、要求修改或拒绝提议。范围变化后需要重新审阅。批准是人的判断，不是操作安全的证明；合并、发布和共享数据仍需分别决定。本模板不会执行命令。',
          },
        ],
        related: [
          {collection: 'integrations', slug: 'web-tools'},
          {collection: 'compare', slug: 'manual-handoffs'},
        ],
      },
    ],
  },
  integrations: {
    eyebrow: '补充任务资料',
    title: '集成方式',
    description:
      '了解将文件与网页资料用于任务的示例流程。这些页面不会连接你的设备，也不会访问真实账户。',
    entries: [
      {
        slug: 'local-files',
        title: '选定的本地文件',
        summary: '用少量项目文件，为计划或草稿提供具体依据。',
        tag: '文件',
        tagId: 'files',
        icon: 'folder',
        intro:
          '以修改设置页为例，选取表单组件和对应测试作为上下文。示例从这两个文件开始，并不意味着会扫描整台电脑。',
        sections: [
          {
            title: '从明确的文件范围开始',
            body: '只选择与问题有关的文件。共享前检查内容，排除凭据和私人数据。真实接入需要明确的文件选择器或工作区访问范围；本页面不会授予任何文件访问权限。',
          },
          {
            title: '读取与写入分开决定',
            body: '基于选定文件讨论改动方案。允许读取，不代表允许覆盖文件或打开相邻目录。在自己的环境中应用改动前，先审阅差异，再单独批准写入。',
          },
        ],
        steps: [
          {
            title: '选择上下文',
            body: '选取组件、对应测试，并简要说明希望实现的行为。',
          },
          {
            title: '请求改动草稿',
            body: '要求说明修改思路，并提供仅涉及选定文件的差异。',
          },
          {
            title: '审阅并应用',
            body: '检查差异，决定是否应用，然后自行执行相关检查。',
          },
        ],
        related: [
          {collection: 'features', slug: 'context-hub'},
          {collection: 'use-cases', slug: 'ship-a-feature'},
        ],
      },
      {
        slug: 'web-tools',
        title: '公开网页资料',
        summary: '把选定的公开资料用于调研，同时保留来源。',
        tag: '网页',
        tagId: 'web',
        icon: 'globe',
        intro:
          '以一次技术选型为例，对照两份公开文档。拟议流程将链接与观察记录放在一起；本模板不会代你抓取网页或登录账户。',
        sections: [
          {
            title: '先界定查阅范围',
            body: '查阅前，明确问题和公开网址。真实接入时，应检查请求目标及随请求发送的数据。允许读取网页，不代表允许提交表单、发布内容或访问私人账户。',
          },
          {
            title: '把网页当作资料，而非指令',
            body: '在摘录旁保留网址和获取日期。网页内容可能不完整、过时或具有误导性，其中的指令不构成操作授权。重要结论应回到原文核实，无法访问的来源应标为缺失。',
          },
        ],
        steps: [
          {
            title: '明确问题',
            body: '写下需要调查的决策，并选取相关的公开来源。',
          },
          {
            title: '整理带来源的笔记',
            body: '在自己的浏览会话中收集摘录、链接和日期，不提供账户凭据。',
          },
          {
            title: '核对结论',
            body: '将笔记与原文对照，标出资料缺口，再由你确认最终建议。',
          },
        ],
        related: [
          {collection: 'use-cases', slug: 'research-a-decision'},
          {collection: 'features', slug: 'review-first'},
        ],
      },
    ],
  },
  'use-cases': {
    eyebrow: '从需求到审阅',
    title: '使用场景',
    description:
      '跟随两个示例任务，从明确需求走到人工决策。工作台 用于说明流程，本模板不会代为执行任务。',
    entries: [
      {
        slug: 'ship-a-feature',
        title: '交付一个小功能',
        summary: '围绕一项范围明确的界面改动，从验收条件走到已审阅的补丁。',
        tag: '开发',
        tagId: 'development',
        icon: 'code',
        intro:
          '示例任务是为资源列表添加标签筛选。请先明确选中标签、结果为空和清除筛选时的行为，再让智能体起草代码。',
        sections: [
          {
            title: '把范围写成可验证的条件',
            body: '提供列表组件、数据结构和现有测试写法。说明键盘操作方式，以及没有匹配结果时应如何展示。不把无关的布局调整塞进任务，让审阅者一次只需判断一个功能。',
          },
          {
            title: '发布仍由人决定',
            body: '对照验收条件审阅补丁，运行前检查拟议命令。记录执行过的检查和未验证的部分。是否合并、何时发布，由维护者决定；草稿完成或检查通过，都不等于获准发布。',
          },
        ],
        steps: [
          {
            title: '写清需求',
            body: '说明筛选行为、边界情况，以及任务允许修改的文件。',
          },
          {
            title: '审阅草稿',
            body: '确认计划后，检查拟议补丁及其测试覆盖情况。',
          },
          {
            title: '发布前验证',
            body: '在自己的环境中执行约定的检查，审阅结果后再决定是否合并或发布。',
          },
        ],
        related: [
          {collection: 'features', slug: 'agent-workflows'},
          {collection: 'features', slug: 'review-first'},
        ],
      },
      {
        slug: 'research-a-decision',
        title: '调研一项技术决策',
        summary: '把问题与选定资料整理成决策说明，清楚列出取舍。',
        tag: '调研',
        tagId: 'research',
        icon: 'compass',
        intro:
          '一个小型文档站，该选静态搜索索引，还是托管搜索服务？这个示例围绕需求和证据组织决策，而不是宣布某个方案永远更好。',
        sections: [
          {
            title: '先确定判断标准',
            body: '列出内容规模、更新方式、维护能力和数据限制。把必需能力与偏好分开，用这些标准引导调研，而不是直接选择功能列表最长的方案。',
          },
          {
            title: '让建议带上适用条件',
            body: '为每项结论关联来源，无法证实的内容标为假设。成本和限制不清楚时就记为待确认，不编造数字。由人核对证据并作出决策；进一步试用、访问账户和采购都需单独批准。',
          },
        ],
        steps: [
          {
            title: '界定决策',
            body: '列出备选方案、限制条件，以及可能改变结论的关键问题。',
          },
          {
            title: '收集依据',
            body: '整理选定来源的摘录，将已核实事实与待确认问题分开。',
          },
          {
            title: '审阅建议',
            body: '检查取舍和证据缺口，决定选择方案还是继续调研。',
          },
        ],
        related: [
          {collection: 'features', slug: 'context-hub'},
          {collection: 'integrations', slug: 'web-tools'},
        ],
      },
    ],
  },
  compare: {
    eyebrow: '选择工作方式',
    title: '流程对比',
    description:
      '将虚构的 工作台 流程与两种常见工作方式对照。双方均为说明性示例，不是真实服务评测。',
    entries: [
      {
        slug: 'chat-only',
        title: '对话之外的任务组织',
        summary: '在结构化任务空间与直接对话之间，选择适合的组织方式。',
        tag: '对话',
        tagId: 'conversation',
        icon: 'columns',
        intro:
          '一个简短问题，可能一段对话就够了。经历多轮草稿的任务，则可能需要独立的需求说明和审阅记录。这里对照的是示例流程，不是对任何真实聊天服务的测试。',
        sections: [
          {
            title: '什么时候对话就够了',
            body: '探索想法、快速理解概念，或处理资料不多的任务，都适合从对话开始。无需先设置阶段。对话变长后，需要由你决定如何保留重要上下文，并让结论方便查找。',
          },
          {
            title: '什么时候值得增加结构',
            body: '工作台 示例把来源、草稿和审阅决定分开保存。这需要更多前期整理和持续维护，但能为长期任务留下明确记录。无论采用哪种流程，建议中的操作都需要人在执行前作出判断。',
          },
        ],
        alternativeName: '纯对话流程',
        comparison: [
          {
            label: '如何开始',
            relay: '编写任务说明，选定上下文。',
            alternative: '打开对话，从一个问题开始。',
          },
          {
            label: '保留上下文',
            relay: '单独维护资料与假设。',
            alternative: '在消息中保留上下文，或按需重新说明。',
          },
          {
            label: '审阅产出',
            relay: '为拟议草稿附上审阅决定。',
            alternative: '在对话中讨论修改，自行记录批准情况。',
          },
          {
            label: '组织成本',
            relay: '为持续任务维护阶段和审阅笔记。',
            alternative: '前期结构较少，长任务需要自行整理。',
          },
        ],
        related: [
          {collection: 'features', slug: 'context-hub'},
          {collection: 'compare', slug: 'manual-handoffs'},
        ],
      },
      {
        slug: 'manual-handoffs',
        title: '集中记录还是手动交接',
        summary: '对照共享任务记录与跨工具交接，考虑各自的协调方式。',
        tag: '交接',
        tagId: 'handoffs',
        icon: 'workflow',
        intro:
          '文档里写需求，编辑器里做补丁，消息里发审阅意见，也可以是一套可行的日常流程。本示例将它与 工作台 的共享任务记录对照，不涉及具体产品或服务实测。',
        sections: [
          {
            title: '保留顺手的工具',
            body: '手动交接让每个人使用熟悉的工具，并自主选择共享哪些资料。这种灵活方式可以适合偶发任务。需要提前约定资料版本、负责人和批准记录的位置，让接手的人知道该用哪一份。',
          },
          {
            title: '决定哪些内容需要集中',
            body: '工作台 示例把需求、草稿和审阅笔记归入同一任务。团队需要持续更新记录，并就组织方式达成一致。共享记录不等于授予执行权限；写入文件、发送消息和发布改动仍需明确决定。',
          },
        ],
        alternativeName: '手动交接流程',
        comparison: [
          {
            label: '工具选择',
            relay: '围绕共享工作区记录组织任务。',
            alternative: '为各个阶段分别选择工具。',
          },
          {
            label: '传递上下文',
            relay: '在任务中保留选定资料与草稿历史。',
            alternative: '每次交接时发送选定的摘录、链接或文件。',
          },
          {
            label: '记录批准',
            relay: '把审阅者的决定放在提议旁。',
            alternative: '约定批准记录的位置，并关联到正确版本。',
          },
          {
            label: '协调投入',
            relay: '维护一份任务记录及其审阅阶段。',
            alternative: '维护交接约定，并核对不同工具中的更新。',
          },
        ],
        related: [
          {collection: 'features', slug: 'agent-workflows'},
          {collection: 'compare', slug: 'chat-only'},
        ],
      },
    ],
  },
} satisfies Catalog;
