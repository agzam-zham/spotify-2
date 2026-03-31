import { useState, useEffect } from "react";
import AlbumCard from "../components/AlbumCard";

export default function Albums() {
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [sortBy, setSortBy] = useState("title");
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    fetch('/api/albums')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => setAlbums(data.albums || []))
      .catch(() => setAlbums([]));
  }, []);

  const genres = ["all", ...new Set(albums.map(a => a.genre))];

  let filtered = albums.filter(album => {
    const matchesSearch = album.title.toLowerCase().includes(search.toLowerCase()) ||
                         album.artist.toLowerCase().includes(search.toLowerCase());
    const matchesGenre = selectedGenre === "all" || album.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  // Сортировка
  filtered = [...filtered].sort((a, b) => {
    if (sortBy === "title") return a.title.localeCompare(b.title);
    if (sortBy === "artist") return a.artist.localeCompare(b.artist);
    if (sortBy === "year") return b.year - a.year;
    return 0;
  });

  return (
    <main className="content-container albums-page">
      <div className="albums-header">
        <h1>Все альбомы</h1>
        <p className="albums-subtitle">Откройте для себя новую музыку</p>
      </div>

      <div className="albums-controls">
        <div className="search-wrapper">
          <input
            className="albums-search"
            placeholder="🔍 Поиск по названию или артисту..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters-wrapper">
          <div className="filter-group">
            <label>Жанр:</label>
            <select 
              className="filter-select"
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
            >
              {genres.map(genre => (
                <option key={genre} value={genre}>
                  {genre === "all" ? "Все жанры" : genre}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label>Сортировка:</label>
            <select 
              className="filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="title">По названию</option>
              <option value="artist">По артисту</option>
              <option value="year">По году (новые)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="albums-stats">
        <p>Найдeno <span className="stats-number">{filtered.length}</span> альбомов</p>
      </div>

      {filtered.length > 0 ? (
        <div className="albums-grid">
          {filtered.map(album => (
            <AlbumCard key={album.id} album={album} />
          ))}
        </div>
      ) : (
        <div className="no-results">
          <p className="no-results-text">😔 Альбомы не найдены</p>
          <p className="no-results-hint">Попробуйте изменить критерии поиска</p>
        </div>
      )}
    </main>
  );
}

