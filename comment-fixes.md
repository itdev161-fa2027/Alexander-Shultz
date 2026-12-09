# Comment Feature Fixes

I fixed the comment code that you have already written and put the changes on a separate branch, `instructor-comment-fixes`, which starts from your `final-project` branch. Your `final-project` branch has not been changed. I left out the parts that you have not started yet, which are listed at the end of this document.

Please compare the two branches, and then make the same changes in your `final-project` branch yourself. Typing the changes in yourself should help you see why each one was needed, and your final project should contain your own work.

The main reason the comments did not load is that the post detail page was requesting the comments URL in place of the post, so the whole page showed "Failed to load post." Once that was fixed, the page still could not display comments, because `CommentList` was not imported and had several names that were not defined.

## Comparing the branches on GitHub

You can see every line I changed by comparing the two branches in the browser.

1. Open this link: <https://github.com/itdev161-fa2027/Alexander-Shultz/compare/final-project...instructor-comment-fixes>
2. Check that the `base` dropdown shows `final-project` and the `compare` dropdown shows `instructor-comment-fixes`. The `base` branch is your code, and the `compare` branch has my changes.
3. Scroll down to see each changed file. Removed lines are shown in red and added lines in green.

The compare page also has a button to create a pull request. Please do not create one or merge `instructor-comment-fixes` into your branch, since you will be making the changes yourself.

If you would rather compare in VS Code's terminal, run `git fetch` and then `git diff final-project origin/instructor-comment-fixes`.

## Changes by file

### server.js

- **Create comment route:** the route used `req.post.id` and `title`, which are both undefined, so every request returned a 500 error. The post ID now comes from the URL with `req.params.postId`, `title` is removed because comments do not have one, and the route returns the new `comment` where it was returning `post`.

- **Get comments route:** the route used `Comment.findById(req.params.postId)`, which looks for a comment whose own ID matches the post's ID, so it returned a 404 for every post. It now uses `Comment.find({ post: req.params.postId })`, which returns an array of all the comments for that post. An empty array is a normal result when a post has no comments, so the 404 check is removed.

- **Update and delete routes:** these routes worked, but some messages said "Post not found" and "Post removed". They now say "Comment".

### client/src/services/api.js

- **`getPostById`:** in your last commit, "Attempt at final project", you changed this function to request `/posts/${id}/comments`, so the post detail page received comments where it expected a post. I changed it back to request `/posts/${id}`.

- **`getCommentByPostId`:** `CommentList` imports a function named `getCommentsByPostId`, so the import failed. I renamed the function to `getCommentsByPostId`, since it returns a list.

- **Code comments:** the comments above `updateComment` and `deleteComment` said "post", and they now say "comment".

### client/src/pages/PostDetail.jsx

- **`CommentList` import:** the page used `<CommentList />` without importing it, which would stop the page from rendering. I added the import.

- **`postId` prop:** the page passes the post's ID to `CommentList` as `postId`, which is the name that `CommentList` now reads.

### client/src/components/CommentList.jsx

- **Post ID:** the component called `useParams()` without importing it. Since `PostDetail` already passes the ID, the component now reads it from the `postId` prop.

- **Names copied from the post list:** the code called `setPosts` and mapped over `posts`, which do not exist in this component, and it defined `fetchPosts` but called `fetchComments`. These now use `setComments`, `comments`, and `fetchComments`.

- **`useEffect` dependency:** the effect now lists `[postId]`, so the comments will load again if the post changes.

- **Imports:** `Link` was used without being imported, and `CommentList.css` does not exist. I added the `Link` import and removed the CSS import. If you add a `CommentList.css` file later, you can import it again.

- **`CommentItem` props:** the list passed `post={comment.post._id}`, which `CommentItem` does not use, so I removed it.

### client/src/components/CommentItem.jsx

- **Post title:** the component rendered `post.title`, and `post` is not defined in this component. I removed the heading, since a comment does not have a title.

- **Link to a comment page:** each comment was wrapped in a link to `/comments/:id`, and there is no route or page for a single comment. I removed the link so that the comment is displayed as text. The link also used `commentName` where it meant `className`.

### client/src/components/CommentForm.jsx

This form is not used on any page yet, but I fixed it so that it will work when you add it.

- **Post field:** the form asked the user to type which post the comment belongs to. The post detail page already has the post's ID, so I removed the field and its validation. The validation also wrote its error to `errors.body`, so it would have appeared under the wrong field.

- **`onSubmit` call:** the form called `onSubmit(title.trim(), body.trim())`, and `title` is not defined in this form. It now calls `onSubmit(body.trim())`.

- **Text:** the placeholder and the code comment referred to posts, and they now refer to comments.

## Remaining work

Once you have implemented the fixes in your branch, this is what is left to build, per your project plan:

- Show `CommentForm` on the post detail page for logged-in users, and call `createComment` when it is submitted
- Add Edit and Delete buttons to `CommentItem` that appear only for the comment's author, with a confirmation before deleting
- Call `updateComment` and `deleteComment` from those buttons, and refresh the list afterward

The "Create New Comment" link in `CommentList` also goes to `/comments/create`, which is not a route in `App.jsx`. You can remove the link or replace it when you add the form to the post detail page.

When you are working on these, try running `npx eslint src` in the `client` folder. It reports names that are used but not defined, such as `title`, `posts`, and `useParams`, which were several of the issues listed above.
