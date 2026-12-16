import { randomBytes } from "node:crypto";
import bcrypt from "bcrypt";

const DEFAULT_DEMO_USERNAME = "showcase";
const DEFAULT_DEMO_PASSWORD = "blog-showcase-demo";

const DEMO_AUTHORS = [
  {
    username: "maralane",
    fname: "Mara",
    lname: "Lane",
    description: "A fictional contributor for the local showcase.",
    icon: "avatar2.jpg"
  },
  {
    username: "arikwon",
    fname: "Ari",
    lname: "Kwon",
    description: "A fictional contributor for the local showcase.",
    icon: "avatar3.jpg"
  },
  {
    username: "sofiabell",
    fname: "Sofia",
    lname: "Bell",
    description: "A fictional contributor for the local showcase.",
    icon: "avatar4.jpg"
  }
];

const DEMO_ARTICLES = [
  {
    title: "A small guide to mindful mornings",
    content:
      "<p>A calmer morning does not need a complicated routine. A little preparation the night before can make space for a slower start.</p><p>Try choosing one useful task, setting out what you need, and leaving a few quiet minutes before the day gets busy.</p>",
    image: "book1.jpg",
    author: "showcase",
    daysAgo: 1,
    comments: [
      ["maralane", "I like the idea of choosing just one thing to prepare."],
      ["arikwon", "Leaving a little space in the morning makes a real difference."]
    ]
  },
  {
    title: "What makes a neighbourhood feel like home?",
    content:
      "<p>Neighbourhoods are shaped by everyday encounters as much as by their buildings. A familiar walk, a local shop, and a place to sit can turn a collection of streets into a community.</p><p>Small public spaces make it easier for people to meet and feel welcome.</p>",
    image: "travel1.jpg",
    author: "showcase",
    daysAgo: 2,
    comments: [
      ["sofiabell", "The local library is that place for me."],
      ["maralane", "A good walking route can change how a whole area feels."]
    ]
  },
  {
    title: "Notes from a changing climate",
    content:
      "<p>Climate stories can feel distant when they are told only through large numbers. Local observations help connect those changes to daily life.</p><p>Keeping track of seasonal patterns is one practical way to notice what is changing and start a conversation about what communities can do.</p>",
    image: "climate1.jpg",
    author: "showcase",
    daysAgo: 3,
    comments: [
      ["arikwon", "Community gardens make these changes easier to notice."],
      ["sofiabell", "Local stories make a big subject feel more actionable."]
    ]
  },
  {
    title: "A slower way to see a city",
    content:
      "<p>Walking a city without a checklist changes what comes into focus. A shaded lane, a bakery opening for the day, or the quiet details of an old building can become the destination.</p><p>Choose one neighbourhood, leave the map in your pocket for a while, and let curiosity set the pace.</p>",
    image: "paris1.jpg",
    author: "maralane",
    daysAgo: 4,
    comments: [
      ["showcase", "Taking the same walk at a different time can feel like a new place."],
      ["sofiabell", "I always find the best cafés this way."]
    ]
  },
  {
    title: "The useful beauty of everyday objects",
    content:
      "<p>Objects we reach for every day are often designed with quiet intelligence. A well-balanced cup, a coat that lasts, or a lamp that makes a room easier to use can earn its place for years.</p><p>Before buying something new, it can be worth asking whether it solves a real problem and whether it will still feel useful next season.</p>",
    image: "fashion1.jpg",
    author: "sofiabell",
    daysAgo: 5,
    comments: [
      ["maralane", "Repairability is a lovely part of good design too."],
      ["arikwon", "I have kept the same canvas bag for years for exactly this reason."]
    ]
  },
  {
    title: "A weekday recipe for sharing",
    content:
      "<p>Some meals are less about a perfect result and more about making enough to pass around. This simple apple cake uses pantry staples and welcomes whatever fruit is in season.</p><p>Serve it warm with tea, invite someone to help with the mixing, and keep the recipe flexible.</p>",
    image: "recipe1.jpg",
    author: "maralane",
    daysAgo: 6,
    comments: [
      ["showcase", "A little cinnamon and lemon zest work well here."],
      ["sofiabell", "The best recipes are the ones people feel free to adapt."]
    ]
  },
  {
    title: "Small habits for stronger days",
    content:
      "<p>Wellbeing routines work best when they fit into the life you already have. A short walk, a stretch between tasks, or a few minutes away from a screen can be a good place to begin.</p><p>Consistency matters more than intensity. Keep the first step small enough to repeat on an ordinary day.</p>",
    image: "workout1.jpg",
    author: "arikwon",
    daysAgo: 7,
    comments: [
      ["maralane", "A lunchtime walk helps me reset my attention."],
      ["showcase", "Making it easy to start is the trick for me."]
    ]
  },
  {
    title: "Listening together",
    content:
      "<p>Music has a way of turning a room into a shared place. A song someone brings along can open a conversation about memory, culture, or the mood of a particular year.</p><p>Make a small playlist with friends and ask each person to choose one track that means something to them.</p>",
    image: "music1.jpg",
    author: "sofiabell",
    daysAgo: 8,
    comments: [
      ["arikwon", "We did this at dinner and ended up talking for hours."],
      ["maralane", "The stories behind songs are always surprising."]
    ]
  },
  {
    title: "Technology that gives attention back",
    content:
      "<p>The most helpful tools often ask very little of us. A clear calendar, a quiet reading mode, or a reminder that arrives at the right moment can make room for focused work.</p><p>Try turning off one notification that rarely helps. Notice whether the day feels any more your own.</p>",
    image: "tech1.jpg",
    author: "arikwon",
    daysAgo: 9,
    comments: [
      ["showcase", "I have started keeping my phone outside the bedroom."],
      ["sofiabell", "The small defaults add up over time."]
    ]
  },
  {
    title: "Learning to enjoy the first mile",
    content:
      "<p>Movement does not have to begin with a personal best. The first mile can be a chance to notice your breathing, the weather, and the feeling of getting out the door.</p><p>Choose a route that feels inviting and let the habit grow at its own pace.</p>",
    image: "sports1.jpg",
    author: "maralane",
    daysAgo: 10,
    comments: [
      ["arikwon", "A familiar route makes it easier to show up."],
      ["showcase", "I like leaving the watch at home once in a while."]
    ]
  },
  {
    title: "Buildings that make room for people",
    content:
      "<p>Good public architecture feels generous. It gives people somewhere to wait, meet, rest, and find their way without asking them to buy anything.</p><p>On your next walk, notice the entrances, benches, shade, and little details that invite you to stay.</p>",
    image: "architecture-1850689_1920.jpg",
    author: "sofiabell",
    daysAgo: 11,
    comments: [
      ["maralane", "A sheltered seat can make a bus stop feel completely different."],
      ["showcase", "Design is at its best when it feels welcoming to everyone."]
    ]
  },
  {
    title: "A photograph is a way of paying attention",
    content:
      "<p>You do not need special equipment to make a thoughtful photograph. Choose one small detail and spend a moment with the light, the frame, and what sits just outside it.</p><p>The practice can be as valuable as the image. It gives the ordinary a second look.</p>",
    image: "woman-7009979_1920.jpg",
    author: "arikwon",
    daysAgo: 12,
    comments: [
      ["sofiabell", "I love finding patterns in the places I pass every day."],
      ["maralane", "A second look is a lovely creative exercise."]
    ]
  }
];

