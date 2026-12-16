export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  created?: string;
  updated?: string;
}
