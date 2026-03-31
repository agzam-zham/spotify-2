import { Link } from "react-router-dom";
import { useContext, useState, useEffect } from "react";
import { AlbumContext } from "../context/AlbumContext";

export default function Home() {
  const { ratings } = useContext(AlbumContext);
  const [reviews, setReviews] = useState([]);
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    fetch('/api/albums')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => {
        setAlbums(data.albums || []);
      })
      .catch(() => {
        setAlbums([]);
      });
  }, []);

  useEffect(() => {
    fetch('/api/reviews/recent?limit=6')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => {
        setReviews(data.reviews || []);
      })
      .catch(() => {
        setReviews([]);
      });
  }, []);

  // Отсортировать альбомы по рейтингу
  const topAlbums = [...albums].sort((a, b) => (ratings[b.id] || 0) - (ratings[a.id] || 0));

  // Жанры для фильтрации
  const genres = [...new Set(albums.map(a => a.genre))];

  return (
    <main className="home-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="sidebar-title">Моя медиатека</h2>
        <div className="sidebar-list">
          <span className="sidebar-fav">Любимые треки</span>
          {albums.slice(0, 7).map(album => (
            <span key={album.id} className="sidebar-album">{album.title}</span>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Верхний блок с табами */}
        <div className="tab-bar">
          <div className="tab-btns">
            <button className="tab-btn tab-btn-active">Все</button>
            <button className="tab-btn">Музыка</button>
          </div>
          <div className="album-scroll">
            {albums.slice(0, 10).map(album => (
              <div key={album.id} className="album-scroll-item">
                {album.image && <img src={album.image} alt={album.title} className="album-scroll-img" />}
                {album.title}
              </div>
            ))}
          </div>
        </div>

        {/* Специально для тебя */}
        <div className="for-you-block">
          <h2 className="for-you-title">🎵 Специально для тебя</h2>
          <div className="for-you-container">
            {/* Левый блок - главный альбом */}
            {topAlbums[0] && (
              <Link to={`/albums/${topAlbums[0].id}`} className="for-you-featured">
                <div className="for-you-featured-img">
                  <img src={topAlbums[0].image} alt={topAlbums[0].title} />
                  <div className="for-you-featured-badge">Топ сейчас</div>
                </div>
                <div className="for-you-featured-info">
                  <p className="for-you-featured-artist">{topAlbums[0].artist}</p>
                  <h3 className="for-you-featured-title">{topAlbums[0].title}</h3>
                  <div className="for-you-featured-meta">
                    <span>{topAlbums[0].year}</span>
                    <span>•</span>
                    <span>{topAlbums[0].genre}</span>
                  </div>
                  <span className="for-you-featured-btn">▶ Слушать</span>
                </div>
              </Link>
            )}

            {/* Правый блок - сетка альбомов */}
            <div className="for-you-grid">
              {topAlbums.slice(1, 7).map(album => (
                <Link to={`/albums/${album.id}`} key={album.id} className="for-you-grid-item">
                  <div className="for-you-grid-img">
                    <img src={album.image} alt={album.title} />
                    <div className="for-you-grid-overlay">
                      <span className="for-you-grid-play">▶</span>
                    </div>
                  </div>
                  <div className="for-you-grid-text">
                    <div className="for-you-grid-title">{album.title}</div>
                    <div className="for-you-grid-artist">{album.artist}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Популярные жанры */}
        <section className="genres-section">
          <h2 className="genres-title">🎸 Популярные жанры</h2>
          <div className="genres-grid">
            {genres.map(genre => (
              <Link to="/albums" key={genre} className="genre-card">
                <span>{genre}</span>
                <span className="genre-count">{albums.filter(a => a.genre === genre).length}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Последние рецензии */}
        {reviews.length > 0 && (
          <section className="reviews-section">
            <h2 className="reviews-title">💬 Последние рецензии</h2>
            <div className="reviews-grid">
              {reviews.map((review, i) => (
                <Link to={`/albums/${review.albumId}`} key={i} className="review-card">
                  <p className="review-album">📀 {albums.find(a => a.id === review.albumId)?.title || 'Альбом'}</p>
                  <p className="review-author">от {review.userEmail || review.email || 'Гость'}</p>
                  <p className="review-text">"{review.text}"</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* CTA блок */}
        <section className="cta-section">
          <h2 className="cta-title">Готовы открыть новую музыку?</h2>
          <p className="cta-desc">Присоединяйтесь к нашему сообществу музыкальных фанатов</p>
          <div className="cta-btns">
            <Link to="/albums" className="btn">Смотреть альбомы</Link>
            <Link to="/register" className="btn btn-outline">Зарегистрироваться</Link>
          </div>
        </section>
      </div>

      {/* Right Block */}
      <aside className="right-block">
        <h2 className="right-title">Альбом дня</h2>
        <div className="right-album-card">
          <img src={topAlbums[0]?.image} alt={topAlbums[0]?.title} className="right-album-img" />
          <div className="right-album-title">{topAlbums[0]?.title}</div>
          <div className="right-album-artist">{topAlbums[0]?.artist}</div>
          <button className="btn right-album-btn">Слушать</button>
        </div>
      </aside>
    </main>
  );
}