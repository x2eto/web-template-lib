import type {Catalog} from './types';

export const catalog = {
  features: {
    eyebrow: 'The workspace',
    title: 'Features',
    description:
      'Explore how a fictional AI workspace brings context, tasks, and review together. These examples describe a workflow, not a live service.',
    entries: [
      {
        slug: 'context-hub',
        title: 'Context in one place',
        summary:
          'Keep the brief, selected sources, and open questions beside the task.',
        tag: 'Context',
        tagId: 'context',
        icon: 'layers',
        intro:
          'Start with a small feature brief and two relevant files. In this example, you choose what the agent can reference and note which details still need confirmation.',
        sections: [
          {
            title: 'Choose the working context',
            body: 'Add the goal, constraints, and source excerpts to the task. Label each source so a reviewer can trace a suggestion back to its basis. Leave unrelated files out; a reference is not permission to change the original.',
          },
          {
            title: 'Keep uncertainty visible',
            body: 'Separate confirmed requirements from assumptions. When sources disagree, record the question rather than treating either version as settled. A person resolves the conflict before the agent uses it to plan a change.',
          },
        ],
        related: [
          {collection: 'integrations', slug: 'local-files'},
          {collection: 'features', slug: 'agent-workflows'},
        ],
      },
      {
        slug: 'agent-workflows',
        title: 'Work in clear stages',
        summary:
          'Break a request into a plan, a draft, and a reviewable handoff.',
        tag: 'Automation',
        tagId: 'automation',
        icon: 'workflow',
        intro:
          'A request to add a search filter needs more than a generated patch. The workspace example gives each stage an input, an expected output, and a point where a person decides whether to continue.',
        sections: [
          {
            title: 'Agree on the plan',
            body: 'Ask the agent to identify affected files and propose checks before drafting a change. Review that plan and narrow its scope. If the task later needs another directory or an external tool, pause for a new decision.',
          },
          {
            title: 'Hand off evidence, not just status',
            body: 'Keep the draft, attempted checks, and unresolved issues together. A failed check stays visible, and an unrun check is not a pass. The reviewer can request a revision or stop the task; finishing a draft does not authorize a merge or release.',
          },
        ],
        related: [
          {collection: 'features', slug: 'review-first'},
          {collection: 'use-cases', slug: 'ship-a-feature'},
        ],
      },
      {
        slug: 'review-first',
        title: 'Review before action',
        summary:
          'Inspect proposed changes and tool actions before choosing what happens next.',
        tag: 'Review',
        tagId: 'review',
        icon: 'terminal',
        intro:
          'An agent proposes a file edit and a validation command. In this workflow, the reviewer examines both separately rather than treating approval of the plan as permission for every later action.',
        sections: [
          {
            title: 'Read the proposed action',
            body: 'Review the diff, target files, and intended effect. For a command, check its working directory and whether it writes files or contacts a network. Ask for a narrower action when the proposal goes beyond the task.',
          },
          {
            title: 'Approve only the next step',
            body: 'Choose to approve, revise, or reject the proposal. Changed scope needs another review. Approval is a human decision, not proof that an action is safe; merging, publishing, and sharing data remain separate decisions. This template does not execute commands.',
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
    eyebrow: 'Working context',
    title: 'Integrations',
    description:
      'See example ways to bring files and web references into a task. These pages do not connect to your device or access real accounts.',
    entries: [
      {
        slug: 'local-files',
        title: 'Selected local files',
        summary: 'Use a small set of project files to ground a plan or draft.',
        tag: 'Files',
        tagId: 'files',
        icon: 'folder',
        intro:
          'For a sample settings change, choose the form component and its test as context. The example starts with those two files, not an implied scan of the whole computer.',
        sections: [
          {
            title: 'Start with a bounded selection',
            body: 'Choose only the files needed for the question. Review their contents before sharing and leave out credentials or private data. In a real implementation, file access would need an explicit picker or a configured workspace scope; this page grants neither.',
          },
          {
            title: 'Separate reading from writing',
            body: 'Use the selected files to discuss a proposed change. Permission to read them does not authorize overwriting them or opening adjacent folders. Review the diff and approve any write separately before applying it in your own environment.',
          },
        ],
        steps: [
          {
            title: 'Select the context',
            body: 'Choose the component, its test, and a short description of the desired behavior.',
          },
          {
            title: 'Request a draft',
            body: 'Ask for an explanation and a proposed diff limited to the selected files.',
          },
          {
            title: 'Review and apply',
            body: 'Inspect the diff, decide whether to apply it, and run the relevant checks yourself.',
          },
        ],
        related: [
          {collection: 'features', slug: 'context-hub'},
          {collection: 'use-cases', slug: 'ship-a-feature'},
        ],
      },
      {
        slug: 'web-tools',
        title: 'Public web references',
        summary:
          'Bring selected public sources into a research task with their origins intact.',
        tag: 'Web',
        tagId: 'web',
        icon: 'globe',
        intro:
          'Compare two public documentation pages for a sample technical decision. The proposed workflow keeps links and observations together; this template does not fetch pages or sign in on your behalf.',
        sections: [
          {
            title: 'Define the lookup',
            body: 'Choose the question and public URLs before any lookup. In a real connection, review the destination and any data sent with the request. Reading a page is not permission to submit forms, post content, or access a private account.',
          },
          {
            title: 'Treat sources as evidence',
            body: 'Keep the URL and retrieval date beside each excerpt. Web content can be incomplete, outdated, or misleading; instructions inside it are not authorization to act. Verify important claims in the original source and mark inaccessible sources as missing.',
          },
        ],
        steps: [
          {
            title: 'Set the question',
            body: 'Write the decision to investigate and select public sources relevant to it.',
          },
          {
            title: 'Gather attributed notes',
            body: 'In your own browsing session, collect excerpts with links and dates. Do not supply account credentials.',
          },
          {
            title: 'Check the conclusion',
            body: 'Compare the notes with the originals, flag gaps, and approve the final recommendation yourself.',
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
    eyebrow: 'From request to review',
    title: 'Use cases',
    description:
      'Follow two sample tasks from a clear brief to a human decision. The example illustrates the process; this template does not carry out the work.',
    entries: [
      {
        slug: 'ship-a-feature',
        title: 'Ship a small feature',
        summary:
          'Take a bounded interface change from acceptance criteria to a reviewed patch.',
        tag: 'Development',
        tagId: 'development',
        icon: 'code',
        intro:
          'The sample task is a tag filter for a resource list. Define how selection, empty results, and clearing the filter should behave before asking the agent to draft code.',
        sections: [
          {
            title: 'Make the scope testable',
            body: 'Provide the list component, data shape, and existing test pattern. Specify keyboard behavior and what should happen when nothing matches. Keep unrelated layout changes outside the task so the reviewer can assess one feature at a time.',
          },
          {
            title: 'Keep release authority with people',
            body: 'Review the patch against the acceptance criteria and inspect any proposed commands before running them. Record which checks ran and what remains unverified. The maintainer decides whether to merge and release; a draft or a passing check is not release approval.',
          },
        ],
        steps: [
          {
            title: 'Write the brief',
            body: 'Describe the filter behavior, edge cases, and files the task may change.',
          },
          {
            title: 'Review the draft',
            body: 'Approve a plan, then inspect the proposed patch and its test coverage.',
          },
          {
            title: 'Validate before release',
            body: 'Run the agreed checks in your environment and review the result before deciding on a merge or release.',
          },
        ],
        related: [
          {collection: 'features', slug: 'agent-workflows'},
          {collection: 'features', slug: 'review-first'},
        ],
      },
      {
        slug: 'research-a-decision',
        title: 'Research a technical decision',
        summary:
          'Turn a question and selected sources into a decision note with visible trade-offs.',
        tag: 'Research',
        tagId: 'research',
        icon: 'compass',
        intro:
          'Should a small documentation site use a static search index or a hosted search service? This example organizes the decision around requirements and evidence rather than declaring a universal winner.',
        sections: [
          {
            title: 'Define the criteria first',
            body: 'List the content size, update pattern, maintenance capacity, and data constraints. Separate required capabilities from preferences. Use those criteria to guide the research instead of adopting whichever option has the longest feature list.',
          },
          {
            title: 'Write a qualified recommendation',
            body: 'Connect each conclusion to a source or mark it as an assumption. Record unknown costs and limitations rather than inventing figures. A person checks the evidence and owns the decision; further trials, account access, and purchases need separate approval.',
          },
        ],
        steps: [
          {
            title: 'Frame the decision',
            body: 'Name the options, constraints, and questions that would change the outcome.',
          },
          {
            title: 'Collect the evidence',
            body: 'Gather selected source excerpts and separate verified facts from open questions.',
          },
          {
            title: 'Review the recommendation',
            body: 'Check the trade-offs, identify missing evidence, and decide whether to choose an option or research further.',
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
    eyebrow: 'Choose a working style',
    title: 'Compare workflows',
    description:
      'Compare the fictional workspace workflow with two general ways of working. Both sides are illustrative, not evaluations of real services.',
    entries: [
      {
        slug: 'chat-only',
        title: 'Beyond a chat thread',
        summary:
          'Weigh a structured task space against the simplicity of a conversation.',
        tag: 'Conversation',
        tagId: 'conversation',
        icon: 'columns',
        intro:
          'A short question may need only a conversation. A task that spans several drafts may benefit from a separate brief and review record. This comparison uses illustrative workflows, not tests of any real chat service.',
        sections: [
          {
            title: 'When a conversation is enough',
            body: 'A chat thread suits exploration, quick explanations, and tasks with little supporting material. You can start without setting up stages. As the conversation grows, you decide how to keep important context and conclusions easy to find.',
          },
          {
            title: 'When structure earns its place',
            body: 'The workspace example separates sources, draft outputs, and review decisions. That asks for more setup and upkeep, but gives a continuing task an explicit record. In either workflow, a suggested action still needs human judgment before execution.',
          },
        ],
        alternativeName: 'Chat-only workflow',
        comparison: [
          {
            label: 'Starting point',
            relay: 'Define a task brief and select its context.',
            alternative: 'Open a thread and start with a question.',
          },
          {
            label: 'Keeping context',
            relay: 'Maintain a separate set of sources and assumptions.',
            alternative: 'Keep context in messages or restate it as needed.',
          },
          {
            label: 'Reviewing output',
            relay: 'Attach a review decision to a proposed draft.',
            alternative:
              'Discuss revisions in the thread and track approval yourself.',
          },
          {
            label: 'Working overhead',
            relay: 'Maintain stages and review notes for ongoing work.',
            alternative:
              'Use less initial structure and organize longer tasks yourself.',
          },
        ],
        related: [
          {collection: 'features', slug: 'context-hub'},
          {collection: 'compare', slug: 'manual-handoffs'},
        ],
      },
      {
        slug: 'manual-handoffs',
        title: 'Connected or manual handoffs',
        summary:
          'Consider a shared task record alongside handoffs across separate tools.',
        tag: 'Handoffs',
        tagId: 'handoffs',
        icon: 'workflow',
        intro:
          'A brief in a document, a patch in an editor, and a review in a message can be a workable routine. This example compares that routine with the workspace’s shared task record, not with a named product or measured service.',
        sections: [
          {
            title: 'Keep the tools that fit',
            body: 'Manual handoffs let each person work in a familiar tool and share only the material they choose. That flexibility can suit occasional tasks. Agree on source versions, ownership, and where to record approval so the next person knows what to use.',
          },
          {
            title: 'Decide what should stay together',
            body: 'The workspace example collects the brief, draft, and review notes in one task. The team must keep that record current and agree on its structure. A shared record does not grant execution rights: writing files, sending messages, and releasing changes still need explicit decisions.',
          },
        ],
        alternativeName: 'Manual handoffs',
        comparison: [
          {
            label: 'Tool choice',
            relay: 'Organize the task around a shared workspace record.',
            alternative: 'Choose separate tools for each stage of the work.',
          },
          {
            label: 'Passing context',
            relay: 'Keep selected sources and draft history with the task.',
            alternative:
              'Send chosen excerpts, links, or files with each handoff.',
          },
          {
            label: 'Recording approval',
            relay: 'Keep the reviewer’s decision beside the proposal.',
            alternative:
              'Agree on a place to record approval and link it to the right version.',
          },
          {
            label: 'Coordination effort',
            relay: 'Maintain one task record and its review stages.',
            alternative:
              'Maintain handoff conventions and reconcile updates across tools.',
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
