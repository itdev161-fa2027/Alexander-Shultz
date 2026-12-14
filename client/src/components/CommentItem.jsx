import { useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './CommentItem.css';
import { AuthContext } from '../context/authContext';
import { deleteComment } from '../services/api';

const CommentItem = ({ comment }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleEdit = () => {
      navigate(`/comments/${comment._id}/edit`);
    };
  
    const handleDelete = async () => {
      if (window.confirm('Are you sure you want to delete this comment? This action cannot be undone.')) {
        try {
          await deleteComment(comment._id);
          window.location.reload();
        } catch (err) {
          const errorMsg =
            err.response?.data?.msg ||
            'Failed to delete post. Please try again.';
          alert(errorMsg);
        }
      }
    };

  // Check if current user owns the post
  const canModify = user && comment && user.id === comment.user?._id;

  return (
    <div className="comment-card">
      <div className="comment-meta">
        <span className="comment-author">By {comment.user?.name || 'Unknown'}</span>
        <span className="comment-date">{formatDate(comment.createDate)}</span>
      </div>
      <p className="comment-preview">
        {comment.body}
      </p>
      {canModify && (
          <div className="comment-actions">
            <button onClick={handleEdit} className="edit-button">
              Edit Comment
            </button>
            <button onClick={handleDelete} className="delete-button">
              Delete Comment
            </button>
          </div>
        )}
    </div>
  );
};

export default CommentItem;
