import pool from '@/lib/db';
import { uploadToFolder, listFolderFiles, deleteFromB2 } from '@/lib/b2Storage';

export interface BackupResult {
  filename: string;
  url: string;
  size: string;
  date: string;
}

// In-process memory state for last automated backup check
declare global {
  var _lastAutoBackupCheck: number | undefined;
}

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const MAX_BACKUP_RETENTION = 5;

/**
 * Enforces strict backup retention limit on Backblaze B2 (default: 5 backups).
 * When backup count exceeds maxBackups, the oldest backups are permanently removed
 * from Backblaze B2 so only the 5 most recent snapshots remain.
 */
export async function enforceBackupRetention(maxBackups: number = MAX_BACKUP_RETENTION): Promise<{ deleted: string[]; remaining: number }> {
  try {
    const files = await listFolderFiles('database-backups');
    const validBackups = files.filter(f => f.key && !f.key.endsWith('.bzEmpty'));

    if (validBackups.length <= maxBackups) {
      return { deleted: [], remaining: validBackups.length };
    }

    // Sort backups from newest to oldest
    validBackups.sort((a, b) => {
      const timeA = a.lastModified ? new Date(a.lastModified).getTime() : 0;
      const timeB = b.lastModified ? new Date(b.lastModified).getTime() : 0;
      if (timeB !== timeA) return timeB - timeA;
      return b.key.localeCompare(a.key);
    });

    // The items from index maxBackups onwards are the oldest backups
    const filesToDelete = validBackups.slice(maxBackups);
    const deletedKeys: string[] = [];

    for (const f of filesToDelete) {
      try {
        await deleteFromB2(f.key);
        deletedKeys.push(f.key);
        console.log(`[Backup Retention] Deleted old backup from Backblaze B2: ${f.key}`);
      } catch (delErr) {
        console.error(`[Backup Retention] Failed to delete old backup ${f.key}:`, delErr);
      }
    }

    return {
      deleted: deletedKeys,
      remaining: validBackups.length - deletedKeys.length,
    };
  } catch (error) {
    console.error('[Backup Retention] Error checking backup retention:', error);
    return { deleted: [], remaining: 0 };
  }
}

/**
 * Checks if the most recent backup in Backblaze B2 is older than 24 hours.
 * If older (or no backup exists), it automatically creates and uploads a new 24h snapshot,
 * then enforces the 5-backup retention limit.
 */
export async function checkAndRunAutomated24hBackup() {
  const now = Date.now();

  // Throttle in-memory check to at most once every 10 minutes to avoid unnecessary B2 listing
  if (global._lastAutoBackupCheck && now - global._lastAutoBackupCheck < 10 * 60 * 1000) {
    return { executed: false, reason: 'Checked recently (throttle 10m)' };
  }
  global._lastAutoBackupCheck = now;

  // Always ensure retention limit is enforced
  await enforceBackupRetention(MAX_BACKUP_RETENTION);

  const files = await listFolderFiles('database-backups');
  const validBackups = files.filter(f => f.key && !f.key.endsWith('.bzEmpty'));

  if (validBackups.length === 0) {
    // No backup exists, create first auto backup
    const backup = await createDatabaseBackup('auto_daily');
    return { executed: true, reason: 'No prior backup found. Initial backup created.', backup };
  }

  // Sort newest first
  validBackups.sort((a, b) => {
    const timeA = a.lastModified ? new Date(a.lastModified).getTime() : 0;
    const timeB = b.lastModified ? new Date(b.lastModified).getTime() : 0;
    return timeB - timeA;
  });

  const latestFile = validBackups[0];
  const latestTime = latestFile.lastModified ? new Date(latestFile.lastModified).getTime() : 0;
  const elapsed = now - latestTime;

  if (elapsed >= TWENTY_FOUR_HOURS_MS) {
    const backup = await createDatabaseBackup('auto_daily');
    return {
      executed: true,
      reason: `Latest backup was ${Math.round(elapsed / (1000 * 60 * 60))} hours old. New daily snapshot created.`,
      backup,
    };
  }

  return {
    executed: false,
    reason: `Latest backup is recent (${Math.round(elapsed / (1000 * 60))} minutes old). Next backup due in ${Math.round((TWENTY_FOUR_HOURS_MS - elapsed) / (1000 * 60 * 60))} hours.`,
  };
}

/**
 * Creates a clean JSON snapshot of ONLY current Admin Dashboard data (excluding writer drafts)
 * ordered strictly by the Admin Dashboard sidebar tabs, and uploads it to Backblaze B2 database-backups/.
 * @param prefix Prefix for the filename, e.g. 'manual' or 'auto_daily'
 */
