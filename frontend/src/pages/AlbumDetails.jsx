import { useParams, Link } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { AlbumContext } from "../context/AlbumContext";
import { AuthContext } from "../context/AuthContext";

function AlbumDetails() {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);

  const { ratings, rateAlbum } = useContext(AlbumContext);
  const { user, token } = useContext(AuthContext);

  const [review, setReview] = useState("");
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    setIsNotFound(false);

    fetch(`/api/albums/${id}`)
      .then(res => {
        if (res.status === 404) {
          setIsNotFound(true);
          throw new Error('not found');
        }
        if (!res.ok) return Promise.reject();
        return res.json();
      })
      .then(data => {
        setAlbum(data.album);
      })
      .catch(() => {
        setAlbum(null);
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;

    fetch(`/api/reviews/album/${id}`)
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => {
        setReviews(data.reviews || []);
      })
      .catch(() => {
        const saved = JSON.parse(localStorage.getItem(`reviews-${id}`)) || [];
        setReviews(saved);
      });
  }, [id]);

  const addReview = async () => {
    if (!user) return alert("Авторизуйтесь");
    if (!review.trim()) return alert("Напишите отзыв");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ albumId: Number(id), text: review.trim() }),
      });

      const data = await response.json();
      if (!response.ok) {
        return alert(data.error || "Не удалось отправить отзыв");
      }

      const newReview = data.review;
      setReviews(prev => [newReview, ...prev]);
      setReview("");
    } catch (error) {
      console.error(error);
      alert("Ошибка при отправке отзыва");
    }
  };

  if (isLoading) {
    return (
      <main className="content-container">
        <div className="album-not-found">
          <h2>Загрузка альбома...</h2>
        </div>
      </main>
    );
  }

  if (isLoading) {
    return (
      <main className="content-container">
        <div className="album-not-found">
          <h2>Загрузка альбома...</h2>
        </div>
      </main>
    );
  }

  if (isNotFound || !album) {
    return (
      <main className="content-container">
        <div className="album-not-found">
          <h2>😔 Альбом не найден</h2>
          <Link to="/albums" className="btn">Вернуться к альбомам</Link>
        </div>
      </main>
    );
  }

  const currentRating = ratings[album.id] || 0;

  return (
    <main className="content-container album-details-page">
      <Link to="/albums" className="back-link">← Назад к альбомам</Link>

      <div className="album-details-container">
        {/* Левая часть - информация об альбоме */}
        <div className="album-details-left">
          <div className="album-cover-section">
            <img src={album.image} alt={album.title} className="album-cover" />
            <div className="album-info-main">
              <p className="album-label">Альбом</p>
              <h1 className="album-title">{album.title}</h1>
              <h2 className="album-artist">{album.artist}</h2>
              <div className="album-meta">
                <span className="meta-item">📅 <strong>{album.year}</strong></span>
                <span className="meta-item">🎵 <strong>{album.genre}</strong></span>
                <span className="meta-item">🎼 <strong>{album.tracks.length} треков</strong></span>
              </div>
            </div>
          </div>

          {/* Рейтинг */}
          <div className="album-rating-card">
            <div className="rating-header">
              <h3>⭐ Оцените альбом</h3>
              {currentRating > 0 && <span className="rating-badge">Ваша оценка: {currentRating}/5</span>}
            </div>
            <div className="rating-stars">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  onClick={() => rateAlbum(album.id, n)}
                  className={`star-btn ${currentRating >= n ? 'active' : ''}`}
                  title={`Оценить на ${n}`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          {/* Треклист */}
          <div className="album-tracklist-card">
            <h3>🎵 Треклист ({album.tracks.length} треков)</h3>
            <ul className="tracklist">
              {album.tracks.map((track, i) => (
                <li key={i} className="track-item">
                  <span className="track-number">{String(i + 1).padStart(2, '0')}</span>
                  <span className="track-name">{track.name}</span>
                  <span className="track-duration">{track.duration}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Правая часть - отзывы */}
        <div className="album-details-right">
          {/* Форма отзыва */}
          {user ? (
            <div className="review-form-container">
              <h3>💬 Оставить отзыв</h3>
              <div className="review-input-wrapper">
                <textarea
                  className="review-textarea"
                  value={review}
                  onChange={e => setReview(e.target.value)}
                  placeholder="Поделитесь вашим впечатлением об этом альбоме..."
                  rows="5"
                />
                <button onClick={addReview} className="btn btn-primary btn-submit">
                  Отправить отзыв
                </button>
              </div>
            </div>
          ) : (
            <div className="auth-prompt">
              <p>🔐 <strong>Авторизуйтесь</strong></p>
              <p>Чтобы оставлять отзывы и оценки</p>
              <Link to="/login" className="btn btn-small">Войти</Link>
            </div>
          )}

          {/* Список отзывов */}
          <div className="reviews-container">
            <h3>📝 Отзывы читателей ({reviews.length})</h3>

            {reviews.length > 0 ? (
              <div className="reviews-list">
                {reviews.map((r, i) => (
                  <div key={i} className="review-item">
                    <div className="review-header">
                      <span className="review-email">{r.userEmail || r.email}</span>
                      <span className="review-date">
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : r.date}
                      </span>
                    </div>
                    <p className="review-text">"{r.text}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-reviews">
                <p>Еще нет отзывов. Будьте первым!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default AlbumDetails;
