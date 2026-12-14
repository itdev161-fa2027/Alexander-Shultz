import express from 'express';
import connectDatabase from './config/db.js';
import { check, validationResult} from 'express-validator';
import User from './models/User.js';
import Post from './models/Post.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import auth from './middleware/auth.js';
import cors from 'cors';
import Comment from './models/Comment.js';
//
dotenv.config();
const app = express();
connectDatabase();
//
app.use(cors());
//
app.use(express.json({ extended: false}));
//
app.get('/', (req, res) => 
    res.send('http get request sent to root api endpoint')
);
//Register Users
app.post('/api/users', [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Please enter a password with 6+ characters').isLength({ min: 6})
    ], async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const { name, email, password } = req.body;
        try {
            //check to see if user exists
            let user = await User.findOne({ email: email.toLowerCase() });
            if (user) {
                return res.status(400).json({
                    errors: [{ msg: 'User with this email already exists' }]
                });
            }
            //Create user object
            user = new User({
                name,
                email: email.toLowerCase(),
                password
            });
            //hash password
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(password, salt);
            //save to database
            await user.save();
            //create payload for JWT
            const payload = {
                user: {
                    id: user.id,
                    name: user.name
                }
            };
            //generate JWT token
            jwt.sign(
                payload,
                process.env.JWT_SECRET,
                { expiresIn: '1h'},
                (err, token) => {
                    if (err) throw err;
                    res.json({
                        msg: 'User registered successfully',
                        token
                    });
                }
            );
        } catch (error) {
            console.error(error.message);
            res.status(500).send('Server Error');
        }
    }
);
//Login Code
app.post('/api/auth', [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists()
    ], async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, password } = req.body;

        try {
            //see if user exists
            let user = await User.findOne({ email: email.toLowerCase() });
            if (!user) {
                return res.status(400).json({
                    errors: [{ msg: 'Invalid credentials' }]
                });
            }

            //verify password
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(400).json({
                    errors: [{ msg: 'Invalid credentials' }]
                });
            }

            //create payload for JWT
            const payload = {
                user: { 
                    id: user.id,
                    name: user.name
                }
            };

            //generate JWT token
            jwt.sign(
                payload,
                process.env.JWT_SECRET,
                { expiresIn: '1h' },
                (err, token) => {
                    if (err) throw err;
                    res.json({
                        msg: 'User logged in successfully',
                        token
                    });
                }
            );

        } catch (error) {
            console.error(error.message);
            res.status(500).send('Server error');
        }
    }
);
//Get all posts
app.get('/api/posts', async (req, res) => {
    try {
        const posts = await Post.find()
            .populate('user', 'name')
            .sort({ createDate: -1 });

        res.json(posts);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server error');
    }
});
//Get single post
app.get('/api/posts/:id', async (req, res) => {
    try {
        const post = await Post.findById(req.params.id).populate('user', 'name');
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }
        res.json(post);
    } catch (error) {
        console.error(error.message);
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Post not found' });
        }
        res.status(500).send('Server error');
    }
});
//Create post
app.post(
  '/api/posts',
  [
    auth,
    check('title', 'Title is required').not().isEmpty(),
    check('body', 'Body is required').not().isEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { title, body } = req.body;

      const newPost = new Post({
        user: req.user.id,
        title,
        body,
      });

      const post = await newPost.save();

      // Populate user data before returning
      await post.populate('user', 'name');

      res.json(post);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

//Update post
app.put('/api/posts/:id',
  [
    auth,
    check('title', 'Title is required').not().isEmpty(),
    check('body', 'Body is required').not().isEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { title, body } = req.body;
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }
        if (post.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }
        post.title = title;
        post.body = body;
        await post.save();
        await post.populate('user', 'name');
        res.json(post);
    } catch (error) {
        console.error(error.message);
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Post not found' });
        }
        res.status(500).send('Server error');
    }
  }
);
//Delete post
app.delete('/api/posts/:id', auth, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }
        if (post.user.toString() !== req.user.id) {
        return res.status(401).json({ msg: 'User not authorized' });
        }
        await Post.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Post removed' });
    } catch (error) {
        console.error(error.message);
        if (error.kind === 'ObjectId') {
        return res.status(404).json({ msg: 'Post not found' });
        }
        res.status(500).send('Server error');
    }
});
//Create a comment
app.post(
  '/api/posts/:postId/comments',
  [
    auth,
    check('body', 'Body is required').not().isEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { body } = req.body;

      const newComment = new Comment({
        user: req.user.id,
        post: req.params.postId,
        body,
      });

      const comment = await newComment.save();

      // Populate user data before returning
      await comment.populate('user', 'name');

      res.json(comment);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);
//Get single post
app.get('/api/comments/:id', async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id).populate('user');
        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.json(comment);
    } catch (error) {
        console.error(error.message);
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).send('Server error');
    }
});
//Get a posts comments
app.get('/api/posts/:postId/comments', async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId }).populate('user', 'name');
        res.json(comments);
    } catch (error) {
        console.error(error.message);
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Post not found' });
        }
        res.status(500).send('Server error');
    }
});
//Update comment
app.put('/api/comments/:id',
  [
    auth,
    check('body', 'Body is required').not().isEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { body } = req.body;
        const comment = await Comment.findById(req.params.id);
        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        if (comment.user.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'User not authorized' });
        }
        comment.body = body;
        await comment.save();
        await comment.populate('user', 'name');
        res.json(comment);
    } catch (error) {
        console.error(error.message);
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).send('Server error');
    }
  }
);
//Delete Comment
app.delete('/api/comments/:id', auth, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (!comment) {
            return res.status(404).json({ msg: 'Comment not found' });
        }
        if (comment.user.toString() !== req.user.id) {
        return res.status(403).json({ msg: 'User not authorized' });
        }
        await Comment.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Comment removed' });
    } catch (error) {
        console.error(error.message);
        if (error.kind === 'ObjectId') {
        return res.status(404).json({ msg: 'Comment not found' });
        }
        res.status(500).send('Server error');
    }
});
//Connection Listener
app.listen(3000, () => console.log(`Express server running on port 3000`));
