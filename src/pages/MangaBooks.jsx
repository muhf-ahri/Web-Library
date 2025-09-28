import React, { useState, useMemo, useEffect } from 'react';
import { useBooks } from '../hooks/useBooks';
import BookCard from '../components/BookCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Pagination from '../components/Pagination';

const ITEMS_PER_PAGE = 12;

const MangaBooks = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [sortBy, setSortBy] = useState('relevance');
  const [filterGenre, setFilterGenre] = useState('all');

  // Search specifically for manga
  const { books, loading, error, totalItems } = useBooks('manga', currentPage * ITEMS_PER_PAGE);

  // Reset to page 0 when component mounts
  useEffect(() => {
    setCurrentPage(0);
  }, []);

  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter books to show only manga-related ones
  const mangaBooks = useMemo(() => {
    if (!books || !Array.isArray(books)) return [];
    
    console.log('Total books from API:', books.length);

    if (books.length === 0) return [];

    const filteredManga = books.filter(book => {
      const categories = book.volumeInfo?.categories || [];
      const title = book.volumeInfo?.title?.toLowerCase() || '';
      const description = book.volumeInfo?.description?.toLowerCase() || '';
      const publisher = book.volumeInfo?.publisher?.toLowerCase() || '';
      
      // Manga keywords for filtering
      const mangaKeywords = [
        'manga', 'comic', 'graphic novel', 'anime', 'japanese',
        'shonen', 'shoujo', 'seinen', 'josei', 'one piece',
        'naruto', 'attack on titan', 'demon slayer', 'my hero academia',
        'dragon ball', 'death note', 'tokyo ghoul', 'berserk',
        'vagabond', 'one punch man', 'hunter x hunter', 'bleach',
        'fullmetal alchemist', 'fairy tail', 'black clover', 'jujutsu kaisen'
      ];

      // Check categories
      const hasMangaCategory = categories.some(cat => {
        const categoryLower = cat.toLowerCase();
        return categoryLower.includes('manga') || 
               categoryLower.includes('comic') ||
               categoryLower.includes('graphic') ||
               categoryLower.includes('anime');
      });
      
      // Check title
      const hasMangaInTitle = mangaKeywords.some(keyword => 
        title.includes(keyword)
      );
      
      // Check description
      const hasMangaInDescription = mangaKeywords.some(keyword => 
        description.includes(keyword)
      );

      // Check publisher (manga publishers)
      const isMangaPublisher = publisher.includes('viz') || 
                              publisher.includes('shonen') ||
                              publisher.includes('kodansha') ||
                              publisher.includes('square enix');

      return hasMangaCategory || hasMangaInTitle || hasMangaInDescription || isMangaPublisher;
    });

    console.log('Filtered manga:', filteredManga.length);

    // If no manga found after filtering, return first few books as fallback
    if (filteredManga.length === 0 && books.length > 0) {
      console.log('No manga found, showing first 12 books as fallback');
      return books.slice(0, 12);
    }

    return filteredManga;
  }, [books]);

  const filteredAndSortedBooks = useMemo(() => {
    let filtered = mangaBooks;

    // Additional genre filter
    if (filterGenre !== 'all') {
      filtered = filtered.filter(book => 
        book.volumeInfo?.categories?.some(category => 
          category.toLowerCase().includes(filterGenre.toLowerCase())
        )
      );
    }

    // Sort books
    switch (sortBy) {
      case 'newest':
        filtered = [...filtered].sort((a, b) => {
          const dateA = new Date(a.volumeInfo?.publishedDate || '0');
          const dateB = new Date(b.volumeInfo?.publishedDate || '0');
          return dateB - dateA;
        });
        break;
      case 'rating':
        filtered = [...filtered].sort((a, b) => 
          (b.volumeInfo?.averageRating || 0) - (a.volumeInfo?.averageRating || 0)
        );
        break;
      case 'title':
        filtered = [...filtered].sort((a, b) => 
          (a.volumeInfo?.title || '').localeCompare(b.volumeInfo?.title || '')
        );
        break;
      default:
        // relevance - keep original order
        break;
    }

    return filtered;
  }, [mangaBooks, sortBy, filterGenre]);

  const genres = useMemo(() => {
    if (!mangaBooks || mangaBooks.length === 0) return ['all'];
    
    const allGenres = mangaBooks.flatMap(book => 
      book.volumeInfo?.categories || []
    ).filter(Boolean);
    
    const uniqueGenres = [...new Set(allGenres)];
    return ['all', ...uniqueGenres].slice(0, 10);
  }, [mangaBooks]);

  // Debug information
  useEffect(() => {
    console.log('Current state:', {
      loading,
      error,
      totalItems,
      booksCount: books?.length || 0,
      mangaBooksCount: mangaBooks.length,
      filteredBooksCount: filteredAndSortedBooks.length
    });
  }, [loading, error, totalItems, books, mangaBooks, filteredAndSortedBooks]);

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
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 animate-fade-in">
            Manga & 
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-red-300">
              Comics
            </span>
          </h1>
          <p className="text-xl md:text-2xl mb-4 text-red-100">
            Discover Japanese comics and graphic novels
          </p>
          <p className="text-lg text-orange-200">
            Shonen, Shojo, Seinen, Action, Romance, and more
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Manga Genres Info */}
        <div className="mb-6 p-6 bg-gradient-to-r from-red-50 to-orange-50 dark:from-gray-800 dark:to-gray-800 rounded-xl border border-red-200 dark:border-gray-700">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Explore Manga Genres
            </h2>
            <div className="flex flex-wrap justify-center gap-3 mt-4">
              {['Shonen', 'Shojo', 'Seinen', 'Josei', 'Action', 'Romance'].map((genre) => (
                <span
                  key={genre}
                  className="px-4 py-2 bg-white dark:bg-gray-700 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 rounded-full text-sm font-medium"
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
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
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
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
              >
                <option value="all">All Genres</option>
                {genres.map(genre => (
                  <option key={genre} value={genre}>
                    {genre === 'all' ? 'All Genres' : genre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Count */}
          <div className="text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700">
            {loading ? (
              'Loading...'
            ) : (
              <>
                Showing <span className="font-semibold text-gray-900 dark:text-white">{filteredAndSortedBooks.length}</span> of{' '}
                <span className="font-semibold text-gray-900 dark:text-white">{mangaBooks.length}</span> manga
                {totalItems > 0 && (
                  <span> (from <span className="font-semibold">{totalItems}</span> total results)</span>
                )}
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
        {!loading && filteredAndSortedBooks.length === 0 && mangaBooks.length > 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 text-gray-400">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-7.536 5.879a1 1 0 001.415 0 3 3 0 014.242 0 1 1 0 001.415-1.415 5 5 0 00-7.072 0 1 1 0 000 1.415z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No manga found in this genre
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try changing your genre filter or search criteria
            </p>
          </div>
        )}

        {/* Empty State - No manga at all */}
        {!loading && mangaBooks.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 text-gray-400">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 100-2 1 1 0 000 2zm7-1a1 1 0 11-2 0 1 1 0 012 0zm-7.536 5.879a1 1 0 001.415 0 3 3 0 014.242 0 1 1 0 001.415-1.415 5 5 0 00-7.072 0 1 1 0 000 1.415z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No manga found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              We couldn't find any manga at the moment. Please try again later.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        )}
      </div>

      {/* Popular Manga Suggestions */}
      {!loading && mangaBooks.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 text-center">
            Popular Manga Series
          </h3>
          <div className="flex flex-wrap justify-center gap-3">
            {['one piece', 'naruto', 'attack on titan', 'demon slayer', 'my hero academia', 'death note', 'tokyo ghoul', 'berserk', 'jujutsu kaisen', 'chainsaw man'].map((series) => (
              <button
                key={series}
                onClick={() => {
                  // You can implement search for specific series here
                  console.log('Search for:', series);
                }}
                className="px-4 py-2 bg-white dark:bg-gray-800 border border-red-300 dark:border-red-700 text-red-700 dark:text-red-300 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200 capitalize text-sm"
              >
                {series}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MangaBooks;