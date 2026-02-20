
import React from "react";
//import necessary material UI components
import { Typography,Card,CardHeader,CardContent, TextField,Box,Button} from "@mui/material";
import Grid2 from "@mui/material/Unstable_Grid2/Grid2";

import { useAppState } from "../state/appState";//needed to use the App state
import { Colors } from "../styles/colors";//for styling
//imports for other components that are supposed to be embeded in this component
import PurchaseStockSelectorComponent from "./PurchaseStockSelectorComponent";
import PurchaseMoneyOrSharesSelect from "./PurchaseMoneyOrSharesSelect";
import {jwtDecode} from "jwt-decode";//need the JWT library to access the Access TOken stored in the Local storage and decode it to get the user details
import { makeInvestment,getLiveStockData } from "./Api";//to make API call to backend to ge Live stock price and to make a new investment in the db

export default function PurchaseComponent(){
    const {state} =useAppState();
    const [currencyorshare,setCurrencyorshare]=React.useState();
    const [selectedCurrencyorshare, setSelectedCurrencyorshare] = React.useState("USD");
    const [selectedStock,setSelectedStock]=React.useState("AAPL");
    //this function is a event handler that is called when something is inputted into the purchse text input field 
    //when called it will set the the value inputted into the state variable 
    const handleChange=(event)=>{
        if (event.target.id === 'Currencyorshare') {
            setCurrencyorshare(event.target.value)
        }
    }
    //this function is a event handler that is called when in the USD or quantity of shares option is changed
    //and the new options is stored in a state variable it's either QUantityofShares or USD
    const handleCurrencyorshareselectorChange=(event)=>{
        setSelectedCurrencyorshare(event.target.value)

    }
    //this function is a event handler that is called when a different company is selected in the company selector
    //when called it will set the new company in a state variable
    const handleSelectedStockChange=(event)=>{
        setSelectedStock(event.target.value)

    }
    //this mehod is called when the make purchse button is pressed 
    //and it will send an API request to the back-end requesting for the purchase details to be stored in the db
    const handlePurchase= async(event)=>{
        if (currencyorshare){
            event.preventDefault();
            const token = localStorage.getItem("accessToken"); 
            const decodedToken = jwtDecode(token);
           

            let currentSharePrice=await getLiveStockData({Companies:[selectedStock]})//get the current live stock price of the stock
           
            currentSharePrice=currentSharePrice[0].data.c
            
            let QuantityOfShares;
            let ValueofInvestment;
            if (selectedCurrencyorshare!=='QuantityOfShares'){//check if the option selected is not Quantity of Shares then in that case it's USD 
                QuantityOfShares=currencyorshare/currentSharePrice;//will need to therefore find the quantity of shares purchased by dividing by stock price
                ValueofInvestment=currencyorshare;
            }else{//the selected option must be QuantityOfShares
                QuantityOfShares=currencyorshare;
                ValueofInvestment=currencyorshare*currentSharePrice;//will need to therefore find falue of Investment by multiplying with the current stock price
            }
            const data={
                    Stock:selectedStock,
                    QuantityOfShares,
                    ValueofInvestment,
                    email:decodedToken.name,
                    
                }
            const result= await makeInvestment(data);//make request to back-end to record the new investment
            
        }
        

    }
    //below is the layout for the purchase component
    return(
        <Card raised sx={{mb:4}}>
            <CardHeader title={<Typography variant="h5" color="secondary" textAlign="center" fontFamily={"'Play',sans-serif"}>Purchase</Typography>}/>
            <CardContent sx={{background:state.theme==='light'?Colors.white:Colors.dark}}>
                <Grid2 container>
                    <Grid2 xs={12} sm={6}>
                        <Box display={"flex"}>
                            <PurchaseStockSelectorComponent value={selectedStock} onChange={handleSelectedStockChange}/>
                        </Box>
                    </Grid2>
                    <Grid2 xs={12} sm={6}>
                        <Box display={"flex"}>
                            <TextField sx={{"& .MuiOutlinedInput-root":{"& fieldset":{borderColor:Colors.primary,borderRadius:50}},"& .MuiFormHelperText-root":{fontSize:"0.7rem",color:Colors.muted} }} label="Amount" helperText="1000" variant="outlined" size="small" id="Currencyorshare" onChange={handleChange}/>
                            <PurchaseMoneyOrSharesSelect  value={selectedCurrencyorshare} onChange={handleCurrencyorshareselectorChange}/>
                        </Box>
                    </Grid2>
                </Grid2>
                <Box sx={{p:2, mt:4}}>
                    <Button sx={{fontFamily:"'Play', sans-serif",p:2,borderRadius:50,width:'100%',boxShadow:"5px 5px 16px -3px rgba(226,84,255,0.42)",background: 'linear-gradient(90deg, rgba(170,0,255,1) 0%, rgba(68,138,255,1) 100%)'}} variant="contained" onClick={handlePurchase} >
                        Buy now
                    </Button>
                </Box>
            </CardContent>
        

        </Card>
    )  
}