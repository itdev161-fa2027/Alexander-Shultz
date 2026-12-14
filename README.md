## Final Project Enhancement

### Enhancements Implemented

- Comments

### Video Demonstration

https://drive.google.com/file/d/1wJqQcp7P2iEH6ouAkhV4wDxYOW4ZteZz/view?usp=drive_link

### Features Added

- A fully functional comment section, with the ability to edit and delete them!

### Technical Implementation

- Added CommentItem.jsx, CommentForm.jsx, CommentList.jsx, CreateComment.jsx, EditComment.jsx, alongside their css. I also edited api.js and server.js to add the routes.
- React, React-Router
- A big challenge was that I tried to manuever the user into a invalid post. I fixed this by using navigate(-1) and navigate(0) to help steer the user around.

### New Dependencies

- None

### Setup Instructions

1. Install the back-end dependencies in the project root: `npm install`
2. Install the front-end dependencies: `cd client`, then `npm install`
3. Create a `.env` file in the project root with `MONGO_URI` and `JWT_SECRET`
4. Start the back end in the project root: `npm run server`
5. Start the front end in a second terminal: `cd client`, then `npm run dev`
