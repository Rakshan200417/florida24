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

interface NewCategorySeedGroup {
  category: string;
  images: string[];
  items: { title: string; sub: string | null }[];
}

const NEW_CATEGORY_MOCK_GROUPS: NewCategorySeedGroup[] = [
  {
    category: "Legal",
    images: [
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1521791055366-0d553872125f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1589391886645-d51941baf7fb?auto=format&fit=crop&w=1200&q=80",
    ],
    items: [
      { title: "Supreme Court Reviews Landmark Federal Regulatory Authority Challenge", sub: "Courts" },
      { title: "New Corporate Disclosure Rules Reshape Board Compliance Standards Nationwide", sub: "Corporate Law" },
      { title: "Appellate Panel Clarifies Cross-Border Digital Privacy Jurisdiction", sub: "Legal Affairs" },
      { title: "Federal Regulators Publish Overhauled Antitrust Guidelines for Tech Mergers", sub: "Laws & Regulations" },
      { title: "State Judiciary Expands Expedited Commercial Arbitration Dockets in Florida", sub: "Courts" },
      { title: "Shareholder Governance Lawsuits Surge Following Executive Compensation Rulings", sub: "Corporate Law" },
      { title: "Congressional Legal Counsel Examines AI Copyright Licensing Frameworks", sub: "Laws & Regulations" },
      { title: "Justice Department Issues Updated Compliance Criteria for Financial Institutions", sub: "Legal Affairs" },
      { title: "District Court Sets Precedent on Smart Contract Enforceability in Supply Chains", sub: "Courts" },
      { title: "Cross-State Bar Association Launches Unified Ethics Standard for Legal AI Tools", sub: "Legal Affairs" },
    ],
  },
  {
    category: "Investigations",
    images: [
      "https://images.unsplash.com/photo-1453928582365-b6ad33cbcf64?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
    ],
    items: [
      { title: "Special Investigation: Tracing Offshore Procurement Contracts Across Municipal Agencies", sub: "Investigative Reports" },
      { title: "Inside the Audit Trail: How Billions in Infrastructure Grants Went Unmonitored", sub: "Public Accountability" },
      { title: "Whistleblower Filings Reveal Systemic Gaps in Coastal Environmental Oversight", sub: "Exposés" },
      { title: "Public Records Inquiry Uncovers Undisclosed Lobbying Ties in Regional Energy Bids", sub: "Corruption" },
      { title: "Florida 24 Probe: Shell Entities Linked to Inflated Disaster Recovery Invoices", sub: "Exposés" },
      { title: "Inspector General Review Flags Procurement Irregularities Across Transit Authorities", sub: "Corruption" },
      { title: "Following the Data: Examining Hospital Billing Discrepancies Across Southeastern States", sub: "Investigative Reports" },
      { title: "State Ethics Watchdog Calls for Mandatory Real-Time Disclosure of Public Contracts", sub: "Public Accountability" },
      { title: "Deep Dive: How Private Subcontractors Sidestepped Safety Audits on Major Highway Projects", sub: "Investigative Reports" },
      { title: "Municipal Bond Oversight Report Exposes Hidden Advisory Fees Costing Taxpayers Millions", sub: "Public Accountability" },
    ],
  },
  {
    category: "Sports",
    images: [
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80",
    ],
    items: [
      { title: "Championship Quarterfinals Set as Defensive Powerhouses Dominate Late Season", sub: "Football" },
      { title: "International Cricket Series Delivers Record Broadcast Ratings Across North America", sub: "Cricket" },
      { title: "Playoff Basketball Analytics: How Three-Point Spacing Transformed Modern Rosters", sub: "Basketball" },
      { title: "Grand Slam Tennis Preview: Rising Contenders Challenge Veteran Baseline Dominance", sub: "Tennis" },
      { title: "Miami Stadium Expansion Approved Ahead of Major International Football Tournaments", sub: "Football" },
      { title: "T20 Franchise League Expands Training Academies Across Florida and Texas", sub: "Cricket" },
      { title: "Eastern Conference Showdown Highlights Emerging Young Guards Leading Scoring Charts", sub: "Basketball" },
      { title: "Hard-Court Clay Transition: Top Ranked Tennis Stars Adjust Serve Mechanics", sub: "Tennis" },
      { title: "College Football Playoff Committee Reviews Scheduling Strength Metrics for Next Season", sub: "Football" },
      { title: "Test Cricket Revival: Historic Five-Day Finish Captivates Global Stadium Crowds", sub: "Cricket" },
    ],
  },
  {
    category: "UFO & Space",
    images: [
      "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1200&q=80",
    ],
    items: [
      { title: "Declassified Aviation Logs Prompt New Congressional Briefing on UAP Encounters", sub: "UAP Investigations" },
      { title: "Deep-Space Observatory Detects Unexpected Atmospheric Signatures on Nearby Exoplanet", sub: "Astronomy" },
      { title: "Florida Space Coast Prepares Next-Generation Heavy-Lift Lunar Cargo Launch", sub: "Space Exploration" },
      { title: "Independent Scientists Deploy Multi-Sensor Sky Arrays to Track Anomalous Sightings", sub: "UFO Sightings" },
      { title: "Commercial Orbital Station Partners Complete Full-Scale Habitat Pressure Tests", sub: "Space Exploration" },
      { title: "Pentagon Research Office Releases Updated Taxonomy for Unidentified Aerial Phenomena", sub: "UAP Investigations" },
      { title: "Radio Telescope Network Captures Repeating Fast Radio Burst From Distant Galaxy", sub: "Astronomy" },
      { title: "Coastal Radar Operators Log High-Altitude Luminous Objects Over Atlantic Corridor", sub: "UFO Sightings" },
      { title: "Mars Sample Return Architecture Shifts Toward Autonomous Solar-Electric Propulsion", sub: "Space Exploration" },
      { title: "Astrophysicists Map Dark Matter Filaments With Unprecedented Gravitational Lensing", sub: "Astronomy" },
    ],
  },
  {
    category: "Opinion",
    images: [
      "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?auto=format&fit=crop&w=1200&q=80",
    ],
    items: [
      { title: "Editorial: Why Transparent Public Data Is the Cornerstone of Modern Journalism", sub: "Editorials" },
      { title: "Editorial: Rebalancing Urban Growth and Coastal Resilience Across Florida", sub: "Editorials" },
      { title: "Opinion: The Economic Case for Smarter Regional Rail and Transit Investments", sub: "Editorials" },
      { title: "Editorial: Safeguarding Civic Trust in an Era of Synthetic Media and Deepfakes", sub: "Editorials" },
      { title: "Opinion: How Vocational Training Can Bridge America's Advanced Manufacturing Gap", sub: "Editorials" },
      { title: "Editorial: Rethinking Municipal Budgeting for Long-Term Climate Infrastructure", sub: "Editorials" },
      { title: "Opinion: Why Local Newsrooms Remain Essential to Accountable State Governance", sub: "Editorials" },
      { title: "Editorial: Setting Practical Guardrails for AI in Public Schools and Universities", sub: "Editorials" },
      { title: "Opinion: Strengthening Small Business Access to Community Banking Credit", sub: "Editorials" },
      { title: "Editorial: The Future of Global Trade Demands Resilient Regional Supply Chains", sub: "Editorials" },
    ],
  },
  {
    category: "Health",
    images: [
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=80",
    ],
    items: [
      { title: "Breakthrough mRNA Cardiovascular Therapy Enters Final Phase Clinical Trials", sub: null },
      { title: "Florida Hospital Networks Expand Telehealth Diagnostics for Rural Communities", sub: null },
      { title: "Long-Term Nutrition Study Highlights Metabolic Benefits of Mediterranean Diets", sub: null },
      { title: "Wearable Biosensors Gain Clinical Approval for Early Atrial Fibrillation Alerts", sub: null },
      { title: "Public Health Officials Launch Preventive Mental Wellness Clinics Across Counties", sub: null },
      { title: "Next-Generation Non-Invasive Blood Tests Accelerate Early Cancer Detection", sub: null },
      { title: "Sleep Research Consortium Links Circadian Alignment to Improved Immune Resilience", sub: null },
      { title: "Pediatric Care Specialists Introduce AI-Assisted Imaging to Reduce Scan Wait Times", sub: null },
      { title: "Regional Medical Centers Adopt Robotic Microsurgery for Complex Orthopedic Repairs", sub: null },
      { title: "Updated Preventive Screening Guidelines Emphasize Proactive Heart Health Monitoring", sub: null },
    ],
  },
  {
    category: "Education",
    images: [
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=1200&q=80",
    ],
    items: [
      { title: "State Universities Expand Tuition-Free STEM Pathways for First-Generation Students", sub: null },
      { title: "K-12 School Districts Roll Out Hands-On Robotics and Coding Labs Statewide", sub: null },
      { title: "National Literacy Report Shows Sharp Gains in Early Reading Comprehension Programs", sub: null },
      { title: "Community Colleges Partner With Aerospace Employers on Accelerated Apprenticeships", sub: null },
      { title: "Higher Education Leaders Debate Micro-Credentials and Skills-Based Hiring Trends", sub: null },
      { title: "Teacher Retention Task Force Proposes Expanded Mentorship and Classroom Grants", sub: null },
      { title: "Adaptive Tutoring Platforms Show Measurable Improvement in High School Mathematics", sub: null },
      { title: "Bilingual Immersion Academies Report Record Enrollment Across South Florida", sub: null },
      { title: "Campus Research Endowments Reach New Highs Backing Clean Energy Innovation", sub: null },
      { title: "Digital Library Consortium Opens Free Academic Archives to Public School Students", sub: null },
    ],
  },
  {
    category: "Entertainment",
    images: [
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80",
    ],
    items: [
      { title: "Independent Film Festivals Record Surge in Global Distribution Deals This Season", sub: null },
      { title: "Miami International Arts Biennial Unveils Immersive Digital Architecture Pavilions", sub: null },
      { title: "Streaming Studios Pivot Back to Extended Theatrical Windows for Tentpole Releases", sub: null },
      { title: "Live Concert Touring Revenue Breaks Records as Arena Production Tech Evolves", sub: null },
      { title: "Award-Winning Documentary Series Explores Historic Preservation of Coastal Jazz", sub: null },
      { title: "Major Television Networks Invest Heavily in Prestige Historical Drama Anthologies", sub: null },
      { title: "Interactive Gaming Soundtracks Earn First Major Philharmonic Symphony Tour", sub: null },
      { title: "Publishing Houses Report Renewed Reader Demand for Investigative Nonfiction Books", sub: null },
      { title: "Florida Film Production Incentives Attract Three Major Studio Feature Shoots", sub: null },
      { title: "Acclaimed Theater Directors Reimagine Classic Stage Plays for Modern Audiences", sub: null },
    ],
  },
  {
    category: "Science",
    images: [
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518152006812-edab29b069ac?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1564325724739-bae0bd08762c?auto=format&fit=crop&w=1200&q=80",
    ],
    items: [
      { title: "Materials Scientists Engineer Ultra-Light Graphene Membranes for Ocean Desalination", sub: null },
      { title: "Marine Biologists Document Rapid Coral Reef Regeneration Using Heat-Tolerant Strains", sub: null },
      { title: "Fusion Energy Laboratory Achieves Sustained Net Plasma Gain in Milestone Run", sub: null },
      { title: "CRISPR Agricultural Trial Produces Drought-Resistant Grain Crops With Higher Yields", sub: null },
      { title: "Quantum Cryptography Researchers Demonstrate Unbreakable Metropolitan Fiber Link", sub: null },
      { title: "Deep-Ocean Submersible Expedition Maps Uncharted Hydrothermal Ecosystems", sub: null },
      { title: "Neuroscientists Uncover New Synaptic Pathways Governing Long-Term Memory Consolidation", sub: null },
      { title: "Atmospheric Chemists Develop Direct-Air Carbon Mineralization Catalyst", sub: null },
      { title: "Paleontology Team Identifies Well-Preserved Coastal Fossil Deposit in North America", sub: null },
      { title: "Next-Generation Solid-State Electrolytes Double Energy Density in Lab Prototypes", sub: null },
    ],
  },
];

