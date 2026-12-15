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
    if (Array.isArray(rows)) {
      return rows as TeamMember[];
    }
  } catch (dbErr) {
    console.warn('[TeamService] DB fetch failed, trying Backblaze B2 snapshot:', dbErr);
    try {
      const buf = await getObjectFromB2(`${B2_FOLDERS.TEAM}/team_members.json`);
      const parsed = JSON.parse(buf.toString('utf-8'));
      if (Array.isArray(parsed?.members)) {
        return parsed.members as TeamMember[];
      }
    } catch {
      // Return empty array if both DB and B2 are unavailable
    }
  }

  return [];
}
