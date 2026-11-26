export type BookId = "wisdom" | "blood";

export type BookDimensions = { w: number; h: number; d: number };

export type Book = {
  id: BookId;
  slug: string;
  title: string;
  subtitle: string;
  amazonUrl: string;
  front: string;
  back: string;
  /** Size of the large, turnable book. */
  viewerSize: BookDimensions;
  /** Size of the book standing in the home page's opening section. */
  heroSize: BookDimensions;
  meta: string;
  pull: string;
  /** One or two sentences for cards and the spotlight. */
  short: string;
  blurb: string[];
  audience: string;
  formats: string;
  verse: { text: string; ref: string };
  extra?: string;
};

export const books: Record<BookId, Book> = {
  wisdom: {
    id: "wisdom",
    slug: "wisdom-of-gods-economy",
    title: "Wisdom of God’s Economy",
    subtitle: "Building Wealth God’s Way Before the World Owns You",
    amazonUrl: "https://www.amazon.com/dp/B0HB1YTGNB",
    front: "/img/wisdom-front.jpg",
    back: "/img/wisdom-back.jpg",
    viewerSize: { w: 300, h: 462, d: 44 },
    heroSize: { w: 214, h: 330, d: 36 },
    meta: "Paperback and Kindle. Rated 5.0 by 11 readers on Amazon.",
    pull: "The world teaches you to spend.\nGod teaches you to steward.",
    short:
      "A step-by-step plan for building lasting wealth on biblical principles, written for readers with little or no financial background.",
    blurb: [
      "Most people work hard and still never build lasting wealth. They have income. What they don’t have is a way out of a system built on consumption, debt and short-term thinking.",
      "Johnnie traces his own road from hunger on a North Carolina tobacco farm to financial peace in Delaware, then gives a step-by-step plan: a first budget, killing debt, credit, your first home, ETFs and the Roth IRA.",
    ],
    audience:
      "Written first for young adults between sixteen and thirty, when habits are still forming, and for anyone starting over with little or no financial background.",
    formats: "Paperback $16.99 list. Kindle $7.99.",
    verse: {
      text: "But remember the Lord your God, for it is He who gives you the power to get wealth, that He may establish His covenant.",
      ref: "Deuteronomy 8:18",
    },
  },
  blood: {
    id: "blood",
    slug: "blood-on-your-hands",
    title: "Blood on Your Hands",
    subtitle: "Confronting the Church’s Silence with God’s Truth",
    amazonUrl: "https://www.amazon.com/dp/B0FQYSR19H",
    front: "/img/blood-front.jpg",
    back: "/img/blood-back.jpg",
    viewerSize: { w: 300, h: 448, d: 30 },
    heroSize: { w: 200, h: 298, d: 26 },
    meta: "Hardcover, paperback and Kindle. Rated 5.0 by 5 readers on Amazon.",
    pull: "Silence in the face of evil is not neutrality. It is sin.",
    short:
      "A direct challenge to a Church that has chosen comfort over conviction, and a call for a faithful remnant to stand.",
    blurb: [
      "A direct challenge to pastors, church leaders and believers who have chosen comfort over conviction. From slavery and segregation to poverty, false prophets and the idols of modern culture, Johnnie shows how comfort, compromise and fear have muted the Church’s prophetic voice.",
      "It is also a book of hope. God always keeps a faithful remnant, people who will proclaim His Word without apology. The hour is late, but there is still time to stand.",
    ],
    audience:
      "For pastors, church leaders and believers ready to examine their own silence, repent of compromise and take up the call to be a watchman.",
    formats: "Hardcover $25.99. Paperback $19.99. Kindle $9.99, or free with Kindle Unlimited.",
    verse: {
      text: "When I say unto the wicked, thou shalt surely die; and thou givest him not warning… his blood will I require at thine hand.",
      ref: "Ezekiel 3:18",
    },
    extra: "Foreword by Bishop W. James Thomas II, D.Min.",
  },
};

export const bookList: Book[] = [books.wisdom, books.blood];
export const bookBySlug = (slug: string) => bookList.find((b) => b.slug === slug);

/**
 * The home page spotlight. Change `book` to feature a different title,
 * and `line` to the sentence shown beside it.
 */
export const spotlight: { book: BookId; line: string; lineSource: string } = {
  book: "wisdom",
  line: "Poverty is not humility. Lack is not holiness. And ignorance of God’s financial system is no longer acceptable.",
  lineSource: "From the preface",
};

export const wisdomParts = [
  { num: "I", title: "The Soil of Discipline", text: "Mindset, a spending plan, savings and a debt-free foundation." },
  { num: "II", title: "The Season of the Ant", text: "Self-control, giving, and a word to women and single parents." },
  { num: "III", title: "The Mechanics of Multiplication", text: "Work as worship, and how compound growth works." },
  { num: "IV", title: "Establishing the Fortress", text: "The 20% rule for a first home, and building generational wealth." },
  { num: "V", title: "The Blueprint", text: "ETFs, taxes, the Roth IRA and opening your first account." },
];

export const bloodChapters = [
  "When Silence Became Sin",
  "The Call to Be Watchmen",
  "When the Poor Cried, and No One Answered",
  "The Silent Church in a Wicked World",
  "When the Church Chose Comfort Over the Cross",
  "False Prophets of Comfort",
  "The Enemy Within the Gates",
  "The Death of Righteous Indignation",
  "When Truth Fell in the Streets",
  "The Cost of Refusing to Stand",
  "When the Church Bowed to Idols",
  "The Modern Church",
  "The World and the Church",
  "The Church and the Love of Money",
  "Wolves in Sheep’s Clothing",
  "The Church’s Silence on Moral Laws",
  "The Persecuted Church and the Sleeping Church",
  "Judgment Begins in the House of God",
  "A Remnant Will Rise",
  "The Silence of 2025",
  "When Jesus Returns",
];

export const journey = [
  { place: "Yanceyville, North Carolina", text: "Born here. Worked the tobacco rows as a boy." },
  { place: "Philadelphia", text: "Saved in a dresser drawer. Graduated from Dobbins High School." },
  { place: "Service and study", text: "Attended North Carolina A&T, served in the U.S. military, and earned a BBA and then an MBA." },
  { place: "Delaware", text: "Home today, where he writes, teaches and disciples others." },
];

export const links = {
  substack: "https://johnnielwatlington.substack.com/",
  substackEmbed: "https://johnnielwatlington.substack.com/embed",
  youtube: "https://www.youtube.com/@johnwatlington7525",
  facebook: "https://www.facebook.com/JohnnieWatlingtonRealtor",
  threads: "https://www.threads.com/@WatlingtonJohnnie",
  instagram: "https://www.instagram.com/WatlingtonJohnnie/",
  tiktok: "https://www.tiktok.com/@JohnWatlington",
};

/** Footer credit. Add an email address to turn the credit into a mailto link. */
export const credit = { name: "ben.bryan.books@gmail.com", email: "ben.bryan.books@gmail.com" };

export const nav = [
  { href: "/books", label: "Books" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
