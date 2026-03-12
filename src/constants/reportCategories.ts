export const REPORT_CATEGORIES = [
  {
    id: 'SPAM',
    title: 'Spam behavior',
    description: 'Repeated unwanted messages or irrelevant ads'
  },
  {
    id: 'Selling illegal products',
    title: 'Selling illegal products',
    description: 'Includes weapons, drugs, fake documents, etc.'
  },
  {
    id: 'Scamming',
    title: 'Scamming others',
    description: 'Fraud or deception for personal gain'
  },
  {
    id: 'Spreading hate or promoting violence',
    title: 'Spreading hate or promoting violence',
    description: 'Intolerance, threats, or inciting harm'
  },
  {
    id: 'Sharing explicit or adult content',
    title: 'Sharing explicit or adult content',
    description: 'Nudity, sexual content, or graphic material'
  },
  {
    id: 'Copyright infringement',
    title: 'Copyright infringement',
    description: 'Posting content without permission'
  },
  {
    id: 'Fake Identity',
    title: 'Fake identity',
    description: 'Pretending to be someone else'
  },
  {
    id: 'Harassment',
    title: 'Harassment',
    description: 'Targeted bullying or abuse'
  }
] as const;

export type ReportCategory = typeof REPORT_CATEGORIES[number];

export const getReportCategory = (id: string): ReportCategory | undefined => {
  return REPORT_CATEGORIES.find(category => category.id === id);
};
