import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls

doc = docx.Document()

# Page margins
for section in doc.sections:
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)

def set_font(run, font_name='Calibri', size_pt=11, bold=False, italic=False, color_rgb=(51,51,51)):
    run.font.name = font_name
    run.font.size = Pt(size_pt)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = RGBColor(*color_rgb)

# Title
p_title = doc.add_paragraph()
r_title = p_title.add_run('Florida 24 — Security Architecture & Protections Report')
set_font(r_title, 'Georgia', 22, bold=True, color_rgb=(206, 17, 38))
p_title.paragraph_format.space_after = Pt(4)

p_sub = doc.add_paragraph()
r_sub = p_sub.add_run('Comprehensive Security Audit, Data Protections & Threat Mitigation Architecture')
set_font(r_sub, 'Calibri', 12, italic=True, color_rgb=(100, 100, 100))
p_sub.paragraph_format.space_after = Pt(16)

content = [
    ('1. Authentication & Identity Management', [
        ('A. Salted Password Hashing (bcryptjs)', 'Passwords submitted during registration or user account creation are hashed using bcryptjs with 10 salt rounds before touching the database. Raw passwords are never stored in plaintext or logged. Rainbow table attacks, dictionary attacks, and direct database credential breaches cannot decrypt user passwords.'),
        ('B. Cryptographic JSON Web Tokens (JWT)', 'Sessions are managed through digitally signed JWTs powered by jsonwebtoken using a server-side secret (JWT_SECRET). Strict expiration lifetimes mitigate session hijacking. Payloads contain role identifiers (admin, editor, author, reader) and user IDs, cryptographically validated on every authorized API call.'),
        ('C. Secure Cookie Session Storage', 'Authentication tokens (florida24_token / auth_token) are delivered via cookies configured with HttpOnly (inaccessible via client-side JavaScript, preventing XSS token theft), SameSite=Lax/Strict (protects against CSRF), and Secure (transmitted strictly over HTTPS in production).'),
        ('D. Google OAuth 2.0 Integration', 'Secure third-party authentication via Google OAuth 2.0 (/api/auth/google, /api/auth/google/callback). Verifies Google identity tokens server-side, verifies unique email addresses, and prevents account takeover by maintaining authorized user linkages.')
    ]),
    ('2. Access Control & Authorization (RBAC)', [
        ('A. Multi-Tiered Role Gates', 'The platform enforces strict Role-Based Access Control across 4 distinct levels:\n• Admin: Full administrative capabilities (user management, database backups, subscriber broadcast, ad leads, settings).\n• Editor: Article editorial queue approval, revision management, category moderation.\n• Author / Writer: Draft creation and submission only. Authors cannot self-publish articles directly without editorial approval.\n• Reader / Subscriber: Public read access, personalized newsletter preference management, profile customization.'),
        ('B. Route-Level Authorization Middleware', 'All management and mutation endpoints (/api/admin/*, /api/database-backups/*, /api/newsletter/*) verify session token validity and user role permissions prior to executing any action. Unauthorized or expired requests receive immediate 401 Unauthorized or 403 Forbidden responses.')
    ]),
    ('3. Database Security & SQL Injection Prevention', [
        ('A. 100% Parameterized Queries (mysql2/promise)', 'All database queries utilize parameterized prepared statements (execute(sql, [values]) or query(sql, [values])). Untrusted user input is treated strictly as literal data rather than executable SQL commands, completely neutralizing SQL Injection (SQLi) vulnerabilities across search, filters, inserts, and updates.'),
        ('B. Connection Pooling & Resource Management', 'Safe MySQL connection pooling handles automatic reconnection, thread isolation, and error catching, preventing denial-of-service via socket exhaustion.')
    ]),
    ('4. Media & File Upload Protections', [
        ('A. Image Sanitization & WebP Re-encoding (sharp)', 'Uploaded image files (JPEG, PNG, WebP, Base64) are processed and re-encoded through sharp. Any malicious metadata, embedded shellcode, polyglot scripts, or EXIF exploits (such as ImageTragick or PHP-in-EXIF vectors) are discarded during re-encoding into clean, optimized WebP buffers.'),
        ('B. Cloud Storage Offloading (Backblaze B2 Private S3)', 'Media assets and backups are uploaded directly to Backblaze B2 cloud storage via authenticated AWS S3 SDK credentials. User-submitted files are never executed on the web server application layer, neutralizing Remote Code Execution (RCE) risks from uploaded files.')
    ]),
    ('5. Automated Data Protection, Cloud Backups & Retention', [
        ('A. Automated 24-Hour Snapshots', 'Automatic background snapshot engine takes a full, structured database backup every 24 hours. Snapshots cover published and pending review articles, user accounts, newsletter subscriber lists with topic categories, and ad inquiry leads.'),
        ('B. 5-Backup Retention Policy', 'Backups stored in Backblaze B2 are capped at a maximum of 5 snapshots. When a new backup is created, older backups are automatically pruned and deleted from Backblaze B2, preventing disk bloat and keeping data storage compliant.'),
        ('C. Direct PC File & Cloud Restoration Gates', 'Database restore actions require explicit confirmation dialogs and administrative permission checks before replacing database states.')
    ]),
    ('6. Frontend & Content Security', [
        ('A. Built-in Cross-Site Scripting (XSS) Mitigation', 'Dynamic user and database content rendered through React / Next.js JSX is automatically encoded and escaped, preventing arbitrary script injection. HTML content parser sanitizes embedded <img> tags and enforces structured formatting.'),
        ('B. Newsletter Category-Matched Delivery Guard', 'Subscribers receive notifications only when an approved article matches the exact categories they selected upon subscribing. Unmatched category updates are filtered out server-side.')
    ]),
    ('7. Environment Variables & Secret Isolation', [
        ('Server-side Environment Isolation', 'Sensitive API keys, database credentials, Backblaze keys, and OAuth secrets are isolated in .env.local (DB_HOST, DB_USER, DB_PASSWORD, JWT_SECRET, B2_APPLICATION_KEY, GOOGLE_CLIENT_SECRET). None of these variables are prefixed with NEXT_PUBLIC_, ensuring they are never exposed to the client bundle or browser.')
    ])
]

