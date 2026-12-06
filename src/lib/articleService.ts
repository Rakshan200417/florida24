import pool from './db';

export interface Article {
  id: number;
  writer_email: string;
  writer_name: string;
  title: string;
  slug: string;
  deck: string;
  content: string;
  category: string;
  subcategories: string; // JSON string array
  tags: string;
  read_time: string;
  status: string;
  rejection_reason: string | null;
  card_summary: string | null;
  focus_keyword: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
  image: string;
  image_caption: string | null;
  image_credit: string | null;
  is_sponsored?: boolean | number;
}

export async function getPublishedArticlesByCategory(
  category: string,
  limit: number = 5,
  excludePlaced: boolean = false,
  page: number = 1,
  mainCategoryOnly: boolean = false,
  customOffset?: number
): Promise<{articles: Article[], totalPages: number, currentPage: number, totalArticles?: number}> {
  try {
    const offset = typeof customOffset === "number" ? customOffset : (page - 1) * limit;
    let placementFilter = "";
    if (excludePlaced) {
      placementFilter = " AND (homepage_placement IS NULL OR homepage_placement = 'None' OR homepage_placement = '')";
    }
    if (category.toLowerCase() === "world") {
      const worldCategories = [
        'World',
        'Asia',
        'Middle East',
        'Europe',
        'Britain',
        'Africa',
        'China',
        'United States',
        'Americas',
        'Oceania',
        'Russia',
        'United Kingdom',
        'Global'
      ];
      const quotedCats = worldCategories.map(c => `'${c}'`).join(', ');

      // Strictly exclude World Politics and its subcategories from World category
      const worldPoliticsExclusion = ` AND category NOT IN ('World Politics', 'Congress', 'White House', 'Election', 'United Nations') AND (subcategories IS NULL OR (subcategories NOT LIKE '%Congress%' AND subcategories NOT LIKE '%White House%' AND subcategories NOT LIKE '%Election%' AND subcategories NOT LIKE '%United Nations%'))`;

      let condition = "";
      if (mainCategoryOnly) {
        condition = `status = 'published' AND category IN (${quotedCats})${placementFilter}${worldPoliticsExclusion}`;
      } else {
        const subcatLikes = worldCategories.map(c => `subcategories LIKE '%"${c}"%' OR subcategories LIKE '%${c}%'`).join(' OR ');
        condition = `status = 'published' AND (category IN (${quotedCats}) OR ${subcatLikes})${placementFilter}${worldPoliticsExclusion}`;
      }
      
      const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM articles WHERE ${condition}`);
      const totalArticles = (countRows as any)[0].total;
      const totalPages = Math.ceil(totalArticles / limit);

      const [rows] = await pool.query(
        `SELECT * FROM articles WHERE ${condition} ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?`,
        [limit, offset]
      );
      return { articles: rows as Article[], totalPages, currentPage: page, totalArticles };
    } else if (category.toLowerCase() === "world-politics" || category.toLowerCase() === "world politics") {
      const wpCategories = [
        'World Politics',
        'Congress',
        'White House',
        'Election',
        'United Nations'
      ];
      const quotedCats = wpCategories.map(c => `'${c}'`).join(', ');

      let condition = "";
      if (mainCategoryOnly) {
        condition = `status = 'published' AND category IN (${quotedCats})${placementFilter}`;
      } else {
        const subcatLikes = wpCategories.map(c => `subcategories LIKE '%"${c}"%' OR subcategories LIKE '%${c}%'`).join(' OR ');
        condition = `status = 'published' AND (category IN (${quotedCats}) OR ${subcatLikes})${placementFilter}`;
      }
      
      const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM articles WHERE ${condition}`);
      const totalArticles = (countRows as any)[0].total;
      const totalPages = Math.ceil(totalArticles / limit);

      const [rows] = await pool.query(
        `SELECT * FROM articles WHERE ${condition} ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?`,
        [limit, offset]
      );
      return { articles: rows as Article[], totalPages, currentPage: page, totalArticles };
    } else {
      let condition = "";
      let params: any[] = [];
      const parentSubcategoriesMap: Record<string, string[]> = {
        companies: ["Companies", "Corporate Announcements", "Mergers & Acquisitions", "Leadership Changes"],
        startups: ["Startups", "Startup", "Funding & Investment", "Founder Stories", "Venture Capital", "Startup Failures"],
        startup: ["Startups", "Startup", "Funding & Investment", "Founder Stories", "Venture Capital", "Startup Failures"],
        markets: ["Markets", "Stock Market", "Bonds", "Mutual Funds"],
        economy: ["Economy", "GDP & Economic Growth", "Employment", "Government Economic Policies"],
        finance: ["Finance", "Digital Banking", "FinTech", "Banking Industry", "Loans & Lending"],
        technology: ["Technology", "Artificial Intelligence", "Cybersecurity", "Gadgets & Devices", "Software"],
        industries: ["Industries", "Manufacturing", "Energy", "Pharmaceuticals", "Automobile", "Agriculture Business", "Construction", "Design", "Textiles"],
        leaders: ["Leaders", "Business Leaders", "CEO Interviews", "Executive Appointments", "Leadership Strategies"],
        legal: ["Legal", "Courts", "Laws & Regulations", "Corporate Law", "Legal Affairs"],
        investigations: ["Investigations", "Investigative Reports", "Corruption", "Exposés", "Public Accountability"],
        sports: ["Sports", "Football", "Cricket", "Basketball", "Tennis"],
        "ufo & space": ["UFO & Space", "UFO Sightings", "UAP Investigations", "Astronomy", "Space Exploration"],
        "ufo-space": ["UFO & Space", "UFO Sightings", "UAP Investigations", "Astronomy", "Space Exploration"],
        opinion: ["Opinion", "Editorials"],
        health: ["Health"],
        education: ["Education"],
        entertainment: ["Entertainment"],
        science: ["Science"],
        interview: ["Interview", "Interviews", "CEO Interviews"],
        interviews: ["Interview", "Interviews", "CEO Interviews"],
      };

      const catLower = category.toLowerCase().trim();
      const mappedFamily = parentSubcategoriesMap[catLower];

      if (mappedFamily) {
        const catPlaceholders = mappedFamily.map(() => "LOWER(category) = LOWER(?)").join(" OR ");
        if (mainCategoryOnly) {
          condition = `status = 'published' AND (${catPlaceholders})${placementFilter}`;
          params = [...mappedFamily];
        } else {
          const subPlaceholders = mappedFamily.map(() => `LOWER(subcategories) LIKE ?`).join(" OR ");
          condition = `status = 'published' AND (${catPlaceholders} OR ${subPlaceholders})${placementFilter}`;
          params = [...mappedFamily, ...mappedFamily.map((c) => `%${c.toLowerCase()}%`)];
        }
      } else if (mainCategoryOnly) {
        condition = `status = 'published' AND (category = ? OR LOWER(category) = LOWER(?))${placementFilter}`;
        params = [category, category];
      } else {
        condition = `status = 'published' AND (category = ? OR LOWER(category) = LOWER(?) OR subcategories LIKE ? OR LOWER(subcategories) LIKE ?)${placementFilter}`;
        params = [category, category, `%"${category}"%`, `%${category.toLowerCase()}%`];
      }
      
      const [countRows] = await pool.query(`SELECT COUNT(*) as total FROM articles WHERE ${condition}`, params);
      const totalArticles = (countRows as any)[0].total;
      const totalPages = Math.ceil(totalArticles / limit);

      const [rows] = await pool.query(
        `SELECT * FROM articles WHERE ${condition} ORDER BY COALESCE(updated_at, created_at) DESC LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );
      return { articles: rows as Article[], totalPages, currentPage: page, totalArticles };
    }
  } catch (error) {
    console.error(`Error fetching articles for category ${category}:`, error);
    return { articles: [], totalPages: 0, currentPage: 1, totalArticles: 0 };
  }
}

export async function getLatestPublishedArticles(limit: number = 10, excludePlaced: boolean = false): Promise<Article[]> {
  try {
    let placementFilter = "";
    if (excludePlaced) {
      placementFilter = " AND (homepage_placement IS NULL OR homepage_placement = 'None' OR homepage_placement = '')";
    }
    const [rows] = await pool.query(
      `SELECT * FROM articles WHERE status = 'published'${placementFilter} ORDER BY updated_at DESC LIMIT ?`,
      [limit]
    );
    return rows as Article[];
  } catch (error) {
    console.error("Error fetching latest articles:", error);
    return [];
  }
}

export async function getArticlesByPlacement(placement: string, limit: number = 4): Promise<Article[]> {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM articles WHERE status = 'published' AND homepage_placement = ? ORDER BY updated_at DESC LIMIT ?",
      [placement, limit]
    );
    return rows as Article[];
  } catch (error) {
    console.error(`Error fetching articles for placement ${placement}:`, error);
    return [];
  }
}

export async function getArticleBySlug(slug: string, incrementView: boolean = true): Promise<Article | null> {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM articles WHERE slug = ? LIMIT 1",
      [slug]
    );
    const articles = rows as Article[];
    if (articles.length > 0) {
      const art = articles[0];
      // Increment real view count asynchronously ONLY when viewing the page (not in generateMetadata)
      if (incrementView) {
        pool.query("UPDATE articles SET views = COALESCE(views, 0) + 1 WHERE id = ?", [art.id]).catch(() => {});
      }
      return art;
    }
    return null;
  } catch (error) {
    console.error(`Error fetching article with slug ${slug}:`, error);
    return null;
  }
}

export async function getMostReadArticlesByAuthor(authorName: string, limit: number = 5): Promise<Article[]> {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM articles WHERE status = 'published' AND (LOWER(writer_name) = ? OR writer_email = ?) ORDER BY views DESC, updated_at DESC LIMIT ?",
      [authorName.toLowerCase(), authorName, limit]
    );
    return rows as Article[];
  } catch (error) {
    console.error(`Error fetching most read articles for author ${authorName}:`, error);
    return [];
  }
}


export async function getArticlesByAuthorSlug(slug: string, limit: number = 10, page: number = 1): Promise<{ articles: Article[], totalPages: number, currentPage: number }> {
  try {
    const namePattern = slug.replace(/-/g, ' ');
    const offset = (page - 1) * limit;
    
    const [countRows] = await pool.query(
      "SELECT COUNT(*) as total FROM articles WHERE status = 'published' AND LOWER(writer_name) = ?",
      [namePattern.toLowerCase()]
    );
    const totalArticles = (countRows as any)[0].total;
    const totalPages = Math.ceil(totalArticles / limit);

    const [rows] = await pool.query(
      "SELECT * FROM articles WHERE status = 'published' AND LOWER(writer_name) = ? ORDER BY updated_at DESC LIMIT ? OFFSET ?",
      [namePattern.toLowerCase(), limit, offset]
    );
    return { articles: rows as Article[], totalPages, currentPage: page };
  } catch (error) {
    console.error(`Error fetching articles for author slug ${slug}:`, error);
    return { articles: [], totalPages: 0, currentPage: 1 };
  }
}

export async function getAuthorProfile(email: string): Promise<{ avatar_url?: string, linkedin_profile?: string, bio?: string } | null> {
  try {
    const [rows] = await pool.query(
      "SELECT avatar_url, linkedin_profile, bio FROM profile_details WHERE email = ? LIMIT 1",
      [email]
    );
    const profiles = rows as any[];
    let profile = profiles.length > 0 ? { ...profiles[0] } : null;

    // Check users table for avatar_url fallback if missing
    const [userRows] = await pool.query(
      "SELECT avatar_url FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    const uRows = userRows as any[];
    if (uRows.length > 0 && uRows[0].avatar_url) {
      if (!profile) {
        profile = { avatar_url: uRows[0].avatar_url, linkedin_profile: '', bio: '' };
      } else if (!profile.avatar_url) {
        profile.avatar_url = uRows[0].avatar_url;
      }
    }

    return profile;
  } catch (error) {
    console.error(`Error fetching profile for ${email}:`, error);
    return null;
  }
}

export async function getAuthorProfileByName(name: string): Promise<{ avatar_url?: string, linkedin_profile?: string, bio?: string } | null> {
  try {
    const [rows] = await pool.query(
      `SELECT pd.avatar_url, pd.linkedin_profile, pd.bio 
       FROM profile_details pd 
       LEFT JOIN users u ON pd.email = u.email 
       WHERE LOWER(u.name) = ? OR LOWER(pd.full_name) = ? LIMIT 1`,
      [name.toLowerCase(), name.toLowerCase()]
    );
    const profiles = rows as any[];
    if (profiles.length > 0 && (profiles[0].avatar_url || profiles[0].linkedin_profile || profiles[0].bio)) {
      return profiles[0];
    }

    const [userRows] = await pool.query(
      "SELECT avatar_url FROM users WHERE LOWER(name) = ? LIMIT 1",
      [name.toLowerCase()]
    );
    const uRows = userRows as any[];
    if (uRows.length > 0 && uRows[0].avatar_url) {
      return { avatar_url: uRows[0].avatar_url, linkedin_profile: '', bio: '' };
    }

    return null;
  } catch (error) {
    console.error(`Error fetching profile by name ${name}:`, error);
    return null;
  }
}