export async function createDatabaseBackup(prefix: 'manual' | 'auto_daily' = 'manual'): Promise<BackupResult> {
  // Query ONLY Admin Dashboard tables & current admin-visible articles (strictly exclude writer drafts/trash/rejected)
  const [adminArticleRows]: any = await pool.query(
    "SELECT * FROM `articles` WHERE LOWER(`status`) IN ('pending', 'published') ORDER BY `id` ASC"
  );
  const [subscriberRows]: any = await pool.query('SELECT * FROM `newsletter_subscribers` ORDER BY `id` ASC');
  const [userRows]: any = await pool.query('SELECT * FROM `users` ORDER BY `id` ASC');
  const [profileRows]: any = await pool.query('SELECT * FROM `profile_details`');
  const [commentRows]: any = await pool.query('SELECT * FROM `comments` ORDER BY `id` ASC');
  let teamMemberRows: any[] = [];
  try {
    const [rows]: any = await pool.query('SELECT * FROM `team_members` ORDER BY `display_order` ASC, `id` ASC');
    teamMemberRows = rows || [];
  } catch {
    teamMemberRows = [];
  }
  const [adRows]: any = await pool.query('SELECT * FROM `ads` ORDER BY `id` ASC');
  const [contactRows]: any = await pool.query('SELECT * FROM `contact_submissions` ORDER BY `id` ASC');
  const [advertiseLeadRows]: any = await pool.query('SELECT * FROM `advertise_leads` ORDER BY `id` ASC');
  const [shortsReelsRows]: any = await pool.query('SELECT * FROM `shorts_reels` ORDER BY `id` ASC');

  // Build lookup maps
  const profileByEmail = new Map<string, any>();
  for (const p of profileRows) {
    if (p.email) profileByEmail.set(p.email.toLowerCase().trim(), p);
  }

  const commentsByArticleSlug = new Map<string, any[]>();
  for (const c of commentRows) {
    const slug = c.article_slug || '';
    if (!commentsByArticleSlug.has(slug)) commentsByArticleSlug.set(slug, []);
    commentsByArticleSlug.get(slug)!.push({
      id: `comment-${c.id}`,
      date: c.created_at ? new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '',
      content: c.comment_text,
      userName: c.commenter_name,
      userRole: 'Reader',
    });
  }

  const parseJsonArray = (val: any): string[] => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try {
      const parsed = typeof val === 'string' ? JSON.parse(val) : val;
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // fall through
    }
    return String(val).split(',').map((s) => s.trim()).filter(Boolean);
  };

  const formatAdminArticle = (a: any) => ({
    id: `art-${a.id}`,
    articleId: a.id,
    title: a.title,
    slug: a.slug || '',
    subtitle: a.deck || '',
    category: a.category,
    subCategories: parseJsonArray(a.subcategories),
    tags: parseJsonArray(a.tags),
    summary: a.card_summary || a.deck || '',
    fullContent: a.content || '',
    image: a.image || '',
    readTime: a.read_time || '5 min read',
    author: a.writer_name || '',
    writerId: a.writer_email || '',
    status: a.status ? a.status.charAt(0).toUpperCase() + a.status.slice(1).toLowerCase() : 'Published',
    date: a.created_at
      ? new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : '',
    comments: commentsByArticleSlug.get(a.slug || '') || [],
    homeSection: a.homepage_placement || '',
    focusKeyword: a.focus_keyword || '',
    metaDescription: a.meta_description || '',
    views: a.views || 0,
  });

  // 1. Overview Articles (Pending review in Admin Overview tab)
  const overviewArticleRows = adminArticleRows.filter((a: any) => (a.status || '').toLowerCase() === 'pending');
  const formattedOverviewArticles = overviewArticleRows.map(formatAdminArticle);

  // 2. Newsletter Subscribers (Newsletter tab)
  const formattedSubscribers = subscriberRows.map((s: any) => ({
    id: `nl-${s.id}`,
    email: s.email,
    newsletters: parseJsonArray(s.newsletters),
    subscribedAt: s.subscribed_at
      ? new Date(s.subscribed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : 'Recent',
  }));

  // 3. Published Posts (Published Posts tab)
  const publishedArticleRows = adminArticleRows.filter((a: any) => (a.status || '').toLowerCase() === 'published');
  const formattedPublishedArticles = publishedArticleRows.map(formatAdminArticle);

  // 4. Users (Users tab)
  const formattedUsers = userRows.map((u: any) => {
    const emailKey = (u.email || '').toLowerCase().trim();
    const prof = profileByEmail.get(emailKey);

    let roleStr = 'Reader';
    const rawRole = String(u.role || '').toLowerCase();
    if (rawRole === 'admin') roleStr = 'Admin';
    else if (rawRole === 'staff_writer' || rawRole === 'writer') roleStr = 'Staff Writer';
    else if (rawRole === 'contributor') roleStr = 'Contributor';

    return {
      id: `user-${u.id}`,
      name: u.name || prof?.full_name || '',
      email: u.email,
      role: roleStr,
      isBlocked: Boolean(u.is_held),
      blockReason: u.hold_reason || null,
      bio: prof?.bio || '',
      avatar: u.avatar_url || prof?.avatar_url || '',
      linkedin: prof?.linkedin_profile || null,
    };
  });

  // 5. Leadership / Team (Leadership / Team tab)
  const formattedTeamMembers = teamMemberRows.map((m: any) => ({
    id: m.id,
    name: m.name || '',
    roleTitle: m.role_title || '',
    section: m.section || 'executive',
    bio: m.bio || '',
    imageUrl: m.image_url || '',
    linkedinUrl: m.linkedin_url || '',
    displayOrder: m.display_order || 0,
  }));

  // 6. Manage Ads (Manage Ads tab)
  const formattedAds = adRows.map((ad: any) => ({
    id: `ad-${ad.slot_key || ad.id}`,
    slotName: ad.slot_key || ad.name,
    imageUrl: ad.image || '',
    targetType: ad.action_type || 'url',
    targetValue: ad.link || '',
    isActive: ad.active ? 1 : 0,
  }));

  // 7. Contact Us Submissions (Contact Us Submissions tab)
  const formattedContactSubmissions = contactRows.map((cm: any) => ({
    id: `msg-${cm.id}`,
    name: cm.name || '',
    email: cm.email || '',
    phone: cm.phone || '',
    whatsapp: cm.whatsapp || '',
    company: cm.company || '',
    inquiryType: cm.inquiry_type || 'Editorial',
    message: cm.message || '',
    status: cm.status || 'New',
    submittedAt: cm.created_at ? new Date(cm.created_at).toISOString() : new Date().toISOString(),
  }));

  // 8. Advertise Leads (Advertise Leads tab)
  const formattedAdvertiseLeads = advertiseLeadRows.map((al: any) => ({
    id: `lead-${al.id}`,
    name: al.name || '',
    company: al.company || '',
    email: al.email || '',
    phone: al.phone || '',
    whatsapp: al.whatsapp || '',
    leadType: al.service_option || 'Publish Company Article',
    message: al.requirements || '',
    status: al.status || 'New',
    submittedAt: al.created_at ? new Date(al.created_at).toISOString() : new Date().toISOString(),
  }));

  // 9. Shorts & Reels (Shorts & Reels tab)
  const formattedShortsReels = shortsReelsRows.map((sr: any) => ({
    id: sr.id,
    slotNumber: sr.slot_number,
    title: sr.title || '',
    videoUrl: sr.video_url || '',
    platform: sr.platform || 'YouTube',
    thumbnailUrl: sr.thumbnail_url || '',
    duration: sr.duration || '0:45',
    active: Boolean(sr.active),
  }));

  // Construct Admin Dashboard snapshot strictly in Admin sidebar order (no writer draft data)
  const snapshotData = {
    version: 2,
    scope: 'admin_dashboard_only',
    backupDate: new Date().toISOString(),
    timestamp: new Date().toISOString(),
    type: prefix === 'auto_daily' ? 'automated_24h_snapshot' : 'manual_snapshot',
    database: process.env.DB_NAME || 'Florida24',
    // Exact Admin Dashboard sidebar order:
    // 1. Overview, 2. Newsletter, 3. Published Posts, 4. Users, 5. Leadership / Team,
    // 6. Manage Ads, 7. Contact Us Submissions, 8. Advertise Leads, 9. Shorts & Reels
    data: {
      overview_articles: formattedOverviewArticles,
      newsletter_subscribers: formattedSubscribers,
      published_articles: formattedPublishedArticles,
      users: formattedUsers,
      team_members: formattedTeamMembers,
      ads: formattedAds,
      contact_submissions: formattedContactSubmissions,
      advertise_leads: formattedAdvertiseLeads,
      shorts_reels: formattedShortsReels,
    },
    // Raw SQL table rows for direct restore compatibility (Admin Dashboard data only — excludes writer drafts)
    tables: {
      articles: adminArticleRows,
      newsletter_subscribers: subscriberRows,
      users: userRows,
      profile_details: profileRows,
      team_members: teamMemberRows,
      ads: adRows,
      contact_submissions: contactRows,
      advertise_leads: advertiseLeadRows,
      shorts_reels: shortsReelsRows,
      comments: commentRows,
    },
  };

  const jsonString = JSON.stringify(snapshotData, null, 2);
  const buffer = Buffer.from(jsonString, 'utf-8');

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const timestampName = `${now.getFullYear()}_${pad(now.getMonth() + 1)}_${pad(now.getDate())}_${pad(now.getHours())}_${pad(now.getMinutes())}_${pad(now.getSeconds())}`;
  const filename = `db_backup_${prefix}_${timestampName}.json`;

  const uploadedUrl = await uploadToFolder('database-backups', filename, buffer, 'application/json');

  // Enforce the 5-backup limit: remove any older backups from Backblaze B2 so only the 5 newest remain
  await enforceBackupRetention(MAX_BACKUP_RETENTION);

  return {
    filename,
    url: uploadedUrl,
    size: `${(buffer.length / (1024 * 1024)).toFixed(2)} MB`,
    date: now.toLocaleString(),
  };
}
