import React from "react";
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import SignInPage from "../components/SignInPage";
import SignUpPage from "../components/SignUpPage";

import AuthApi from "../utils/AuthApi";
import Main from "../components/Main";
import {Navigate,Outlet} from 'react-router-dom';
import { hasSigned } from "../components/Api";
function APPRoutes() {
  const authApi=React.useContext(AuthApi);
  console.log(authApi.auth,"from routes");
  return(
      <Router>
        
          <Routes>
            {/* <Route element={<NewRouteRegisteration auth={authApi.auth}/>}> */}
              {!authApi.auth&&(
                <>
                <Route path="/signin" element={<SignInPage/>} auth={authApi.auth}/>
                <Route path="/signup"element={<SignUpPage/>} auth={authApi.auth}/>
                </>
              )}
            {/* </Route> */}
            <Route element={<NewRouteProtected auth={authApi.auth}/>}>
              <Route path="/signin" element={<Navigate to="/dashboard"/>} auth={authApi.auth}/>
              <Route path="/signup"element={<Navigate to="/dashboard"/>} auth={authApi.auth}/>
              <Route path="/dashboard" element={<Main/>} auth={authApi.auth}>
                {/* <Route path='/' element={<Main/>}auth={authApi.auth}/> */}
                <Route path="investments" element={<Main/>} auth={authApi.auth}/>
                {/* <Route path="reccomend" element={<Dashboard/>} auth={authApi.auth}/>
                <Route path="search" element={<Dashboard/>} auth={authApi.auth}/> */}

                <Route path=":company"element={<Main/>} auth={authApi.auth}/>

              </Route>
            </Route>
          </Routes>    
      </Router>
      
  )
}

const NewRouteProtected=({auths})=>{
  const authApi=React.useContext(AuthApi);
  let auth;
  auth=authApi
  if(!authApi){
    const res=hasSigned();
    auth=res
  }
  
  
  return auth?<Outlet/>:<Navigate to="signin"/>
}


export default APPRoutes;

