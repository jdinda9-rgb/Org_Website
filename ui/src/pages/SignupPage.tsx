import AuthForm from "../components/AuthForm";
import { useAuth } from "../auth/AuthContext";

export default function SignupPage() {
  const { signup } = useAuth();
  return (
    <AuthForm
      title="Sign up"
      submitLabel="Sign up"
      onSubmit={signup}
      altText="Already have an account?"
      altTo="/login"
      altLabel="Log in"
    />
  );
}