// Build full mock article entries for all 9 new categories (90 stories) with topic-matched Unsplash imagery
export const NEW_CATEGORY_MOCK_ARTICLES: (MockArticleData & { subcategories: string[] })[] =
  NEW_CATEGORY_MOCK_GROUPS.flatMap((group, gIdx) =>
    group.items.map((item, i) => {
      const slug = slugify(item.title);
      const image = group.images[i % group.images.length];
      const deck = `In-depth Florida 24 coverage examining ${item.title.toLowerCase()}, highlighting key developments, expert perspectives, and long-term impact across ${group.category}.`;
      const createdAt = new Date(Date.UTC(2026, 11, 6, 12, 0, 0) - (gIdx * 10 + i) * 3600 * 1000).toISOString();
      return {
        id: 20000 + gIdx * 100 + i,
        slug,
        title: item.title,
        deck,
        category: group.category,
        subcategories: item.sub ? [item.sub] : [],
        writer_name: "Rakshan",
        writer_email: "kukarakshan2004@gmail.com",
        image,
        image_caption: `${group.category} special coverage — Florida 24 News Network.`,
        read_time: `${4 + (i % 4)} MINS READ`,
        created_at: createdAt,
        tags: [group.category, ...(item.sub ? [item.sub] : []), "Florida 24", "Analysis"].join(", "),
        content: `
          <p><strong>MIAMI / WASHINGTON —</strong> ${item.title} has emerged as a defining focus for policymakers, analysts, and industry leaders closely tracking developments in ${group.category}${item.sub ? ` and ${item.sub}` : ""}.</p>
          <p>According to specialists interviewed by Florida 24, recent momentum reflects a broader structural shift driven by institutional reform, technological adoption, and heightened public engagement. Stakeholders emphasize that decisions made over the coming quarters will shape operational benchmarks well into the next decade.</p>
          <h2>Key Developments and Strategic Context</h2>
          <p>Independent observers note that organizations operating within ${group.category} are adapting rapidly to evolving standards. Comprehensive datasets reviewed by our newsroom point to sustained investment, greater transparency requirements, and stronger collaboration between regional and national partners.</p>
          <blockquote>"The pace of transformation we are witnessing today requires rigorous oversight and forward-looking strategy," noted senior analysts briefing Florida 24 on the latest findings.</blockquote>
          <p>Looking ahead, Florida 24 will continue monitoring official filings, public briefings, and field reports to bring readers authoritative, fact-checked updates on ${item.sub || group.category} as the story unfolds.</p>
        `,
      };
    })
  );

