import pool from './db';
import { uploadToFolder, getObjectFromB2, B2_FOLDERS } from './b2Storage';

export interface TeamMember {
  id: number;
  name: string;
  role_title: string;
  section: 'executive' | 'contributor';
  image_url: string;
  bio: string;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

let isTeamTableEnsured = false;

export const DEFAULT_SEED_TEAM: Omit<TeamMember, 'id'>[] = [
  {
    name: 'Kingzang Thinley',
    role_title: 'Chief Executive Officer (CEO)',
    section: 'executive',
    image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    bio: 'Leads strategic editorial direction and international operations across Florida 24 News Network.',
    display_order: 1,
  },
  {
    name: 'Dr. Jaime Geronimo Vela',
    role_title: 'Editor In Chief',
    section: 'executive',
    image_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
    bio: 'Oversees newsroom standards, investigative reporting, and global editorial integrity.',
    display_order: 2,
  },
  {
    name: 'Danielle Williams',
    role_title: 'Chief Financial Officer (CFO)',
    section: 'executive',
    image_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    bio: 'Directs financial strategy, institutional partnerships, and sustainable journalism growth.',
    display_order: 3,
  },
  {
    name: 'Masoud Pajouh',
    role_title: 'Chief Technology Officer (CTO)',
    section: 'executive',
    image_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&q=80',
    bio: 'Architects cloud publishing platforms, media infrastructure, and digital audience systems.',
    display_order: 4,
  },
  {
    name: 'Anjali Singh',
    role_title: 'Staff Writer',
    section: 'contributor',
    image_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
    bio: 'Covers global markets, technology policy, and business leadership.',
    display_order: 1,
  },
  {
    name: 'Ryan Pual',
    role_title: 'Contributor',
    section: 'contributor',
    image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    bio: 'Reports on world politics, economic policy, and legal affairs.',
    display_order: 2,
  },
  {
    name: 'Jessica Bea',
    role_title: 'Staff Writer',
    section: 'contributor',
    image_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    bio: 'Investigative journalist focusing on corporate accountability and public policy.',
    display_order: 3,
  },
  {
    name: 'Ronald Jake',
    role_title: 'Staff Writer',
    section: 'contributor',
    image_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
    bio: 'Covers science, space exploration, and emerging industry trends.',
    display_order: 4,
  },
];

export async function ensureTeamMembersTable() {
  if (isTeamTableEnsured) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS team_members (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        role_title VARCHAR(255) NOT NULL,
        section ENUM('executive', 'contributor') NOT NULL DEFAULT 'executive',
        image_url LONGTEXT,
        bio TEXT,
        display_order INT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Seed initial team members if table is empty
    const [countRows]: any = await pool.query('SELECT COUNT(*) AS cnt FROM team_members');
    if (Number(countRows?.[0]?.cnt || 0) === 0) {
      for (const m of DEFAULT_SEED_TEAM) {
        await pool.execute(
          `INSERT INTO team_members (name, role_title, section, image_url, bio, display_order)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [m.name, m.role_title, m.section, m.image_url, m.bio, m.display_order]
        );
      }
      // Sync initial dataset to Backblaze B2 team/ folder
      syncTeamDataToBackblaze().catch(() => {});
    }

    isTeamTableEnsured = true;
  } catch (err) {
    console.warn('[TeamService] Could not ensure team_members table:', err);
  }
}

/**
 * Saves a complete JSON table snapshot of all team_members into Backblaze B2 under `team/team_members.json`.
 */
export async function syncTeamDataToBackblaze(): Promise<string | null> {
  try {
    const [rows]: any = await pool.query(
      'SELECT * FROM team_members ORDER BY section ASC, display_order ASC, id ASC'
    );
    const payload = JSON.stringify(
      {
        updated_at: new Date().toISOString(),
        total: (rows || []).length,
        members: rows || [],
      },
      null,
      2
    );
    const url = await uploadToFolder(
      B2_FOLDERS.TEAM,
      'team_members.json',
      Buffer.from(payload, 'utf-8'),
      'application/json'
    );
    return url;
  } catch (err) {
    console.warn('[TeamService] Backblaze B2 sync failed:', err);
    return null;
  }
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  try {
    await ensureTeamMembersTable();
    const [rows]: any = await pool.query(
      'SELECT * FROM team_members ORDER BY display_order ASC, id ASC'
    );
    if (Array.isArray(rows) && rows.length > 0) {
      return rows as TeamMember[];
    }
  } catch (dbErr) {
    console.warn('[TeamService] DB fetch failed, trying Backblaze B2 snapshot:', dbErr);
    try {
      const buf = await getObjectFromB2(`${B2_FOLDERS.TEAM}/team_members.json`);
      const parsed = JSON.parse(buf.toString('utf-8'));
      if (Array.isArray(parsed?.members) && parsed.members.length > 0) {
        return parsed.members as TeamMember[];
      }
    } catch {
      // Fallback to default seed data if both DB and B2 are unreachable
    }
  }

  return DEFAULT_SEED_TEAM.map((m, idx) => ({ ...m, id: idx + 1 }));
}
