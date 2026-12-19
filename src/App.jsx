import { HashRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';
import CreateGroup from './pages/CreateGroup';
import JoinGroup from './pages/JoinGroup';
import GroupDetails from './pages/GroupDetails';
import SecretSanta from './pages/SecretSanta';
import Wishlist from './pages/Wishlist';
import PartyHub from './pages/PartyHub';
import GiftAssistant from './pages/GiftAssistant';
import Shop from './pages/Shop';
import StagePlaceholder from './pages/StagePlaceholder';

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-group"
              element={
                <ProtectedRoute>
                  <CreateGroup />
                </ProtectedRoute>
              }
            />
            <Route
              path="/join-group"
              element={
                <ProtectedRoute>
                  <JoinGroup />
                </ProtectedRoute>
              }
            />
            <Route
              path="/groups/:groupId"
              element={
                <ProtectedRoute>
                  <GroupDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/secret-santa"
              element={
                <ProtectedRoute>
                  <SecretSanta />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <Wishlist />
                </ProtectedRoute>
              }
            />
            <Route
              path="/party-hub"
              element={
                <ProtectedRoute>
                  <PartyHub />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gift-assistant"
              element={
                <ProtectedRoute>
                  <GiftAssistant />
                </ProtectedRoute>
              }
            />
            <Route path="/shop" element={<Shop />} />
            <Route
              path="*"
              element={
                <StagePlaceholder
                  title="Page Not Found"
                  stage="Navigation"
                  description="We couldn't find that festive corner—head back home to continue."
                />
              }
            />
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
