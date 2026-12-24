# Working together on FORM

Use one private repository. Each person works in a separate copy on their own computer. Keep the code folder out of shared drive sync. A shared folder works well for sketches and reference photos.

## Set up once

1. The owner opens the existing `form` folder in GitHub Desktop. Choose **Publish repository**, keep **Keep this code private** checked, and publish. On GitHub, open **Settings → Collaborators → Add people**.
2. Friends accept the invite, then choose **File → Clone repository** in GitHub Desktop. Everyone opens their own copy in VS Code.
3. Install Node.js 24. In the VS Code terminal inside `form`, run `npm ci` once, then `npm run dev`. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`. Open the local URL that Vite prints. Run `npm ci` again after a change to `package-lock.json`.

Each browser keeps its own boards, likes and uploads. Sharing code does not sync those items. To show a friend a particular state, share your screen.

## Pick a task

Claim a GitHub issue or post a short note in the group chat before editing. For example, “I’m changing Discover card spacing in discover.css. Who’s working on Boards?”

| Example branch | Area | Files under `src/` |
| --- | --- | --- |
| `feed/card-spacing` | Discover | `pages/Discover.tsx`, `pages/discover.css`, `feed.ts` |
| `boards/save-button` | Boards and community | `pages/Social.tsx`, `pages/social.css` |
| `stylist/outfit-budget` | Stylist and wardrobe | `pages/Style.tsx`, `pages/stylistLogic.ts`, `pages/stylist.css` |
| `shop/item-filter` | Marketplace | `pages/Shopping.tsx`, `pages/shopping.css` |

Some screens share a file. Boards and profiles both live in `Social.tsx`. Coordinate changes to shared files such as `App.tsx`, `components.tsx`, `index.css`, `store.ts` and `package-lock.json` before starting.

## Combine changes in GitHub Desktop

1. Start with a clean working copy. Select `main`, click **Fetch origin**, then **Pull origin** if available. Choose **Current branch → New branch** and name it after your task.
2. Edit your files. Check the affected screen, run `npm run lint` and `npm run build`, then review the changed files. Commit to your task branch. Choose **Publish branch** or **Push origin**, then **Create Pull Request**.
3. Ask a friend to review. Merge one pull request at a time. If another change landed first, fetch and choose **Branch → Update from main** on your task branch, retest, then push the update.
4. If Git flags a conflict, look at both versions together, keep the intended parts of each, and test the result before finishing the merge. Avoid force pushes. After merging, everyone switches back to `main` and pulls before starting the next task.

On a private GitHub Free repository, everyone agrees to use pull requests and leave `main` alone. For live editing in the same file, one person can host a VS Code Live Share session from their task branch, send the link privately and commit the joint work when done.
