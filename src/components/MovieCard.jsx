function MovieCard({ movie }) {
  return (
    <div style={{
      border: "1px solid #ccc",
      padding: "10px",
      borderRadius: "10px",
      width: "250px"
    }}>
      <h3>{movie.title}</h3>
      <p>{movie.genreTitle}</p>
      <p>{movie.countryTitle}</p>
    </div>
  );
}

export default MovieCard;