for section_title, subtopics in content:
    h2 = doc.add_paragraph()
    r_h2 = h2.add_run(section_title)
    set_font(r_h2, 'Georgia', 14, bold=True, color_rgb=(17, 17, 17))
    h2.paragraph_format.space_before = Pt(14)
    h2.paragraph_format.space_after = Pt(4)
    
    for sub_title, text in subtopics:
        p_sub = doc.add_paragraph()
        r_sub_h = p_sub.add_run(f'• {sub_title}: ')
        set_font(r_sub_h, 'Calibri', 11, bold=True, color_rgb=(30, 30, 30))
        r_sub_t = p_sub.add_run(text)
        set_font(r_sub_t, 'Calibri', 10.5, color_rgb=(70, 70, 70))
        p_sub.paragraph_format.space_after = Pt(5)

# Summary Matrix Table
h_tab = doc.add_paragraph()
r_htab = h_tab.add_run('Summary Matrix')
set_font(r_htab, 'Georgia', 14, bold=True, color_rgb=(17, 17, 17))
h_tab.paragraph_format.space_before = Pt(16)
h_tab.paragraph_format.space_after = Pt(6)

matrix_data = [
    ('Security Layer', 'Primary Defense Mechanism', 'Threat Mitigated'),
    ('Authentication', 'bcryptjs (10 rounds) + JWT + Google OAuth', 'Password cracking, session forgery, brute-force'),
    ('Session Control', 'HttpOnly, SameSite, Secure cookies', 'XSS session theft, CSRF attacks'),
    ('Database', 'Parameterized SQL queries (mysql2)', 'SQL Injection (SQLi)'),
    ('Media Uploads', 'sharp WebP re-encoding + B2 S3 storage', 'Malicious files, Polyglot exploits, RCE'),
    ('Access Control', 'Server-side Role-Based Access Control (RBAC)', 'Privilege escalation, unauthorized data access'),
    ('Data Continuity', '24h Automated Backups + Max 5 Retention', 'Data loss, system corruption, ransomware'),
    ('Secrets', 'Server-side environment isolation (.env.local)', 'Credential leakage, API key compromise')
]

table = doc.add_table(rows=len(matrix_data), cols=3)
table.alignment = WD_TABLE_ALIGNMENT.CENTER

for row_idx, row_data in enumerate(matrix_data):
    row = table.rows[row_idx]
    is_header = (row_idx == 0)
    for col_idx, cell_text in enumerate(row_data):
        cell = row.cells[col_idx]
        cell.text = cell_text
        p = cell.paragraphs[0]
        r = p.runs[0]
        if is_header:
            set_font(r, 'Calibri', 10.5, bold=True, color_rgb=(255, 255, 255))
            shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="111111"/>')
            cell._tc.get_or_add_tcPr().append(shd)
        else:
            set_font(r, 'Calibri', 10, color_rgb=(50, 50, 50))
            if row_idx % 2 == 1:
                shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="F8F9FA"/>')
                cell._tc.get_or_add_tcPr().append(shd)

out_path1 = r'c:\Users\EX BOOK\Desktop\Jadetimes Internship\Florida 24\Florida_24_Security_Architecture_and_Protections.docx'
out_path2 = r'C:\Users\EX BOOK\.gemini\antigravity\brain\0bbd06ad-dca9-4398-88ce-787c53a8a593\Florida_24_Security_Architecture_and_Protections.docx'

doc.save(out_path1)
doc.save(out_path2)
print('DOCX generated successfully at:', out_path1)
