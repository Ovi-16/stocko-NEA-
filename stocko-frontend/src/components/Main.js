//import necessary material UI components
import {Box,CssBaseline,ThemeProvider,createTheme} from '@mui/material'
import {useEffect, useMemo,useState}from 'react'//need to import these from the react library to deal with page-rendering

//imports for other components that are supposed to be embeded in the Main page
import AppBarComponent from './AppBarComponent.js';
import AppDrawerComponent from "./AppDrawerComponent.js";
import DashboardPage from "./DashboardPage.js"
import InvestmentsPage from "./InvestmentsPage.js";
import IndividuvalCompanyPage from './IndividuvalCompanyPage.js';

import appTheme,{palette} from '../styles/theme.js';//need the theme for styling 
import AppState from '../state/appState.js';//need the apps state
import { useLocation } from 'react-router-dom';//imports useLocation method to get the current page URL
import React from 'react';


//here the APP bar and APP Drawer are memoized so that evern when the page is reloaded the
// they both will remain un-changed and won't need to un-necessarily re-render
const MemoizedAppBar = React.memo(AppBarComponent);
const MemoizedAppDrawer =React.memo(AppDrawerComponent);
export default function Main(){
  const location=useLocation();//get URL of current page
  const [mode,setMode]=useState('light');
  const companyParameterRegex = /\/dashboard\/:([^/]+)/;//regex to check of URL indicates a individuval Company Page 
  //it check if the URL is of the form /dashboard/:... 
  const colorMode=useMemo(()=>({
  toggleMode:()=>{
    setMode(prevMode=>prevMode==='light'?'dark':'light')
  }}),[]
);
  const theme= createTheme({
    palette:{...palette,mode:mode},
    ...appTheme

  })
  let PageToRender;
  useEffect(()=>{

  },[location.pathname])
  //the following test to see what page needs to be rendered out of dashboard, Investments, Individuval Companies Page
  if (companyParameterRegex.test(location.pathname)){//tests if the the URL indicates a individuval Company page in that case will need to render individuval company page
    PageToRender=IndividuvalCompanyPage;
  }else{
  switch (location.pathname) {
    case '/dashboard/investments':
      PageToRender = InvestmentsPage;
      break;
    case '/Investments':
      PageToRender = InvestmentsPage;
        break;
    
    
    default:
      PageToRender = DashboardPage;
      break;
  }
  }
  //below is the actual layout for the App
  return(
    <ThemeProvider theme={theme}>
      <AppState>
        <Box sx={{display:'flex',flexDirection:"column"}}>
            <CssBaseline/>
            <MemoizedAppBar switchColorMode={colorMode.toggleMode}/>
            <MemoizedAppDrawer/>
            <PageToRender/>
            
        </Box>
      </AppState>
    </ThemeProvider>

  );
}
 


    



 
