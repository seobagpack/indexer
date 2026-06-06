export interface UrlStatus {
  id: string;
  batchId: string;
  url: string;
  status: 'pending' | 'success' | 'failed';
  priority: string;
  lastUpdated: string;
}
