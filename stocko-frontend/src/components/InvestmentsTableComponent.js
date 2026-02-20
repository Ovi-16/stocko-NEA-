//import necessary material UI components
import { Typography,Card,CardHeader,Paper,CardContent,TableContainer,TableBody,Table,TableHead,TableRow,Box,TableCell,Alert } from "@mui/material";
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

import React, { useEffect } from "react";//need react library and useEffect to deal with page re-loads
import { getInvestments,getLiveStockData } from "./Api";//need these functions from the API file to get data from the Back-end

import {jwtDecode} from "jwt-decode";//need the JWT library to access the Access TOken stored in the Local storage and decode it to get the user details
import {Colors} from "../styles/colors";//need to impor the colors file containing different theme colours

  
  

export default function InvestmentTableComponent(){
    

    const [tabledata,settabledata]=React.useState([]);//state variable to define tableData
    const [err,setErr]=React.useState("");
    //the below functions is called every time the page is reloaded and when the page is first loaded
    //it first get's the users email by decoding their access token 
    //then sends an API request to the backend to get all the Investment data for the particular user this then is stored in the tabledata variable
    const RefreshTable=async()=>{
        //decode access token get email
        const token = localStorage.getItem("accessToken"); 
        const email = jwtDecode(token).name;
        
        const dataToSend={
            email:email
        };//prepare data tp send in API request
        const {data}=await getInvestments(dataToSend);//make API request
        let Symbols=[]
       if (data.length>0){//check if any investments available
        
        data.forEach((investmentCompany)=>{
            Symbols.push(investmentCompany.Symbol)//insert Symbol of all investments into Symbols array
        })
       const liveData=await getLiveStockData({Companies:Symbols})//get live stock data for all the 
       // invested companies based on Symbols by Sending API request to back-end
       
       data.forEach((company,index)=>{
        company.sharePrice=liveData[index].data.c
        company.high=liveData[index].data.h
        company.low=liveData[index].data.l
       })//add live data values to data
       
      
        settabledata(data)//set the tabledata statevariables value to data
       }else{
        setErr("You have made no Investments")
       }
    }
    //this fucntion is called every time page re-loaded or when the page 
    //initially loads which will make call to refreshtable function that will refresh the table data
    useEffect(()=>{
        RefreshTable();
    },[]);
    //below is the layout of the Investment Table Component
    return(
        <Card raised sx={{minHeight:400}}>
            <CardHeader sx={{mb:3}} title={<Typography variant="h5" color="secondary" textAlign="center" fontFamily={"'Inconsolata',sans-serif"}>Investments</Typography>}/>
            <CardContent>
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>Symbol</Typography>
                                </TableCell>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>SharePrice</Typography>
                                </TableCell>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>QuantityOfShares</Typography>
                                </TableCell>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>InvestmentAmount</Typography>
                                </TableCell>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>InvestmentMarketValue</Typography>
                                </TableCell>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>Change</Typography>
                                </TableCell>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>ChangePercent</Typography>
                                </TableCell>
                                <TableCell sx={{color:Colors.muted}} align="center">
                                    <Box display={"flex"} justifyContent="center">
                                        <Typography >High</Typography>
                                        <ArrowDropUpIcon sx={{color:Colors.success}}/>
                                    </Box>
                                </TableCell>
                                <TableCell sx={{color:Colors.muted}} align="center">
                                    <Box display={"flex"} justifyContent="center">
                                        <Typography >Low</Typography>
                                        <ArrowDropDownIcon sx={{color:Colors.danger}}/>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                        {
                            tabledata.map((row)=>
                            <TableRow key={row.name} sx={{}}>
                              <TableCell component={"th"} scope="row">{row.Symbol}</TableCell>
                              <TableCell align="center">${row.sharePrice}</TableCell>
                              <TableCell align="center">{row.QuantityOfShares}</TableCell>
                              <TableCell align="center">${row.InvestmentAmount}</TableCell>
                              <TableCell align="center">${row.QuantityOfShares*row.sharePrice}</TableCell>
                              <TableCell align="center">${row.QuantityOfShares*row.sharePrice-row.InvestmentAmount}</TableCell>
                              <TableCell align="center">{(row.QuantityOfShares*row.sharePrice-row.InvestmentAmount)/row.InvestmentAmount*100}%</TableCell>
                              <TableCell align="center">${row.high}</TableCell>
                              <TableCell align="center">${row.low}</TableCell>
                            </TableRow>)
                        }
                        </TableBody>
                    </Table>
                </TableContainer>
                {err && (
                    <Alert severity="error" onClose={() => setErr("")}>
                    {err}
                    </Alert>
                )}
            </CardContent>
        </Card>
    )
}