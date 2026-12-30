import AuthForm from "../components/AuthForm";
import { useAuth } from "../auth/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  return (
    <AuthForm title="Log in" submitLabel="Log in" onSubmit={login} altText="No account?" altTo="/signup" altLabel="Sign up" />
  );
}
