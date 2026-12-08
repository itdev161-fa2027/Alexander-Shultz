import { useState, useEffect } from 'react';
import CommentItem from '../components/CommentItem';
import { getCommentsByPostId } from '../services/api';
import './CommentList.css';

const CommentList = () => {
  const { post } = useParams();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const data = await getCommentsByPostId(post);
        setPosts(data);
        setError(null);
      } catch (err) {
        setError(
          'Failed to load comments. Make sure the backend server is running.',
        );
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, []);

  if (loading) {
    return <div className="container loading">Loading comments...</div>;
  }

  if (error) {
    return <div className="container error">{error}</div>;
  }

  return (
    <div className="container">
      <div className="comment-header">
        <h1>Comments</h1>
        <Link to="/comments/create" className="create-comment-button">
            Create New Comment
        </Link>
      </div>
      {comments.length === 0 ? (
        <div className="no-comments">
          <p>No comments yet. Check back later!</p>
        </div>
      ) : (
        <div className="comments-list">
          {posts.map((comment) => (
            <CommentItem key={comment._id} post={comment.post._id} comment={comment} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentList;
