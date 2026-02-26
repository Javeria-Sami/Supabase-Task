import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./style.css";
import TaskManager from "../components/TaskManager";
import { Auth } from "../components/Auth";
import { supabase } from "../supabase/client";
import ResetPassword from "../components/ResetPassword";



export default function App() {
  const [session, setSession] = useState(null);

  const fetchSession = async () => {
    const currentSession = await supabase.auth.getSession();
    console.log(currentSession.data.session);
    setSession(currentSession.data.session);
  };

  useEffect(() => {
    fetchSession();

    const { data: authListner } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      },
      [],
    );

    return () => {
      authListner.subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
  };
  return (
    // <>
    //   {session ? (
    //     <>
    //       <button onClick={logout}>LogOut</button>
    //       <TaskManager session={session} />
    //     </>
    //   ) : (
    //     <Auth />
    //   )}
    // </>

     <BrowserRouter>
      <Routes>
     
        <Route
          path="/login"
          element={session ? <Navigate to="/tasks" /> : <Auth />}
        />

        
        <Route
          path="/tasks"
          element={
            session ? (
              <>
                <button onClick={logout}>LogOut</button>
                <TaskManager session={session} />
              </>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        <Route
          path="*"
          element={<Navigate to={session ? "/tasks" : "/login"} />}
        />

        <Route path="/reset-password" element={<ResetPassword />} />

      </Routes>
    </BrowserRouter>

  );
}
