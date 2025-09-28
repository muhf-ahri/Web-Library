import React from "react";
import { Link } from "react-router-dom";

const BookCard = ({ book }) => {
  const volumeInfo = book.volumeInfo || {};
  const imageLinks = volumeInfo.imageLinks || {};

  const thumbnail = imageLinks.thumbnail || imageLinks.smallThumbnail;
  const title = volumeInfo.title || "No Title";
  const authors = volumeInfo.authors || ["Unknown Author"];
  const publishedDate = volumeInfo.publishedDate || "Unknown";
  const averageRating = volumeInfo.averageRating || 0;
  const ratingsCount = volumeInfo.ratingsCount || 0;

  // Function to improve thumbnail quality
  const getBetterThumbnail = (url) => {
    if (!url) return null;
    return url
      .replace("zoom=1", "zoom=2")
      .replace("&edge=curl", "")
      .replace("http://", "https://")
      .replace("=1&", "=2&");
  };

  const betterThumbnail = getBetterThumbnail(thumbnail);

  return (
    <Link
      to={`/book/${book.id}`}
      className="group bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:scale-105 animate-fade-in flex flex-col h-full w-full max-w-[200px] mx-auto"
    >
      {/* Image Container - Ukuran optimal */}
      <div className="relative overflow-hidden bg-gray-100 dark:bg-gray-700 flex items-center justify-center p-4 aspect-[3/4] min-h-[240px]">
        <img
          src={
            betterThumbnail ||
            "https://via.placeholder.com/150x200/4F46E5/FFFFFF?text=No+Image"
          }
          alt={title}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 max-w-[120px] max-h-[160px]"
          onError={(e) => {
            e.target.src =
              "https://via.placeholder.com/120x160/4F46E5/FFFFFF?text=No+Image";
          }}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-5 transition-all duration-300" />
      </div>

      {/* Content Container */}
      <div className="p-3 flex-1 flex flex-col min-h-[120px]">
        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-2 text-sm leading-tight">
          {title}
        </h3>

        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 line-clamp-1">
          by {authors.join(", ")}
        </p>

        {/* Rating dan Tahun */}
        <div className="flex items-center justify-between mb-3 mt-auto">
          <div className="flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className={`w-3 h-3 ${
                  star <= Math.floor(averageRating)
                    ? "text-yellow-400"
                    : "text-gray-300 dark:text-gray-600"
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
            {ratingsCount > 0 && (
              <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                ({ratingsCount})
              </span>
            )}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            {publishedDate.split("-")[0]}
          </span>
        </div>

        {/* Category dan CTA */}
        <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-700">
          <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full line-clamp-1 max-w-[70%]">
            {volumeInfo.categories?.[0]?.split("/")[0]?.split("&")[0] ||
              "General"}
          </span>
          <span className="text-blue-600 dark:text-blue-400 text-xs font-medium group-hover:underline whitespace-nowrap">
            View →
          </span>
        </div>
      </div>
    </Link>
  );
};

export default BookCard;
