import React, { useState } from "react";
import "./Home.css";

interface Movie {
  id: number;
  title: string;
  year: number;
  genre: string;
  image: string;
}

const movies: Movie[] = [
  {
    id: 1,
    title: "Interstellar",
    year: 2014,
    genre: "Ciencia ficción",
    image: "https://image.tmdb.org/t/p/w500/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg",
  },
  {
    id: 2,
    title: "Inception",
    year: 2010,
    genre: "Acción",
    image: "https://image.tmdb.org/t/p/w500/edv5CZvWj09upOsy2Y6IwDhK8bt.jpg",
  },
  {
    id: 3,
    title: "The Dark Knight",
    year: 2008,
    genre: "Acción",
    image: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
  },
  {
    id: 4,
    title: "Avatar",
    year: 2009,
    genre: "Aventura",
    image: "https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg",
  },
];

const Home: React.FC = () => {
  const [myList, setMyList] = useState<Movie[]>([]);

  const addToList = (movie: Movie) => {
    if (!myList.find((m) => m.id === movie.id)) {
      setMyList([...myList, movie]);
    }
  };

  return (
    <div className="home">
      <header className="header">
        <h1>Peliculas</h1>
      </header>

      <main className="content">
        {movies.map((movie) => {
          const isAdded = myList.some((m) => m.id === movie.id);

          return (
            <div key={movie.id} className="card">
              <img src={movie.image} alt={movie.title} />
              <div className="card-info">
                <h3>{movie.title}</h3>
                <p>{movie.year} • {movie.genre}</p>

                <button
                  className={`btn ${isAdded ? "added" : ""}`}
                  onClick={() => addToList(movie)}
                  disabled={isAdded}
                >
                  {isAdded ? "✔ Agregado" : "+ Mi Lista"}
                </button>
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
};

export default Home;