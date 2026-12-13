import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createComment } from '../services/api';
import CommentForm from '../components/CommentForm';
import './CreateComment.css';

const CreateComment = (postId) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (body) => {
    try {
      setError(null);
      setLoading(true);

      const newComment = await createComment(body, postId);

      // Navigate to the new comment
      navigate(`/posts/${postId}`);
    } catch (err) {
      const errorMsg =
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.msg ||
        'Failed to create comment. Please try again.';
      setError(errorMsg);
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(`/posts/${postId}`);
  };

  return (
    <div className="create-comment-page">
      <div className="container">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        <CommentForm
          mode="create"
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default CreateComment;
