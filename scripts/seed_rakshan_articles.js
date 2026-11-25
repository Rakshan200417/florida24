const fs = require('fs');
const mysql = require('mysql2/promise');

// Parse .env.local
const env = {};
if (fs.existsSync('.env.local')) {
  const lines = fs.readFileSync('.env.local', 'utf8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const parts = trimmed.split('=');
    if (parts.length >= 2) {
      env[parts[0].trim()] = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
    }
  }
}

const dbName = env.DB_NAME || 'Florida24';
const dbUser = env.DB_USER || 'root';
const dbPass = env.DB_PASSWORD || '';
const dbHost = env.DB_HOST || 'localhost';
const dbPort = Number(env.DB_PORT) || 3306;

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}

const articlesToInsert = [
  // Washington Placement Section
  {
    title: "JD Vance played a central role in Jensen Huang's return to Nvidia, White House allies say",
    deck: "Senior administration officials describe behind-the-scenes negotiations aligning semiconductor leadership with national industrial initiatives.",
    category: "World Politics",
    subcategories: JSON.stringify(["White House", "World Politics"]),
    homepage_placement: "Home - Washington",
    image: "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1200&q=80",
    tags: "Nvidia, Technology, Washington, Economy",
    read_time: "5 MINS READ",
    content: "<p>Senior aides close to the administration disclosed details regarding high-level consultations involving vice-presidential advisors and leading enterprise executives to ensure domestic semiconductor supply stability.</p><p>The collaborative effort reinforces strategic investments across regional foundry clusters while maintaining ongoing multi-lateral patent protections.</p>"
  },
  {
    title: "How Trump officials and Big Oil outwitted Brussels to delay an EU climate law",
    deck: "Diplomatic lobbying efforts slowed regulatory phase-ins for cross-border energy tariffs.",
    category: "Energy",
    subcategories: JSON.stringify(["Energy", "Government Economic Policies"]),
    homepage_placement: "Home - Washington",
    image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=800&q=80",
    tags: "Energy, Brussels, Washington, Policy",
    read_time: "10 MINS READ",
    content: "<p>Months of coordinated bilateral submissions from energy trade representatives resulted in extended transition runways for international fuel exporters.</p><p>European regulatory bodies granted temporary waivers to prevent supply bottlenecks ahead of winter heating demands.</p>"
  },
  {
    title: "Trump says he spoke directly with Nvidia board over Huang return",
    deck: "The discussion centered on expanding domestic AI foundry capacity and supply chain resilience.",
    category: "Technology",
    subcategories: JSON.stringify(["Technology", "Artificial Intelligence"]),
    homepage_placement: "Home - Washington",
    image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=800&q=80",
    tags: "Nvidia, AI, White House, Manufacturing",
    read_time: "6 MINS READ",
    content: "<p>In an impromptu press briefing, executive officials confirmed direct communications concerning the expansion of advanced domestic packaging facilities across southeastern research corridors.</p>"
  },

  // Europe Section
  {
    title: "Macron moves to 'trap' successors with new budget rule",
    deck: "The French president introduces strict multi-year spending ceilings aimed at binding future coalition governments.",
    category: "Europe",
    subcategories: JSON.stringify(["Europe", "World", "Government Economic Policies"]),
    homepage_placement: "None",
    image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80",
    tags: "France, Macron, Budget, Europe",
    read_time: "3 MINS READ",
    content: "<p>French President Emmanuel Macron presented a comprehensive fiscal continuity protocol designed to mandate strict adherence to European Union deficit convergence targets across successive administrative mandates.</p>"
  },
  {
    title: "Global left rallies in Paris to make 'not so radical' case for taxing billionaires",
    deck: "Economists and parliamentary delegates propose unified cross-border wealth levies ahead of the G20 fiscal summit.",
    category: "Europe",
    subcategories: JSON.stringify(["Europe", "Economy", "World"]),
    homepage_placement: "None",
    image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80",
    tags: "Paris, Taxation, G20, Europe",
    read_time: "7 MINS READ",
    content: "<p>International fiscal delegates assembled in Paris to endorse a standardized multi-lateral wealth assessment framework targeting extreme capital concentration.</p>"
  },
  {
    title: "French billionaire hunter takes fight global after California tax defeat",
    deck: "Advocacy organizations pivot toward multilateral European tax harmonization protocols.",
    category: "Europe",
    subcategories: JSON.stringify(["Europe", "Finance", "World"]),
    homepage_placement: "None",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    tags: "Europe, Taxation, Finance",
    read_time: "6 MINS READ",
    content: "<p>Following legislative debates in North America, consumer watchdog groups redirected resources to support European Union transparency directives.</p>"
  },

  // Asia Section
  {
    title: "Romania to EU: Give US arms firms access to next defense budget",
    deck: "Eastern European leaders urge Brussels to integrate trans-Atlantic defense industrial supply chains.",
    category: "Asia",
    subcategories: JSON.stringify(["Asia", "World", "Defense"]),
    homepage_placement: "None",
    image: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=800&q=80",
    tags: "Defense, EU, Romania, Trade",
    read_time: "5 MINS READ",
    content: "<p>Regional defense ministers petitioned European Union committees to permit allied third-party manufacturers to participate in shared procurement rounds.</p>"
  },
  {
    title: "Ukraine takes the war against Russia far from its borders",
    deck: "Special operations teams expand maritime disruption tactics along critical energy shipping lanes.",
    category: "Asia",
    subcategories: JSON.stringify(["Asia", "World"]),
    homepage_placement: "None",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    tags: "Ukraine, Maritime, Security",
    read_time: "5 MINS READ",
    content: "<p>Naval and strategic reconnaissance units deployed remote interdiction assets targeting unauthorized crude carrier fleets across open waters.</p>"
  },
  {
    title: "Congo warns that EU countries' Rwanda deportation deal could fund armed militia",
    deck: "Regional diplomats voice grave concerns over third-country migration pacts affecting border stability.",
    category: "Asia",
    subcategories: JSON.stringify(["Asia", "World"]),
    homepage_placement: "None",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
    tags: "Diplomacy, Migration, Security",
    read_time: "5 MINS READ",
    content: "<p>Diplomatic envoys urged international bodies to review external financial transfers linked to bilateral migration resettlement frameworks.</p>"
  },
  {
    title: "Climate deal crumbles amid fossil fuel rows at regional economic summit",
    deck: "Developing industrial nations push back against mandatory hydrocarbon transition penalties.",
    category: "Asia",
    subcategories: JSON.stringify(["Asia", "World", "Economy"]),
    homepage_placement: "None",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
    tags: "Climate, Energy, Summit, Asia",
    read_time: "5 MINS READ",
    content: "<p>Summit negotiations stalled after consensus clauses regarding emission timetable compliance were contested by emerging export hubs.</p>"
  },

  // Editors' Picks & World Politics
  {
    title: "Congressional Leaders Negotiate Bipartisan Accord Ahead of Fiscal Deadline",
    deck: "Key lawmakers reach crucial middle-ground framework covering domestic appropriations and technology infrastructure funding.",
    category: "World Politics",
    subcategories: JSON.stringify(["Congress", "World Politics"]),
    homepage_placement: "Home - Editors Picks",
    image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80",
    tags: "Congress, Bipartisan, Budget, Politics",
    read_time: "4 MINS READ",
    content: "<p>Congressional leaders met behind closed doors late Tuesday evening to finalize the preliminary text of a sweeping appropriations package designed to prevent federal operational disruptions ahead of Friday's midnight fiscal deadline.</p>"
  },
  {
    title: "White House Signals New Executive Directive on Strategic Technology Controls",
    deck: "Administration officials prepare comprehensive export restrictions addressing next-generation quantum computing and semiconductor designs.",
    category: "World Politics",
    subcategories: JSON.stringify(["White House", "World Politics", "Technology"]),
    homepage_placement: "Home - Editors Picks",
    image: "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1200&q=80",
    tags: "White House, Executive Order, Technology, National Security",
    read_time: "5 MINS READ",
    content: "<p>The White House National Security Council announced today that President Biden will sign a tailored executive directive tightening export license requirements for sensitive dual-use technology architectures.</p><p>The policy focuses on advanced lithography machinery and specialized algorithmic frameworks developed within domestic research laboratories.</p><p>Allied trading partners across the European Union and Pacific Rim were consulted over the past quarter to coordinate uniform regulatory standards.</p>"
  },
  {
    title: "Battleground States Report Record Voter Registration Surges Ahead of Primaries",
    deck: "Independent voter participation jumps double digits across key Rust Belt and Sun Belt electoral jurisdictions.",
    category: "World Politics",
    subcategories: JSON.stringify(["Election", "World Politics"]),
    homepage_placement: "Home - Editors Picks",
    image: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1200&q=80",
    tags: "Election, Voters, Primaries, Battleground",
    read_time: "4 MINS READ",
    content: "<p>State election boards in Michigan, Wisconsin, Pennsylvania, and Georgia released verified voter registration statistics indicating unprecedented civic engagement across suburban and rural districts alike.</p><p>The surge is propelled by young voters aged 18 to 29 and independent registrants who now comprise over thirty-two percent of newly active voters in key competitive counties.</p><p>Both major campaigns have restructured field offices and digital ad buys to target these uncommitted cohorts in the final weeks leading to primary balloting.</p>"
  },
  {
    title: "United Nations General Assembly Adopts Landmark Conflict Resolution Protocol",
    deck: "Member states vote overwhelmingly to implement new mediation timelines and humanitarian corridor protections.",
    category: "World Politics",
    subcategories: JSON.stringify(["United Nations", "World Politics"]),
    homepage_placement: "Home - Editors Picks",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
    tags: "United Nations, Diplomacy, International Law, Peacekeeping",
    read_time: "4 MINS READ",
    content: "<p>By a vote of 142 in favor, 7 against, and 23 abstentions, the United Nations General Assembly ratified a historic multi-lateral declaration establishing enforceable guidelines for conflict de-escalation corridors.</p><p>The resolution emphasizes unconditional safe passage for emergency relief personnel and sets rigid forty-eight-hour ceasefire assessment windows during active negotiations.</p><p>Secretary-General envoys commended regional diplomatic delegations for bridging long-standing procedural impasses throughout the two-week emergency session.</p>"
  },
  {
    title: "Senate Intelligence Panel Examines Foreign Influence in Sovereign Cyber Networks",
    deck: "Bipartisan oversight committee reviews classified briefings on critical water and power infrastructure defenses.",
    category: "World Politics",
    subcategories: JSON.stringify(["Congress", "World Politics"]),
    homepage_placement: "Home - Editors Picks",
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    tags: "Congress, Intelligence, Cybersecurity, Defense",
    read_time: "3 MINS READ",
    content: "<p>Lawmakers on the Senate Select Committee on Intelligence convened behind closed doors this morning to question federal cybersecurity directors regarding state-sponsored intrusion vectors detected in regional utility networks.</p><p>Committee leadership emphasized the immediate need for federal grants to assist municipal service providers in migrating away from legacy hardware platforms prone to zero-day vulnerabilities.</p>"
  },
  {
    title: "International Summit Concludes with Historic Nuclear Safeguards Accord",
    deck: "Delegates from fifty nations establish real-time verification protocols for commercial atomic energy facilities.",
    category: "World Politics",
    subcategories: JSON.stringify(["United Nations", "World Politics"]),
    homepage_placement: "Home - Editors Picks",
    image: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1200&q=80",
    tags: "United Nations, Energy, Nuclear, Nonproliferation",
    read_time: "5 MINS READ",
    content: "<p>The Vienna International Security Summit concluded on Thursday with a unanimous joint communique reinforcing inspection mandates under the International Atomic Energy Agency.</p><p>The accord establishes automated sensor networks at over four hundred civilian reactor sites globally to ensure strict non-diversion of fissile isotopes.</p>"
  }
];

