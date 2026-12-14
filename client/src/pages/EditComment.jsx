import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/authContext';
import { getCommentById, updateComment } from '../services/api';
import CommentForm from '../components/CommentForm';
import './EditComment.css';

const EditComment = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [comment, setComment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchComment = async () => {
      try {
        setLoading(true);
        const data = await getCommentById(id);

        // Verify user owns the post
        if (data.user?._id !== user.id) {
          setError("You don't have permission to edit this comment.");
          setLoading(false);
          return;
        }

        setComment(data);
        setError(null);
        setLoading(false);
      } catch (err) {
        setError('Failed to load comment. It may not exist or the server is down.');
        console.error(err);
        setLoading(false);
      }
    };

    fetchComment();
  }, [id, user]);

  const handleSubmit = async (body) => {
    try {
      setError(null);
      setSubmitting(true);

      await updateComment(id, body);

      // Navigate to the updated post
      navigate(-1);
    } catch (err) {
      const errorMsg =
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.msg ||
        'Failed to update comment. Please try again.';
      setError(errorMsg);
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  if (loading) {
    return <div className="container loading">Loading comment...</div>;
  }

  if (error && !comment) {
    return (
      <div className="container error">
        <p>{error}</p>
        <button onClick={() => navigate('/')} className="back-button">
          {'\u2190'} Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="edit-comment-page">
      <div className="container">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}
        <CommentForm
          mode="edit"
          initialData={comment}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          loading={submitting}
        />
      </div>
    </div>
  );
};

export default EditComment;
