
export interface StudentData {
  studentName: string;
  email: string;
  preTestScore: number;
  postTestScore: number;
  retentionTestScore: number;
  preTestEngagementSeconds: number;
  postTestEngagementSeconds: number;
  retentionImputed: boolean;
}

export enum PerformanceChange {
  Improved = 'Improved',
  Declined = 'Declined',
  Maintained = 'Maintained',
}
