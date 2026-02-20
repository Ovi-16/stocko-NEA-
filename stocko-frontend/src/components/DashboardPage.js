import { drawerWidth } from "./AppDrawerComponent"//get the Drawer width from the component file
//import necessary material UI components
import {styled} from "@mui/material/styles"
import {Box} from "@mui/system"
import {Typography}from "@mui/material";
import { DrawerHeader } from "./AppDrawerComponent";
import { useAppState } from "../state/appState";
import { useTheme } from '@mui/material/styles';
import { Colors } from "../styles/colors";
import Grid2 from "@mui/material/Unstable_Grid2";
import List from '@mui/material/List';
//import component files that are in this page 
//for the dashboard only CompanyMiniCardComponents are required
import CompanyMiniCardComponent from "./CompanyMiniCardComponent";


import { useState,useEffect } from "react";//need these functions from react library to work with variables and page refreshes
import { getCompanyData } from "./Api";//need to import the API file to make API calls to the back-end
//defines how the size of the Dashboard page should change as the app drawer opens and close
export const openedMixin = (theme) => ({
    marginLeft: drawerWidth,
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: 'hidden',
  });
  
  export const closedMixin = (theme) => ({
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: 'hidden',
    marginLeft: `calc(${theme.spacing(7)} + 1px)`,//should be -100
    [theme.breakpoints.up('sm')]: {
      marginLeft: `calc(${theme.spacing(8)} + 1px)`,
    },
  });
export const MainContainer=styled(Box)(({theme,open})=>({
    marginLeft:drawerWidth,
    whiteSpace:'nowrap',
    ...(open&&{
        ...openedMixin(theme),
        '&. MuiDrawer-paper':openedMixin(theme)
    }),
    ...(!open&&{
        ...closedMixin(theme),
        '&. MuiDrawer-paper':closedMixin(theme)
    })


}))
const COMPANIES_PER_TAB=20;//constant that defines the amount of companies per tab
const maxcompanies=503//defines the biggest company_ID


export default function DashboardPage(){
  const [companyTab,setcompanyTab]=useState(0)//defines a state variable to indicate which company tab/page the dashboard page is currently on
  const startIndex=companyTab*COMPANIES_PER_TAB//defines the starting Company_ID for the current page/tab
  const endIndex=startIndex+COMPANIES_PER_TAB//defines the starting Company_ID for the current page/tab
  const [companiesToDisplay, setCompaniesToDisplay] = useState([]);//state varible to store the companiesToDisplay on the current tab/page
  //logic to handle companyTab value when Next page and previous page button are pressed
  const handleNextPage = () => {
    setcompanyTab((prev) => Math.min(prev + 1, Math.floor(maxcompanies / COMPANIES_PER_TAB)));
  };
  const handlePreviousPage = () => {
    setcompanyTab((prev) => Math.max(prev - 1, 0));
  };
  const {state}=useAppState();//get app state
  const theme= useTheme();//use the style theme 
  //this use effect function is run every time the page is re-loaded
  useEffect(() => {
    const fetchCompanies = async () => {
      const data = await getCompanyData({ batchNo: companyTab });//Stock Data that needs to be displayed for that particular tab is retieved by making an API request to the Backend
      setCompaniesToDisplay(data);
    };

    fetchCompanies();
  }, [companyTab]);
  //below is the page layout for the Dashboard page
    return(
        <MainContainer component="main" open={state.drawer}>
          <DrawerHeader/>
            <Box>
              <Box sx={{background:'url("./images/background.jpg")', boxShadow:"inset 0 0 50px 50px rgba(0,0,0,0.8)",padding:"20px 30px 99px 30px",backgroundPosition:'right 0px bottom 800px', color:"#fff",backgroundSize: 'cover',backgroundPosition: 'center',}}>
                <Typography sx={{fontFamily:"'Play',sans-serif",fontSize:'1.5rem',lineHeight:0.5,[theme.breakpoints.up('sm')]:{fonstSize:'2.25rem',lineHeight:1.25,letterSpacing:.005}}}>Welcome to Stocko</Typography>
              </Box>
             
            <List>
            <Grid2 container justifyContent="space-evenly" alignItems="center" sx={{p:1}}>
              {companiesToDisplay
              .filter((_, index) => index % 5 === 0)
              .map((company, index) => (
              <Grid2 xs={12} md={4} lg={3}>
                <CompanyMiniCardComponent key={index} avatar={company.Symbol} title={company.Shortname} subheader="$78.99" trend={-0.005} trendDirection="up"data={[companiesToDisplay[index].Open_price,companiesToDisplay[index+1].Open_price,companiesToDisplay[index+2].Open_price,companiesToDisplay[index+3].Open_price,companiesToDisplay[index+4].Open_price]} bg={Colors.bitcoin}/>
              </Grid2>
          
              ))}
            </Grid2>
            </List>
            <button onClick={handlePreviousPage} disabled={companyTab === 0}>Previous</button>
            <button onClick={handleNextPage} disabled={endIndex >= maxcompanies}>Next</button>
            </Box>       
        </MainContainer>
    )
}