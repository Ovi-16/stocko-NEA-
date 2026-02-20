import React from 'react';//need the react library 
import { DrawerHeader } from "./AppDrawerComponent.js";//need to import the drawer header so that it can be rendered
import{MainContainer} from "./DashboardPage.js"//need the MainContainer 
//Function from the DashboardPage file which has the logic of how the size of the
//  page will have to adjust when the app bar is open

import { useAppState } from "../state/appState.js";//need the useAppState Function
import { useTheme } from '@mui/material/styles';//neeed the useTheme for styling
//imports below are for the necessary Material UI components in this page
import {Box} from "@mui/system"
import {Typography}from "@mui/material";
import Grid2 from '@mui/material/Unstable_Grid2/Grid2.js';
//imports for other components that are supposed to be embeded in the Investments Page
import InvestmentTableComponent  from "./InvestmentsTableComponent.js";
import PurchaseComponent from "./PurchaseComponent.js";
import RecommendComponent from './RecommendComponent.js';
import PieChartComponent from "./PieChartComponent.js";
export default function InvestmentsPage() {
  const {state}=useAppState();
  const theme= useTheme();
  return (
    <MainContainer component="main" open={state.drawer}>
      <DrawerHeader/>
        <Box>
          <Box sx={{background:'url("./images/Money.jpg")', boxShadow:"inset 0 0 50px 50px rgba(0,0,0,0.8)",padding:"20px 30px 99px 30px",backgroundPosition:'right 0px bottom 800px', color:"#fff",backgroundSize: 'cover',backgroundPosition: 'center',}}>
            <Typography sx={{fontFamily:"'Inconsolata',sans-serif",fontSize:'1.5rem',lineHeight:0.5,[theme.breakpoints.up('sm')]:{fonstSize:'2.25rem',lineHeight:1.25,letterSpacing:.005}}}>Investments</Typography>
          </Box>
          <Grid2 container justifyContent="space-evenly" alignItems="center" columnSpacing={2} sx={{p:1,maxWidth:'100%'}}>
              <Grid2 xs={12}md={8}>
                <InvestmentTableComponent/>
              </Grid2>
              <Grid2 xs={12}md={4}>
                <Box display="flex" flexDirection="column">
                  <PurchaseComponent/>
                </Box>
              </Grid2>
              <Grid2 xs={12}md={8}>
                <Box display="flex" flexDirection="column">
                  <RecommendComponent/>
                </Box>
              </Grid2>
              <Grid2 xs={12}md={4}>
                <Box display="flex" flexDirection="column">
                  <PieChartComponent/>
                </Box>
              </Grid2>
            
            </Grid2>
          {/* <h2>Investments Page</h2> */}
        </Box>
    </MainContainer>
    // <div>
    //   <h2>Investments Page</h2>
    //   <p>Details about investments.</p>
    // </div>
  );
};

