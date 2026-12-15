import { fetchBackendJson } from '@/lib/apiConfig';

export interface TeamMember {
  id: number;
  name: string;
  role_title: string;
  section: 'executive' | 'contributor';
  image_url: string;
  bio: string;
  display_order: number;
  created_at?: string;
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  const data = await fetchBackendJson<{ members: TeamMember[] }>('/api/team', { members: [] });
  return Array.isArray(data.members) ? data.members : [];
}
