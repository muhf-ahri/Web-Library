import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useBooks } from "../hooks/useBooks";
import BookCard from "../components/BookCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import Pagination from "../components/Pagination";

const ITEMS_PER_PAGE = 12;

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlSearchQuery = searchParams.get("search") || "programming";

  const [currentQuery, setCurrentQuery] = useState(urlSearchQuery);
  const [currentPage, setCurrentPage] = useState(0);
  const [sortBy, setSortBy] = useState("relevance");
  const [filterCategory, setFilterCategory] = useState("all");

  const { books, loading, error, totalItems } = useBooks(
    currentQuery,
    currentPage * ITEMS_PER_PAGE
  );

  // Sync with URL parameters
  useEffect(() => {
    const searchFromUrl = searchParams.get("search");
    if (searchFromUrl && searchFromUrl !== currentQuery) {
      setCurrentQuery(searchFromUrl);
      setCurrentPage(0);
    }
  }, [searchParams, currentQuery]);

  // Reset to page 0 when search query changes
  useEffect(() => {
    setCurrentPage(0);
  }, [currentQuery]);

  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleClearSearch = () => {
    setCurrentQuery("programming");
    setSearchParams({});
  };

  const filteredAndSortedBooks = useMemo(() => {
    let filtered = books || [];

    // Filter by category
    if (filterCategory !== "all") {
      filtered = filtered.filter((book) =>
        book.volumeInfo?.categories?.some((category) =>
          category.toLowerCase().includes(filterCategory.toLowerCase())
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
  }, [books, sortBy, filterCategory]);

  const categories = useMemo(() => {
    if (!books) return ["all"];
    const allCategories = books.flatMap(
      (book) => book.volumeInfo?.categories || []
    );
    const uniqueCategories = [...new Set(allCategories)].filter(Boolean);
    return ["all", ...uniqueCategories].slice(0, 15);
  }, [books]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
        <ErrorMessage
          message={error}
          onRetry={() => {
            setCurrentQuery(currentQuery);
            setCurrentPage(0);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
      {/* Hero Section - Simplified without search bar */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 animate-fade-in">
            Discover Your Next
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300">
              Favorite Book
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-4 text-blue-100">
            Explore thousands of books across all genres
          </p>
          <p className="text-lg text-blue-200">
            Use the search bar above to find your next read
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Results Info */}
        {currentQuery !== "programming" && (
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-100">
                  Search Results for: "{currentQuery}"
                </h2>
                {!loading && (
                  <p className="text-blue-700 dark:text-blue-300 text-sm mt-1">
                    Found {totalItems} books
                  </p>
                )}
              </div>
              <button
                onClick={handleClearSearch}
                className="px-4 py-2 text-sm bg-white dark:bg-gray-800 border border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
              >
                Clear Search
              </button>
            </div>
          </div>
        )}

        {/* Welcome Message for Default Search */}
        {currentQuery === "programming" && !loading && (
          <div className="mb-6 p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-gray-800 dark:to-gray-800 rounded-xl border border-green-200 dark:border-gray-700">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Welcome to Modern Library
              </h2>
              <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Discover amazing programming books. Use the search bar in the
                navigation to explore more books, authors, and categories.
              </p>
            </div>
          </div>
        )}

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
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              >
                <option value="relevance">Relevance</option>
                <option value="newest">Newest</option>
                <option value="rating">Highest Rating</option>
                <option value="title">Title A-Z</option>
              </select>
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Category:
              </label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              >
                <option value="all">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "all" ? "All Categories" : category}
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
                  {totalItems}
                </span>{" "}
                books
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
          books.length > 0 && (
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
                No books found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Try changing your filters or search for different keywords
              </p>
            </div>
          )}

        {/* Empty State - No books at all */}
        {!loading && books.length === 0 && currentQuery && (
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
              No books found for "{currentQuery}"
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Try searching for something else in the navigation bar
            </p>
            <button
              onClick={handleClearSearch}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200 font-medium"
            >
              Show Programming Books
            </button>
          </div>
        )}
      </div>

      {/* Popular Search Suggestions */}
      {!loading && currentQuery === "programming" && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 text-center">
            Try Searching For
          </h3>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              "javascript",
              "python",
              "react",
              "web development",
              "data science",
              "machine learning",
              "design",
              "business",
            ].map((term) => (
              <button
                key={term}
                onClick={() => {
                  setCurrentQuery(term);
                  setSearchParams({ search: term });
                }}
                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 capitalize"
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
