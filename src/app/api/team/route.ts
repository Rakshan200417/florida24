export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import sharp from 'sharp';
import pool from '@/lib/db';
import { uploadToFolder, deleteFromB2, B2_FOLDERS } from '@/lib/b2Storage';
import {
  ensureTeamMembersTable,
  getTeamMembers,
  syncTeamDataToBackblaze,
} from '@/lib/teamService';

async function uploadMemberImageToB2(imageBase64?: string): Promise<string | null> {
  if (!imageBase64 || !imageBase64.startsWith('data:image')) return null;

  const matches = imageBase64.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!matches || matches.length < 3) return null;

  const rawBuffer = Buffer.from(matches[2], 'base64');
  const webpBuffer = await sharp(rawBuffer)
    .resize({ width: 800, height: 1000, fit: 'cover', position: 'top', withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();

  const fileName = `team_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.webp`;
  return await uploadToFolder(B2_FOLDERS.TEAM, fileName, webpBuffer, 'image/webp');
}

// GET /api/team
export async function GET() {
  try {
    const members = await getTeamMembers();
    return NextResponse.json({ members }, { status: 200 });
  } catch (err: any) {
    console.error('[GET /api/team Error]:', err);
    return NextResponse.json({ error: 'Failed to load team members' }, { status: 500 });
  }
}

// POST /api/team
export async function POST(request: Request) {
  try {
    await ensureTeamMembersTable();
    const body = await request.json();
    const {
      name,
      role_title,
      section = 'executive',
      bio = '',
      image_base64 = '',
      image_url = '',
      display_order = 0,
    } = body;

    if (!name?.trim() || !role_title?.trim()) {
      return NextResponse.json({ error: 'Name and role title are required' }, { status: 400 });
    }

    let finalImageUrl = image_url?.trim() || '';
    if (image_base64) {
      const uploadedUrl = await uploadMemberImageToB2(image_base64);
      if (uploadedUrl) {
        finalImageUrl = uploadedUrl;
      }
    }

    const validSection = section === 'contributor' ? 'contributor' : 'executive';
    const [result]: any = await pool.execute(
      `INSERT INTO team_members (name, role_title, section, image_url, bio, display_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name.trim(), role_title.trim(), validSection, finalImageUrl, bio.trim(), Number(display_order) || 0]
    );

    const b2BackupUrl = await syncTeamDataToBackblaze();
    revalidatePath('/leadership');

    return NextResponse.json(
      {
        success: true,
        id: result.insertId,
        image_url: finalImageUrl,
        b2_data_url: b2BackupUrl,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error('[POST /api/team Error]:', err);
    return NextResponse.json({ error: err?.message || 'Failed to add team member' }, { status: 500 });
  }
}

// PUT /api/team
export async function PUT(request: Request) {
  try {
    await ensureTeamMembersTable();
    const body = await request.json();
    const {
      id,
      name,
      role_title,
      section,
      bio,
      image_base64,
      image_url,
      display_order,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'Member ID is required' }, { status: 400 });
    }

    const [existingRows]: any = await pool.execute('SELECT * FROM team_members WHERE id = ?', [id]);
    if (!existingRows || existingRows.length === 0) {
      return NextResponse.json({ error: 'Team member not found' }, { status: 404 });
    }
    const existing = existingRows[0];

    let finalImageUrl = image_url !== undefined ? image_url : existing.image_url;
    if (image_base64) {
      const uploadedUrl = await uploadMemberImageToB2(image_base64);
      if (uploadedUrl) {
        // Delete previous Backblaze image if replacing
        if (existing.image_url && existing.image_url.includes('backblazeb2.com')) {
          deleteFromB2(existing.image_url).catch(() => {});
        }
        finalImageUrl = uploadedUrl;
      }
    }

    const validSection =
      section === 'contributor' ? 'contributor' : section === 'executive' ? 'executive' : existing.section;

    await pool.execute(
      `UPDATE team_members
       SET name = ?, role_title = ?, section = ?, image_url = ?, bio = ?, display_order = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        name !== undefined ? name.trim() : existing.name,
        role_title !== undefined ? role_title.trim() : existing.role_title,
        validSection,
        finalImageUrl,
        bio !== undefined ? bio.trim() : existing.bio,
        display_order !== undefined ? Number(display_order) || 0 : existing.display_order,
        id,
      ]
    );

    const b2BackupUrl = await syncTeamDataToBackblaze();
    revalidatePath('/leadership');

    return NextResponse.json({ success: true, image_url: finalImageUrl, b2_data_url: b2BackupUrl });
  } catch (err: any) {
    console.error('[PUT /api/team Error]:', err);
    return NextResponse.json({ error: err?.message || 'Failed to update team member' }, { status: 500 });
  }
}

// DELETE /api/team?id=X
export async function DELETE(request: Request) {
  try {
    await ensureTeamMembersTable();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Member ID is required' }, { status: 400 });
    }

    const [existingRows]: any = await pool.execute('SELECT image_url FROM team_members WHERE id = ?', [id]);
    const oldImage = existingRows?.[0]?.image_url;

    await pool.execute('DELETE FROM team_members WHERE id = ?', [id]);

    if (oldImage && oldImage.includes('backblazeb2.com')) {
      deleteFromB2(oldImage).catch(() => {});
    }

    await syncTeamDataToBackblaze();
    revalidatePath('/leadership');

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('[DELETE /api/team Error]:', err);
    return NextResponse.json({ error: 'Failed to remove team member' }, { status: 500 });
  }
}
