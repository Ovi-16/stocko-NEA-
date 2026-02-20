import{useAppState} from "../state/appState"//import appstate
//import components from material Ui
import { Card ,CardHeader,Avatar,Typography,Box,CardContent, IconButton} from "@mui/material";

import Chart from 'react-apexcharts'
import { MiniChartOptions } from "../MiniChartOptions";
import { useState,useEffect } from "react";
import { Link } from 'react-router-dom';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
export default function CompanyMiniCardComponent({avatar,title,subheader,trend,trendDirection,data,bg}){
    const {state}=useAppState();
    const [chartOptions,setChartOptions]=useState(
        MiniChartOptions(data,bg,state.theme)
    );//define chartOptions
    console.log(state.theme);
    useEffect(()=>(
        setChartOptions(MiniChartOptions(data,bg,state.theme))
        
    ),[state.theme]);
    //below is the individuval company card layouts
    return (
        <Card raised sx={{maxHeight:300, borderRadius:'2px',m:1}}>
            <CardHeader sx={{overflow:"break-word"}}avatar={<IconButton component={Link} to={`/dashboard/:${avatar}`}><ArrowForwardIcon fontSize="inherit" /></IconButton>} 
            title={<Typography variant="h6" fontFamily={"'Play', sans-serif"}sx={{display:"block",whitespace:"normal",overflowWrap: "break-word"
            }}>{title}</Typography>}
            
            />
            <CardContent sx={{p:0,'&.MuiCardContent-root':{paddingBottom:0}}}>
                <Chart height="200px" type="line" options={chartOptions.options} series={chartOptions.options.series}/>
            </CardContent>
        </Card>
    )

}