async function ensureUser(db, profile) {
  let user = await db.get("SELECT id FROM users WHERE username = ?", profile.username);
  if (!user) {
    const seedPassword = profile.password || randomBytes(32).toString("hex");
    const passwordHash = await bcrypt.hash(seedPassword, 10);
    const result = await db.run(
      `INSERT INTO users (username, fname, lname, description, icon, pwd)
       VALUES (?, ?, ?, ?, ?, ?)`,
      profile.username,
      profile.fname,
      profile.lname,
      profile.description,
      profile.icon,
      passwordHash
    );
    user = { id: result.lastID };
  }
  return user;
}

function timestampDaysAgo(daysAgo) {
  const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 19).replace("T", " ");
}

export async function seedShowcaseData(db) {
  const demoUser = await ensureUser(db, {
    username: process.env.DEMO_USERNAME || DEFAULT_DEMO_USERNAME,
    password: process.env.DEMO_PASSWORD || DEFAULT_DEMO_PASSWORD,
    fname: "Portfolio",
    lname: "Demo",
    description: "Fictional local showcase account.",
    icon: "avatar1.jpg"
  });

  const authors = new Map([[process.env.DEMO_USERNAME || DEFAULT_DEMO_USERNAME, demoUser]]);
  for (const profile of DEMO_AUTHORS) {
    authors.set(profile.username, await ensureUser(db, profile));
  }

  for (const article of DEMO_ARTICLES) {
    const author = authors.get(article.author);
    let savedArticle = await db.get(
      "SELECT id FROM articles WHERE title = ? AND user_id = ?",
      article.title,
      author.id
    );

    if (!savedArticle) {
      const result = await db.run(
        "INSERT INTO articles (title, content, user_id, date_time) VALUES (?, ?, ?, ?)",
        article.title,
        article.content,
        author.id,
        timestampDaysAgo(article.daysAgo)
      );
      await db.run("INSERT INTO imgs (path, article_id) VALUES (?, ?)", article.image, result.lastID);
      savedArticle = { id: result.lastID };
    }

    for (const [username, content] of article.comments) {
      const commenter = authors.get(username);
      const existingComment = await db.get(
        "SELECT id FROM comments WHERE article_id = ? AND user_id = ? AND content = ?",
        savedArticle.id,
        commenter.id,
        content
      );
      if (!existingComment) {
        await db.run(
          `INSERT INTO comments (content, layer, date_time, user_id, article_id)
           VALUES (?, 1, ?, ?, ?)`,
          content,
          timestampDaysAgo(article.daysAgo - 1),
          commenter.id,
          savedArticle.id
        );
      }
    }

    const likedBy = [...authors.entries()]
      .filter(([username]) => username !== article.author)
      .slice(0, 2);
    for (const [, liker] of likedBy) {
      await db.run(
        "INSERT OR IGNORE INTO like_a (user_id, article_id) VALUES (?, ?)",
        liker.id,
        savedArticle.id
      );
    }
  }
}
