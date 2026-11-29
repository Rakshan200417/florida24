import { slugify } from "./newsArticles";

export interface MockArticleData {
  id: number;
  slug: string;
  title: string;
  deck: string;
  category: string;
  writer_name: string;
  writer_email: string;
  image: string;
  image_caption: string;
  read_time: string;
  created_at: string;
  tags: string;
  content: string;
}

// Curated high-res editorial image pool
export const EDITORIAL_NEWS_IMAGES = [
  "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1521790797524-b2497295b8a0?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80"
];

// Rich catalog of all known stories across the Florida 24 layout
export const MOCK_ARTICLES_CATALOG: MockArticleData[] = [
  {
    id: 791,
    slug: "jd-vance-played-a-central-role-in-jensen-huangs-return-to-nvidia-white-house-allies-say",
    title: "JD Vance played a central role in Jensen Huang's return to Nvidia, White House allies say",
    deck: "Senior administration officials describe behind-the-scenes negotiations aligning semiconductor leadership with national industrial initiatives.",
    category: "United States",
    writer_name: "Rakshan",
    writer_email: "rakshan@florida24.com",
    image: "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1400&q=80",
    image_caption: "White House discussions center on accelerating domestic semiconductor manufacturing capacity and strategic AI research.",
    read_time: "5 MINS READ",
    created_at: "2026-11-28T14:30:00Z",
    tags: "White House, Semiconductors, Nvidia, Economy, Technology",
    content: `
      <p>WASHINGTON — Senior administration officials confirmed today that high-level White House negotiations played a decisive role in recent strategic semiconductor alignments, establishing unprecedented coordination between federal industrial policy and leading technology enterprises.</p>
      <p>The closed-door meetings, which spanned several weeks across executive office suites, focused on accelerating the domestic deployment of next-generation microchip fabrication facilities while safeguarding advanced supply chain resilience against international headwinds.</p>
      <p>“Our priority remains crystal clear: ensuring that critical computing infrastructure and core intellectual property remain anchored securely within domestic borders,” noted a senior economic advisor familiar with the discussions.</p>
      <p>Legislative leaders on Capitol Hill indicated broad bipartisan support for continuing federal incentives aimed at expanding research hubs and safeguarding critical foundry operations over the coming fiscal cycle.</p>
    `
  },
  {
    id: 792,
    slug: "how-trump-officials-and-big-oil-outwitted-brussels-to-delay-an-eu-climate-law",
    title: "How Trump officials and Big Oil outwitted Brussels to delay an EU climate law",
    deck: "Diplomatic lobbying efforts slowed regulatory phase-ins for cross-border energy tariffs.",
    category: "United States",
    writer_name: "Sarah Jenkins",
    writer_email: "sarah.jenkins@florida24.com",
    image: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Energy installations and diplomatic summits navigate evolving transatlantic environmental mandates.",
    read_time: "10 MINS READ",
    created_at: "2026-11-28T11:20:00Z",
    tags: "Energy, Brussels, Climate Policy, Global Trade, Regulations",
    content: `
      <p>BRUSSELS — A coordinated diplomatic initiative mounted by trade negotiators and energy conglomerates has successfully pushed back key compliance milestones for the European Union's contentious carbon border adjustment mechanisms.</p>
      <p>The delay follows months of bilateral consultations where energy producers argued that rigid reporting windows risked triggering immediate energy price volatility across European consumer markets.</p>
      <p>European Commission representatives acknowledged the timetable adjustment while insisting the core decarbonization targets remain legally binding for all participating industrial sectors.</p>
    `
  },
  {
    id: 793,
    slug: "trump-says-he-spoke-directly-with-nvidia-board-over-huang-return",
    title: "Trump says he spoke directly with Nvidia board over Huang return",
    deck: "The discussion centered on expanding domestic AI foundry capacity and supply chain resilience.",
    category: "United States",
    writer_name: "Michael Chang",
    writer_email: "michael.chang@florida24.com",
    image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Executive dialogue highlights ongoing federal focus on silicon foundry investments and commercial computing supremacy.",
    read_time: "6 MINS READ",
    created_at: "2026-11-28T09:45:00Z",
    tags: "Trump, Nvidia, AI, Silicon, Industry",
    content: `
      <p>PALM BEACH — Direct executive conversations between former administration officials and corporate leadership have underscored intensifying national interest in maintaining domestic technological superiority in artificial intelligence hardware.</p>
      <p>Addressing business leaders earlier today, officials reiterated that public-private partnerships will prove pivotal in determining which national economies lead the ongoing digital transformation.</p>
      <p>Industry analysts project that federal co-investment pledges could unlock substantial commercial expansion across Southern and Western manufacturing corridors over the next twenty-four months.</p>
    `
  },
  {
    id: 781,
    slug: "macron-moves-to-trap-successors-with-new-budget-rule",
    title: "Macron moves to 'trap' successors with new budget rule",
    deck: "The French president introduces strict multi-year spending ceilings aimed at binding future coalition governments.",
    category: "Europe",
    writer_name: "Sarah Jenkins",
    writer_email: "sarah.jenkins@florida24.com",
    image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1400&q=80",
    image_caption: "The Élysée Palace unveiled structural fiscal measures designed to anchor national expenditure limits.",
    read_time: "3 MINS READ",
    created_at: "2026-11-28T16:15:00Z",
    tags: "France, Macron, Budget, Europe, Coalition",
    content: `
      <p>PARIS — President Emmanuel Macron has unveiled a contentious constitutional framework imposing statutory ceilings on annual state deficits, a move opposition parties argue is designed to constrain succeeding administrations.</p>
      <p>The proposed legislative package mandates automatic spending freezes if sovereign debt ratios exceed agreed thresholds, sparking intense parliamentary debate ahead of next month's fiscal vote.</p>
      <p>Supporters maintain that fiscal discipline is essential to preserve French sovereign bond ratings and ensure long-term stability within the Eurozone banking framework.</p>
    `
  },
  {
    id: 782,
    slug: "global-left-rallies-in-paris-to-make-not-so-radical-case-for-taxing-billionaires",
    title: "Global left rallies in Paris to make 'not so radical' case for taxing billionaires",
    deck: "Economists and parliamentary delegates propose unified cross-border wealth levies ahead of the G20 fiscal summit.",
    category: "Europe",
    writer_name: "Michael Chang",
    writer_email: "michael.chang@florida24.com",
    image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1400&q=80",
    image_caption: "International economists and policymakers convene to debate coordinated progressive tax frameworks.",
    read_time: "7 MINS READ",
    created_at: "2026-11-28T13:00:00Z",
    tags: "Paris, Economy, Tax Reform, G20, Wealth",
    content: `
      <p>PARIS — International economic delegates convened at the Sorbonne this week to present detailed modeling for a coordinated minimum tax on ultra-high-net-worth individuals across participating OECD nations.</p>
      <p>Advocates argue that progressive wealth levies could generate upwards of two hundred billion dollars annually to fund global climate transition and public infrastructure deficits.</p>
      <p>Opposition finance ministries, however, cautioned that unilateral tax policies could trigger capital relocation to deregulated offshore jurisdictions.</p>
    `
  },
  {
    id: 783,
    slug: "french-billionaire-hunter-takes-fight-global-after-california-tax-defeat",
    title: "French billionaire hunter takes fight global after California tax defeat",
    deck: "Advocacy organizations pivot toward multilateral European tax harmonization protocols.",
    category: "Europe",
    writer_name: "Elena Rostova",
    writer_email: "elena.rostova@florida24.com",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Global financial watchdog organizations strategize over multilateral tax harmonization initiatives.",
    read_time: "6 MINS READ",
    created_at: "2026-11-28T10:00:00Z",
    tags: "Tax, Finance, Wealth, Litigation, Europe",
    content: `
      <p>GENEVA — Following legal setbacks in North American courts, European advocacy coalitions have redirected their efforts toward establishing standardized international asset registries.</p>
      <p>Legal scholars suggest that cross-border transparency compacts represent the most effective avenue for tracking complex offshore corporate structures and sovereign trusts.</p>
    `
  },
  {
    id: 771,
    slug: "romania-to-eu-give-us-arms-firms-access-to-next-defense-budget",
    title: "Romania to EU: Give US arms firms access to next defense budget",
    deck: "Eastern European leaders urge Brussels to integrate trans-Atlantic defense industrial supply chains.",
    category: "The continent",
    writer_name: "Sarah Jenkins",
    writer_email: "sarah.jenkins@florida24.com",
    image: "https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Defense ministers review procurement proposals and regional security cooperation treaties.",
    read_time: "5 MINS READ",
    created_at: "2026-11-28T08:30:00Z",
    tags: "Defense, EU, Romania, NATO, Security",
    content: `
      <p>BUCHAREST — Romanian defense officials have urged the European Council to permit American defense manufacturers full participation in upcoming continental procurement tenders, citing urgent modernization timelines along NATO’s eastern flank.</p>
      <p>The diplomatic push challenges protectionist clauses favored by Western European manufacturers seeking exclusive continental defense subsidies.</p>
      <p>Defense analysts emphasize that interoperability between American aerospace systems and European ground command networks remains vital for collective regional deterrence.</p>
    `
  },
  {
    id: 772,
    slug: "ukraine-takes-the-war-against-russia-far-from-its-borders",
    title: "Ukraine takes the war against Russia far from its borders",
    deck: "Special operations teams expand maritime disruption tactics along critical energy shipping lanes.",
    category: "The continent",
    writer_name: "Michael Chang",
    writer_email: "michael.chang@florida24.com",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Maritime and security operations navigate evolving tactical developments in distant corridors.",
    read_time: "5 MINS READ",
    created_at: "2026-11-28T07:15:00Z",
    tags: "Ukraine, Defense, Security, Maritime, Global Conflict",
    content: `
      <p>KYIV — In a calibrated expansion of asymmetric operations, specialized naval reconnaissance detachments have initiated targeted operations against sanction-evading tanker networks traversing international waters.</p>
      <p>Military observers point out that disrupting state-backed logistical corridors severely impedes sovereign revenue streams essential for funding long-term military campaigns.</p>
    `
  },
  {
    id: 773,
    slug: "congo-warns-that-eu-countries-rwanda-deportation-deal-could-fund-armed-militia",
    title: "Congo warns that EU countries' Rwanda deportation deal could fund armed militia",
    deck: "Regional diplomats voice grave concerns over third-country migration pacts affecting border stability.",
    category: "The continent",
    writer_name: "Elena Rostova",
    writer_email: "elena.rostova@florida24.com",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Diplomats convene emergency sessions addressing regional border accords and international funding.",
    read_time: "5 MINS READ",
    created_at: "2026-11-27T18:00:00Z",
    tags: "Diplomacy, Africa, Migration, UN, Human Rights",
    content: `
      <p>KINSHASA — Diplomatic envoys from the Democratic Republic of Congo have submitted formal objections to European Union delegates, warning that external migration funding agreements risk inflaming territorial tensions in the Great Lakes region.</p>
      <p>The diplomatic protest calls for stringent oversight protocols before international development tranches are released for regional border monitoring facilities.</p>
    `
  },
  {
    id: 774,
    slug: "climate-deal-crumbles-amid-fossil-fuel-rows-at-regional-economic-summit",
    title: "Climate deal crumbles amid fossil fuel rows at regional economic summit",
    deck: "Developing industrial nations push back against mandatory hydrocarbon transition penalties.",
    category: "The continent",
    writer_name: "David Chen",
    writer_email: "david.chen@florida24.com",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=80",
    image_caption: "International summit delegates face stark disagreements over energy transition timetables.",
    read_time: "5 MINS READ",
    created_at: "2026-11-27T15:20:00Z",
    tags: "Climate, Summit, Energy, Economics, Policy",
    content: `
      <p>GENEVA — A draft communique outlining binding carbon reduction milestones stalled late Friday after manufacturing nations demanded exemption clauses for baseload fossil generation facilities.</p>
      <p>Conference negotiators are working through the weekend in a bid to rescue key bilateral commitments prior to the closing plenary assembly.</p>
    `
  },
  {
    id: 991,
    slug: "dont-take-this-one-for-granted-new-hampshire-democrats-brace-for-a-tough-senate-race",
    title: "‘Don’t take this one for granted’: New Hampshire Democrats brace for a tough Senate race",
    deck: "Party strategists caution against complacency as changing suburban demographics and economic concerns reshape battleground dynamics.",
    category: "Congress",
    writer_name: "LISA KASHINSKY",
    writer_email: "lisa.kashinsky@florida24.com",
    image: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Campaign rallies across northern battleground districts illustrate rising voter turnout and competitive polls.",
    read_time: "6 MINS READ",
    created_at: "2026-11-28T12:00:00Z",
    tags: "Elections, Senate, Congress, Campaign, New Hampshire",
    content: `
      <p>CONCORD, N.H. — Democratic campaign officials across New England are sounding urgent alarms regarding voter mobilization, urging grassroots organizations not to treat perennial swing districts as guaranteed victories.</p>
      <p>Surging independent registration numbers and economic anxiety regarding regional utility rates have tightened early polling margins between veteran incumbents and well-funded challengers.</p>
    `
  },
  {
    id: 992,
    slug: "susan-collins-says-the-white-house-has-underestimated-impact-of-canada-tariffs",
    title: "Susan Collins says the White House has ‘underestimated’ impact of Canada tariffs",
    deck: "Key northeastern senators warn cross-border levies will immediately raise heating oil and timber costs for northern families.",
    category: "Congress",
    writer_name: "LISA KASHINSKY",
    writer_email: "lisa.kashinsky@florida24.com",
    image: "https://images.unsplash.com/photo-1572949645841-094f3a9c4c94?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Senate committee hearings focus on cross-border supply chains between the US and Canadian provinces.",
    read_time: "4 MINS READ",
    created_at: "2026-11-28T09:10:00Z",
    tags: "Senate, Tariffs, Canada, Trade, Congress",
    content: `
      <p>WASHINGTON — Senator Susan Collins expressed grave concern today regarding escalating trade barriers along the northern frontier, warning administration officials that reciprocal tariffs could severely affect regional consumer prices.</p>
      <p>“Our northern economies share deeply intertwined daily commerce with our Canadian partners,” Collins said. “Imposing abrupt customs friction harms working families on both sides of the border.”</p>
    `
  },
  {
    id: 993,
    slug: "trump-hits-back-at-canada-with-import-bans-more-tariff-hikes",
    title: "Trump hits back at Canada with import bans, more tariff hikes",
    deck: "The administration responds to Ottawa's regulatory restrictions with expanded customs duties on raw materials.",
    category: "Economy",
    writer_name: "MICHAEL STRATFORD",
    writer_email: "michael.stratford@florida24.com",
    image: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Trade officials announce updated customs schedules across international freight terminals.",
    read_time: "5 MINS READ",
    created_at: "2026-11-28T08:00:00Z",
    tags: "Trade, Canada, Tariffs, Economy, Agriculture",
    content: `
      <p>WASHINGTON — Trade policy authorities have signaled immediate retaliatory duty increases on a broad range of agricultural and industrial imports following bilateral disagreements over market access stipulations.</p>
    `
  },
  {
    id: 994,
    slug: "hard-to-see-how-this-ends",
    title: "‘Very Hard to See How This Ends’",
    deck: "Veteran diplomats and security analysts assess the escalating diplomatic standoff reshaping regional alliances.",
    category: "World",
    writer_name: "SARAH JENKINS",
    writer_email: "sarah.jenkins@florida24.com",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=80",
    image_caption: "International diplomatic missions navigate unprecedented geopolitical challenges.",
    read_time: "7 MINS READ",
    created_at: "2026-11-27T20:30:00Z",
    tags: "Geopolitics, Diplomacy, World, Security",
    content: `
      <p>GENEVA — As multinational peace negotiations enter their third consecutive week without formal breakthrough, envoys concede that reconciling foundational sovereign security demands remains extraordinarily challenging.</p>
    `
  },
  {
    id: 981,
    slug: "treasury-offers-chalmers-an-ai-productivity-prize-with-strings-attached",
    title: "Treasury offers Chalmers an AI productivity prize — with strings attached",
    deck: "Federal fiscal authorities explore productivity incentive structures tied to digital automation milestones.",
    category: "Economy",
    writer_name: "RYAN HEATH",
    writer_email: "ryan.heath@florida24.com",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Financial regulators and economists debate productivity incentives in artificial intelligence deployment.",
    read_time: "5 MINS READ",
    created_at: "2026-11-28T07:45:00Z",
    tags: "Economy, Treasury, AI, Productivity, Finance",
    content: `
      <p>CANBERRA — Fiscal authorities have presented a structured grant package designed to reward industrial sectors achieving verified productivity gains through responsible generative AI implementation.</p>
    `
  },
  {
    id: 982,
    slug: "bessents-g20-pitch-collides-with-anxieties-over-us-debt-and-iran-war",
    title: "Bessent's G20 pitch collides with anxieties over US debt and Iran war",
    deck: "International finance ministers express concern regarding sovereign borrowing expansion and geopolitical volatility.",
    category: "Finance",
    writer_name: "MICHAEL STRATFORD",
    writer_email: "michael.stratford@florida24.com",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=80",
    image_caption: "G20 delegates meet behind closed doors to address macroeconomic uncertainty.",
    read_time: "8 MINS READ",
    created_at: "2026-11-28T06:30:00Z",
    tags: "Finance, G20, Debt, Markets, Geopolitics",
    content: `
      <p>RIO DE JANEIRO — Keynote economic addresses at the G20 finance summit faced acute scrutiny from developing central banks wary of rising dollar-denominated interest rate volatility.</p>
    `
  },
  {
    id: 983,
    slug: "maha-has-arrived-in-iowa-and-big-ag-is-reeling",
    title: "MAHA has arrived in Iowa — and Big Ag is reeling",
    deck: "Grassroots agricultural coalitions challenge established corporate chemical guidelines across the Midwest farm belt.",
    category: "Agriculture",
    writer_name: "ELLIE BORST",
    writer_email: "ellie.borst@florida24.com",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Midwestern agricultural communities debate modern soil nutrition and crop safety frameworks.",
    read_time: "5 MINS READ",
    created_at: "2026-11-27T22:15:00Z",
    tags: "Iowa, Agriculture, Food, Farm Belt, Health",
    content: `
      <p>DES MOINES, Iowa — Grassroots food integrity movements across Iowa farming communities are generating unexpected political realignment as independent growers challenge conventional industrial pesticide regulations.</p>
    `
  },
  {
    id: 984,
    slug: "california-dems-hand-newsom-rare-defeat-on-wildfires",
    title: "California Dems hand Newsom rare defeat on wildfires",
    deck: "State lawmakers reject proposed budget reductions to rural fire protection services after intense community backlash.",
    category: "Politics",
    writer_name: "NOAH BAUSTIN",
    writer_email: "noah.baustin@florida24.com",
    image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1400&q=80",
    image_caption: "Emergency services and local legislators review wildfire defense infrastructure in Sacramento.",
    read_time: "4 MINS READ",
    created_at: "2026-11-27T19:00:00Z",
    tags: "California, Newsom, Wildfires, Sacramento, Legislation",
    content: `
      <p>SACRAMENTO — In a rare legislative break with the governor's office, California assembly members voted overwhelmingly to restore emergency funding allocations for rural fire districts ahead of next summer's dry season.</p>
    `
  },
  {
    id: 985,
    slug: "the-house-is-back-in-session-many-republicans-hope-it-wont-be-for-long",
    title: "The House is back in session. Many Republicans hope it won’t be for long.",
    deck: "Lawmakers return to Washington with a narrow majority and a contentious must-pass appropriations agenda.",
    category: "Politics",
    writer_name: "MIA MCCARTHY",
    writer_email: "mia.mccarthy@florida24.com",
    image: "https://images.unsplash.com/photo-1521790797524-b2497295b8a0?auto=format&fit=crop&w=1400&q=80",
    image_caption: "The US Capitol complex resumes formal legislative sessions amidst tight vote margins.",
    read_time: "5 MINS READ",
    created_at: "2026-11-27T14:40:00Z",
    tags: "House, Congress, Politics, Washington, Appropriations",
    content: `
      <p>WASHINGTON — House lawmakers gaveled in for a high-stakes legislative stretch today, facing immediate deadlines to negotiate stopgap government funding agreements before midnight recess protocols take effect.</p>
    `
  }
];

