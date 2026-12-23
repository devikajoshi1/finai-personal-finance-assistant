import { onAuthStateChanged } from "firebase/auth";
import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { auth } from "../services/firebase";

function AuthProvider({children}){
    const [user, setUser] = useState(null);
    const [loading , setLoading] = useState(true);
    // updateProfile() changes the user object but React does not know.
    // Bumping this number re-renders everyone who uses useAuth().
    const [, setVersion] = useState(0);

    function refreshUser(){
        setVersion((v) => v + 1);
    }

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser)=>{
            setUser(firebaseUser);
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    return(
        <AuthContext.Provider value={{user, loading, refreshUser}}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthProvider;