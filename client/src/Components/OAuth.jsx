
import {
  getAuth,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
} from "firebase/auth";

import { useEffect } from "react";
import { app } from "../firebase";
import { useDispatch } from "react-redux";
import { signInSuccess } from "../redux/user/userSlice";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function OAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const auth = getAuth(app);

  // Start Google login
  const handleGoogleClick = () => {
    const provider = new GoogleAuthProvider();

    provider.setCustomParameters({
      prompt: "select_account",
    });

    signInWithRedirect(auth, provider).catch((error) => {
      console.error("Google redirect error:", error.code, error.message);
      alert(error.message);
    });
  };

  // Get Google login result after redirect

useEffect(() => {
  const checkGoogleLogin = async () => {
    console.log("STEP 1: Checking Firebase redirect result");

    try {
      const result = await getRedirectResult(auth);

      console.log("STEP 2: Firebase redirect result:", result);

      if (!result) {
        console.log("NO REDIRECT RESULT FOUND");
        return;
      }

      console.log("STEP 3: Firebase user:", result.user.email);

      const response = await fetch(
        `${import.meta.env.VITE_BASE_URI}/api/auth/google`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: result.user.displayName,
            email: result.user.email,
            photo: result.user.photoURL,
          }),
        }
      );

      console.log("STEP 4: Backend status:", response.status);

      const data = await response.json();

      console.log("STEP 5: Backend data:", data);

      if (!response.ok) {
        throw new Error(data.message || "Backend login failed");
      }

      if (!data.token) {
        throw new Error("Backend token is missing");
      }

      localStorage.setItem("token", data.token);
      dispatch(signInSuccess(data));

      console.log("STEP 6: LOGIN SUCCESSFUL");

      navigate("/", { replace: true });

    } catch (error) {
      console.error("AUTHENTICATION FAILURE:", error);
      console.error("ERROR CODE:", error.code);
      console.error("ERROR MESSAGE:", error.message);
    }
  };

  checkGoogleLogin();
}, []);


  return (
    <button
      type="button"
      onClick={handleGoogleClick}
      className="w-full flex items-center justify-center gap-3 bg-white border border-[#e2e8f0] py-3 px-6 rounded-full transition-all hover:bg-slate-50 hover:border-slate-300 shadow-sm group"
    >
      <svg
        className="w-5 h-5"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>

      <span className="text-[15px] font-semibold text-[#2d3748]">
        Sign in with Google
      </span>

      <ArrowRight
        size={18}
        className="text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all"
      />
    </button>
  );
}
