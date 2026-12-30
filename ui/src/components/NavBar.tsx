import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const link = ({ isActive }: { isActive: boolean }) =>
  `px-2 py-1 rounded ${isActive ? "bg-gray-900 text-white" : "text-gray-700 hover:bg-gray-200"}`;

export default function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav className="flex items-center gap-2 border-b bg-white px-4 py-3">
      <NavLink to="/documents" className={link}>Documents</NavLink>
      <NavLink to="/finance" className={link}>Finance</NavLink>
      <NavLink to="/chat" className={link}>Chat</NavLink>
      <span className="ml-auto text-sm text-gray-500">{user?.username}</span>
      <button
        className="rounded border px-2 py-1 text-sm hover:bg-gray-100"
        onClick={async () => {
          await logout();
          navigate("/login");
        }}
      >
        Logout
      </button>
    </nav>
  );
}
