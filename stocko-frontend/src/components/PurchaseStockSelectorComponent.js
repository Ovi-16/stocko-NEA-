import { FormControl, MenuItem, Select } from "@mui/material";//import necessary material UI components
import { getCompanySymbols } from "./Api";//need this function to Get all Company Symbols so that it can be displayed by the selector done by making API call to back-end 
import React, { useEffect }from "react";//need these libraries to deal withe page rendering and re-loads

export default function PurchaseStockSelectorComponent({value,onChange}) {
  const [symbols,setSymbols]=React.useState([])
  //this function is called everytime the page re-loads and will get all company Symbols by making 
  //an API call to the Back-end 
  //then store these symbols in state variable so that the options can then be rendered
  const Loadoptions=async()=>{
    let result=await getCompanySymbols();
    result=result.map((symbol)=>{
      return symbol.Symbol

      
    })
    
    setSymbols(result)

  }
  useEffect(()=>{
    Loadoptions()
    
  },[])
//below is the layout of the Purchase Stock Selector which is in the Purchase section that displays
// all available stocks to allow the user to select the stock they would like to invest in
    return (
        <FormControl variant="standard" sx={{ m: 1, minWidth: 80 }}>
        <Select value={value} onChange={onChange} sx={{
            '&.MuiInputBase-root:before': {
                border: 'none'
            }
        }}>
          {
            symbols.map((symbol) => (
                <MenuItem key={symbol} value={symbol}>
                    {symbol}
                </MenuItem>
            ))
          }
          {/* <MenuItem value="AAPL">AAPL</MenuItem>
          
          <MenuItem value="ripple">Ripple</MenuItem>
          <MenuItem value="blackcoin">BlackCoin</MenuItem> */}
        </Select>
      </FormControl>
    )
}