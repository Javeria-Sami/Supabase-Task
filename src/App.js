import React, { useEffect, useState } from "react";
import "./App.css"; 
import TaskManager from "./TaskManager";
import { Auth } from "./Auth";
import { supabase } from "./supabaseClient";


export default function App() {
 
  const [session, setSession] = useState(null)

  const fetchSession = async () => {
    const currentSession = await supabase.auth.getSession();
    console.log(currentSession.data.session);
    setSession(currentSession.data.session);
  }

  useEffect (() => {
   fetchSession();

   const {data:authListner} = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session)
   }, [])

   return () =>{
    authListner.subscription.unsubscribe()
   }
  },[])

  const logout = async () => {
    await supabase.auth.signOut();
  }
  return (
    <>
      {
      session ? (
        <>
          <button onClick={logout}>LogOut</button>
          <TaskManager session={session}/>
        </>
        )
        :(
        <Auth/>
      )}
    </>
  )
}








 



