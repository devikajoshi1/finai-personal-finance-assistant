import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function GuestRoute(){
    const {user, loading} = useAuth();

    if(loading){
        return <div className="page-loading">Loading....</div>
    }

    if(user){
        return <Navigate to='/' replace />
    }

    return <Outlet/>
}

export default GuestRoute;