// Combine all static catalog articles for seamless offline / Vercel preview without DB
const ALL_STATIC_MOCK_ARTICLES: (MockArticleData & { subcategories?: string[] })[] = [
  ...NEW_CATEGORY_MOCK_ARTICLES,
  ...MOCK_ARTICLES_CATALOG,
];

/**
 * Returns curated mock articles with high-res Unsplash images for any category or subcategory
 * so Vercel deployments without a connected MySQL database still look rich and complete.
 */
export function getMockArticlesByCategory(categoryName: string, limit: number = 10): (MockArticleData & { subcategories?: string[] })[] {
  const norm = categoryName.toLowerCase().trim();

  // 1. Direct match on category or subcategory in our 90 new curated stories + base catalog
  const directMatches = ALL_STATIC_MOCK_ARTICLES.filter((a) => {
    const catMatch = a.category.toLowerCase() === norm;
    const subMatch = Array.isArray(a.subcategories) && a.subcategories.some((s) => s.toLowerCase() === norm);
    const tagMatch = a.tags.toLowerCase().split(",").map((t) => t.trim()).includes(norm);
    return catMatch || subMatch || tagMatch;
  });

  if (directMatches.length >= limit) {
    return directMatches.slice(0, limit);
  }

  // 2. If it's a subcategory under one of the 9 new categories, supplement with sibling stories from the parent group
  const parentGroup = NEW_CATEGORY_MOCK_GROUPS.find(
    (g) => g.category.toLowerCase() === norm || g.items.some((it) => it.sub?.toLowerCase() === norm)
  );
  const results = [...directMatches];
  if (parentGroup) {
    const parentArticles = NEW_CATEGORY_MOCK_ARTICLES.filter((a) => a.category === parentGroup.category);
    for (const art of parentArticles) {
      if (results.length >= limit) break;
      if (!results.some((r) => r.slug === art.slug)) {
        results.push(art);
      }
    }
  }

  // 3. For any other category (existing categories when DB is disconnected), generate polished Unsplash-imaged stories
  const extraTemplates = [
    `Major Policy Shifts in ${categoryName}: How Industry Leaders Are Adapting for 2026`,
    `Inside the Boardroom: Strategic Outlook Shaping the Future of ${categoryName}`,
    `Market Reaction: Key Indicators and Institutional Sentiment Across ${categoryName}`,
    `Special Analysis: What Regulatory Reforms Mean for Next-Generation ${categoryName} Growth`,
    `Exclusive Briefing: Senior Stakeholders Weigh In on Emerging ${categoryName} Priorities`,
    `The Global Perspective: How International Partners View US ${categoryName} Strategy`,
    `Deep Dive: Capital Investment Trends Transforming ${categoryName} Operations Nationwide`,
    `Quarterly Review: Performance Benchmarks and Innovation Leaders in ${categoryName}`,
    `Executive Roundtable: Navigating Supply Chain and Policy Dynamics in ${categoryName}`,
    `Florida 24 Forecast: Key Milestones to Watch Across ${categoryName} This Quarter`,
  ];

  let idx = 0;
  while (results.length < limit && idx < extraTemplates.length) {
    const title = extraTemplates[idx];
    const slug = slugify(`${categoryName}-${title}`);
    if (!results.some((r) => r.slug === slug)) {
      const imgPool = parentGroup?.images || EDITORIAL_NEWS_IMAGES;
      results.push({
        id: 29000 + idx,
        slug,
        title,
        deck: `Authoritative reporting, policy insight, and exclusive analysis covering major developments across ${categoryName}.`,
        category: categoryName,
        subcategories: [categoryName],
        writer_name: "Rakshan",
        writer_email: "kukarakshan2004@gmail.com",
        image: imgPool[idx % imgPool.length],
        image_caption: `${categoryName} briefing — Florida 24 News Network.`,
        read_time: `${4 + (idx % 4)} MINS READ`,
        created_at: new Date(Date.UTC(2026, 11, 6, 12, 0, 0) - (idx + 1) * 5400 * 1000).toISOString(),
        tags: `${categoryName}, Florida 24, Special Report`,
        content: `
          <p><strong>MIAMI / WASHINGTON —</strong> ${title} underscores the rapid pace of strategic change shaping ${categoryName} across national and international markets.</p>
          <p>Analysts and senior executives surveyed by Florida 24 highlight accelerating investment, evolving compliance standards, and renewed focus on long-term resilience.</p>
        `,
      });
    }
    idx++;
  }

  return results.slice(0, limit);
}

// Helper to look up or generate a complete mock article with guaranteed images
export function findMockArticle(slug: string): MockArticleData {
  const normalized = slugify(slug);

  // Exact or slugify match in our full catalog (including all 90 new category stories)
  const match = ALL_STATIC_MOCK_ARTICLES.find(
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
