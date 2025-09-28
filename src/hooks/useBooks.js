import { useState, useEffect } from 'react';

const API_URL = 'https://www.googleapis.com/books/v1/volumes';

export const useBooks = (query = 'programming', startIndex = 0) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    const fetchBooks = async () => {
      if (!query) return;
      
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `${API_URL}?q=${encodeURIComponent(query)}&startIndex=${startIndex}&maxResults=12&printType=books`
        );
        
        if (!response.ok) {
          throw new Error(`Failed to fetch books: ${response.status}`);
        }
        
        const data = await response.json();
        setBooks(data.items || []);
        setTotalItems(data.totalItems || 0);
      } catch (err) {
        setError(err.message);
        setBooks([]);
        setTotalItems(0);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [query, startIndex]);

  return { books, loading, error, totalItems };
};