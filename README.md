# Final project - A personal blogging system - Team Team Lucky

This repository contains a starting point for your team's final project. We look forward to seeing your progress and your final results this semester!

Your team should update this README to include the information required, as presented in the project handout available on Canvas.

Your team members are:
- Nathan Naylin _(nhte538@aucklanduni.ac.nz)_
- Htin Kyaw Soe Win _(hsoe085@aucklanduni.ac.nz)_
- Alessia Tang _(xtan603@aucklanduni.ac.nz)_
- Yi Zong _(yzon243@aucklanduni.ac.nz)_

---

## Development Environment Setup & Commit Guidelines

It is important each team member has the right development environment setup on their computer.
Please update this with any other processes your group is following.

###### Extensions to install:

- [VSCode Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
- [VSCode Svelete](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode)
- [SQL Lite Viewer](https://marketplace.visualstudio.com/items?itemName=qwtel.sqlite-viewer)

###### Commands to run before commits:

- In Backend `npm run format` to double check code is formatted
  - Typescript Javascript Language Feature
- In Frontend `npm run format` to double check code is formatted
  - Use prettier code formatter

###### Coding Rules:

- Branch naming convention 
  - `feature/<some-meaningful-feature-name>`
  - `bugfix/<some-meaningful-feature-name>`
  https://conventional-branch.github.io/
- All commits MUST have a brief descriptive message
  - `feature: added new comment component`
  - `fix: remove error`
  https://www.conventionalcommits.org/en/v1.0.0/
- Format and test code before commit
- No dead code (comment out code)
- If you encounter conflicts, solve them properly. Ask for help from a team member if you're having trouble solving it.
- Do not merge by yourself. Get approval from at least one team member.
- Always review the code you are copying from the internet or AI. Do not add code or comments you do not understand.

---

## Git

> [!IMPORTANT]
> It is always easier to merge files that are either new files, or files that no one else has changed. Create new modules / components to reduce the chance of Git Conflicts! However expect conflicts to occur as part of normal development.

> [!TIP]
> The below assumes you have experience with GIT Pull requests, if not please address this.

All groups MUST use Pull Requests (PR) with at least 1 peer review for merging code into main, this is to improve code quality and to give team members an opportunity to understand your code in case they need to use it.

If team-members don't need to use PR, then they should be working on feature branches and get latest commits in main by merging main into their feature branch (`git merge main`, or `git rebase main`).

> [!TIP]
> Consider a branch naming convention `feature/<some-meaningful-feature-name>`

Correct and **timely** execution of the PR process with evidence of good code review can contribute **significantly** to a better codebase and team member collaboration.

---

## How to run project:
#### Backend
```
cd backend
npm install
npm run dev
```
#### Frontend
```
cd frontend
npm install
npm run dev
```
#### Java Swing Admin Interface
TODO: How to run Swing App

---

## Two usernames / passwords
#### Admin
```
username: admin
password: password123
```
#### Tech blogger
```
username: janesmit
password: password123
```

---

## Documentation

#### Design Architecture
![](./Design%20Architecture.png)

#### ER Diagram
![](./ER%20Diagram.png)

#### Relational Model
![](./Relational%20Model.png)

#### API documentation
- REST API List
  - Authentication 
    - POST /api/login - Login user
    - POST /api/logout - Logout user
    - GET /api/logout - Logout user (optional, for convenience)
  - Users (Admin)
    - GET /api/users - List all users with article counts (admin only)
    - DELETE /api/users/:id - Delete account (cascade) (admin only)
  - Users
    - POST /api/users - Register new user
    - GET /api/users/:id - Get user profile
    - PUT /api/users/:id - Update user info (user only)
    - DELETE /api/users/:id/me - Delete user account (user only)
    - POST /api/users/:id/avatar - Upload or update user avatar (user only)
    - GET /api/users/availability - Check username availability
    - GET /api/users/suggested - Get suggested users to follow (user only)
    - GET /api/users/popular - Get popular users based on article view counts (user only)
    - GET /api/users/active - Get active writers based on latest updates and view counts (user only)
    - GET /api/users/me - Get user profile (user only)
    - GET /api/users/default-avatars - Get all default avatar options
  - Articles
    - GET /api/articles?search={searchText}&authorId={authorId}&sortBy=title&sortOrder=asc&page=1&pageSize=6&onlyFollowing=false - List/search/sort articles with optional filters
    - GET /api/articles/:id - Get a single article by ID
    - POST /api/articles - Create a new article
    - PATCH /api/articles/:id - Update an article (author only)
    - DELETE /api/articles/:id - Delete an article (author only)
  - Likes
    - POST /api/articles/:articleId/likes - Like an article (user only)
    - DELETE /api/articles/:id/likes/me - Unlike an article (current user only)
    - GET /api/articles/:id/likes/count - Get the number of likes for an article
    - GET /articles/:articleId/likes/status - Get the like status for an article (user only)
  - Comments
    - GET /api/articles/:articleId/comments - Get all comments for an article (nested structure)
    - POST /api/articles/:articleId/comments - Create a new comment on an article (or reply to a comment) (user only)
    - DELETE /api/comments/:commentId - Delete a comment (author of comment or author of article can delete) (author only)
  - Image Uploads
    - POST /api/uploads/avatar - Upload avatar image
    - POST /api/uploads/article - Upload article image (user only)
  - Bookmark API
    - POST /api/articles/:id/bookmarks/users/:id - Save article (user only)
    - DELETE /api/articles/:id/bookmarks/users/:id - Unsave article (user only)
    - GET /api/articles/:id/bookmarks - Get saved articles (user only)
  - Follow API
    - POST /api/users/:userId/follows/users/:followeeId - Follow a user (user only)
    - DELETE /api/users/:userId/follows/users/:followeeId - Unfollow a user (user only)
    - GET /api/users/:userId/followers - Get a list of followers for a user (user only)
    - GET /api/users/:userId/followees - Get a list of followees for a user (user only)
  - View Count API
    - PATCH /api/articles/:id/view - Increment article view count (user only)

#### Description of all pages in your webapp
```
- routes
  - articles
    - [id]
      - edit
        - +page.js      <- Check logged in, Loads article data
        - +page.svelte  <- Edit article page
      - +page.js        <- Loads article data
      - +page.svelte    <- Article details page
    - create
      - +page.js        <- Check logged in
      - +page.svelte    <- Create new article page
    - mine
      - +page.js        <- Check logged in
      - +page.svelte    <- My articles page
    - saved
      - +page.js        <- Check logged in, Loads saved articles data
      - +page.svelte    <- Saved articles page
  - discover
    - +page.js          <- Check logged in, Loads authors data
    - +page.svelte      <- Discover authors page
  - login
    - +page.js          <- Check logged in
    - +page.svelte      <- Login page
  - profile
    - [userId]
      - +page.js        <- Check logged in, Loads user data
      - +page.svelte    <- Profile page
    - edit
      - +page.js        <- Check logged in, Loads predefined avatars data
      - +page.svelte    <- Edit profile page
  - register
    - +page.js          <- Check logged in, Loads predefined avatars data
    - +page.svelte      <- Login page
  - +error.svelte       <- Error page
  - +layout.js          <- Loads logged in user data
  - +layout.svelte      <- Navigation bar
  - +page.js            <- Check logged in
  - +page.svelte        <- Home page
```

#### Description of how to use your Java Swing admin interface
1. Login with admin user info
2. Can view users in table
3. Can view user profile by selecting user row in table
4. Can delete user by selecting user row in table

---

![](./Team%20Lucky.png)
