// import { useState } from "react";
// import { supabase } from "../supabase/client";

// export const Auth = () => {
//   const [isSignUp, setIsSignUp] = useState(true);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (isSignUp) {
//       const { error: signUpError } = await supabase.auth.signUp({
//         email,
//         password,
//       });
//       if (signUpError) {
//         console.error("Error signing up:", signUpError.message);
//         return;
//       }
//     } else {
//       const { error: signInError } = await supabase.auth.signInWithPassword({
//         email,
//         password,
//       });
//       if (signInError) {
//         console.error("Error signing In:", signInError.message);
//         return;
//       }
//     }
//   };

//   return (
//     <div style={{ maxWidth: "400px", margin: "0 auto", padding: "1rem" }}>
//       <h2>{isSignUp ? "Sign Up" : "Sign In"}</h2>

//       <form onSubmit={handleSubmit}>
//         <input
//           type="email"
//           placeholder="Email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           style={{ width: "100%", marginBottom: "0.5rem", padding: "0.5rem" }}
//         />

//         <input
//           type="password"
//           placeholder="Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           style={{ width: "100%", marginBottom: "0.5rem", padding: "0.5rem" }}
//         />

//         <button
//           type="submit"
//           style={{ padding: "0.5rem 1rem", marginRight: "0.5rem" }}
//         >
//           {isSignUp ? "Sign Up" : "Sign In"}
//         </button>
//       </form>

//       <button
//         onClick={() => {
//           setIsSignUp(!isSignUp);
//         }}
//         style={{ padding: "0.5rem 1rem" }}
//       >
//         {isSignUp ? "Switch to Sign In" : "Switch to Sign Up"}
//       </button>
//     </div>
//   );
// };









import { useState } from "react";
import { supabase } from "../supabase/client";
import { useNavigate } from "react-router-dom";

export const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    // basic validation
    if (!email || !password) {
      setMessage("Email and password are required");
      setLoading(false);
      return;
    }

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        setLoading(false);
        return;
      }

      setMessage("Signup successful! Please sign in.");
      setIsSignUp(false);
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
        setLoading(false);
        return;
      }

      setMessage("Login successful!");
      navigate("/tasks"); // redirect after login
    }

    setLoading(false);
  };

  return (
    <div style={{ maxWidth: "400px", margin: "0 auto", padding: "1rem" }}>
      <h2>{isSignUp ? "Sign Up" : "Sign In"}</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          required
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", marginBottom: "0.5rem", padding: "0.5rem" }}
        />

        <input
          type="password"
          placeholder="Password (min 6 characters)"
          value={password}
          required
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", marginBottom: "0.5rem", padding: "0.5rem" }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{ padding: "0.5rem 1rem", marginRight: "0.5rem" }}
        >
          {loading
            ? "Please wait..."
            : isSignUp
            ? "Sign Up"
            : "Sign In"}
        </button>
      </form>

      {message && <p>{message}</p>}

      <button
        onClick={() => setIsSignUp(!isSignUp)}
        style={{ padding: "0.5rem 1rem", marginTop: "0.5rem" }}
      >
        {isSignUp ? "Switch to Sign In" : "Switch to Sign Up"}
      </button>

      {/* Forgot password */}
      {!isSignUp && (
        <button
          style={{ display: "block", marginTop: "0.5rem" }}
          onClick={async () => {
            if (!email) {
              setMessage("Enter your email first");
              return;
            }

            const { error } =
              await supabase.auth.resetPasswordForEmail(email, {
                // redirectTo: "http://localhost:3000/reset-password",
              });

            if (error) setMessage(error.message);
            // else setMessage("Password reset email sent!");
            else {
               navigate("/reset-password");}
          }}
        >
          Forgot Password?
        </button>
      )}
    </div>
  );
};




















