import React, { useEffect, useState } from 'react';//need these libraries to deal withe page rendering and re-loads

import {jwtDecode} from "jwt-decode";//need the JWT library to access the Access TOken stored in the Local storage and decode it to get the user details

import { Typography,Card,CardHeader,CardContent, 
  Paper,Box,Button,TableContainer,TableBody,Table,TableHead,
  TableRow,TableCell,Alert } from "@mui/material";//import necessary material UI components
import { Colors } from "../styles/colors";//import colors for styling 

import { getRecommendations} from './Api';//import these functions to make API call to back-end to get the Recommendations
const RecommendComponent = () => {
  const token = localStorage.getItem("accessToken"); 
  const email = jwtDecode(token).name;
  const [recommendations,setRecommendations]=useState();
  const [error,setError]=useState("")
  //this function is called when the get Recommendation button 
  // is pressed and it sends an API request to the Backend to get stock 
  // recommendations for that user then the recommendations are stored in a state 
  // variable so that they can be displayed
  const Recommend=async()=>{
    const recommendation=await getRecommendations(email)
    
    if ('Recommendations'in recommendation){
      setRecommendations(recommendation.Recommendations)
    }else{
      setError(recommendation.error)
      console.log(error,"err")
      
    }
  }
  //below is the actual layout of the Recommend section
  return (
    <Card raised sx={{mb:4}}>
            <CardHeader title={<Typography variant="h5" color="secondary" textAlign="center" fontFamily={"'Play',sans-serif"}>Recommend</Typography>}/>
            <CardContent>
            
                <Box sx={{p:2, mt:4}}>
                    {
                      recommendations&&
                      <TableContainer component={Paper}>
                      <Table>
                          <TableHead>
                              <TableRow>
                                  <TableCell align="left">
                                      <Typography sx={{color:Colors.muted}}>Stocks</Typography>
                                  </TableCell>
                                  <TableCell align="left">
                                      <Typography sx={{color:Colors.muted}}>Company Name</Typography>
                                  </TableCell>
                                  </TableRow>
                        </TableHead>
                        <TableBody>
                        {
                            recommendations.map((row)=>
                            <TableRow key={1} sx={{}}>
                              <TableCell component={"th"} scope="row">{row.Symbol}</TableCell>
                              <TableCell component={"th"} scope="row">{row.Name}</TableCell>
                            </TableRow>)
                        }
                        
                      </TableBody>
                    </Table>
                </TableContainer>  
                    
                    }
                    {error && (
                      <Alert severity="error" onClose={() => setError("")}>
                        {error}
                      </Alert>
                    )}
                   {recommendations===undefined&& 
                    <Button sx={{fontFamily:"'Play', sans-serif",p:2,borderRadius:50,width:'100%',boxShadow:"5px 5px 16px -3px rgba(226,84,255,0.42)",background: 'linear-gradient(90deg, rgba(170,0,255,1) 0%, rgba(68,138,255,1) 100%)'}} variant="contained" onClick={Recommend} >
                        Recommend
                    </Button>
                  }
                </Box>
            </CardContent>
    </Card>
  );
};

export default RecommendComponent;