async function seed() {
  console.log(`Connecting to MySQL database "${dbName}" on ${dbHost}:${dbPort}...`);
  let connection;
  try {
    connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPass,
      database: dbName,
    });
  } catch (err) {
    console.log(`Could not connect to ${dbName}. Attempting fallback to 'florida24_db'...`);
    try {
      connection = await mysql.createConnection({
        host: dbHost,
        port: dbPort,
        user: dbUser,
        password: dbPass,
        database: 'florida24_db',
      });
    } catch (err2) {
      console.error('Database connection failed:', err2.message);
      process.exit(1);
    }
  }

  console.log('Connected to MySQL successfully!');

  // Check columns in articles table
  const [cols] = await connection.query('DESCRIBE articles');
  const colNames = cols.map((c) => c.Field);
  console.log('Available columns in articles:', colNames.join(', '));

  for (const item of articlesToInsert) {
    const slug = slugify(item.title);
    
    // Check if article already exists
    const [existing] = await connection.query('SELECT id FROM articles WHERE slug = ?', [slug]);
    if (existing.length > 0) {
      console.log(`Updating existing article: ${item.title}`);
      await connection.query(
        `UPDATE articles SET 
          writer_name = 'Rakshan',
          writer_email = 'kukarakshan2004@gmail.com',
          category = ?,
          subcategories = ?,
          homepage_placement = ?,
          status = 'published',
          deck = ?,
          content = ?,
          image = ?,
          tags = ?,
          read_time = ?,
          updated_at = NOW()
        WHERE slug = ?`,
        [
          item.category,
          item.subcategories,
          item.homepage_placement,
          item.deck,
          item.content,
          item.image,
          item.tags,
          item.read_time,
          slug
        ]
      );
    } else {
      console.log(`Inserting new article: ${item.title}`);
      await connection.query(
        `INSERT INTO articles (
          writer_name,
          writer_email,
          title,
          slug,
          deck,
          content,
          category,
          subcategories,
          homepage_placement,
          status,
          image,
          tags,
          read_time,
          created_at,
          updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, NOW(), NOW())`,
        [
          'Rakshan',
          'kukarakshan2004@gmail.com',
          item.title,
          slug,
          item.deck,
          item.content,
          item.category,
          item.subcategories,
          item.homepage_placement,
          item.image,
          item.tags,
          item.read_time
        ]
      );
    }
  }

  console.log('Successfully seeded articles authored by Rakshan under World Politics & Editors Picks!');
  await connection.end();
}

seed().catch((err) => {
  console.error('Error during seeding:', err);
  process.exit(1);
});
