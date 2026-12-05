import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Search } from "lucide-react";
import Navbar from "../components/Navbar";

const FreeClassicsPage = () => {
	const [query, setQuery] = useState("");
	const [films, setFilms] = useState([]);
	const [selectedFilm, setSelectedFilm] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const fetchFilms = useCallback(async (searchQuery = "") => {
		setLoading(true);
		setError("");
		try {
			const response = await axios.get("/api/v1/free-classics", {
				params: searchQuery ? { query: searchQuery } : {},
			});
			setFilms(response.data.films);
			setSelectedFilm(null);
		} catch (requestError) {
			setError(requestError.response?.data?.message || "Could not load free classics. Please try again.");
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchFilms();
	}, [fetchFilms]);

	const handleSearch = (event) => {
		event.preventDefault();
		fetchFilms(query.trim());
	};

	return (
		<main className='min-h-screen bg-black text-white'>
			<Navbar />
			<section className='container mx-auto px-4 py-8'>
				<div className='mx-auto mb-8 max-w-4xl text-center'>
					<h1 className='mb-3 text-4xl font-bold md:text-5xl'>Free Classics</h1>
					<p className='text-gray-300'>Browse public-domain films hosted by the Internet Archive.</p>
				</div>

				<form className='mx-auto mb-8 flex max-w-2xl gap-2' onSubmit={handleSearch}>
					<input
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder='Search classic film titles'
						aria-label='Search classic film titles'
						className='w-full rounded bg-gray-800 p-3 text-white'
					/>
					<button className='rounded bg-[#01b4e4] px-4 hover:bg-[#0d253f]' aria-label='Search'>
						<Search className='size-6' />
					</button>
				</form>

				{selectedFilm && (
					<section className='mx-auto mb-10 max-w-5xl' aria-label={`Playing ${selectedFilm.title}`}>
						<h2 className='mb-3 text-2xl font-semibold'>{selectedFilm.title}</h2>
						<video key={selectedFilm.videoUrl} className='aspect-video w-full rounded-lg bg-black' controls playsInline src={selectedFilm.videoUrl}>
							Your browser does not support HTML video.
						</video>
						<p className='mt-3 text-sm text-gray-300'>
							Rights and license are supplied with this Internet Archive item. Check the item page before reuse. {" "}
							<a className='text-[#01b4e4] underline' href={selectedFilm.licenseUrl} target='_blank' rel='noreferrer'>
								View license
							</a>{" "}
							·{" "}
							<a className='text-[#01b4e4] underline' href={selectedFilm.archiveUrl} target='_blank' rel='noreferrer'>
								Internet Archive item
							</a>
						</p>
					</section>
				)}

				{loading && <p className='py-12 text-center text-gray-300'>Loading public-domain films…</p>}
				{error && <p className='py-12 text-center text-[#01b4e4]'>{error}</p>}
				{!loading && !error && films.length === 0 && <p className='py-12 text-center text-gray-300'>No playable public-domain films found.</p>}

				<div className='grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3'>
					{films.map((film) => (
						<article key={film.identifier} className='rounded-lg bg-gray-900 p-5'>
							<h2 className='text-xl font-semibold'>{film.title}</h2>
							{film.year && <p className='mt-1 text-sm text-gray-400'>{film.year}</p>}
							{film.description && <p className='mt-3 line-clamp-3 text-sm text-gray-300'>{film.description}</p>}
							<div className='mt-4 flex items-center gap-4'>
								<button
									type='button'
									className='rounded bg-[#01b4e4] px-4 py-2 font-medium text-black hover:bg-[#90cea1]'
									onClick={() => {
										setSelectedFilm(film);
										window.scrollTo({ top: 0, behavior: "smooth" });
									}}
								>
									Play film
								</button>
								<a className='text-sm text-[#01b4e4] underline' href={film.archiveUrl} target='_blank' rel='noreferrer'>
									Source and rights
								</a>
							</div>
						</article>
					))}
				</div>
			</section>
		</main>
	);
};

export default FreeClassicsPage;
