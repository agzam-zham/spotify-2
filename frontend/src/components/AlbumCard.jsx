import { Link } from "react-router-dom";

function AlbumCard({ album }) {
  return (
    <div className="card">
      <img src={album.image} alt={album.title} loading="lazy" />
      <h3>{album.title}</h3>
      <p>{album.artist}</p>
      <Link to={`/albums/${album.id}`}>Подробнее</Link>
    </div>
  );
}

export default AlbumCard;
