-- Create user table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    fname  VARCHAR(50),
    lname VARCHAR(50),
    description TEXT,
    dob DATE,
    icon VARCHAR(255),
    pwd VARCHAR(255)
);

-- Create comment table
CREATE TABLE IF NOT EXISTS comments (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    content TEXT,
    layer INTEGER,
    date_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id INTEGER,
    article_id INTEGER,
    parent_cid INTEGER,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_cid) REFERENCES comments(id) ON DELETE CASCADE
);

-- Create article table
CREATE TABLE IF NOT EXISTS articles (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    content TEXT,
    date_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    title VARCHAR(255),
    user_id INTEGER,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create img table
CREATE TABLE IF NOT EXISTS imgs(
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    path VARCHAR(255),
    article_id INTEGER,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- Create like_c table (user likes comment relationship)
CREATE TABLE IF NOT EXISTS like_c (
    user_id INTEGER NOT NULL,
    comment_id INTEGER NOT NULL,
    PRIMARY KEY (user_id, comment_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- Create like_a table (user likes article relationship)
CREATE TABLE IF NOT EXISTS like_a (
    user_id INTEGER NOT NULL,
    article_id INTEGER NOT NULL,
    PRIMARY KEY (user_id, article_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    pwd VARCHAR(255)
);

-- Insert sample users
