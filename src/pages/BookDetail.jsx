import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

const BookDetail = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBookDetail = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `https://www.googleapis.com/books/v1/volumes/${id}`
        );

        if (!response.ok) {
          throw new Error("Book not found");
        }

        const data = await response.json();
        setBook(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
        <ErrorMessage
          message={error}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
        <ErrorMessage message="Book not found" />
      </div>
    );
  }

  const volumeInfo = book.volumeInfo || {};
  const imageLinks = volumeInfo.imageLinks || {};

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/"
          className="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 mb-6 transition-colors"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to Home
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden animate-fade-in">
          <div className="md:flex">
            {/* Book Cover */}
            <div className="md:w-1/3 p-8 flex items-center justify-center bg-gray-50 dark:bg-gray-700">
              <img
                src={
                  imageLinks.thumbnail ||
                  imageLinks.smallThumbnail ||
                  "https://via.placeholder.com/300x400/4F46E5/FFFFFF?text=No+Image"
                }
                alt={volumeInfo.title}
                className="w-64 h-80 object-cover rounded-lg shadow-lg"
              />
            </div>

            {/* Book Details */}
            <div className="md:w-2/3 p-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {volumeInfo.title}
              </h1>

              {volumeInfo.subtitle && (
                <h2 className="text-xl text-gray-600 dark:text-gray-300 mb-6">
                  {volumeInfo.subtitle}
                </h2>
              )}

              <div className="space-y-4 mb-6">
                {volumeInfo.authors && (
                  <div>
                    <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                      Authors:
                    </span>
                    <p className="text-lg text-gray-900 dark:text-white">
                      {volumeInfo.authors.join(", ")}
                    </p>
                  </div>
                )}

                {volumeInfo.publishedDate && (
                  <div>
                    <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                      Published:
                    </span>
                    <p className="text-lg text-gray-900 dark:text-white">
                      {new Date(volumeInfo.publishedDate).getFullYear()}
                    </p>
                  </div>
                )}

                {volumeInfo.categories && (
                  <div>
                    <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                      Categories:
                    </span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {volumeInfo.categories.map((category, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm"
                        >
                          {category}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {volumeInfo.averageRating && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                      Rating:
                    </span>
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className={`w-5 h-5 ${
                            star <= Math.floor(volumeInfo.averageRating)
                              ? "text-yellow-400"
                              : "text-gray-300 dark:text-gray-600"
                          }`}
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                      <span className="ml-2 text-gray-600 dark:text-gray-400">
                        {volumeInfo.averageRating} (
                        {volumeInfo.ratingsCount || 0} reviews)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {volumeInfo.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                    Description
                  </h3>
                  <div
                    className="text-gray-600 dark:text-gray-300 leading-relaxed prose dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{ __html: volumeInfo.description }}
                  />
                </div>
              )}

              {volumeInfo.previewLink && (
                <a
                  href={volumeInfo.previewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                  Preview Book
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetail;
