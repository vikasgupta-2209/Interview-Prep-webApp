import { createContext,useEffect,useState } from "react";
import { getMe } from "./services/auth.api";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext=createContext()

export const AuthProvider=({children})=>{
    const [user,setUser]=useState(null)
    const [loading,setLoading]=useState(true)

    useEffect(()=>{
        let mounted=true

        getMe()
            .then((data)=>{
                if(mounted) setUser(data.user)
            })
            .catch((error)=>{
                if (error.response?.status !== 401) {
                    console.error("Could not restore the current session:", error.message)
                }
            })
            .finally(()=>{
                if(mounted) setLoading(false)
            })

        return ()=>{ mounted=false }
    },[])
    
    return (
        <AuthContext.Provider value={{user,setUser,loading,setLoading}}>
            {children}
        </AuthContext.Provider>
    )
}
