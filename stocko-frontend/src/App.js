import React, { useState, useEffect} from 'react';
import APPRoutes from "./routes/Routes";
import AuthApi from './utils/AuthApi';
import { generateNewToken, hasSigned } from './components/Api';
function App() {
  const [auth, setAuth] = useState(false);
  
  const readSession=async()=>{
    const res = await hasSigned();
    
    if (res.data.auth) {

      setAuth(true);
    }else if(res.data.expired){
      
      const {accessToken,auth}=await generateNewToken();
      if(auth) {
        
        localStorage.setItem('accessToken', accessToken);
        setAuth(true);
      }

    }
  };
  useEffect(() => {
    console.log(localStorage.getItem('accessToken'));
    readSession();
  },[]);
  return (
    <div className="App">
      <AuthApi.Provider value={{auth,setAuth}}>
        
        {/* <Router> */}
          <APPRoutes />
        {/* </Router> */}
      </AuthApi.Provider>
    </div>
  );
}

export default App;

