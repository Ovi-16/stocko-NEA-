import { Typography,Card,CardHeader,Paper,CardContent,TableContainer,TableBody,Table,TableHead,TableRow,Box,TableCell } from "@mui/material";//import necessary material UI components
import {Colors} from "../styles/colors"//need colors for styling
import React, { useEffect } from "react";//need to handle page re-loads and rendering
import { getSpecialIndicators } from "./Api";//need this method to make an API call to the backend to get the special Indicators in the companies Data
import { useLocation } from "react-router-dom";//need this library to get the URL of the current page
export default function SpecialIndicatorsTable(){
    const [tabledata,setTableData]=React.useState([]);
    const location=useLocation().pathname;
    const position=location.indexOf(":",0)
    const parameter=location.slice(position+1)//gets teh current Company page
    //thsi method is called every time the page is re-loaded anf it will make an
    //API reques to the back-end with the current company Symbol and it will receive a
    //response with the which of special indicators the stock is showing and which it's not it then stores this data onto a state variable so that it later on is displayed in a table format
    const RefreshTable=async()=>{
        const dataToSend={
            Symbol:parameter
        };
    
        const data= await getSpecialIndicators(dataToSend);
        console.log(data)
        setTableData([data])
    }
    useEffect(()=>{
            RefreshTable();
        },[]);
    //below is the actual layout of the special indicators table
    return(
        <Card raised sx={{minHeight:400}}>
            <CardHeader sx={{mb:3}} title={<Typography variant="h5" color="secondary" textAlign="center" fontFamily={"'Inconsolata',sans-serif"}>Investments</Typography>}/>
            <CardContent>
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>Decision MACD</Typography>
                                </TableCell>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>GoldenCross</Typography>
                                </TableCell>
                                <TableCell align="center">
                                    <Typography sx={{color:Colors.muted}}>RSI/SMA</Typography>
                                </TableCell>
                                
                                
                            </TableRow>
                        </TableHead>
                        <TableBody>
                        {
                            tabledata.map((row)=>
                            <TableRow  sx={{}}>
                                <TableCell component={"th"} scope="row">{String(row["Decision MACD"])}</TableCell>
                                <TableCell align="center">{String(row.GoldenCross)}</TableCell>
                                <TableCell align="center">  {String(row["RSI/SMA"])}</TableCell>
                                
                            </TableRow>)
                        }
                        </TableBody>
                    </Table>
                </TableContainer>
            </CardContent>
        </Card>
    )
}