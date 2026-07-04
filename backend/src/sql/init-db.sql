-- PGCertInfoTech Blogging System - Database Schema
-- SQLite version adapted from PostgreSQL schema

-- Drop existing tables if they exist (in reverse order of dependencies)
DROP TABLE IF EXISTS images;
DROP TABLE IF EXISTS likes;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS articles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS follows;
DROP TABLE IF EXISTS bookmarks;

-- Users table: stores all registered users
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(40) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name VARCHAR(120) NOT NULL,
    dob DATE NOT NULL,
    bio VARCHAR(500),
    avatar_image_id INTEGER,
    avatar_url TEXT, --For Public Image URL
    is_admin BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    -- If avatar image is deleted, set to NULL
    -- Note: avatar_url is kept for convenience, but avatar_image_id is the foreign key
    FOREIGN KEY (avatar_image_id) REFERENCES images(id) ON DELETE SET NULL 
);

-- Articles table: stores blog posts
CREATE TABLE articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author_id INTEGER NOT NULL,
    title VARCHAR(200) NOT NULL,
    content_html TEXT NOT NULL,
    header_image_id INTEGER,
    view_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (header_image_id) REFERENCES images(id) ON DELETE SET NULL
);

-- Comments table: stores comments on articles (supports nested/threaded comments)
CREATE TABLE comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    article_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    parent_id INTEGER,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- Likes table: stores user likes on articles (composite primary key prevents duplicate likes)
CREATE TABLE likes (
    user_id INTEGER NOT NULL,
    article_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, article_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- Images table: stores uploaded avatar and article images (optional)
CREATE TABLE images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_user_id INTEGER,
    url TEXT NOT NULL,
    image_type TEXT NOT NULL CHECK(image_type IN ('avatar', 'default-avatar', 'article', 'default-article')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Follows table: stores user follow relationships
CREATE TABLE follows (
    follower_user_id INTEGER NOT NULL,
    followee_user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (follower_user_id, followee_user_id),
    FOREIGN KEY (follower_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (followee_user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Bookmarks table: stores user bookmarked articles
CREATE TABLE bookmarks (
    user_id INTEGER NOT NULL,
    article_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, article_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX idx_articles_author_id ON articles(author_id);
CREATE INDEX idx_comments_article_id ON comments(article_id);
CREATE INDEX idx_likes_article_id ON likes(article_id);
CREATE INDEX idx_follows_follower_user_id ON follows(follower_user_id);
CREATE INDEX idx_bookmarks_user_id ON bookmarks(user_id);
CREATE INDEX idx_images_owner_user_id ON images(owner_user_id);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_articles_created_at ON articles(created_at);
CREATE INDEX idx_comments_created_at ON comments(created_at);

---
-- DUMMY DATA FOR TESTING
---

-- ======================================
-- 1. USERS
-- ======================================

-- Insert dummy users (password_hash is bcrypt hash of 'password123')
INSERT INTO users (username, password_hash, name, dob, bio, is_admin) VALUES
('admin', '$2b$10$KHLBEYoM8JBRgiQuoKMm3ee3RX66GCZf9BIvEOYSWWP0p/mlc9eyq', 'Admin User', '1990-01-15', 'System administrator with full access rights.', 1),
('johndoe', '$2b$10$KHLBEYoM8JBRgiQuoKMm3ee3RX66GCZf9BIvEOYSWWP0p/mlc9eyq', 'John Doe', '1995-03-22', 'Software developer passionate about web technologies and open source.', 0),
('janesmit', '$2b$10$KHLBEYoM8JBRgiQuoKMm3ee3RX66GCZf9BIvEOYSWWP0p/mlc9eyq', 'Jane Smith', '1992-07-10', 'Tech blogger and UX designer. Love writing about design trends.', 0),
('mikebrown', '$2b$10$KHLBEYoM8JBRgiQuoKMm3ee3RX66GCZf9BIvEOYSWWP0p/mlc9eyq', 'Mike Brown', '1988-11-05', 'Full-stack engineer and coffee enthusiast. Always learning something new.', 0),
('sarahjones', '$2b$10$KHLBEYoM8JBRgiQuoKMm3ee3RX66GCZf9BIvEOYSWWP0p/mlc9eyq', 'Sarah Jones', '1994-09-18', 'Data scientist exploring the world of machine learning and AI.', 0),
('alexchen', '$2b$10$KHLBEYoM8JBRgiQuoKMm3ee3RX66GCZf9BIvEOYSWWP0p/mlc9eyq', 'Alex Chen', '1991-05-30', 'DevOps engineer who loves automation and cloud technologies.', 0);

-- Insert default avatar images (available for all users to choose from)
INSERT INTO images (id, owner_user_id, url, image_type) VALUES
(1, NULL, '/images/default-avatar-1.jpeg', 'default-avatar'),
(2, NULL, '/images/default-avatar-2.jpeg', 'default-avatar'),
(3, NULL, '/images/default-avatar-3.jpeg', 'default-avatar'),
(4, NULL, '/images/default-avatar-4.jpeg', 'default-avatar'),
(5, 2, '/uploads/avatars/avatar-1761209021560-984314105.png', 'avatar'),
(6, 3, '/uploads/avatars/avatar-1761209021560-984314107.jpg', 'avatar'),
(7, 4, '/uploads/avatars/avatar-1761209021560-984314106.jpg', 'avatar'),
(8, 5, '/uploads/avatars/avatar-1761209061330-886507422.jpg', 'avatar'),
(9, 6, '/uploads/avatars/avatar-1761209138480-617282692.jpeg', 'avatar'),
(14, 1, '/uploads/avatars/avatar-1761713878349-659031339.jpg', 'avatar');

-- Update users with their respective avatar images
UPDATE users SET avatar_image_id = 14 WHERE id = 1; -- admin
UPDATE users SET avatar_image_id = 5 WHERE id = 2; -- johndoe
UPDATE users SET avatar_image_id = 8 WHERE id = 3; -- janesmit
UPDATE users SET avatar_image_id = 7 WHERE id = 4; -- mikebrown
UPDATE users SET avatar_image_id = 6 WHERE id = 5; -- sarahjone
UPDATE users SET avatar_image_id = 9 WHERE id = 6; -- alexchen

-- ======================================
-- 2. IMAGES
-- ======================================

-- Insert dummy images (user-uploaded avatars and article images)
INSERT INTO images (id, owner_user_id, url, image_type) VALUES
(10, 2, '/uploads/articles/exploring-mountains.jpeg', 'article'), -- Article 10 header
(11, 3, '/uploads/articles/getting-started.jpeg', 'article'),    -- Article 11 header
(12, 4, '/uploads/articles/perfect-morning-routine.jpeg', 'article'), -- Article 12 header
(13, 5, '/uploads/articles/urban-photography.jpeg', 'article')  -- Article 13 header
;

INSERT INTO images (id, owner_user_id, url, image_type) VALUES
(15, 5, '/uploads/articles/nz-1.jpg', 'article'),
(16, 5, '/uploads/articles/nz-2.jpg', 'article'),
(17, 5, '/uploads/articles/nz-3.jpg', 'article'),
(18, 5, '/uploads/articles/cbd-1.jpg', 'article'),
(19, 5, '/uploads/articles/cbd-2.jpg', 'article'),
(20, 5, '/uploads/articles/cbd-3.jpg', 'article'),
(21, 5, '/uploads/articles/cbd-4.jpg', 'article'),
(22, 5, '/uploads/articles/cooking-header.jpeg', 'article'), -- Mastering Homemade Italian Pasta...
(23, 5, '/uploads/articles/cooking-1.jpeg', 'article'),
(24, 5, '/uploads/articles/cooking-2.jpeg', 'article'),
(25, 5, '/uploads/articles/cooking-3.jpeg', 'article'),
(26, 5, '/uploads/articles/cooking-4.jpeg', 'article'),
(27, 5, '/uploads/articles/docker.png', 'article'),          -- Docker and Kubernetes...
(28, 5, '/uploads/articles/graphql.png', 'article'),          -- Implementing GraphQL...
(29, 5, '/uploads/articles/jupyter.jpg', 'article'),          -- From Jupyter to Production...
(30, 5, '/uploads/articles/async-await.png', 'article'),      -- Async/Await vs Promises...
(31, 5, '/uploads/articles/deep-learning.png', 'article'),    -- Deep Learning Neural Networks...
(32, 5, '/uploads/articles/functional-programming.jpeg', 'article'), -- Understanding Functional Programming...
(33, 5, '/uploads/articles/llm.jpg', 'article'),             -- The Ethical Quandaries of LLMs
(34, 5, '/uploads/articles/react-hooks.png', 'article'),      -- Mastering React Hooks...
(35, 5, '/uploads/articles/telling-stories-with-data.jpg', 'article'), -- Telling Stories with Data...
(36, 5, '/uploads/articles/terraform.png', 'article')        -- Generic Default Image
;

-- ======================================
-- 3. ARTICLES
-- ======================================

-- Insert all articles with header_image_id = NULL initially
INSERT INTO articles (author_id, title, content_html, header_image_id, view_count, created_at) VALUES
(2, 'Getting Started with Node.js and Express', '<h2>Introduction</h2><p>Node.js has revolutionized server-side JavaScript development. In this article, we''ll explore how to build a REST API using Express framework.</p><h2>Setting Up</h2><p>First, initialize your project with <code>npm init</code> and install Express...</p>', NULL, 245, datetime('now', '-30 days')),
(3, 'The Principles of Good UX Design', '<h2>User Experience Matters</h2><p>Good UX design is invisible. It''s about creating intuitive interfaces that users can navigate without thinking.</p><h2>Key Principles</h2><ul><li>Consistency</li><li>Feedback</li><li>Simplicity</li></ul>', NULL, 182, datetime('now', '-25 days')),
(4, '10 JavaScript Tips Every Developer Should Know', '<h2>Improve Your JavaScript Skills</h2><p>JavaScript is constantly evolving. Here are 10 tips that will make your code cleaner and more efficient.</p><h2>1. Use Destructuring</h2><p>Destructuring allows you to extract values from arrays or objects...</p>', NULL, 512, datetime('now', '-20 days')),
(5, 'Introduction to Machine Learning with Python', '<h2>What is Machine Learning?</h2><p>Machine learning is a subset of AI that enables systems to learn and improve from experience without explicit programming.</p><h2>Getting Started</h2><p>We''ll use scikit-learn library...</p>', NULL, 389, datetime('now', '-15 days')),
(6, 'DevOps Best Practices for 2025', '<h2>Modern DevOps</h2><p>DevOps is more than just tools—it''s a culture. Here are the best practices that leading companies follow.</p><h2>CI/CD Pipeline</h2><p>Continuous Integration and Deployment are crucial...</p>', NULL, 298, datetime('now', '-10 days')),
(2, 'Building Scalable APIs with Node.js', '<h2>Scalability Challenges</h2><p>As your application grows, scalability becomes critical. Let''s discuss strategies for building scalable Node.js APIs.</p>', NULL, 156, datetime('now', '-8 days')),
(3, 'Mobile-First Design Strategy', '<h2>Why Mobile-First?</h2><p>With over 50% of web traffic coming from mobile devices, mobile-first design is no longer optional.</p>', NULL, 203, datetime('now', '-5 days')),
(4, 'Async/Await vs Promises in JavaScript', '<h2>Understanding Asynchronous JavaScript</h2><p>Both async/await and promises handle asynchronous operations, but which should you use?</p>', NULL, 421, datetime('now', '-3 days')),
(5, 'Deep Learning Neural Networks Explained', '<h2>Neural Networks Basics</h2><p>Deep learning has transformed AI. Let''s demystify neural networks and understand how they work.</p>', NULL, 267, datetime('now', '-2 days')),
(6, 'Docker and Kubernetes: A Complete Guide', '<h2>Containerization</h2><p>Docker and Kubernetes have become essential tools for modern application deployment.</p>', NULL, 334, datetime('now', '-1 days')),
(3, 'Minimalism is Dead: Embracing Maximalist Design in 2025', '<h2>The Design Shift</h2><p>For years, design has trended toward clean, minimalist aesthetics. But a new wave of **maximalist design**—rich in texture, color, and complexity—is emerging, challenging our notions of "good" digital design.</p><h2>Why Maximalism Now?</h2><p>It''s a reaction to digital uniformity. Users crave personality and visual richness. We explore how to integrate bold typography, complex backgrounds, and diverse media without sacrificing usability.</p>', NULL, 145, datetime('now', '-7 hours')),
(6, 'Essential Container Security Practices for Production Workloads', '<h2>Container Vulnerabilities</h2><p>While containers offer incredible agility, misconfigured or vulnerable images can be a significant security risk. We must shift left on security.</p><h2>Key Practices</h2><ol><li>**Use Minimal Base Images** (e.g., Alpine).</li><li>**Scan Images** for known vulnerabilities before deployment.</li><li>**Implement Least Privilege** principle for container runtime.</li><li>**Regularly Update** your Kubernetes clusters and nodes.</li></ol>', NULL, 89, datetime('now', '-4 days', '+10 minutes')),
(5, 'The Ethical Quandaries of Large Language Models (LLMs)', '<h2>Beyond the Hype</h2><p>LLMs like GPT-4 and Gemini are transforming industries, but their deployment raises serious ethical questions regarding **bias, transparency, and job displacement**.</p><h2>Addressing Bias**<p>Since LLMs are trained on vast, often unfiltered internet data, they inherit societal biases. Developers and researchers must actively work on bias detection, mitigation, and diverse dataset curation for fair AI.</p>', NULL, 210, datetime('now', '-1 day', '-30 minutes')),
(2, 'Implementing GraphQL with Apollo Server in a Monorepo', '<h2>GraphQL: The New API Standard</h2><p>REST APIs are great, but GraphQL offers unparalleled efficiency in data fetching. This guide walks you through setting up a powerful GraphQL server using Apollo in a large-scale monorepo structure.</p><h2>Schema-First Approach</h2><p>We''ll focus on designing a strong, type-safe schema before diving into resolvers and data sources.</p>', NULL, 95, datetime('now', '-2 days', '-15 minutes')),
(3, 'Mastering React Hooks: Custom Hooks for Reusable Logic', '<h2>Beyond useState and useEffect</h2><p>React Hooks transformed component logic. The real power lies in creating **custom hooks** to abstract complex, reusable stateful behavior like form handling or API fetching.</p><h2>Building useForm</h2><p>A step-by-step tutorial on building a comprehensive `useForm` hook.</p>', NULL, 180, datetime('now', '-1 day', '-45 minutes')),
(4, 'Benchmarking V8: Optimizing JavaScript for Maximum Speed', '<h2>Understanding the JavaScript Engine</h2><p>The performance of your JavaScript code heavily relies on how the V8 engine compiles and executes it. Learn to write code that the engine can optimize efficiently.</p><h2>Hidden Classes and Inlining</h2><p>We delve into concepts like hidden classes, function inlining, and garbage collection to squeeze every drop of performance from your application.</p>', NULL, 310, datetime('now', '-5 days', '+2 hours')),
(5, 'Telling Stories with Data: A Guide to Effective Visualization', '<h2>The Power of Visuals</h2><p>A great chart can convey what pages of text cannot. Data visualization is an art and a science, requiring careful consideration of color, scale, and chart type.</p><h2>Tools and Techniques</h2><p>Exploring popular libraries like D3.js and Matplotlib for creating compelling, interactive data stories.</p>', NULL, 125, datetime('now', '-9 hours')),
(6, 'Terraform vs. CloudFormation: Choosing the Right IaC Tool', '<h2>Defining Infrastructure as Code</h2><p>Infrastructure as Code is critical for repeatable, reliable cloud deployments. But which tool—Terraform (multi-cloud) or CloudFormation (AWS-native)—is right for your project?</p><h2>Key Comparison</h2><ul><li>Syntax (HCL vs. YAML/JSON)</li><li>State Management</li><li>Community Support</li></ul>', NULL, 160, datetime('now', '-3 days', '-10 minutes')),
(2, 'Advanced PostgreSQL: Window Functions and CTEs Explained', '<h2>Beyond Basic Queries</h2><p>To master PostgreSQL, you must harness the power of **Window Functions** (for complex analytical tasks like ranking and moving averages) and **Common Table Expressions (CTEs)** (for better query readability and recursion).</p><h2>Practical Examples</h2><p>Real-world examples demonstrating how to use `ROW_NUMBER()`, `RANK()`, and recursive CTEs.</p>', NULL, 220, datetime('now', '-6 days')),
(3, 'Web Accessibility: The Ultimate Checklist for Developers', '<h2>A11y is Not Optional</h2><p>Building accessible websites is an ethical and legal imperative. This checklist ensures your front-end development meets WCAG standards, making your site usable by everyone.</p><h2>Key Focus Areas</h2><ul><li>Keyboard Navigation</li><li>Semantic HTML</li><li>ARIA Roles</li><li>Color Contrast</li></ul>', NULL, 75, datetime('now', '-4 days', '+30 minutes')),
(4, 'Understanding Functional Programming in JavaScript', '<h2>Thinking Functionally</h2><p>Functional Programming (FP) concepts like immutability, pure functions, and higher-order functions lead to more predictable and testable code. We explore how to apply these concepts in JavaScript.</p><h2>The Power of Composition</h2><p>Using pipe and compose to chain functions for powerful data transformation.</p>', NULL, 140, datetime('now', '-2 days', '+1 hour')),
(5, 'From Jupyter to Production: An Introduction to MLOps', '<h2>Machine Learning Operations</h2><p>Developing a great model in a notebook is one thing; deploying, monitoring, and maintaining it in production is MLOps. This article covers the essential tools and workflows.</p><h2>Pipeline Automation</h2><p>Setting up CI/CD for model training, testing, and deployment using tools like Kubeflow or MLflow.</p>', NULL, 105, datetime('now', '-1 day', '+10 minutes')),
(6, 'Observability 101: Logs, Metrics, and Traces Explained', '<h2>Knowing Your System''s Health</h2><p>Monitoring tells you if your system is working; **Observability** tells you why. Learn the crucial differences and how to implement the three pillars of modern observability.</p><h2>Implementing Distributed Tracing</h2><p>Using OpenTelemetry to trace requests across microservices for quick debugging and performance analysis.</p>', NULL, 190, datetime('now', '-7 days')),
(5, 'Mastering Homemade Italian Pasta: A Complete Guide',
  '<p>There''s nothing quite like the taste and texture of fresh, homemade pasta. While dried pasta from the store has its place, creating pasta from scratch is a rewarding culinary experience that elevates any Italian dish. Today, I''ll guide you through the process of making authentic Italian pasta at home.</p><h2>Why Make Pasta from Scratch?</h2><p>Fresh pasta has a tender, delicate texture that you simply can''t achieve with dried pasta. It cooks in just 2-3 minutes and absorbs sauces beautifully. Plus, there''s something deeply satisfying about creating something so delicious with just a few simple ingredients.</p><p><img src="http://localhost:3000/uploads/articles/cooking-1.jpeg" alt="" width="1080" height="720"></p><h2>Essential Ingredients</h2><p>The beauty of pasta lies in its simplicity. You only need two basic ingredients:</p><ul><li><strong>All-purpose flour or "00" flour</strong>&nbsp;(400g) - Italian "00" flour creates the silkiest texture</li><li><strong>Large eggs</strong>&nbsp;(4 whole eggs) - Use room temperature eggs for best results</li><li><strong>Pinch of salt</strong>&nbsp;- Enhances the flavor</li><li><strong>Olive oil</strong>&nbsp;(optional) - Adds richness and makes the dough easier to work with</li></ul><h2>The Traditional Method</h2><h3>Step 1: Create the Flour Well</h3><p>On a clean work surface, mound your flour and create a well in the centre, like a volcano. This traditional method, known as "fontana" in Italian, enables you to gradually incorporate the flour into the eggs, resulting in a smooth dough.</p><p><img src="http://localhost:3000/uploads/articles/cooking-2.jpeg" alt="" width="1080" height="720"></p><h3>Step 2: Mix and Knead</h3><p>Crack the eggs into the well and beat them gently with a fork. Gradually start incorporating flour from the inner walls of the well. Continue until you have a shaggy dough, then knead vigorously for 8-10 minutes. The dough should be smooth, elastic, and slightly tacky but not sticky.</p><h3>Step 3: Rest the Dough</h3><p>Wrap the dough in plastic wrap and let it rest at room temperature for at least 30 minutes. This crucial step allows the gluten to relax, making the dough easier to roll out and resulting in more tender pasta.</p><h2>Rolling and Shaping</h2><p>After resting, divide your dough into four pieces. Work with one piece at a time, keeping the others covered. If using a pasta machine, start at the widest setting and gradually work your way to thinner settings. For hand rolling, use a long rolling pin and plenty of elbow grease!</p><p><img src="http://localhost:3000/uploads/articles/cooking-3.jpeg" alt="" width="1080" height="720"></p><h2>Popular Shapes to Try</h2><ul><li><strong>Tagliatelle</strong>&nbsp;- Cut the sheet into long ribbons, about 6-8mm wide</li><li><strong>Pappardelle</strong>&nbsp;- Wider ribbons, about 2-3cm wide, perfect for hearty sauces</li><li><strong>Fettuccine</strong>&nbsp;- Similar to tagliatelle but slightly narrower</li><li><strong>Ravioli</strong> - Fill with ricotta, spinach, or your favourite filling</li></ul><h2>Cooking Your Fresh Pasta</h2><p>Bring a large pot of heavily salted water to a rolling boil. Fresh pasta cooks much faster than dried - usually just 2-3 minutes. Taste test for doneness; it should be tender but still have a slight bite (al dente).</p><p><img src="http://localhost:3000/uploads/articles/cooking-4.jpeg" alt="" width="1080" height="1620"></p><h2>Sauce Pairing Suggestions</h2><p>Fresh pasta pairs beautifully with a variety of sauces:</p><ul><li><strong>Brown butter and sage</strong>&nbsp;- Simple and elegant</li><li><strong>Classic carbonara</strong>&nbsp;- Rich and creamy without cream</li><li><strong>Fresh tomato sauce</strong>&nbsp;- Let the pasta shine</li><li><strong>Pesto Genovese</strong>&nbsp;- Fresh basil, pine nuts, and Parmesan</li></ul><blockquote>The secret to great pasta isn''t in complex techniques or expensive equipment - it''s in the quality of your ingredients and the love you put into making it. Don''t be discouraged if your first batch isn''t perfect. Like any skill, pasta-making improves with practice.</blockquote><h2>Storage Tips</h2><p>Fresh pasta can be used immediately or stored for later. To store, dust it lightly with flour and arrange it in nests on a baking sheet. It will keep in the refrigerator for 2-3 days, or you can freeze it for up to a month. Cook frozen pasta directly from the freezer - no need to thaw!</p><p><strong>Buon appetito!</strong> Once you''ve mastered the basic technique, experiment with different flours, add herbs or spinach to the dough, or try your hand at filled pastas. The possibilities are endless, and each batch will bring you closer to pasta perfection.</p>',
  NULL, 1320000, datetime('now', '-1 hours')
),
(
  3, 'The Perfect Morning Routine',
  "<p>A good morning routine is the foundation of a productive day. After years of experimentation, I've found a routine that works perfectly for me, and I'd like to share it with you.</p><h2>My Morning Routine Breakdown</h2><h3>6:00 AM - Hydration &amp; Meditation</h3><p>I start my day at 6 AM, before the world gets busy. The first thing I do is drink a glass of water - hydration after sleep is crucial. Then, I spend 15 minutes meditating. This quiet time helps me centre myself and approach the day with clarity and calm.</p><h3>6:30 AM - Exercise</h3><p>Exercise comes next. Whether it's a run, yoga, or a workout at the gym, moving my body energises me and boosts my mood. The endorphins from morning exercise carry through the entire day.</p><h3>7:30 AM - Nutritious Breakfast &amp; Planning</h3><p>Breakfast is simple yet nutritious - typically consisting of oatmeal with fruit or eggs with vegetables. While eating, I review my goals for the day and prioritise my tasks. This planning session ensures I know exactly what needs to be accomplished.</p><h3>8:00 AM - Personal Growth Time</h3><p>Finally, I spend 30 minutes on a personal project or learning something new. This dedicated time for growth has helped me develop new skills and pursue passions outside of work.</p><blockquote>The key to a successful morning routine isn't copying someone else's - it's finding what works for you and sticking with it consistently.</blockquote>",
  NULL, 11200, datetime('now', '-1 hours')
),
(
  6, 'Exploring the Mountains: A Journey',
  '<p>There''s something magical about the mountains. The crisp air, the towering peaks, and the sense of accomplishment when you reach a summit - it''s an experience like no other.</p><p><img src="http://localhost:3000/uploads/articles/nz-1.jpg" alt="" width="730" height="487"></p><p>My journey began at dawn, with the first rays of sunlight painting the sky in shades of orange and pink. The trail was challenging but rewarding, winding through dense forests and across rocky terrain. Each step brought new discoveries - from wildflowers dotting the landscape to wildlife going about their daily routines.</p><p><img src="http://localhost:3000/uploads/articles/nz-2.jpg" alt="" width="612" height="406"></p><h3>The Summit Experience</h3><p>The most memorable moment came at the summit. Standing there, looking out over the vast expanse of mountains stretching to the horizon, I felt a profound sense of peace. It reminded me why I love exploring nature - it puts everything into perspective and reminds us of our place in the world.</p><p><img src="http://localhost:3000/uploads/articles/nz-3.jpg" alt="" width="800" height="600"></p><h3>Tips for Mountain Adventurers</h3><p>For anyone considering a mountain adventure, my advice is simple:</p><ul><li>Take your time and enjoy the journey</li><li>Don''t forget to look around and appreciate the scenery</li><li>Remember that the destination is wonderful, but the path there is equally rewarding</li></ul>',
  NULL, 1000, datetime('now', '-2 hours')
),
(
  5, 'Urban Photography Tips',
  '<p>Urban photography is all about capturing the energy, architecture, and life of the city. Whether you''re shooting towering skyscrapers or candid street scenes, these tips will help you create compelling images.</p><p><img src="http://localhost:3000/uploads/articles/cbd-1.jpg" alt="" width="330" height="247">&nbsp; &nbsp; &nbsp;<img src="http://localhost:3000/uploads/articles/cbd-4.jpg" alt="" width="436" height="239"></p><h2>1. Master the Light</h2><p><strong>Lighting is everything.</strong>&nbsp;The golden hour - shortly after sunrise or before sunset - provides soft, warm light that makes buildings glow and creates long, dramatic shadows. Blue hour, the time just before sunrise or after sunset, offers a magical quality perfect for cityscape photography.</p><p><img src="http://localhost:3000/uploads/articles/cbd-2.jpg" alt="" width="1278" height="874"></p><h2>2. Perfect Your Composition</h2><p>Composition matters. Use leading lines like roads, bridges, or building edges to draw the viewer''s eye through the image. Look for:</p><ul><li>Symmetry in architecture</li><li>Reflections in glass buildings</li><li>Patterns in repetitive elements</li></ul><p><img src="http://localhost:3000/uploads/articles/cbd-3.jpg" alt="" width="1278" height="874"></p><h2>3. Experiment with Perspectives</h2><p>Don''t be afraid to experiment with perspectives. Shoot from ground level looking up at skyscrapers, or find elevated vantage points to capture sprawling city views. Each perspective tells a different story.</p><h2>4. Patience is Key</h2><p>Most importantly, be patient and observant. Cities are constantly changing - people moving, lights turning on, weather shifting. Wait for the right moment, and you''ll be rewarded with a truly special image.</p>',
  NULL, 10, datetime('now', '-3 hours')
);

-- Assign specific header images using the requested UPDATE style
UPDATE articles SET header_image_id = 30 WHERE title = 'Async/Await vs Promises in JavaScript';
UPDATE articles SET header_image_id = 31 WHERE title = 'Deep Learning Neural Networks Explained';
UPDATE articles SET header_image_id = 27 WHERE title = 'Docker and Kubernetes: A Complete Guide';
UPDATE articles SET header_image_id = 11 WHERE title = 'Minimalism is Dead: Embracing Maximalist Design in 2025';
UPDATE articles SET header_image_id = 33 WHERE title = 'The Ethical Quandaries of Large Language Models (LLMs)';
UPDATE articles SET header_image_id = 28 WHERE title = 'Implementing GraphQL with Apollo Server in a Monorepo';
UPDATE articles SET header_image_id = 34 WHERE title = 'Mastering React Hooks: Custom Hooks for Reusable Logic';
UPDATE articles SET header_image_id = 35 WHERE title = 'Telling Stories with Data: A Guide to Effective Visualization';
UPDATE articles SET header_image_id = 32 WHERE title = 'Understanding Functional Programming in JavaScript';
UPDATE articles SET header_image_id = 29 WHERE title = 'From Jupyter to Production: An Introduction to MLOps';
UPDATE articles SET header_image_id = 22 WHERE title = 'Mastering Homemade Italian Pasta: A Complete Guide';
UPDATE articles SET header_image_id = 12 WHERE title = 'The Perfect Morning Routine';
UPDATE articles SET header_image_id = 10 WHERE title = 'Exploring the Mountains: A Journey';
UPDATE articles SET header_image_id = 13 WHERE title = 'Urban Photography Tips';

-- =========================================================================================
-- ASSIGN UNIQUE RANDOM HEADER IMAGES TO REMAINING ARTICLES (Simple Update Queries)
-- This block assigns a unique, previously unused image ID to each of the remaining 13 articles
-- that have a NULL header image, fulfilling the requirement for simple, explicit updates.
-- =========================================================================================

UPDATE articles SET header_image_id = 14 WHERE title = 'Getting Started with Node.js and Express';
UPDATE articles SET header_image_id = 15 WHERE title = 'The Principles of Good UX Design';
UPDATE articles SET header_image_id = 16 WHERE title = '10 JavaScript Tips Every Developer Should Know';
UPDATE articles SET header_image_id = 17 WHERE title = 'Introduction to Machine Learning with Python';
UPDATE articles SET header_image_id = 18 WHERE title = 'DevOps Best Practices for 2025';
UPDATE articles SET header_image_id = 19 WHERE title = 'Building Scalable APIs with Node.js';
UPDATE articles SET header_image_id = 20 WHERE title = 'Mobile-First Design Strategy';
UPDATE articles SET header_image_id = 21 WHERE title = 'Essential Container Security Practices for Production Workloads';
UPDATE articles SET header_image_id = 23 WHERE title = 'Benchmarking V8: Optimizing JavaScript for Maximum Speed';
UPDATE articles SET header_image_id = 24 WHERE title = 'Terraform vs. CloudFormation: Choosing the Right IaC Tool';
UPDATE articles SET header_image_id = 25 WHERE title = 'Advanced PostgreSQL: Window Functions and CTEs Explained';
UPDATE articles SET header_image_id = 26 WHERE title = 'Web Accessibility: The Ultimate Checklist for Developers';
UPDATE articles SET header_image_id = 36 WHERE title = 'Observability 101: Logs, Metrics, and Traces Explained';

-- ======================================
-- 4. INITIAL RELATIONSHIPS (Historical Data)
-- ======================================

-- Initial Historical Likes
INSERT INTO likes (user_id, article_id) VALUES
(2, 2), (2, 3), (2, 4), (2, 5),
(3, 1), (3, 3), (3, 4), (3, 8), (3, 10),
(4, 1), (4, 2), (4, 3), (4, 5), (4, 9),
(5, 1), (5, 3), (5, 4), (5, 6), (5, 8), (5, 10),
(6, 2), (6, 3), (6, 4), (6, 5), (6, 7), (6, 8), (6, 9);

-- Initial Historical Comments (Top-level)
INSERT INTO comments (article_id, user_id, content, created_at) VALUES
(1, 3, 'Great article! Very helpful for beginners.', datetime('now', '-29 days')),
(1, 4, 'Could you add more examples about middleware?', datetime('now', '-28 days')),
(2, 2, 'As a developer, I really appreciate good UX. This was insightful!', datetime('now', '-24 days')),
(2, 5, 'The consistency principle is so important and often overlooked.', datetime('now', '-23 days')),
(3, 3, 'Tip #7 about array methods was a game-changer for me!', datetime('now', '-19 days')),
(3, 5, 'Excellent tips! I learned something new today.', datetime('now', '-19 days')),
(3, 6, 'Would love to see more advanced JavaScript topics from you.', datetime('now', '-18 days')),
(4, 2, 'Machine learning has always seemed intimidating, but this makes it approachable.', datetime('now', '-14 days')),
(4, 4, 'What are the hardware requirements for running these ML models?', datetime('now', '-13 days')),
(5, 2, 'We''ve implemented some of these practices and saw immediate improvements.', datetime('now', '-9 days')),
(5, 3, 'The CI/CD section was particularly useful. Thanks!', datetime('now', '-9 days')),
(6, 5, 'Looking forward to trying these scalability patterns in my project.', datetime('now', '-7 days')),
(7, 4, 'Mobile-first has been a revelation for our team.', datetime('now', '-4 days')),
(8, 3, 'I prefer async/await for readability. Great comparison!', datetime('now', '-2 days')),
(8, 5, 'This cleared up a lot of confusion I had. Thank you!', datetime('now', '-2 days')),
(9, 4, 'The neural network diagrams really helped me understand the concept.', datetime('now', '-1 days')),
(10, 2, 'We use Kubernetes in production. This guide is spot on!', datetime('now', '-12 hours')),
(10, 3, 'Could you cover service mesh in a future article?', datetime('now', '-6 hours'));

-- Initial Historical Comments (Replies)
INSERT INTO comments (article_id, user_id, parent_id, content, created_at) VALUES
-- Reply to Comment 1, 2
(1, 2, 2, 'Thanks for the feedback! I''ll update the article with more middleware examples.', datetime('now', '-28 days')),
-- Reply to Comment 4, 9
(4, 5, 9, 'For basic models, a modern laptop is fine. For deep learning, you''ll want a GPU.', datetime('now', '-13 days')),
-- Reply to Comment 10, 19
(10, 6, 19, 'Great idea! Service mesh will be my next topic.', datetime('now', '-5 hours'));

-- Initial Historical Follows
INSERT INTO follows (follower_user_id, followee_user_id) VALUES
(2, 3), (2, 4), (2, 5),
(3, 2), (3, 4), (3, 6),
(4, 2), (4, 3), (4, 5), (4, 6),
(5, 2), (5, 3), (5, 4),
(6, 2), (6, 3), (6, 4), (6, 5);

-- Initial Historical Bookmarks
INSERT INTO bookmarks (user_id, article_id) VALUES
(2, 3), (2, 4), (2, 5), (2, 9),
(3, 1), (3, 4), (3, 8),
(4, 2), (4, 3), (4, 5), (4, 10),
(5, 1), (5, 3), (5, 6), (5, 8),
(6, 4), (6, 5), (6, 9), (6, 10);

-- ==================================================
-- 5. RECENT INTERACTIONS (Using Subqueries for Resilience)
-- ==================================================

-- Recent Likes for key articles
INSERT INTO likes (user_id, article_id) VALUES
(2, (SELECT id FROM articles WHERE title = 'Mastering Homemade Italian Pasta: A Complete Guide' LIMIT 1)),
(4, (SELECT id FROM articles WHERE title = 'Mastering Homemade Italian Pasta: A Complete Guide' LIMIT 1)),
(5, (SELECT id FROM articles WHERE title = 'The Perfect Morning Routine' LIMIT 1)),
(3, (SELECT id FROM articles WHERE title = 'The Perfect Morning Routine' LIMIT 1)),
(4, (SELECT id FROM articles WHERE title = 'Exploring the Mountains: A Journey' LIMIT 1)),
(5, (SELECT id FROM articles WHERE title = 'Exploring the Mountains: A Journey' LIMIT 1)),
(6, (SELECT id FROM articles WHERE title = 'Exploring the Mountains: A Journey' LIMIT 1)),
(2, (SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1)),
(3, (SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1)),
(5, (SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1));

-- Recent Bookmarks for key articles
INSERT INTO bookmarks (user_id, article_id, created_at) VALUES
(2, (SELECT id FROM articles WHERE title = 'Mastering Homemade Italian Pasta: A Complete Guide' LIMIT 1), datetime('now','-30 minutes')),
(3, (SELECT id FROM articles WHERE title = 'The Perfect Morning Routine' LIMIT 1), datetime('now','-25 minutes')),
(4, (SELECT id FROM articles WHERE title = 'Exploring the Mountains: A Journey' LIMIT 1), datetime('now','-2 hours')),
(5, (SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1), datetime('now','-50 minutes'));

-- Recent Top-level Comments for key articles
INSERT INTO comments (article_id, user_id, content, created_at) VALUES
((SELECT id FROM articles WHERE title = 'Mastering Homemade Italian Pasta: A Complete Guide' LIMIT 1), 2, 'Tried this recipe last weekend — the pasta turned out incredible! Thanks for the clear steps.', datetime('now','-45 minutes')),
((SELECT id FROM articles WHERE title = 'Mastering Homemade Italian Pasta: A Complete Guide' LIMIT 1), 3, 'Can you share tips for drying and storing fresh pasta? Great article!', datetime('now','-30 minutes')),
((SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1), 4, 'Great composition tips — the reflection examples are very useful.', datetime('now','-45 minutes')),
((SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1), 2, 'These lighting tips are golden. I''ll try shooting during blue hour next week.', datetime('now','-1 hours')),
((SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 3), 3, 'Love the perspective ideas. Do you use prime or zoom lenses for street shots?', datetime('now','-50 minutes')),
((SELECT id FROM articles WHERE title = 'The Perfect Morning Routine' LIMIT 1), 5, 'I love the hydration + meditation step. I''ve started doing this and feel more focused.', datetime('now','-40 minutes')),
((SELECT id FROM articles WHERE title = 'The Perfect Morning Routine' LIMIT 1), 6, 'What do you usually eat for breakfast on busier days? Nice routine!', datetime('now','-20 minutes')),
((SELECT id FROM articles WHERE title = 'Exploring the Mountains: A Journey' LIMIT 1), 4, 'Beautiful write-up — the summit description gave me chills. Nice photos too.', datetime('now','-2 hours')),
((SELECT id FROM articles WHERE title = 'Exploring the Mountains: A Journey' LIMIT 1), 2, 'Great tips for mountain adventurers. Which trails would you recommend for beginners?', datetime('now','-90 minutes')),
((SELECT id FROM articles WHERE title = 'The Perfect Morning Routine' LIMIT 1), 2, 'I struggle with consistency; any tips for sticking to the routine?', datetime('now','-35 minutes')),
((SELECT id FROM articles WHERE title = 'Mastering Homemade Italian Pasta: A Complete Guide' LIMIT 1), 6, 'Can you recommend a good flour brand for beginners?', datetime('now','-20 minutes'));

-- Recent Replies (Nested Comments)
INSERT INTO comments (article_id, user_id, parent_id, content, created_at) VALUES
-- Reply to "Great composition tips..."
((SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1), 2,
  (SELECT id FROM comments WHERE article_id = (SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1) AND content = 'Great composition tips — the reflection examples are very useful.' LIMIT 1),
  'I also like using polarizing filters to reduce glare; they really help with reflections.', datetime('now','-30 minutes')),

-- Reply to "I struggle with consistency..."
((SELECT id FROM articles WHERE title = 'The Perfect Morning Routine' LIMIT 1), 5,
  (SELECT id FROM comments WHERE article_id = (SELECT id FROM articles WHERE title = 'The Perfect Morning Routine' LIMIT 1) AND content = 'I struggle with consistency; any tips for sticking to the routine?' LIMIT 1),
  'Try habit stacking: attach the new habit to one you already do reliably (e.g., after brushing teeth). It helps build consistency.', datetime('now','-20 minutes')),

-- Reply to "Can you recommend a good flour brand..."
((SELECT id FROM articles WHERE title = 'Mastering Homemade Italian Pasta: A Complete Guide' LIMIT 1), 3,
  (SELECT id FROM comments WHERE article_id = (SELECT id FROM articles WHERE title = 'Mastering Homemade Italian Pasta: A Complete Guide' LIMIT 1) AND content = 'Can you recommend a good flour brand for beginners?' LIMIT 1),
  '00 flour from a local italian grocer works great; look for finely milled flours labelled "00" for best texture.', datetime('now','-10 minutes')),

-- A nested reply (reply to the reply about polarizing filters)
((SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1), 3,
  (SELECT id FROM comments WHERE article_id = (SELECT id FROM articles WHERE title = 'Urban Photography Tips' LIMIT 1) AND content LIKE '%polarizing filters%' LIMIT 1),
  'Good point — and for night street photography, I''ve found single-point autofocus works better on contrasty edges.', datetime('now','-5 minutes'));
