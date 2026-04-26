import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Layout from './Components/Layout';
import Dashboard from './Pages/Dashboard';
import Books from './Pages/Books';
import Journals from './Pages/Journals';
import Articles from './Pages/Articles';
import LoginPage from './Pages/LoginPage';
import PublicSearch from './Pages/PublicSearch';

function App() {
  const location = useLocation();

  // Check if current path is login
  const isLoginPage = location.pathname === '/login';

  return (
    <>
      {isLoginPage ? (
        /* 1. Public Pages: No Sidebar/Navbar */
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/search" element={<PublicSearch />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      ) : location.pathname === '/search' ? (
        /* 2. Public Search (External Access) */
        <Routes>
          <Route path="/search" element={<PublicSearch />} />
          <Route path="*" element={<Navigate to="/search" />} />
        </Routes>
      ) : (
        /* 3. Protected pages: Show Sidebar/Navbar via Layout */
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/books" element={<Books />} />
            <Route path="/journals" element={<Journals />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
      )}
    </>
  );
}

export default App;