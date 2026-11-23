import { Link } from 'react-router-dom';
import './CommentItem.css';

const CommentItem = ({ comment }) => {
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="comment-card">
      <Link to={`/comments/${comment._id}`} commentName="comment-card-link">
        <h2>{post.title}</h2>
        <div className="comment-meta">
          <span className="comment-author">By {comment.user?.name || 'Unknown'}</span>
          <span className="comment-date">{formatDate(comment.createDate)}</span>
        </div>
        <p className="comment-preview">
          {comment.body}
        </p>
      </Link>
    </div>
  );
};

export default CommentItem;
