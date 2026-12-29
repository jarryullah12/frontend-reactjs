import { Route, Routes, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import AmadList from './pages/AmadList';
import AmadForm from './pages/AmadForm';
import RawangiList from './pages/RawangiList';
import RawangiForm from './pages/RawangiForm';
import FileList from './pages/FileList';
import FileForm from './pages/FileForm';
import Settings from './pages/Settings';
import EditProfile from './pages/EditProfile';

export default function App() {
  return (
    <Routes>
      <Route path="/signin" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/amad/add" element={<AmadForm />} />
          <Route path="/amad/list" element={<AmadList />} />
          <Route path="/amad/edit/:id" element={<AmadForm />} />
          <Route path="/rawangi/add" element={<RawangiForm />} />
          <Route path="/rawangi/list" element={<RawangiList />} />
          <Route path="/rawangi/edit/:id" element={<RawangiForm />} />
          <Route path="/file/add" element={<FileForm />} />
          <Route path="/file/list" element={<FileList />} />
          <Route path="/file/edit/:id" element={<FileForm />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings/edit" element={<EditProfile />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
