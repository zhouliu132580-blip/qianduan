export interface Project {
  id: string;
  category: '经营数智' | '大件组织' | '小件组织' | '岗位工作台-一号位';
  name: string;
  startDate: string; // ISO format or YYYY-MM-DD
  endDate: string;
  resource: number; // FE count
  resourceSource: string;
}

export interface TimelineDay {
  date: Date;
  projects: Project[];
  totalResource: number;
}
