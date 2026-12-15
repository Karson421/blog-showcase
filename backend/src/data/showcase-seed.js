import bcrypt from "bcrypt";

const DEFAULT_DEMO_USERNAME = "showcase";
const DEFAULT_DEMO_PASSWORD = "blog-showcase-demo";

const DEMO_ARTICLES = [
  {
    title: "A small guide to mindful mornings",
    content:
      "<p>A calmer morning does not need a complicated routine. A little preparation the night before can make space for a slower start.</p><p>Try choosing one useful task, setting out what you need, and leaving a few quiet minutes before the day gets busy.</p>",
    image: "book1.jpg"
  },
  {
    title: "What makes a neighbourhood feel like home?",
    content:
      "<p>Neighbourhoods are shaped by everyday encounters as much as by their buildings. A familiar walk, a local shop, and a place to sit can turn a collection of streets into a community.</p><p>Small public spaces make it easier for people to meet and feel welcome.</p>",
    image: "travel1.jpg"
  },
  {
    title: "Notes from a changing climate",
    content:
      "<p>Climate stories can feel distant when they are told only through large numbers. Local observations help connect those changes to daily life.</p><p>Keeping track of seasonal patterns is one practical way to notice what is changing and start a conversation about what communities can do.</p>",
    image: "climate1.jpg"
  }
];

export async function seedShowcaseData(db) {
  const username = process.env.DEMO_USERNAME || DEFAULT_DEMO_USERNAME;
  const password = process.env.DEMO_PASSWORD || DEFAULT_DEMO_PASSWORD;

  let demoUser = await db.get("SELECT id FROM users WHERE username = ?", username);
  if (!demoUser) {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await db.run(
      `INSERT INTO users (username, fname, lname, description, icon, pwd)
       VALUES (?, ?, ?, ?, ?, ?)`,
      username,
      "Portfolio",
      "Demo",
      "Synthetic local showcase account.",
      "avatar1.jpg",
      passwordHash
    );
    demoUser = { id: result.lastID };
  }

  const { articleCount } = await db.get("SELECT COUNT(*) AS articleCount FROM articles");
  if (articleCount === 0) {
    for (const article of DEMO_ARTICLES) {
      const result = await db.run(
        "INSERT INTO articles (title, content, user_id) VALUES (?, ?, ?)",
        article.title,
        article.content,
        demoUser.id
      );
      await db.run("INSERT INTO imgs (path, article_id) VALUES (?, ?)", article.image, result.lastID);
    }
  }
}
