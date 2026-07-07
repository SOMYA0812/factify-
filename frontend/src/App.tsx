import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout    from './components/Layout';
import Landing   from './pages/Landing';
import Home      from './pages/Home';
import Verify    from './pages/Verify';
import Results   from './pages/Results';
import Dashboard from './pages/Dashboard';
import History   from './pages/History';
import Bookmarks from './pages/Bookmarks';
import Profile   from './pages/Profile';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Landing – no layout wrapper */}
          <Route path="/"        element={<Landing />} />

          {/* App pages – wrapped in Layout (sidebar + navbar) */}
          <Route element={<Layout />}>
            <Route path="/home"      element={<Home />}      />
            <Route path="/verify"    element={<Verify />}    />
            <Route path="/results"   element={<Results />}   />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/history"   element={<History />}   />
            <Route path="/bookmarks" element={<Bookmarks />} />
            <Route path="/profile"   element={<Profile />}   />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
