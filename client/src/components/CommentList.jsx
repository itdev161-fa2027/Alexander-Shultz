import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CommentItem from '../components/CommentItem';
import { getCommentsByPostId } from '../services/api';
import { AuthContext } from '../context/authContext';
import './CommentList.css';

const CommentList = ({postId}) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        setLoading(true);
        const data = await getCommentsByPostId(postId);
        setComments(data);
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
  }, [postId]);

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
        {user ? (
          <button onClick={() => navigate(`/posts/${postId}/comments/create`)} className="create-comment">
            {'\u23e9'} Create Comment
          </button>
        ): (
          <p className="auth-message">
            <Link to="/login">Login</Link> or <Link to="/register">register</Link> to create comments.
          </p>
        )}
      </div>
      {comments.length === 0 ? (
        <div className="no-comments">
          <p>No comments yet. Check back later!</p>
        </div>
      ) : (
        <div className="comments-list">
          {comments.map((comment) => (
            <CommentItem key={comment._id} comment={comment} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentList;
