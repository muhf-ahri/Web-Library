import React, { useState, useMemo, useEffect } from "react";
import { useBooks } from "../hooks/useBooks";
import BookCard from "../components/BookCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import Pagination from "../components/Pagination";

const ITEMS_PER_PAGE = 12;

const NovelBooks = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [sortBy, setSortBy] = useState("relevance");
  const [filterGenre, setFilterGenre] = useState("all");

  // Search specifically for novels
  const { books, loading, error, totalItems } = useBooks(
    "novel",
    currentPage * ITEMS_PER_PAGE
  );

  // Reset to page 0 when component mounts
  useEffect(() => {
    setCurrentPage(0);
  }, []);

  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Filter books to show only novel-related ones
  const novelBooks = useMemo(() => {
    if (!books) return [];

    return books.filter((book) => {
      const categories = book.volumeInfo?.categories || [];
      const title = book.volumeInfo?.title?.toLowerCase() || "";
      const description = book.volumeInfo?.description?.toLowerCase() || "";

      // Filter for novel-related content
      const novelKeywords = [
        "novel",
        "fiction",
        "romance",
        "mystery",
        "thriller",
        "fantasy",
        "science fiction",
        "sci-fi",
        "historical fiction",
        "young adult",
        "ya",
        "contemporary",
        "literary fiction",
        "adventure",
        "crime",
        "detective",
        "horror",
        "paranormal",
        "dystopian",
        "classic",
        "bestseller",
        "saga",
        "series",
      ];

      const hasNovelCategory = categories.some(
        (cat) =>
          cat.toLowerCase().includes("fiction") ||
          cat.toLowerCase().includes("novel") ||
          cat.toLowerCase().includes("literature")
      );

      const hasNovelInTitle = novelKeywords.some((keyword) =>
        title.includes(keyword)
      );

      const hasNovelInDescription = novelKeywords.some((keyword) =>
        description.includes(keyword)
      );

      return hasNovelCategory || hasNovelInTitle || hasNovelInDescription;
    });
  }, [books]);

  const filteredAndSortedBooks = useMemo(() => {
    let filtered = novelBooks;

    // Additional genre filter
    if (filterGenre !== "all") {
      filtered = filtered.filter((book) =>
        book.volumeInfo?.categories?.some((category) =>
          category.toLowerCase().includes(filterGenre.toLowerCase())
        )
      );
    }

    // Sort books
    switch (sortBy) {
      case "newest":
        filtered = [...filtered].sort((a, b) => {
          const dateA = new Date(a.volumeInfo?.publishedDate || "0");
          const dateB = new Date(b.volumeInfo?.publishedDate || "0");
          return dateB - dateA;
        });
        break;
      case "rating":
        filtered = [...filtered].sort(
          (a, b) =>
            (b.volumeInfo?.averageRating || 0) -
            (a.volumeInfo?.averageRating || 0)
        );
        break;
      case "title":
        filtered = [...filtered].sort((a, b) =>
          (a.volumeInfo?.title || "").localeCompare(b.volumeInfo?.title || "")
        );
        break;
      default:
        // relevance - keep original order
        break;
    }

    return filtered;
  }, [novelBooks, sortBy, filterGenre]);

  const genres = useMemo(() => {
    if (!novelBooks) return ["all"];
    const allGenres = novelBooks.flatMap(
      (book) => book.volumeInfo?.categories || []
    );
    const uniqueGenres = [...new Set(allGenres)].filter(Boolean);
    return ["all", ...uniqueGenres].slice(0, 10);
  }, [novelBooks]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
        <ErrorMessage
          message={error}
          onRetry={() => {
            setCurrentPage(0);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 animate-fade-in">
            Novels &
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300">
              Fiction
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-4 text-purple-100">
            Immerse yourself in captivating stories and fictional worlds
          </p>
          <p className="text-lg text-pink-200">
            Romance, Mystery, Fantasy, Thriller, and more
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Novel Genres Info */}
        <div className="mb-6 p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-gray-800 dark:to-gray-800 rounded-xl border border-purple-200 dark:border-gray-700">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Explore Fiction Genres
            </h2>
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              {[
                "Romance",
                "Mystery",
                "Fantasy",
                "Science Fiction",
                "Thriller",
                "Historical Fiction",
              ].map((genre) => (
                <span
                  key={genre}
                  className="px-4 py-2 bg-white dark:bg-gray-700 border border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-300 rounded-full text-sm font-medium"
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Filters and Sort Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 mb-8">
          <div className="flex flex-wrap gap-4">
            {/* Sort Dropdown */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Sort by:
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
              >
                <option value="relevance">Relevance</option>
                <option value="newest">Newest</option>
                <option value="rating">Highest Rating</option>
                <option value="title">Title A-Z</option>
              </select>
            </div>

            {/* Genre Filter */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Genre:
              </label>
              <select
                value={filterGenre}
                onChange={(e) => setFilterGenre(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
              >
                <option value="all">All Genres</option>
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre === "all" ? "All Genres" : genre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
            {loading ? (
              "Loading..."
            ) : (
              <>
                Showing{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {filteredAndSortedBooks.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {novelBooks.length}
                </span>{" "}
                novels
              </>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading && <LoadingSpinner />}

        {/* Books Grid */}
        {!loading && filteredAndSortedBooks.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-6 mb-8">
              {filteredAndSortedBooks.map((book, index) => (
                <div
                  key={book.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <BookCard book={book} />
                </div>
              ))}
            </div>

            {/* Pagination - Only show if there are multiple pages */}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage + 1}
                totalPages={totalPages}
                onPageChange={(page) => handlePageChange(page - 1)}
              />
            )}
          </>
        )}

        {/* No Results State */}
        {!loading &&
          filteredAndSortedBooks.length === 0 &&
          novelBooks.length > 0 && (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto mb-4 text-gray-400">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-7.536 5.879a1 1 0 001.415 0 3 3 0 014.242 0 1 1 0 001.415-1.415 5 5 0 00-7.072 0 1 1 0 000 1.415z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No novels found in this genre
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Try changing your genre filter
              </p>
            </div>
          )}

        {/* Empty State - No novels at all */}
        {!loading && novelBooks.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 text-gray-400">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-7.536 5.879a1 1 0 001.415 0 3 3 0 014.242 0 1 1 0 001.415-1.415 5 5 0 00-7.072 0 1 1 0 000 1.415z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No novels found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              We couldn't find any novels at the moment
            </p>
          </div>
        )}
      </div>

      {/* Popular Genres Suggestions */}
      {!loading && novelBooks.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 text-center">
            Discover Popular Genres
          </h3>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              "romance",
              "mystery",
              "fantasy",
              "science fiction",
              "thriller",
              "historical fiction",
              "young adult",
              "horror",
              "contemporary",
              "literary fiction",
            ].map((genre) => (
              <button
                key={genre}
                onClick={() => {
                  // You can implement search for specific genres here
                  console.log("Search for:", genre);
                }}
                className="px-4 py-2 bg-white dark:bg-gray-800 border border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300 rounded-full hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors duration-200 capitalize text-sm"
              >
                {genre}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NovelBooks;
