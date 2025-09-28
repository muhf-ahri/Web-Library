import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import EducationBooks from './pages/EducationBooks';
import NovelBooks from './pages/NovelBooks';
import MangaBooks from './pages/MangaBooks';
import BookDetail from './pages/BookDetail';
import NotFound from './pages/NotFound';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
          <Navbar />
          <main className="min-h-screen">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/education" element={<EducationBooks />} />
              <Route path="/novel" element={<NovelBooks />} />
              <Route path="/manga" element={<MangaBooks />} />
              <Route path="/book/:id" element={<BookDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;