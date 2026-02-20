import React,{useEffect} from "react";//need to import these from the react library to deal with page-rendering
import { MainContainer } from "./DashboardPage.js";//need the MainContainer 
//Function from the DashboardPage file which has the logic of how the size of the
//  page will have to adjust when the app bar is open
import { DrawerHeader } from "./AppDrawerComponent.js";
import { useAppState } from "../state/appState.js";//need the useAppState Function
import { useTheme } from '@mui/material/styles';//neeed the useTheme for styling
//below are all the imports for all the Material ui components required for this page
import {Box} from "@mui/system"
import {Typography}from "@mui/material";
import SmartButtonIcon from '@mui/icons-material/SmartButton';
import IconButton from '@mui/material/IconButton';
import Grid2 from "@mui/material/Unstable_Grid2/Grid2.js";

import {getTodayPrediction,getStockNewsSentiment} from './Api.js';//imports these 2 functions from the API file so API call to the Back-end can be made
//imports for other components that are supposed to be embeded in the Individuval Company pages
import StockGraphComponent from "./StockGraphComponent.js";
import SpecialIndicatorsTable from "./SpecialIndicatorsTableComponent.js";

import { useLocation } from "react-router-dom";//imports useLocation method to get the current page URL to identify the correct Company for which this page is being rendered for


export default function IndividuvalCompanyPage() {
   
    
    const {state}=useAppState();
    const theme= useTheme();
    //defines state variables
    const [prediction, setPrediction] = React.useState(null);
    const [sentiment, setSentiment] = React.useState(null);
    //below the URL of the current page is extracted and the Company parameter is extracted as it follows right after :
    const location=useLocation().pathname;
    const position=location.indexOf(":",0)
    const parameter=location.slice(position+1)
    //the below function is called when the predict button is pressed on the page 
    //then an API call is sent to the BAckend to retrieve Predicted stock price which is
    //then set onto state variable so that it can be rendered onto the page
    const predict=async(e)=>{
        const dataToSend={Symbol:parameter}
        const {prediction}= await getTodayPrediction(dataToSend);
        setPrediction(prediction);
    }
    //the below function is called when the page is rendered and it will make an API call 
    // to the backend to get the latest news sentiment this then is 
    //set onto state variable so that it can be rendered onto the page
    const NewsSentiment=async()=>{
        const dataToSend={Symbol:parameter}
        const sentiment= await getStockNewsSentiment(dataToSend);
        setSentiment(sentiment);
    }
   

    useEffect(()=>{
                 NewsSentiment();
            },[]);
    //below is the page layout for the individuval company Pages
    return( 
        <MainContainer component="main" open={state.drawer}>
            <DrawerHeader/>
            <Box>
                <div>
                    <h1>{parameter}</h1>
                    
                </div>
                
                
                <Typography sx={{fontFamily:"'Inconsolata',sans-serif",fontSize:'1.5rem',lineHeight:0.5,[theme.breakpoints.up('sm')]:{fonstSize:'2.25rem',lineHeight:1.25,letterSpacing:.005}}}>News Sentiment:{sentiment}</Typography>
                <Typography sx={{fontFamily:"'Inconsolata',sans-serif",fontSize:'1.5rem',lineHeight:0.5,[theme.breakpoints.up('sm')]:{fonstSize:'2.25rem',lineHeight:1.25,letterSpacing:.005}}}>Predict</Typography>
                <IconButton onClick={predict}>
                    <SmartButtonIcon />
                    
                </IconButton>
                {prediction!==null && (

                    <Typography sx={{fontFamily:"'Inconsolata',sans-serif",fontSize:'1.5rem',lineHeight:0.5,[theme.breakpoints.up('sm')]:{fonstSize:'2.25rem',lineHeight:1.25,letterSpacing:.005}}}>{prediction}</Typography>
                )}
                <Grid2 container justifyContent="space-evenly" alignItems="center" columnSpacing={2} sx={{p:1,maxWidth:'100%'}}>
                    <Grid2 xs={12} md={8}>
                        <StockGraphComponent/>
                    </Grid2>
                    <Grid2 xs={12} md={4}>
                        <SpecialIndicatorsTable/>
                    </Grid2>
                </Grid2>

            </Box>
        </MainContainer>
    );
}