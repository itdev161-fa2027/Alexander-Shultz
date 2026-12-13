import { useContext } from 'react';
import { useParams } from 'react-router-dom';
import './CommentItem.css';
import { AuthContext } from '../context/authContext';
import { deleteComment, updateComment } from '../services/api';

const CommentItem = ({ comment }) => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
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
            <button onClick={updateComment} className="edit-button">
              Edit Post
            </button>
            <button onClick={deleteComment} className="delete-button">
              Delete Post
            </button>
          </div>
        )}
    </div>
  );
};

export default CommentItem;