// Helper to look up or generate a complete mock article with guaranteed images
export function findMockArticle(slug: string): MockArticleData {
  const normalized = slugify(slug);

  // Exact or slugify match in our catalog
  const match = MOCK_ARTICLES_CATALOG.find(
    (a) => a.slug === normalized || slugify(a.title) === normalized || slugify(a.slug) === normalized
  );

  if (match) {
    return match;
  }

  // If not found in catalog, deterministically generate a polished mock article
  // using a stable hash from the slug to choose photo and author
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash << 5) - hash + slug.charCodeAt(i);
    hash |= 0;
  }
  const absHash = Math.abs(hash);
  const selectedImage = EDITORIAL_NEWS_IMAGES[absHash % EDITORIAL_NEWS_IMAGES.length];
  
  const authors = [
    { name: "Rakshan", email: "rakshan@florida24.com" },
    { name: "Sarah Jenkins", email: "sarah.jenkins@florida24.com" },
    { name: "Michael Chang", email: "michael.chang@florida24.com" },
    { name: "Elena Rostova", email: "elena.rostova@florida24.com" },
    { name: "David Chen", email: "david.chen@florida24.com" }
  ];
  const selectedAuthor = authors[absHash % authors.length];

  const titleWords = slug
    .replace(/^mock-/i, "")
    .replace(/-/g, " ")
    .trim();
  const formattedTitle = titleWords.replace(/\b\w/g, (l) => l.toUpperCase());

  // Determine category from slug hints or default
  let category = "World Politics";
  if (slug.includes("tech") || slug.includes("ai") || slug.includes("cyber")) category = "Technology";
  else if (slug.includes("economy") || slug.includes("tariff") || slug.includes("trade")) category = "Economy";
  else if (slug.includes("market") || slug.includes("bank") || slug.includes("debt")) category = "Markets";
  else if (slug.includes("climate") || slug.includes("energy") || slug.includes("oil")) category = "Energy";
  else if (slug.includes("senate") || slug.includes("house") || slug.includes("congress")) category = "Congress";
  else if (slug.includes("europe") || slug.includes("paris") || slug.includes("brussels")) category = "Europe";

  return {
    id: 9000 + (absHash % 900),
    slug: normalized,
    title: formattedTitle,
    deck: `Comprehensive reporting and investigative insights into recent developments surrounding ${titleWords.toLowerCase()}.`,
    category,
    writer_name: selectedAuthor.name,
    writer_email: selectedAuthor.email,
    image: selectedImage,
    image_caption: `An investigative analysis exploring the latest political and economic implications shaping ${category.toLowerCase()} policy.`,
    read_time: "5 MINS READ",
    created_at: new Date().toISOString(),
    tags: `${category}, News, Politics, Florida 24 Special Report`,
    content: `
      <p>WASHINGTON — In-depth reporting from Florida 24 correspondents indicates significant regulatory and policy shifts unfolding across national and international forums.</p>
      <p>Key leaders and administrative officials have converged in closed-door sessions to establish coordinated responses to changing global economic conditions and market requirements.</p>
      <p>“Our focus remains steadfast on delivering rigorous, transparent intelligence that informs both industry leaders and civic communities,” commented senior analysts briefed on the matter.</p>
      <p>Congressional committees and regional stakeholders are expected to conduct further hearings over the coming weeks to finalize statutory frameworks.</p>
    `
  };
}
