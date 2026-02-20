import {useAppState} from "../state/appState";
import { MainChartOptions } from "../MainChartOptions";//chart template 
import {useState,useEffect} from "react";
import {Colors} from "../styles/colors"//import colors for styling
import { Typography,Card,CardHeader,Box,CardContent} from "@mui/material";//import necessary material UI components
import Chart from "react-apexcharts"//import the react apec chart library for the line graph

import { getGraphData } from "./Api";//need this method to make API request to the server to get price data +prediction to display on the graph  
import { useLocation } from "react-router-dom";//need this to ge the URL of the current page 
export default function StockGraphComponent(){
    
    const location=useLocation().pathname;
    const position=location.indexOf(":",0)
    const parameter=location.slice(position+1)//extract the current Company page from the URL
    const {state}=useAppState();
    const [chartOptions,setChartOptions]=useState(
    
    MainChartOptions(
        [{ x: new Date('2024-01-01').getTime(), y: 10 },
            { x: new Date('2024-01-02').getTime(), y: 20 },
            { x: new Date('2024-01-03').getTime(), y: 15 },
            { x: new Date('2024-01-04').getTime(), y: 50 },],
            [{ x: new Date('2024-01-04').getTime(), y: 50 },
                { x: new Date('2024-01-05').getTime(), y: 55 },  
                ],
        Colors.primary,
        state.theme
       )
    )//sets graph data with initial dummy data until the API response comes back with the actual prices
    useEffect(()=>{
        const getNextDate=async(date)=>{
            const oldDate=new Date(date)
            oldDate.setDate(oldDate.getDate()+1)
            return oldDate
        }
        
        const update=async()=>{
            console.log(parameter,"conpmany")
            const data = await getGraphData({ Symbol:parameter });
            
            console.log(data)
            const predictionDataPoints=[{x:new Date(await getNextDate(data[1].Date)).getTime(),y:data[0].Prediction_Adj_Close_price}]
            console.log(predictionDataPoints,"first")
            
            const pastDataPoints=data.slice(1).map((point)=>{
                return {
                    x: new Date(point.Date).getTime(), // Convert 'Date' to a timestamp
                    y: point.Open_price,              // Use 'Open_price' as the y-value
                };
            })
            console.log("pastData",pastDataPoints[0])
            predictionDataPoints.unshift(pastDataPoints[0])
            console.log(predictionDataPoints,"helo")
            console.log(pastDataPoints,"hola")
            pastDataPoints.reverse()
            setChartOptions(
            MainChartOptions(
                            // [{ x: new Date('2024-01-01').getTime(), y: 10 },
                            //     { x: new Date('2024-01-02').getTime(), y: 20 },
                            //     { x: new Date('2024-01-03').getTime(), y: 15 },
                            //     { x: new Date('2024-01-04').getTime(), y: 50 },],
                            pastDataPoints,
                            predictionDataPoints,
                                // [{ x: new Date('2024-01-04').getTime(), y: 50 },
                                // { x: new Date('2024-01-05').getTime(), y: 55 },  
                                // ],
                            Colors.primary,
                            state.theme
                           ))
        }
        update()
    },[state.theme]);
    return(
        <Card raised>
            <CardHeader sx={{p:4}} title={
                <Box display="flex" justifyContent={"space-between"}>
                    <Typography variant="h6" fontFamily={"'Play',sans-serif"}>Prices</Typography>
                </Box>}/>
            <CardContent sx={{p:0,'&.MuiCardContent-root':{paddingBottom:0,}}}>
               <Chart options={chartOptions.options}  series={chartOptions.options.series} />
            </CardContent>
        </Card>
    )
}
